#!/usr/bin/env node
'use strict';

// Keeps the AI instructions honest. `npm test` runs it first.
//   1. AGENTS.md + CLAUDE.md, the part loaded in every session, stays small
//   2. every path a rule or skill or page names exists, and rule globs match files
//   3. every code name the instructions mention still exists in the code
// A failure means an instruction went stale: fix the instruction, or the code.

const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const MAX_LINES = 200, MAX_BYTES = 16000, MAX_PAGE_BYTES = 16000;
const bad = [];
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const list = (dir, re) => fs.existsSync(path.join(ROOT, dir))
  ? fs.readdirSync(path.join(ROOT, dir), { recursive: true }).map(f => dir + '/' + String(f).split(path.sep).join('/')).filter(f => re.test(f)) : [];

const core = ['AGENTS.md', 'CLAUDE.md'];
const pages = list('docs/design', /\.md$/);
const rules = list('.claude/rules', /\.md$/);
const skills = list('.claude/skills', /SKILL\.md$/);
const docs = [...core, ...pages, ...rules, ...skills, 'laststar/CLAUDE.md'];

const coreText = core.map(read).join('\n');
if (coreText.split('\n').length > MAX_LINES) bad.push(`AGENTS.md + CLAUDE.md are over ${MAX_LINES} lines; move detail to docs/design/`);
if (Buffer.byteLength(coreText) > MAX_BYTES) bad.push(`AGENTS.md + CLAUDE.md are over ${MAX_BYTES} bytes; move detail to docs/design/`);
for (const f of pages) {
  if (fs.statSync(path.join(ROOT, f)).size > MAX_PAGE_BYTES) bad.push(`${f} is over ${MAX_PAGE_BYTES} bytes; split it or trim history`);
  if (!coreText.includes(f)) bad.push(`${f} is not listed in AGENTS.md`);
}

// rule globs match tracked files
const git = spawnSync('git', ['ls-files', '--cached', '--others', '--exclude-standard'], { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 26 });
const files = (git.stdout || '').split('\n').filter(Boolean);
if (!files.length) bad.push('git ls-files returned nothing, so rule paths could not be checked');
const toRe = g => new RegExp('^' + g.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*\*/g, '\0').replace(/\*/g, '[^/]*').replace(/\0/g, '.*') + '$');
for (const f of rules) {
  const globs = ((read(f).match(/^---\n([\s\S]*?)\n---/) || [])[1] || '').match(/"([^"]+)"/g) || [];
  if (!globs.length) bad.push(`${f} has no paths, so it would load in every session`);
  for (const g of globs.map(s => s.slice(1, -1))) if (!files.some(x => toRe(g).test(x))) bad.push(`${f}: "${g}" matches no file`);
}
for (const f of skills) if (!/^---\nname: [a-z-]+\ndescription: .+/.test(read(f))) bad.push(`${f} needs a name and a description`);

// names in backticks: file paths must exist, code names must appear in the source
const code = [...list('js', /\.js$/), ...list('tools', /\.(js|py)$/).filter(f => f !== 'tools/check-agent-config.js'),
  ...list('laststar', /\.(js|py|html)$/), 'test.html', 'index.html', 'package.json', 'docs/archive/README.md'].map(read).join('\n');
const LOCAL = /^(dist-aetherfall|\.gate|serve\.js|main$)/;  // made at run time
let names = 0;
for (const f of docs) {
  for (const [, tick] of read(f).replace(/```[\s\S]*?```/g, '').matchAll(/`([^`\n]+)`/g)) {
    const t = tick.trim();
    if (/^(\.claude|docs|js|tools|art|laststar)\/[\w./-]+$/.test(t)) {
      const at = [t, path.join(path.dirname(f), t)].some(p => fs.existsSync(path.join(ROOT, p)) || files.some(x => x.startsWith(p)));
      if (!at && !LOCAL.test(t)) bad.push(`${f}: ${t} does not exist`);
    } else {
      const m = t.match(/^(?:window\.|G\.|SKIN\.|SETTINGS\.|meta\.|br\.|boss\.|flight\.|SFX\.)?([A-Za-z_]\w{4,})(?:\(.*\))?$/);
      if (m && /[A-Z_]/.test(m[1])) { names++; if (!new RegExp('\\b' + m[1] + '\\b').test(code)) bad.push(`${f}: ${t} is not in the code`); }
    }
  }
}

if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
console.log(`${docs.length} files · ${names} code names · always loaded: ${coreText.split('\n').length} lines, ${(Buffer.byteLength(coreText) / 1024).toFixed(1)} KB`);
