#!/usr/bin/env node
// Shared state file: scripts/linkedin-inbox-state.json (gitignored). Holds
// every conversation the routine has drafted for, keyed by LinkedIn thread id.
// Both run-cycle.mjs and approve-server.mjs write to it, so every write is a
// fresh read-modify-write of a single thread + atomic rename, never a save of
// a long-held in-memory copy.
//
// Thread status flow:
//   pending -> approved -> sent | failed
//   pending -> skipped
//   approved -> stale (conversation moved on; re-drafted to pending)
//   handled = last message is already ours, nothing to do
import { existsSync, readFileSync, renameSync, unlinkSync, writeFileSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const STATE_PATH = path.join(__dirname, '..', 'linkedin-inbox-state.json');
const LOCK_PATH = path.join(__dirname, '.lock');

export function loadState() {
  if (!existsSync(STATE_PATH)) {
    return { threads: {}, meta: {} };
  }
  return JSON.parse(readFileSync(STATE_PATH, 'utf8'));
}

function saveState(state) {
  const tmp = `${STATE_PATH}.${process.pid}.tmp`;
  writeFileSync(tmp, JSON.stringify(state, null, 2));
  renameSync(tmp, STATE_PATH);
}

export function updateThread(threadId, patch) {
  const state = loadState();
  state.threads[threadId] = {
    ...state.threads[threadId],
    ...patch,
    threadId,
    updatedAt: new Date().toISOString(),
  };
  saveState(state);
  return state.threads[threadId];
}

export function updateMeta(patch) {
  const state = loadState();
  state.meta = { ...state.meta, ...patch };
  saveState(state);
}

export function listByStatus(status) {
  return Object.values(loadState().threads).filter((t) => t.status === status);
}

// Single-runner lock so a scheduled run and a "send now" click never drive
// the browser at the same time.
export function isLocked() {
  if (!existsSync(LOCK_PATH)) return false;
  const pid = Number(readFileSync(LOCK_PATH, 'utf8'));
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
}

export function acquireLock() {
  if (isLocked()) return false;
  writeFileSync(LOCK_PATH, String(process.pid));
  return true;
}

export function releaseLock() {
  if (existsSync(LOCK_PATH)) unlinkSync(LOCK_PATH);
}
