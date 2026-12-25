#!/usr/bin/env node
'use strict';

// ============================================================
//  AETHERFALL DISTRIBUTION BUILDER
//  Assembles the pokemon-free public game into dist-aetherfall/:
//    - js/ minus the pokemon world: pokeworld.js becomes a tiny stub that
//      seeds only engine-neutral skin defaults; skin.js loses the pokemon
//      registry entry ([POKEMON-SKIN-START/END] markers)
//    - zero pokemon assets (assets/fonts ships, assets/sprites does not)
//    - art/aetherfall-production/sprites/final (base + radiant WebP exports)
//    - art/aetherfall-production/sprites/preview (high-res setup portraits)
//    - art/aetherfall-production/weapons/final (relics + ship fittings)
//    - pokemon-termed COMMENT lines dropped; pokemon-flavored DATA strings
//      in audio.js/config.js mapped to AETHERFALL equivalents
//  Internal identifiers and storage keys (br.poke, pkbrk-*, mewVmax flag)
//  are engine vocabulary and ship unchanged — they are not user-visible
//  and renaming them would fork the runtime from the main repo.
//
//  Run:  npm run build-dist   (or node tools/build-aetherfall-dist.js)
//  The output directory is a complete static site — point any static host
//  (GitHub Pages) at it.
// ============================================================

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const root = path.join(__dirname, '..');
const out = path.join(root, 'dist-aetherfall');

// ONE BUILD AT A TIME (2026-12-11). This tool wipes and rewrites `out`, and
// the end-of-turn gate runs it too: two overlapping builds each delete the
// folder the other is writing. That once produced a dist with no art, which
// was then committed and pushed. A second build now fails fast and leaves
// the first alone; a lock older than three minutes is treated as stale.
const LOCK = path.join(root, '.dist-build.lock');
(function takeBuildLock() {
  try {
    if (Date.now() - fs.statSync(LOCK).mtimeMs < 180000) {
      console.error('build-aetherfall-dist: another build is running (' + path.basename(LOCK) + '). Wait for it to finish, then run again.');
      process.exit(3);
    }
    fs.rmSync(LOCK, { force: true });
  } catch (e) { /* no lock: the normal case */ }
  try { fs.writeFileSync(LOCK, String(process.pid), { flag: 'wx' }); }
  catch (e) { console.error('build-aetherfall-dist: another build just started. Run again when it finishes.'); process.exit(3); }
  process.on('exit', () => { try { fs.rmSync(LOCK, { force: true }); } catch (e) { /* best effort */ } });
})();

// pokemon-term detector for the comment scrub + the final report
const TERM = /\bpok[eé]|pikachu|raichu|mewtwo|\bmew\b|kanto|johto|hoenn|sinnoh|unova|kalos|alola|galar|paldea|nintendo|game\s?freak|charizard|charmander|togepi|porygon|dratini|machop|gastly|magnemite|lumiose/i;
// residue report: only STRONG franchise terms (identifiers like br.poke and
// the 'pokeball' glyph key are engine vocabulary and ship intentionally)
const STRONG = /pok[eé]mon|pok[eé]dex|poké|pikachu|raichu|mewtwo|\bmew\b|kanto|johto|hoenn|sinnoh|unova|kalos|alola|galar|paldea|nintendo|lumiose|charizard|charmander|togepi|dratini|machop|gastly|magnemite/i;

// the nine music-table region labels → the nine AETHERFALL realm tags
const AUDIO_SWAPS = [
  ["region: 'KANTO'", "region: 'MARCHES'"],
  ["region: 'JOHTO'", "region: 'REACHES'"],
  ["region: 'HOENN'", "region: 'DROWNED COAST'"],
  ["region: 'SINNOH'", "region: 'FORGEHEART'"],
  ["region: 'UNOVA'", "region: 'NEON DOMINION'"],
  ["region: 'KALOS'", "region: 'GLASS COURTS'"],
  ["region: 'ALOLA'", "region: 'LEY ATOLLS'"],
  ["region: 'GALAR'", "region: 'WAR CRADLE'"],
  ["region: 'PALDEA'", "region: 'SUNDERED CRADLE'"],
  ["'LUMIOSE PROMENADE'", "'CITYGLASS PROMENADE'"],
];

