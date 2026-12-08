#!/usr/bin/env node
// Twice-daily LinkedIn inbox routine (scheduled by install-launchd.sh). Each
// run:
//   1. sends the replies approved on the approval page since the last run,
//      re-checking each conversation first (anything new -> re-draft instead)
//   2. opens conversations waiting on the owner (unread, or the last message
//      is theirs and changed since last run), drafts replies, then notifies
// Nothing is ever sent without an explicit approval in approve-server.mjs.
//
// Prerequisites: Chrome running with --remote-debugging-port=9222 and logged
// into LinkedIn (same as scripts/job-search), and a logged-in `claude` CLI
// (drafts use the Claude Code subscription, not API credits).
//
// Flags:
//   --send-only   step 1 only (used by the approval page's "Send now")
//   --no-send     step 2 only
//   --inspect     print what the selectors see; opens/sends/drafts nothing
//   --verify-only type each approved/failed reply and run the pre-send checks,
//                 then clear it; never clicks Send or changes state
import { execFile } from 'child_process';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { connectToUserChrome } from '../job-search/browser.mjs';
import { resolveAttachment } from './attachments.mjs';
import { draftReply } from './drafter.mjs';
import {
  hashMessage,
  NotSentError,
  listConversations,
  listWaitingConversations,
  openConversation,
  readOpenThread,
  readThreadAt,
  sendMessage,
} from './linkedin-messaging.mjs';
import {
  acquireLock,
  listByStatus,
  loadState,
  releaseLock,
  updateMeta,
  updateThread,
} from './state.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '.env'), quiet: true });

const args = new Set(process.argv.slice(2));
const MAX_SCAN = Number(process.env.LINKEDIN_INBOX_MAX_SCAN || 20);
const MAX_SENDS = Number(process.env.LINKEDIN_INBOX_MAX_SENDS || 10);
const PORT = Number(process.env.LINKEDIN_INBOX_PORT || 4777);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const jitter = (minMs, maxMs) => minMs + Math.random() * (maxMs - minMs);

// Drafts (or re-drafts) a reply when the latest message is from the other
// side and we haven't already drafted for exactly that message.
async function processThread(thread, { force = false } = {}) {
  const last = thread.messages.at(-1);
  if (!last) return null;
  const lastMessageHash = hashMessage(last);
  const base = {
    url: thread.url,
    name: thread.title,
    messages: thread.messages.slice(-8),
    lastMessageHash,
    seenAt: new Date().toISOString(),
  };
  if (last.mine) {
    return updateThread(thread.threadId, { ...base, status: 'handled' });
  }
  const prev = loadState().threads[thread.threadId];
  if (!force && prev?.lastMessageHash === lastMessageHash && prev.status !== 'handled') {
    return prev;
  }
  const draft = await draftReply(thread);
  console.log(`  ✎ drafted for ${thread.title} (${draft.category})`);
  return updateThread(thread.threadId, {
    ...base,
    status: 'pending',
    draft: draft.reply,
    approvedText: null,
    category: draft.category,
    summary: draft.summary,
    shouldReply: draft.shouldReply,
    rationale: draft.rationale,
    error: null,
    draftedAt: new Date().toISOString(),
  });
}

async function sendApproved(page) {
  const approved = listByStatus('approved').slice(0, MAX_SENDS);
  let sent = 0;
  for (const t of approved) {
    try {
      const current = await readThreadAt(page, t.url).catch((err) => {
        throw new NotSentError(`Not sent: couldn't open the conversation (${err.message.split('\n')[0]})`);
      });
      const last = current.messages.at(-1);
      if (!last) throw new NotSentError("Not sent: couldn't read the conversation (no messages loaded); safe to approve again");
      // A thread re-opened from "handled" (e.g. our reply was deleted) is still
      // fine to send if their latest message is the one we last saw from them.
      const lastTheirs = (t.messages || []).filter((m) => !m.mine).at(-1);
      const reopenedOk =
        t.recheck && last && !last.mine && lastTheirs && hashMessage(last) === hashMessage(lastTheirs);
      if (!last || (hashMessage(last) !== t.lastMessageHash && !reopenedOk)) {
        console.log(`  ↻ ${t.name}: conversation changed since draft, re-drafting`);
        updateThread(t.threadId, { status: 'stale' });
        await processThread(current, { force: true });
        continue;
      }
      const files = (t.attachments || []).map((name) => [name, resolveAttachment(name)]);
      const missing = files.filter(([, full]) => !full).map(([name]) => name);
      if (missing.length) {
        updateThread(t.threadId, { status: 'failed', error: `Attachment missing: ${missing.join(', ')}` });
        console.error(`  ✗ ${t.name}: attachment missing (${missing.join(', ')})`);
        continue;
      }
      const ok = await sendMessage(page, t.url, t.approvedText, files.map(([, full]) => full), t.name);
      updateThread(
        t.threadId,
        ok
          ? { status: 'sent', sentAt: new Date().toISOString(), error: null, recheck: false }
          : { status: 'failed', error: 'Send clicked but message or attachment not confirmed in thread; check LinkedIn before retrying' },
      );
      console.log(`  ${ok ? '✓ sent' : '✗ unconfirmed'}: ${t.name}`);
      if (ok) sent++;
    } catch (err) {
      // Anything other than a pre-send check may have died after Send.
      const error = err instanceof NotSentError ? err.message : `${err.message} (may or may not have sent; check LinkedIn before retrying)`;
      updateThread(t.threadId, { status: 'failed', error });
      console.error(`  ✗ ${t.name}: ${error}`);
    }
    await sleep(jitter(20000, 45000));
  }
  return sent;
}

