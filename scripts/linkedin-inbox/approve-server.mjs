#!/usr/bin/env node
// Local approval page for LinkedIn reply drafts: http://127.0.0.1:4777
// Approve (optionally after editing), Skip, Re-open, or Redraft with Claude
// (give it the facts it was missing) for each draft. Approved
// replies go out on the next scheduled run, or immediately via "Send approved
// now" (spawns run-cycle.mjs --send-only).
//
// Bound to 127.0.0.1 only. Every request must carry a localhost Host header
// (blocks DNS rebinding) and every write needs the per-process token embedded
// in the page plus a localhost Origin (blocks cross-site requests).
import { spawn } from 'child_process';
import { randomBytes } from 'crypto';
import express from 'express';
import { existsSync, mkdirSync, openSync, readFileSync, writeFileSync } from 'fs';
import os from 'os';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  MAX_FILES_PER_REPLY,
  listAttachments,
  resolveAttachment,
  saveAttachment,
} from './attachments.mjs';
import { draftReply } from './drafter.mjs';
import { isLocked, loadState, updateThread } from './state.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const HOST = '127.0.0.1';
const PORT = Number(process.env.LINKEDIN_INBOX_PORT || 4777);
// Persisted (0600, gitignored) so an open tab keeps working across restarts.
const TOKEN_PATH = path.join(__dirname, '.token');
function loadToken() {
  if (existsSync(TOKEN_PATH)) {
    const saved = readFileSync(TOKEN_PATH, 'utf8').trim();
    if (/^[a-f0-9]{48}$/.test(saved)) return saved;
  }
  const token = randomBytes(24).toString('hex');
  writeFileSync(TOKEN_PATH, token, { mode: 0o600 });
  return token;
}
const TOKEN = loadToken();
const ALLOWED_HOSTS = new Set([`127.0.0.1:${PORT}`, `localhost:${PORT}`]);
const EDITABLE = new Set(['pending', 'approved', 'skipped', 'stale', 'failed']);
const MAX_REPLY_CHARS = 3000;
const MAX_GUIDANCE_CHARS = 1000;
const redrafting = new Set();

const app = express();
app.disable('x-powered-by');
const smallJson = express.json({ limit: '64kb' });
app.use((req, res, next) => (req.path === '/api/attachments' ? next() : smallJson(req, res, next)));