// config.js parses before any skin exists, so its MODES literal carries the
// pokemon-flavored defaults (aetherfall patches them at load). The dist has
// no pokemon skin to describe — ship the neutral/aetherfall wording.
const CONFIG_SWAPS = [
  ["desc: 'POKÉMON FLIGHT SHOOTER'", "desc: 'AETHERKIN FLIGHT SHOOTER'"],
  ["'PILOT A POKÉMON · DODGE ENEMY FIRE'", "'PILOT A VESSEL · DODGE ENEMY FIRE'"],
  ["'Keep the rally alive, crack Pokémon walls,'", "'Keep the rally alive, crack aether walls,'"],
  ["skin: 'pokemon'", "skin: 'aetherfall'"],
];

// engine literals whose RUNTIME values are already skin-patched for
// aetherfall — the dist ships the aetherfall wording as the base so no
// franchise string exists in the files at all. (AFT-007 made the bond
// tier copy skin-neutral RELIC wording, so the old three swaps are gone.)
const DATA_SWAPS = [];
const INPUT_SWAPS = [
  ["(SKIN.secret.riftName || 'KANTO RIFT')", "(SKIN.secret.riftName || 'RIFT')"],
];
const UPDATE_SWAPS = [
  ["SKIN.secret.missWarn || 'MISS ANY PIECE AND KANTO KEEPS ITS NORMAL MEW FINALE'", "SKIN.secret.missWarn || 'MISS ANY PIECE AND THE NORMAL FINALE REMAINS'"],
];
const RENDER_SWAPS = [
  ["(SKIN.secret.homeRegion || 'KANTO')", "(SKIN.secret.homeRegion || 'HOME')"],
  ["|| 'POKÉMON')", "|| 'UNKNOWN')"],
  ["SKIN.secret.conquered || 'KANTO RIFT · CONQUERED'", "SKIN.secret.conquered || 'RIFT · CONQUERED'"],
];

// ---- the stub's KIT TABLES ----
// aetherfall.js builds its boss kits as same-slot clones of the legacy
// world's MECHANICS tables (Object.assign({}, KIT[srcId], {name: ...})).
// The dist has no pokeworld, so we EVALUATE the real modules in a vm and
// serialize exactly the tables aetherfall consumes — with every franchise
// `name` field stripped (aetherfall overrides them all).
function harvestKitTables() {
  const vm = require('vm');
  const noopCtx2d = new Proxy({}, { get: () => () => ({ addColorStop() {} }) });
  const el = () => ({ getContext: () => noopCtx2d, style: {}, width: 0, height: 0,
    getBoundingClientRect: () => ({ width: 0, height: 0 }), addEventListener() {} });
  const ctx = {
    console, URLSearchParams, Set, Map,
    window: {}, location: { search: '', pathname: '/', href: '' },
    navigator: { vibrate: null },
    document: { createElement: el, getElementById: el, fonts: { load() {} }, addEventListener() {}, title: '' },
    localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    Image: class { constructor() { this.onload = null; } set src(v) {} get src() { return ''; } },
    matchMedia: () => ({ matches: false }),
    addEventListener() {}, performance: { now: () => 0 },
  };
  ctx.window = ctx;
  vm.createContext(ctx);
  const src = ['setup.js', 'config.js', 'skin.js', 'data.js', 'pokeworld.js']
    .map(f => fs.readFileSync(path.join(root, 'js', f), 'utf8')).join('\n;\n');
  const tail = `;({ BOSS_ABILITIES, BOSS_CHANNELS, BOSS_STYLE, BOSS_PROJECTILE_KIND,
    MYTHIC_ABILITIES, MYTHIC_ENTRANCE_STYLES, MYTHIC_BATTLE_STYLES,
    LEGENDARY_ENTRANCE_STYLES, MOTION_BY_ID,
    STAGE_OBJECTIVE_SETS: { '0:0': STAGE_OBJECTIVE_SETS['0:0'], '0:1': STAGE_OBJECTIVE_SETS['0:1'], '0:2': STAGE_OBJECTIVE_SETS['0:2'] } })`;
  const t = vm.runInContext(src + tail, ctx, { filename: 'harvest.js' });
  // strip the franchise name fields aetherfall always overrides
  const stripNames = o => { for (const v of Object.values(o)) if (v && typeof v === 'object' && 'name' in v) delete v.name; return o; };
  stripNames(t.BOSS_ABILITIES); stripNames(t.BOSS_CHANNELS); stripNames(t.MYTHIC_ABILITIES);
  // aetherfall overrides every name/desc in the '0:0' and '0:2' objective
  // sets (its own authored copy) — ship those fields blank; '0:1' is neutral
  for (const k of ['0:0', '0:2']) for (const o of t.STAGE_OBJECTIVE_SETS[k]) { o.name = ''; o.desc = ''; }
  return t;
}