// A conversation is waiting on the owner when its preview isn't "You: ..."
// and it isn't an ad. It's only opened when unread or when its preview has
// changed since the last run (meta.seenSnippets), so already-read threads
// aren't re-opened every cycle.
async function verifyOnly(page) {
  const targets = [...listByStatus('approved'), ...listByStatus('failed')].filter((t) => t.approvedText);
  for (const t of targets) {
    const files = (t.attachments || []).map(resolveAttachment).filter(Boolean);
    try {
      await sendMessage(page, t.url, t.approvedText, files, t.name, { dryRun: true });
      console.log(`  ✓ ${t.name}: all pre-send checks passed (not sent)`);
    } catch (err) {
      console.log(`  ✗ ${t.name}: ${err.message}`);
    }
  }
}

async function draftWaiting(page) {
  const convos = await listWaitingConversations(page, MAX_SCAN);
  const seen = loadState().meta?.seenSnippets || {};
  const waiting = convos.filter(
    (c) => !c.sponsored && !c.mineLast && (c.unread || seen[c.name] !== c.snippet),
  );
  console.log(`  ${waiting.length} waiting on you of ${convos.length} recent conversations`);
  let drafted = 0;
  for (const convo of waiting) {
    try {
      const thread = await openConversation(page, convo);
      if (!thread) continue;
      const before = loadState().threads[thread.threadId]?.draftedAt;
      const result = await processThread(thread);
      if (result?.status === 'pending' && result.draftedAt !== before) drafted++;
      seen[convo.name] = convo.snippet;
      updateMeta({ seenSnippets: seen });
    } catch (err) {
      console.error(`  ✗ ${convo.name}: ${err.message}`);
    }
    await sleep(jitter(3000, 8000));
  }
  return drafted;
}

async function inspect(page) {
  const convos = await listConversations(page, MAX_SCAN);
  console.table(convos.map(({ name, unread, snippet }) => ({ name, unread, snippet: snippet.slice(0, 60) })));
  const open = await readOpenThread(page).catch((err) => ({ error: err.message }));
  console.log('Currently open thread:', JSON.stringify(open, null, 2));
}

function notify(pendingCount) {
  if (!pendingCount) return;
  const msg = `${pendingCount} LinkedIn repl${pendingCount === 1 ? 'y' : 'ies'} waiting for approval`;
  execFile(
    'osascript',
    ['-e', `display notification "${msg}" with title "LinkedIn inbox" subtitle "http://127.0.0.1:${PORT}"`],
    () => {},
  );
}

async function main() {
  if (!acquireLock()) {
    console.log('Another linkedin-inbox run is in progress; exiting.');
    return;
  }
  const { browser, context } = await connectToUserChrome();
  const page = await context.newPage();
  try {
    if (args.has('--verify-only')) {
      await verifyOnly(page);
      return;
    }
    if (args.has('--inspect')) {
      await inspect(page);
      return;
    }
    console.log(`[${new Date().toISOString()}] linkedin-inbox cycle`);
    const sent = args.has('--no-send') ? 0 : await sendApproved(page);
    const drafted = args.has('--send-only') ? 0 : await draftWaiting(page);
    const pending = listByStatus('pending').length;
    updateMeta({ lastRunAt: new Date().toISOString(), lastSent: sent, lastDrafted: drafted });
    console.log(`  done: ${sent} sent, ${drafted} new drafts, ${pending} awaiting approval`);
    notify(pending);
  } finally {
    await page.close().catch(() => {});
    await browser.close().catch(() => {});
    releaseLock();
  }
}

main().catch((err) => {
  console.error(err.message);
  releaseLock();
  process.exit(1);
});
