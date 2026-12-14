#!/usr/bin/env node
import { createHash } from 'node:crypto';
import { closeSync, constants, existsSync, fstatSync, lstatSync, openSync, readFileSync, readSync, realpathSync, renameSync, writeSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const MAX_BYTES = 65536;
const HERE = dirname(fileURLToPath(import.meta.url));
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const TURN = /^[A-Za-z0-9._:-]{1,128}$/;
const EVENTS = ['Stop', 'UserPromptSubmit'];

export function readCapped(fd) {
  const buf = Buffer.alloc(MAX_BYTES + 1);
  let n = 0;
  for (;;) {
    const r = readSync(fd, buf, n, buf.length - n, null);
    if (r === 0) return buf.subarray(0, n).toString('utf8');
    n += r;
    if (n > MAX_BYTES) return null;
  }
}

function readRegular(path) {
  let fd;
  try {
    fd = openSync(path, constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK);
  } catch {
    return null;
  }
  try {
    const st = fstatSync(fd);
    if (!st.isFile() || st.size > MAX_BYTES) return null;
    const text = readCapped(fd);
    return text === null ? null : { text, mtimeMs: st.mtimeMs, ctimeMs: st.ctimeMs };
  } finally {
    closeSync(fd);
  }
}

function repoRoot(cwd) {
  let d = cwd;
  for (let i = 0; i < 64; i++) {
    if (existsSync(join(d, '.git'))) return d;
    const up = dirname(d);
    if (up === d) return null;
    d = up;
  }
  return null;
}

const realDir = (p) => { try { const s = lstatSync(p); return s.isDirectory() && !s.isSymbolicLink(); } catch { return false; } };

export function stateDir(input) {
  if (!input || typeof input.session_id !== 'string' || !UUID.test(input.session_id) || typeof input.cwd !== 'string' || !input.cwd.startsWith('/')) return null;
  const root = repoRoot(input.cwd);
  if (!root || !realDir(join(root, '.context')) || !realDir(join(root, '.context', 'finish-line'))) return null;
  return join(root, '.context', 'finish-line');
}

export function stateFile(input) {
  const dir = stateDir(input);
  return dir && join(dir, `${input.session_id}.json`);
}

export function pinned(pin) {
  if (typeof pin !== 'string') return false;
  const want = pin.split('.');
  return want.length === 2 && ['decide.mjs', 'stop-hook.mjs'].every((f, i) => {
    try { return createHash('sha256').update(readFileSync(join(HERE, f))).digest('hex') === want[i]; } catch { return false; }
  });
}

function markTurn(input, dir) {
  const final = join(dir, `${input.session_id}.turn.json`);
  const tmp = `${final}.${process.pid}.tmp`;
  const fd = openSync(tmp, constants.O_WRONLY | constants.O_CREAT | constants.O_EXCL | constants.O_NOFOLLOW, 0o600);
  try { writeSync(fd, JSON.stringify({ v: 1, turn: input.turn_id }) + '\n'); } finally { closeSync(fd); }
  renameSync(tmp, final);
}

export async function run(raw, pin, now = Date.now()) {
  let none = {};
  try {
    if (typeof raw !== 'string') return none;
    const input = JSON.parse(raw);
    if (input === null || typeof input !== 'object' || !EVENTS.includes(input.hook_event_name)) return none;
    if (input.hook_event_name === 'UserPromptSubmit') none = null;
    else if (input.stop_hook_active !== false) return none;
    if (typeof input.turn_id !== 'string' || !TURN.test(input.turn_id)) return none;
    const dir = stateDir(input);
    if (!dir || !pinned(pin)) return none;
    if (none === null) { markTurn(input, dir); return none; }
    const state = readRegular(join(dir, `${input.session_id}.json`));
    if (!state) return none;
    const marker = readRegular(join(dir, `${input.session_id}.turn.json`));
    const turn = marker && JSON.parse(marker.text).turn;
    const { decide } = await import('./decide.mjs');
    const d = decide(input, JSON.parse(state.text), { now, turn, fresh: !!marker && state.mtimeMs > marker.mtimeMs && state.ctimeMs > marker.ctimeMs && state.mtimeMs <= now });
    return d.stop ? {} : { decision: 'block', reason: d.reason };
  } catch {
    return none;
  }
}

const main = () => { try { return import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href; } catch { return false; } };

if (main()) {
  let raw = null;
  try { raw = readCapped(0); } catch { raw = null; }
  const i = process.argv.indexOf('--pin');
  const out = await run(raw, i > 1 ? process.argv[i + 1] : undefined);
  if (out !== null) process.stdout.write(JSON.stringify(out) + '\n');
  process.exitCode = 0;
}