// JS serializer that keeps check-functions as source (they are closure-free)
function ser(v) {
  if (typeof v === 'function') return v.toString();
  if (Array.isArray(v)) return '[' + v.map(ser).join(', ') + ']';
  if (v && typeof v === 'object') {
    return '{ ' + Object.entries(v).map(([k, x]) =>
      (/^[A-Za-z_$][\w$]*$/.test(k) ? k : JSON.stringify(k)) + ': ' + ser(x)).join(', ') + ' }';
  }
  return JSON.stringify(v);
}

function buildStub() {
  const t = harvestKitTables();
  const lines = Object.entries(t).map(([k, v]) => 'const ' + k + ' = ' + ser(v) + ';');
  return `'use strict';
// ============================================================
//  AETHERFALL DISTRIBUTION — generated stub (build-aetherfall-dist.js).
//  The legacy WAVEBREAKER world does not ship. This file provides:
//   1. the engine-neutral skin defaults the registry expects, and
//   2. the slot-keyed MECHANICS tables aetherfall.js clones its boss
//      kits from (numbers, patterns, params — name fields stripped;
//      aetherfall supplies every name itself).
// ============================================================
` + lines.join('\n') + `
assembleSkins({
  typeClusters: TYPE_CLUSTERS,
  stageNames: STAGE_NAMES,
  sprite: getSprite,
  sentinelEntranceStyles: SENTINEL_ENTRANCE_STYLES,
});
`;
}


function rmrf(p) { fs.rmSync(p, { recursive: true, force: true }); }
function mkdirp(p) { fs.mkdirSync(p, { recursive: true }); }
function copy(src, dst) { mkdirp(path.dirname(dst)); fs.copyFileSync(src, dst); }

// AFT-011: encode directly from the production pipeline's validated masters
// during packaging. We never recompress files from dist/, and we keep the
// editable/source checkout PNG-based so art review and regeneration remain
// lossless. q90 + alpha_q100 measured materially smaller across combat,
// preview, reveal and weapon samples without weakening transparent edges.
const CWEBP = [process.env.CWEBP, '/opt/homebrew/bin/cwebp', '/usr/local/bin/cwebp', 'cwebp']
  .find(p => p && (p === 'cwebp' || fs.existsSync(p)));
function encodeWebp(src, dst) {
  mkdirp(path.dirname(dst));
  try {
    // Method 4 keeps the release gate practical while retaining nearly all
    // of method 6's compression win on these small transparent assets.
    execFileSync(CWEBP, ['-quiet', '-q', '90', '-alpha_q', '100', '-m', '4', '-mt', src, '-o', dst]);
  } catch (e) {
    throw new Error('WebP packaging requires cwebp (set CWEBP=/path/to/cwebp): ' + e.message);
  }
}