app.use((req, res, next) => {
  if (!ALLOWED_HOSTS.has(req.get('host'))) return res.status(421).end();
  res.set({
    'Content-Security-Policy': "default-src 'self'; script-src 'unsafe-inline'; style-src 'unsafe-inline'",
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'no-referrer',
    'Cache-Control': 'no-store',
  });
  if (req.method !== 'GET') {
    const origin = req.get('origin');
    const originOk = !origin || ALLOWED_HOSTS.has(origin.replace(/^http:\/\//, ''));
    if (req.get('x-inbox-token') !== TOKEN || !originOk) {
      return res.status(403).json({ error: 'forbidden' });
    }
  }
  next();
});

app.get('/', (_req, res) => {
  res.type('html').send(PAGE.replace('__TOKEN__', TOKEN));
});

app.get('/api/threads', (_req, res) => {
  const { threads, meta } = loadState();
  const order = { pending: 0, stale: 1, failed: 2, approved: 3, sent: 4, skipped: 5, handled: 6 };
  const list = Object.values(threads)
    .sort(
      (a, b) =>
        (order[a.status] ?? 9) - (order[b.status] ?? 9) ||
        String(b.updatedAt).localeCompare(String(a.updatedAt)),
    );
  res.json({ threads: list, meta, running: isLocked() });
});

app.post('/api/threads/:id', (req, res) => {
  const thread = loadState().threads[req.params.id];
  if (!thread) return res.status(404).json({ error: 'not found' });
  const { action, text } = req.body || {};
  // "handled" threads (last message was ours) can only be re-opened.
  if (thread.status === 'handled' && action === 'reopen') {
    return res.json(updateThread(thread.threadId, { status: 'pending', recheck: true, error: null }));
  }
  if (!EDITABLE.has(thread.status)) {
    return res.status(409).json({ error: `cannot change a ${thread.status} thread` });
  }
  if (action === 'approve') {
    const reply = typeof text === 'string' ? text.trim() : '';
    if (!reply || reply.length > MAX_REPLY_CHARS) {
      return res.status(400).json({ error: `reply must be 1-${MAX_REPLY_CHARS} characters` });
    }
    if (/\[[^\]]+\]/.test(reply)) {
      return res.status(400).json({ error: 'fill in or redraft the [bracketed] placeholders first' });
    }
    return res.json(updateThread(thread.threadId, { status: 'approved', approvedText: reply, approvedAt: new Date().toISOString() }));
  }
  if (action === 'attachments') {
    const files = req.body?.files;
    if (!Array.isArray(files) || files.length > MAX_FILES_PER_REPLY) {
      return res.status(400).json({ error: `attach up to ${MAX_FILES_PER_REPLY} files` });
    }
    const unique = [...new Set(files)];
    if (unique.some((name) => !resolveAttachment(name))) {
      return res.status(400).json({ error: 'unknown attachment' });
    }
    return res.json(updateThread(thread.threadId, { attachments: unique }));
  }
  if (action === 'skip') return res.json(updateThread(thread.threadId, { status: 'skipped' }));
  if (action === 'reopen') return res.json(updateThread(thread.threadId, { status: 'pending', approvedText: null }));
  return res.status(400).json({ error: 'action must be approve, skip, or reopen' });
});

app.get('/api/attachments', (_req, res) => {
  res.json({ files: listAttachments(), maxPerReply: MAX_FILES_PER_REPLY });
});

// Body is JSON {name, data} with data base64-encoded (10 MB file max).
app.post('/api/attachments', express.json({ limit: '15mb' }), (req, res) => {
  const { name, data } = req.body || {};
  if (typeof data !== 'string') return res.status(400).json({ error: 'missing file data' });
  try {
    res.json({ name: saveAttachment(name, Buffer.from(data, 'base64')) });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Re-drafts from the stored conversation (no browser needed) using the
// owner's direction, e.g. answers to the draft's [placeholders].
app.post('/api/threads/:id/redraft', async (req, res) => {
  const thread = loadState().threads[req.params.id];
  if (!thread) return res.status(404).json({ error: 'not found' });
  if (!EDITABLE.has(thread.status)) {
    return res.status(409).json({ error: `cannot change a ${thread.status} thread` });
  }
  if (redrafting.has(thread.threadId)) return res.status(409).json({ error: 'already redrafting' });
  const { guidance, currentText } = req.body || {};
  if (typeof guidance !== 'string' || guidance.length > MAX_GUIDANCE_CHARS) {
    return res.status(400).json({ error: `guidance must be up to ${MAX_GUIDANCE_CHARS} characters` });
  }
  redrafting.add(thread.threadId);
  try {
    const previousDraft = typeof currentText === 'string' && currentText.trim() ? currentText.slice(0, MAX_REPLY_CHARS) : thread.draft || '';
    const draft = await draftReply({ title: thread.name, messages: thread.messages || [] }, { guidance, previousDraft });
    res.json(updateThread(thread.threadId, {
      status: 'pending',
      draft: draft.reply,
      approvedText: null,
      category: draft.category,
      summary: draft.summary,
      shouldReply: draft.shouldReply,
      rationale: draft.rationale,
      guidance,
      error: null,
      draftedAt: new Date().toISOString(),
    }));
  } catch (err) {
    res.status(502).json({ error: err.message });
  } finally {
    redrafting.delete(thread.threadId);
  }
});

app.post('/api/send-now', (_req, res) => {
  if (isLocked()) return res.status(409).json({ error: 'a run is already in progress' });
  const logDir = path.join(os.homedir(), 'Library', 'Logs', 'linkedin-inbox');
  mkdirSync(logDir, { recursive: true });
  const log = openSync(path.join(logDir, 'send-now.log'), 'a');
  spawn(process.execPath, [path.join(__dirname, 'run-cycle.mjs'), '--send-only'], {
    cwd: __dirname,
    detached: true,
    stdio: ['ignore', log, log],
  }).unref();
  res.status(202).json({ started: true });
});

app.listen(PORT, HOST, () => {
  console.log(`LinkedIn inbox approvals: http://${HOST}:${PORT}`);
});

const PAGE = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>LinkedIn Inbox</title>
<style>
:root{--bg:#f6f7f9;--card:#fff;--fg:#1b1f24;--muted:#5d6670;--line:#dde1e6;--accent:#0a66c2;--ok:#1f7a3a;--warn:#a15c00;--bad:#b42318}
@media (prefers-color-scheme:dark){:root{--bg:#0f1214;--card:#181c20;--fg:#e6e9ec;--muted:#98a2ad;--line:#2a3036;--accent:#4d9ef0;--ok:#4cc27a;--warn:#e0a03a;--bad:#f0706a}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--fg);font:15px/1.45 system-ui,-apple-system,sans-serif}
main{max-width:820px;margin:0 auto;padding:20px 16px 60px}
header{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;margin-bottom:14px}
h1{font-size:20px;margin:0}.meta{color:var(--muted);font-size:13px}
.tabs{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:14px}
button{font:inherit;border:1px solid var(--line);background:var(--card);color:var(--fg);border-radius:8px;padding:6px 12px;cursor:pointer}
button.primary{background:var(--accent);border-color:var(--accent);color:#fff}button[aria-pressed=true]{border-color:var(--accent);color:var(--accent)}
button:disabled{opacity:.5;cursor:default}
.card{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:14px;margin-bottom:12px}
.row{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.name{font-weight:600}
.pill{font-size:12px;border:1px solid var(--line);border-radius:99px;padding:1px 8px;color:var(--muted)}
.s-pending,.s-stale{color:var(--warn)}.s-approved,.s-sent{color:var(--ok)}.s-failed{color:var(--bad)}
.msgs{margin:10px 0;border-left:3px solid var(--line);padding-left:10px}
.msg{margin:4px 0;white-space:pre-wrap;overflow-wrap:anywhere}.msg b{color:var(--muted);font-weight:600}
.note{color:var(--muted);font-size:13px;margin:6px 0}
textarea{width:100%;min-height:90px;font:inherit;padding:8px;border-radius:8px;border:1px solid var(--line);background:var(--bg);color:var(--fg)}
.err{color:var(--bad);font-size:13px}.redraft{margin-top:10px;padding-top:10px;border-top:1px dashed var(--line)}.redraft[open]>*:not(summary){margin-top:8px}.redraft summary{cursor:pointer;color:var(--accent);font-size:14px}select{font:inherit;border:1px solid var(--line);background:var(--card);color:var(--fg);border-radius:8px;padding:5px 8px}.files{margin-top:8px}.pill.file{color:var(--fg)}button.x{border:0;background:none;padding:0 2px;color:var(--muted)}button.chip{font-size:13px;padding:3px 10px;border-radius:99px}textarea.guide{min-height:48px}.warn{color:var(--warn)}.empty{color:var(--muted);text-align:center;padding:40px 0}
</style></head><body><main>
<header><div><h1>LinkedIn Inbox</h1><div class="meta" id="meta"></div></div>
<button class="primary" id="sendNow">Send approved now</button></header>
<div class="tabs" id="tabs"></div><div id="list"></div></main>
<script>
const TOKEN='__TOKEN__';let filter='pending',data={threads:[]},editing=false,library=[];
const TABS=[['pending','To review'],['approved','Approved'],['sent','Sent'],['skipped','Skipped'],['all','All']];
const el=(t,p={},...c)=>{const e=document.createElement(t);Object.assign(e,p);e.append(...c);return e};
async function api(url,body){const r=await fetch(url,{method:'POST',headers:{'content-type':'application/json','x-inbox-token':TOKEN},body:JSON.stringify(body||{})});if(r.status===403)throw new Error('Session expired: reload the page (your typed text will be lost, copy it first)');if(!r.ok)throw new Error((await r.json().catch(()=>({}))).error||r.status);return r.json()}
async function load(){const [d,l]=await Promise.all([fetch('/api/threads').then(r=>r.json()),fetch('/api/attachments').then(r=>r.json())]);data=d;library=l.files||[];render()}
function inTab(t){return filter==='all'||t.status===filter||(filter==='pending'&&['stale','failed'].includes(t.status))}
function render(){
 const m=data.meta||{};document.getElementById('meta').textContent=(data.running?'Running now… ':'')+(m.lastRunAt?'Last run '+new Date(m.lastRunAt).toLocaleString():'No runs yet');
 document.getElementById('sendNow').disabled=data.running||!data.threads.some(t=>t.status==='approved');
 const tabs=document.getElementById('tabs');tabs.replaceChildren(...TABS.map(([k,l])=>{const n=data.threads.filter(t=>k==='all'||t.status===k||(k==='pending'&&['stale','failed'].includes(t.status))).length;const b=el('button',{textContent:l+' ('+n+')'});b.setAttribute('aria-pressed',k===filter);b.onclick=()=>{filter=k;render()};return b}));
 const items=data.threads.filter(inTab);const list=document.getElementById('list');
 list.replaceChildren(...(items.length?items.map(card):[el('div',{className:'empty',textContent:'Nothing here.'})]));
}
const PRESETS=[['Shorter','Make it shorter and more direct.'],['More formal','Make it more formal and polished.'],['Warmer','Make it warmer and friendlier.'],['Decline politely','Politely decline; keep the door open for the future.'],['Ask a question','End with one clear question that moves this forward.']];
function card(t){
 const open=['pending','approved','skipped','stale','failed'].includes(t.status);
 const ta=el('textarea',{value:t.approvedText||t.draft||'',disabled:!open});
 const err=el('div',{className:'err'});
 const act=(action)=>async()=>{editing=false;try{await api('/api/threads/'+encodeURIComponent(t.threadId),{action,text:ta.value});await load()}catch(e){err.textContent=e.message}};
 const btns=el('div',{className:'row'});
 const guide=el('textarea',{className:'guide',placeholder:'Tell Claude how to change it or what to fill in, e.g. "Not looking, but open to contract roles", "Free Thu 2pm ET", "say no, mention I’m happy at Florida Blue"',value:''});
 const redraftBtn=el('button',{className:'primary',textContent:'Redraft with Claude'});
 const redraft=async(text)=>{const g=text??guide.value;if(!g.trim()){err.textContent='Tell Claude what to change first.';return}
  redraftBtn.disabled=true;redraftBtn.textContent='Drafting…';err.textContent='';editing=true;
  try{await api('/api/threads/'+encodeURIComponent(t.threadId)+'/redraft',{guidance:g,currentText:ta.value});editing=false;await load()}
  catch(e){err.textContent=e.message;redraftBtn.disabled=false;redraftBtn.textContent='Redraft with Claude';editing=false}};
 redraftBtn.onclick=()=>redraft();
 const chips=el('div',{className:'row'},...PRESETS.map(([label,g])=>el('button',{className:'chip',textContent:label,onclick:()=>redraft(g)})));
 const hasPlaceholder=/\[[^\]]+\]/.test(ta.value);
 if(open){
  const approved=t.status==='approved';
  const approve=el('button',{className:'primary',textContent:approved?'Save changes':'Approve',onclick:act('approve')});
  const sync=()=>{const ph=/\[[^\]]+\]/.test(ta.value);const same=approved&&ta.value.trim()===(t.approvedText||'').trim();approve.disabled=ph||same;approve.title=ph?'Fill in or redraft the [bracketed] parts first':''};
  ta.addEventListener('input',()=>{editing=true;sync()});sync();
  btns.append(approve);
  if(t.status!=='skipped')btns.append(el('button',{textContent:'Skip',onclick:act('skip')}));
  if(['approved','skipped'].includes(t.status))btns.append(el('button',{textContent:approved?'Un-approve':'Re-open',onclick:act('reopen')}));
 }
 const files=t.attachments||[];
 const setFiles=async(next)=>{try{await api('/api/threads/'+encodeURIComponent(t.threadId),{action:'attachments',files:next});editing=false;await load()}catch(e){err.textContent=e.message}};
 let fileRow='';
 if(open){
  const pick=el('select',{},el('option',{value:'',textContent:'Attach file…'}),...library.filter(f=>!files.includes(f.name)).map(f=>el('option',{value:f.name,textContent:f.name+' ('+Math.ceil(f.size/1024)+' KB)'})),el('option',{value:'__upload',textContent:'Upload new file…'}));
  const up=el('input',{type:'file',accept:'.pdf,.doc,.docx,.png,.jpg,.jpeg',hidden:true});
  up.onchange=async()=>{const f=up.files[0];if(!f)return;if(f.size>10*1024*1024){err.textContent='Max 10 MB';return}
   err.textContent='Uploading…';const b64=await new Promise(r=>{const fr=new FileReader();fr.onload=()=>r(String(fr.result).split(',')[1]);fr.readAsDataURL(f)});
   try{const {name}=await api('/api/attachments',{name:f.name,data:b64});err.textContent='';await setFiles([...files,name])}catch(e){err.textContent=e.message}};
  pick.onchange=()=>{if(pick.value==='__upload'){pick.value='';up.click()}else if(pick.value)setFiles([...files,pick.value])};
  pick.disabled=files.length>=3;
  fileRow=el('div',{className:'row files'},...files.map(n=>el('span',{className:'pill file'},'📎 '+n+' ',el('button',{className:'x',textContent:'×',title:'Remove',onclick:()=>setFiles(files.filter(x=>x!==n))}))),pick,up);
 }else if(files.length){fileRow=el('div',{className:'row files'},...files.map(n=>el('span',{className:'pill file',textContent:'📎 '+n})))}
 if(t.status==='handled')btns.append(el('div',{className:'note',textContent:'Your message is the latest in this conversation.'}),el('button',{textContent:'Re-open',onclick:act('reopen')}));
 const link=el('a',{href:t.url,target:'_blank',rel:'noopener noreferrer',textContent:'Open on LinkedIn'});
 return el('div',{className:'card'},
  el('div',{className:'row'},el('span',{className:'name',textContent:t.name||'Unknown'}),el('span',{className:'pill',textContent:t.category||''}),el('span',{className:'pill s-'+t.status,textContent:t.status}),link),
  el('div',{className:'note',textContent:(t.summary||'')+(t.shouldReply===false?' · Suggests not replying':'')}),
  el('div',{className:'msgs'},...(t.messages||[]).slice(-4).map(m=>el('div',{className:'msg'},el('b',{textContent:(m.mine?'You':m.from||t.name)+': '}),m.text))),
  t.error?el('div',{className:'err',textContent:t.error}):'',
  ta,fileRow,el('div',{className:'note',textContent:t.rationale||''}),btns,
  open?el('details',{className:'redraft',open:hasPlaceholder},el('summary',{textContent:'Change this reply with Claude'}),
   hasPlaceholder?el('div',{className:'note warn',textContent:'This draft has [placeholders] Claude couldn’t answer. Fill them in above, or tell Claude below.'}):'',
   t.guidance?el('div',{className:'note',textContent:'Last direction: '+t.guidance}):'',
   chips,guide,el('div',{className:'row'},redraftBtn)):'',
  err);
}
document.getElementById('sendNow').onclick=async()=>{try{await api('/api/send-now');setTimeout(load,1500)}catch(e){alert(e.message)}};
document.addEventListener('input',()=>{editing=true});
load();setInterval(()=>{if(!editing)load()},15000);
</script></body></html>`;
