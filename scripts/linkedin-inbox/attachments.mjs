#!/usr/bin/env node
// Attachment library for LinkedIn replies: scripts/linkedin-inbox/attachments/
// (gitignored). Files are added from the approval page (or dropped in the
// folder) and referenced from a thread by bare file name only, never a path.
import { existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const ATTACH_DIR = path.join(__dirname, 'attachments');
export const MAX_FILE_BYTES = 10 * 1024 * 1024;
export const MAX_FILES_PER_REPLY = 3;
const ALLOWED_EXT = new Set(['.pdf', '.doc', '.docx', '.png', '.jpg', '.jpeg']);
export const IMAGE_EXT = new Set(['.png', '.jpg', '.jpeg']);

// Accepts only a plain file name with an allowed extension: no directories,
// no dotfiles, no traversal.
export function safeName(name) {
  if (typeof name !== 'string') return null;
  const base = path.basename(name.normalize('NFC')).replace(/[^\w.\- ()]/g, '_').trim();
  if (!base || base.startsWith('.') || base !== name.replace(/[^\w.\- ()]/g, '_').trim()) return null;
  if (!ALLOWED_EXT.has(path.extname(base).toLowerCase())) return null;
  return base.slice(0, 120);
}

export function listAttachments() {
  if (!existsSync(ATTACH_DIR)) return [];
  return readdirSync(ATTACH_DIR)
    .filter((n) => safeName(n) === n)
    .map((name) => {
      const { size, mtime } = statSync(path.join(ATTACH_DIR, name));
      return { name, size, addedAt: mtime.toISOString() };
    })
    .filter((f) => f.size <= MAX_FILE_BYTES)
    .sort((a, b) => b.addedAt.localeCompare(a.addedAt));
}

export function resolveAttachment(name) {
  const safe = safeName(name);
  if (!safe || safe !== name) return null;
  const full = path.join(ATTACH_DIR, safe);
  return existsSync(full) && statSync(full).size <= MAX_FILE_BYTES ? full : null;
}

export function saveAttachment(name, buffer) {
  const safe = safeName(name);
  if (!safe) throw new Error('file must be a PDF, DOC/DOCX, PNG, or JPG');
  if (!buffer.length || buffer.length > MAX_FILE_BYTES) {
    throw new Error('file must be between 1 byte and 10 MB');
  }
  mkdirSync(ATTACH_DIR, { recursive: true, mode: 0o700 });
  writeFileSync(path.join(ATTACH_DIR, safe), buffer, { mode: 0o600 });
  return safe;
}