// drop full-line comments (// or block-comment continuation lines) that carry
// pokemon terms; leave code lines and inline trailing comments untouched so
// nothing structural can break. node --check validates every result below.
function scrubComments(src) {
  return src.split('\n').filter(line => {
    const t = line.trim();
    const isComment = t.startsWith('//') || t.startsWith('*') || t.startsWith('/*');
    return !(isComment && TERM.test(t));
  }).join('\n');
}

// after the full-line pass: strip TRAILING // comments that carry terms.
// Only cuts when the '//' follows whitespace (protects http://) and no
// quote or backtick appears from the cut onward (protects string content).
function scrubTrailing(src) {
  return src.split('\n').map(line => {
    const i = line.lastIndexOf('//');
    if (i <= 0) return line;
    const tail = line.slice(i);
    if (!TERM.test(tail)) return line;
    if (!/\s/.test(line[i - 1])) return line;
    if (/["'`]/.test(tail)) return line;
    return line.slice(0, i).replace(/\s+$/, '');
  }).join('\n');
}

function applySwaps(src, swaps, label) {
  for (const [from, to] of swaps) {
    if (!src.includes(from)) throw new Error(label + ': expected literal not found: ' + from);
    src = src.split(from).join(to);
  }
  return src;
}

function stripMarkedBlock(src, startMark, endMark, label) {
  const a = src.indexOf(startMark), b = src.indexOf(endMark);
  if (a < 0 || b < 0 || b < a) throw new Error(label + ': markers missing');
  const lineStart = src.lastIndexOf('\n', a) + 1;
  const lineEnd = src.indexOf('\n', b) + 1;
  return src.slice(0, lineStart) + src.slice(lineEnd);
}

// ---- build ----
// dist-aetherfall/ doubles as the checkout of the public aetherfall repo:
// clear everything EXCEPT .git (so a rebuild is a clean commit, not a re-init)
// and thunder-pass/, a separate game that lives only in that repo
const KEEP = ['.git', 'thunder-pass'];
if (fs.existsSync(out)) {
  for (const e of fs.readdirSync(out)) if (!KEEP.includes(e)) rmrf(path.join(out, e));
} else mkdirp(out);

// 1) js/ — every module, transformed
const jsDir = path.join(root, 'js');
for (const f of fs.readdirSync(jsDir).filter(f => f.endsWith('.js'))) {
  let src = fs.readFileSync(path.join(jsDir, f), 'utf8');
  if (f === 'pokeworld.js') { src = buildStub(); }
  else {
    if (f === 'skin.js') src = stripMarkedBlock(src, '// [POKEMON-SKIN-START]', '// [POKEMON-SKIN-END]', 'skin.js');
    if (f === 'audio.js') src = applySwaps(src, AUDIO_SWAPS, 'audio.js');
    if (f === 'config.js') src = applySwaps(src, CONFIG_SWAPS, 'config.js');
    if (f === 'data.js') src = applySwaps(src, DATA_SWAPS, 'data.js');
    if (f === 'input.js') src = applySwaps(stripMarkedBlock(src, '// [POKEMON-EGG-START]', '// [POKEMON-EGG-END]', 'input.js egg'), INPUT_SWAPS, 'input.js');
    if (f === 'update.js') src = applySwaps(src, UPDATE_SWAPS, 'update.js');
    if (f === 'render.js') src = applySwaps(src, RENDER_SWAPS, 'render.js');
    src = scrubTrailing(scrubComments(src));
  }
  // Runtime URL tables still point at the reviewable PNG masters in the
  // workshop. The standalone package serves their build-time WebP exports.
  src = src.replace(/(art\/aetherfall-production\/(?:sprites|weapons)\/(?:final|preview|reveal)\/[^'"\s]+)\.png/g, '$1.webp');
  if (f === 'aetherfall.js') src = src.replace(/(afw-[a-z-]+)\.png/g, '$1.webp');
  mkdirp(path.join(out, 'js'));
  fs.writeFileSync(path.join(out, 'js', f), src);
}

// 2) index.html — retitle; script list is unchanged (the stub keeps the name)
{
  let html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  html = html.replace(/<title>[^<]*<\/title>/, '<title>AETHERFALL</title>');
  // AFT-015: the dist carries its own app name + description in the head
  html = html.replace(/(<meta name="apple-mobile-web-app-title" content=")[^"]*(")/, '$1Aetherfall$2');
  html = html.replace(/(<meta name="description" content=")[^"]*(")/,
    '$1AETHERFALL: a magitech arcade campaign across nine realms. Install it to play fullscreen and offline.$2');
  // THE FRONT PAGE IS LAST STAR (owner, 2026-12-23). The plain address leaves for
  // it before anything loads; a link that names an edition (?skin=, ?skins) or
  // carries one of this page's own switches stays here. The path test stops a
  // loop if the service worker ever answers a laststar/ URL with this page.
  const front = `<script>if (!/[?&](skins?|dev|sw|touch|fps|fps120|pace|tips|motion|prove|zones|still|plainSky)\\b/.test(location.search) && !/\\/laststar\\//.test(location.pathname)) location.replace('laststar/index.html');</script>`;
  if (!html.includes('<meta charset="UTF-8">')) throw new Error('index.html: no place for the front-page redirect');
  html = html.replace('<meta charset="UTF-8">', m => m + '\n' + front);
  fs.writeFileSync(path.join(out, 'index.html'), html);
}

// 3) fonts only — the pokemon sprite PNGs never ship
copy(path.join(root, 'assets', 'fonts', 'orbitron.woff2'),
  path.join(out, 'assets', 'fonts', 'orbitron.woff2'));

// 4) the production art, encoded from the validated pipeline masters
const finalDir = path.join(root, 'art', 'aetherfall-production', 'sprites', 'final');
let artN = 0;
for (const f of fs.readdirSync(finalDir).filter(f => f.endsWith('.png'))) {
  encodeWebp(path.join(finalDir, f), path.join(out, 'art', 'aetherfall-production', 'sprites', 'final', f.replace(/\.png$/, '.webp')));
  artN++;
}
// high-res vessel previews (optional — the finals cover any gap)
const previewDir = path.join(root, 'art', 'aetherfall-production', 'sprites', 'preview');
let previewN = 0;
try {
  for (const f of fs.readdirSync(previewDir).filter(f => f.endsWith('.png'))) {
    encodeWebp(path.join(previewDir, f), path.join(out, 'art', 'aetherfall-production', 'sprites', 'preview', f.replace(/\.png$/, '.webp')));
    previewN++;
  }
} catch (e) { /* no preview pass in this checkout */ }
// 512px boss-reveal portraits (AFT-002; optional — the finals cover any gap)
const revealDir = path.join(root, 'art', 'aetherfall-production', 'sprites', 'reveal');
let revealN = 0;
try {
  for (const f of fs.readdirSync(revealDir).filter(f => f.endsWith('.png'))) {
    encodeWebp(path.join(revealDir, f), path.join(out, 'art', 'aetherfall-production', 'sprites', 'reveal', f.replace(/\.png$/, '.webp')));
    revealN++;
  }
} catch (e) { /* no reveal pass in this checkout */ }
const weaponDir = path.join(root, 'art', 'aetherfall-production', 'weapons', 'final');
let weaponN = 0;
for (const f of fs.readdirSync(weaponDir).filter(f => f.endsWith('.png'))) {
  encodeWebp(path.join(weaponDir, f), path.join(out, 'art', 'aetherfall-production', 'weapons', 'final', f.replace(/\.png$/, '.webp')));
  weaponN++;
}

// Illustrated backgrounds ship exactly as tested in the workshop.
for (const art of require('../js/realms')) {
  for (const file of [art.file,art.wide]) copy(path.join(root,file),path.join(out,file));
}

// LAST STAR is its own small game in its own folder: it ships as it is, minus
// its tools and notes. It is the public front page, so it is precached too.
for (const f of fs.readdirSync(path.join(root, 'laststar'), { recursive: true }).map(String)) {
  const from = path.join(root, 'laststar', f);
  if (/^tools|\.md$/.test(f) || !fs.statSync(from).isFile()) continue;
  copy(from, path.join(out, 'laststar', f));
}

// 4b) AFT-015 — installable + offline: dist manifest, icons, and the service
// worker with a generated precache list (shell + every WebP) so one online
// visit makes the whole game playable offline.
{
  const man = JSON.parse(fs.readFileSync(path.join(root, 'manifest.webmanifest'), 'utf8'));
  man.name = 'AETHERFALL'; man.short_name = 'Aetherfall';
  man.description = 'A magitech arcade campaign across nine realms: brick-breaker, wall shooter, and flight shooter.';
  fs.writeFileSync(path.join(out, 'manifest.webmanifest'), JSON.stringify(man, null, 2) + '\n');
  for (const f of fs.readdirSync(path.join(root, 'assets', 'icons')).filter(f => f.endsWith('.png'))) {
    copy(path.join(root, 'assets', 'icons', f), path.join(out, 'assets', 'icons', f));
  }
  const rel = d => fs.readdirSync(d, { recursive: true }).map(f => String(f).split(path.sep).join('/'))
    .filter(f => fs.statSync(path.join(d, f)).isFile());
  const shell = ['index.html', 'manifest.webmanifest', 'assets/fonts/orbitron.woff2']
    .concat(rel(path.join(out, 'js')).map(f => 'js/' + f))
    .concat(rel(path.join(out, 'assets', 'icons')).map(f => 'assets/icons/' + f))
    .concat(rel(path.join(out, 'laststar')).filter(f => !f.endsWith('.webp')).map(f => 'laststar/' + f));
  const artFiles = rel(path.join(out, 'art')).filter(f => f.endsWith('.webp')).map(f => 'art/' + f).sort()
    .concat(rel(path.join(out, 'laststar')).filter(f => f.endsWith('.webp')).map(f => 'laststar/' + f).sort());
  const hash = require('crypto').createHash('sha1');
  for (const f of shell.concat(artFiles)) hash.update(fs.readFileSync(path.join(out, f)));
  let sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
  sw = sw.replace("const VERSION = 'wb-dev';", "const VERSION = 'af-" + hash.digest('hex').slice(0, 10) + "';")
    .replace('const PRECACHE = [];', 'const PRECACHE = ' + JSON.stringify(shell.concat(artFiles)) + ';');
  if (!/const PRECACHE = \[".+/.test(sw)) throw new Error('sw.js precache injection failed');
  fs.writeFileSync(path.join(out, 'sw.js'), sw);
  console.log('PWA: ' + shell.length + ' shell files + ' + artFiles.length + ' WebP precache entries');
}

// 5) server + repo scaffolding
copy(path.join(root, 'serve.js'), path.join(out, 'serve.js'));
fs.writeFileSync(path.join(out, 'package.json'), JSON.stringify({
  name: 'aetherfall', version: '1.0.0', private: true,
  description: 'AETHERFALL — a magitech arcade campaign: brick-breaker, wall shooter, and flight shooter across nine realms.',
  scripts: { serve: 'node serve.js' },
}, null, 2) + '\n');
fs.writeFileSync(path.join(out, '.nojekyll'), '');
fs.writeFileSync(path.join(out, '.gitignore'), 'node_modules/\n');
// The build wipes hand-added files, so it writes the notice for AI tools itself.
fs.writeFileSync(path.join(out, 'AGENTS.md'), `# This repository is built output

Everything here except \`thunder-pass/\` is generated by \`npm run build-dist\` in the workshop,
https://github.com/CrawlerKarl/pokemon-brick. The next release overwrites any hand edit, so make
changes there and read its AGENTS.md first. \`thunder-pass/\` is a separate game and is edited here.

Pushing \`main\` publishes the public site. Do it only when Karl has asked for it.
`);
fs.writeFileSync(path.join(out, 'README.md'), `# AETHERFALL

Long ago one power split into MAGIC and TECH. Cross nine realms — the old
magic world, the tech ascendancy, and the convergence — to heal the
Sundering. Choose one of 18 classes across three disciplines
(MAGIC / TECH / MAGITECH), swear yourself to the LIGHT or the DARK, and
fight through a 27-stage campaign in three arcade games that share one
engine:

- **STARFIGHTER** — the flagship flight shooter: your vessel IS the pilot.
- **BREAKER** — a calm, pure brick-breaker. The ball is the only weapon.
- **BLASTER** — ball-less wall clearing with a piercing charge shot.

The plain address opens **LAST STAR**, a separate game in \`laststar/\`. Its
"Other games" button leads to the rest; AETHERFALL itself is at
\`?skin=aetherfall\`.

Finished a realm or nine? **SOVEREIGN RUSH** (in the Trial picker) strings
all nine realm finales into one timed run and keeps your best time.

Every creature, vessel, sentinel, sovereign, weapon relic, missile, and ship
fitting ships hand-finished WebP art in the same Relicforge style, with true
prismatic RADIANT vessel forms. 100% vanilla JS + Canvas — no build step, no
dependencies, no network calls.

## Playing comfortably

Built for phones first. **Settings → ACCESS** carries text size, background
dimming, projectile outline strength, colorblind-safe threat colours,
tap-toggle charge (no sustained hold), easier charge timing, and visual
equivalents for key audio cues. **Settings → TOUCH** covers button size and
opacity, follow speed, left-handed mirroring, and haptics. Every
accessibility option is off by default and changes nothing until you reach
for it. If the frame rate ever struggles on an older phone, set **EFFECTS
QUALITY** to AUTO (the default, which adapts on its own) or pin MINIMAL.

## Install it — it plays offline

AETHERFALL is an installable web app. On a phone, open the site and choose
**Add to Home Screen** (Safari: Share → Add to Home Screen; Chrome: ⋮ →
Install app). It then launches fullscreen from its own icon, and after one
online visit the whole game — every realm's art included — is cached, so it
plays with no connection at all. Updates arrive on their own the next time
you open it online. Your saves stay in your browser; **Settings → SAVE** can
export a backup file at any time.

## Running locally

\`\`\`
node serve.js       # → http://localhost:8741
\`\`\`

Any static file server works. The game saves locally in your browser.
`);

// ---- verify ----
let checked = 0;
for (const f of fs.readdirSync(path.join(out, 'js')).filter(f => f.endsWith('.js'))) {
  execFileSync(process.execPath, ['--check', path.join(out, 'js', f)]);
  checked++;
}
// residue report: pokemon terms surviving in shipped text (identifiers and
// storage keys are expected; anything else should be reviewed)
const residue = [];
for (const f of fs.readdirSync(path.join(out, 'js')).filter(f => f.endsWith('.js'))) {
  const lines = fs.readFileSync(path.join(out, 'js', f), 'utf8').split('\n');
  const OK = /SKIN\.id === 'pokemon'|SKINS\.pokemon|isBossOnlyPokemon|c\.skin : 'pokemon'|"kantolegend"/;
  lines.forEach((l, i) => { if (STRONG.test(l) && !OK.test(l)) residue.push(f + ':' + (i + 1) + ': ' + l.trim().slice(0, 90)); });
}
const shippedPng = fs.readdirSync(path.join(out, 'art', 'aetherfall-production', 'sprites', 'final'))
  .filter(f => f.endsWith('.png')).length;
if (shippedPng) throw new Error('AFT-011: standalone art contains ' + shippedPng + ' unexpected PNG files');
console.log('build-aetherfall-dist: ' + checked + ' js modules (all node --check clean), '
  + artN + ' vessel WebPs, ' + previewN + ' preview WebPs, ' + revealN + ' reveal WebPs, ' + weaponN
  + ' weapon/fitting WebPs, fonts, index.html, serve.js → dist-aetherfall/');
console.log(residue.length
  ? 'RESIDUE (' + residue.length + ' lines carry pokemon terms — review):\n  ' + residue.join('\n  ')
  : 'RESIDUE: none — no pokemon terms in any shipped js.');
