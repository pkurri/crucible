#!/usr/bin/env node
// LinkedIn has no public messaging API for personal accounts, so this drives
// the user's own logged-in Chrome (see ../job-search/browser.mjs) on
// linkedin.com/messaging. Every DOM selector lives in SELECTORS so a LinkedIn
// markup change is a one-place fix; `node run-cycle.mjs --inspect` prints what
// the selectors currently find without opening or sending anything.
import { createHash } from 'crypto';
import path from 'path';
import { IMAGE_EXT } from './attachments.mjs';

export const MESSAGING_URL = 'https://www.linkedin.com/messaging/';

export const SELECTORS = {
  convoItem: 'li.msg-conversation-listitem',
  convoLink: '.msg-conversation-listitem__link',
  convoUnread:
    '.msg-conversation-card__convo-item-container--unread, .msg-conversation-card__unread-count, .notification-badge--show',
  convoName: '.msg-conversation-listitem__participant-names',
  convoSnippet: '.msg-conversation-card__message-snippet',
  threadTitle: '.msg-entity-lockup__entity-title',
  messageEvent: 'li.msg-s-message-list__event',
  senderName: '.msg-s-message-group__name',
  messageItem: '.msg-s-event-listitem',
  messageOtherClass: 'msg-s-event-listitem--other',
  messageBody: '.msg-s-event-listitem__body',
  composeBox: '.msg-form__contenteditable',
  sendButton: 'button.msg-form__send-button',
  // Hidden inputs behind the paperclip/image buttons; images go to the one
  // whose accept= mentions image, everything else to the other.
  fileInput: 'form.msg-form input[type="file"]',
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const normalize = (text) => (text || '').replace(/\s+/g, ' ').trim();

export function hashMessage(message) {
  return createHash('sha1')
    .update(`${message.mine}|${message.from}|${normalize(message.text)}`)
    .digest('hex')
    .slice(0, 16);
}

function threadIdFromUrl(url) {
  return url.match(/\/messaging\/thread\/([^/?#]+)/)?.[1] || null;
}

export async function listConversations(page, limit) {
  await page.goto(MESSAGING_URL, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector(SELECTORS.convoItem, { timeout: 30000 });
  return page.$$eval(
    SELECTORS.convoItem,
    (items, { s, limit }) =>
      items.slice(0, limit).map((el, index) => ({
        index,
        name: el.querySelector(s.convoName)?.innerText.trim() || '',
        snippet: el.querySelector(s.convoSnippet)?.innerText.trim() || '',
        unread: el.matches(s.convoUnread) || !!el.querySelector(s.convoUnread),
      })),
    { s: SELECTORS, limit },
  );
}

// Each item also gets two flags read off LinkedIn's preview line: `mineLast`
// ("You: ...", the owner already replied) and `sponsored` (ads, never
// answered). Unrendered placeholder rows (no name yet) are dropped.
export async function listWaitingConversations(page, limit) {
  const convos = await listConversations(page, limit);
  return convos
    .filter((c) => c.name)
    .map((c) => ({
      ...c,
      mineLast: /^You:/.test(c.snippet),
      sponsored: /^Sponsored\b/.test(c.snippet),
    }));
}

// Reads whichever thread is open in `page`. Messages come back oldest first.
// LinkedIn renders a thread in pieces, so one read right after load can come
// back partial or empty. Re-read until two reads a second apart agree.
export async function readOpenThread(page) {
  await page.waitForSelector(SELECTORS.messageItem, { timeout: 20000 });
  let prev = null;
  let data = null;
  for (let i = 0; i < 10; i++) {
    data = await scrapeThread(page);
    const last = data.messages.at(-1);
    if (
      prev &&
      last &&
      prev.messages.length === data.messages.length &&
      prev.messages.at(-1)?.text === last.text
    ) {
      break;
    }
    prev = data;
    await sleep(1000);
  }
  const url = page.url();
  return { threadId: threadIdFromUrl(url), url, ...data };
}

function scrapeThread(page) {
  return page.evaluate((s) => {
    let lastSender = '';
    const messages = [];
    for (const item of document.querySelectorAll(s.messageItem)) {
      const group = item.closest(s.messageEvent);
      const sender = group?.querySelector(s.senderName)?.innerText.trim();
      if (sender) lastSender = sender;
      const text = item.querySelector(s.messageBody)?.innerText.trim();
      // Deleted messages leave a tombstone; treat them as never sent.
      if (!text || text === 'This message has been deleted.') continue;
      messages.push({
        from: lastSender,
        mine: !item.classList.contains(s.messageOtherClass),
        text,
      });
    }
    const title = document.querySelector(s.threadTitle)?.innerText.trim() || '';
    return { title, messages };
  }, SELECTORS);
}

// Clicking a conversation marks it read on LinkedIn; callers only do this for
// conversations they are about to draft for.
export async function openConversation(page, convo) {
  const item = page.locator(SELECTORS.convoItem).nth(convo.index);
  await item.locator(SELECTORS.convoLink).click();
  await sleep(2500);
  const thread = await readOpenThread(page);
  const expected = normalize(convo.name).split(' ')[0];
  if (!thread.threadId || (expected && !normalize(thread.title).includes(expected))) {
    console.warn(`  ! opened thread "${thread.title}" but expected "${convo.name}", skipping`);
    return null;
  }
  return thread;
}

// LinkedIn occasionally aborts a navigation (net::ERR_ABORTED); retry once.
async function gotoThread(page, url) {
  try {
    await page.goto(url, { waitUntil: 'domcontentloaded' });
  } catch {
    await sleep(2000);
    await page.goto(url, { waitUntil: 'domcontentloaded' });
  }
}

export async function readThreadAt(page, url) {
  await gotoThread(page, url);
  return readOpenThread(page);
}

async function attachFiles(page, files) {
  const inputs = page.locator(SELECTORS.fileInput);
  const count = await inputs.count();
  if (!count) throw new Error('LinkedIn attach input not found (selector fileInput)');
  const accepts = [];
  for (let i = 0; i < count; i++) accepts.push((await inputs.nth(i).getAttribute('accept')) || '');
  const imageIdx = accepts.findIndex((a) => a.includes('image'));
  const fileIdx = accepts.findIndex((a) => !a.includes('image'));
  for (const file of files) {
    const isImage = IMAGE_EXT.has(path.extname(file).toLowerCase());
    const idx = isImage && imageIdx >= 0 ? imageIdx : fileIdx >= 0 ? fileIdx : 0;
    await inputs.nth(idx).setInputFiles(file);
    await sleep(4000);
  }
  // Uploads finish when Send becomes clickable again.
  await page.locator(SELECTORS.sendButton).first().waitFor({ state: 'visible', timeout: 60000 });
  await page.waitForFunction(
    (sel) => { const b = document.querySelector(sel); return b && !b.disabled; },
    SELECTORS.sendButton,
    { timeout: 60000 },
  );
}

// True when each file name shows up in the last few messages of the thread.
async function filesVisibleInThread(page, files) {
  const recent = await page.evaluate((s) => {
    const items = [...document.querySelectorAll(s.messageItem)].slice(-5);
    return items.map((el) => el.innerText).join('\n');
  }, SELECTORS);
  return files.every((f) => recent.includes(path.parse(f).name.slice(0, 30)));
}

async function clearCompose(page) {
  const box = page.locator(SELECTORS.composeBox).first();
  await box.click();
  await page.keyboard.press('Meta+A');
  await page.keyboard.press('Backspace');
}

// LinkedIn moves focus to an iframe after the first keystroke, so per-key
// typing loses everything after one character. Instead insert a word at a
// time, re-focusing the box first, with human-ish pauses between words.
async function typeIntoBox(page, box, text) {
  const lines = text.split('\n');
  for (let i = 0; i < lines.length; i++) {
    if (i > 0) {
      await box.focus();
      await page.keyboard.press('Shift+Enter');
    }
    for (const chunk of lines[i].match(/\S+\s*|\s+/g) || []) {
      await box.focus();
      await page.keyboard.insertText(chunk);
      await sleep(60 + Math.random() * 180);
    }
  }
}

// Thrown when a check fails BEFORE Send is clicked: nothing went out, so the
// reply is safe to approve again.
export class NotSentError extends Error {}

// Types the reply (see typeIntoBox; Shift+Enter for line breaks, since a
// bare Enter may send) and attaches any files. Then, before clicking Send, checks:
// the thread is with `expectedName`, the compose box was empty beforehand,
// the typed text exactly matches the approved text, and every file shows in
// the compose form. Any mismatch clears the box and throws NotSentError.
// dryRun stops after the checks (clears the box, never clicks Send).
// After Send, polls up to 20s for the message (and files) in the thread.
export async function sendMessage(page, url, text, files = [], expectedName = '', { dryRun = false } = {}) {
  const box = page.locator(SELECTORS.composeBox).first();
  try {
    await gotoThread(page, url);
    await box.waitFor({ timeout: 20000 });
    await page.waitForSelector(SELECTORS.messageItem, { timeout: 20000 });
  } catch (err) {
    throw new NotSentError(`Not sent: couldn't open the conversation (${err.message.split('\n')[0]})`);
  }

  const title = normalize(await page.locator(SELECTORS.threadTitle).first().innerText().catch(() => ''));
  const firstName = normalize(expectedName).split(' ')[0];
  if (firstName && !title.includes(firstName)) {
    throw new NotSentError(`Not sent: open thread is "${title}", expected "${expectedName}"`);
  }
  if (normalize(await box.innerText())) {
    throw new NotSentError('Not sent: LinkedIn compose box already had text (unsent draft?); left it untouched');
  }

  await box.click();
  await typeIntoBox(page, box, text);
  if (files.length) await attachFiles(page, files);
  await sleep(800);

  const typed = normalize(await box.innerText());
  if (typed !== normalize(text)) {
    await clearCompose(page);
    throw new NotSentError(`Not sent: compose box text didn't match the approved reply (got "${typed.slice(0, 80)}")`);
  }
  if (files.length) {
    const formText = await page.locator('form.msg-form').first().innerText().catch(() => '');
    const missing = files.filter((f) => !formText.includes(path.parse(f).name.slice(0, 30)));
    if (missing.length) {
      await clearCompose(page);
      throw new NotSentError(`Not sent: attachment not shown in compose box: ${missing.map((f) => path.basename(f)).join(', ')}`);
    }
  }

  if (dryRun) {
    await clearCompose(page);
    return true;
  }
  await page.locator(SELECTORS.sendButton).first().click();
  const want = normalize(text);
  for (let waited = 0; waited < 20000; waited += 2000) {
    await sleep(2000);
    const after = await readOpenThread(page).catch(() => null);
    const last = after?.messages.at(-1);
    if (last?.mine && normalize(last.text) === want) {
      if (!files.length || (await filesVisibleInThread(page, files))) return true;
    }
  }
  return false;
}
