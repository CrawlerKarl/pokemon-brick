'use strict';
// Seven worlds stacked inside one another, the eight powers, and their four fusions.
const WORLDS = [
  { name: 'The High Blue', line: 'The song fell out of the sky. You went after it.', giant: 'Orolo, the morning whale', gid: 'whale',
    pal: { deep: '#fff0c4', mid: '#38a6ea', high: '#1a55c4', light: '#fff0d2', amb: '#5a8ad8', rim: '#fff2c4', emis: '#ffd27a', ray: '#fff0c0' }, sky: [5, .26, .07, 0], fog: .0050, bloom: .4, bloomT: .95, rays: .5, vig: .35, cover: .55, ldir: [-.45, .65, -.62], add: .35,
    ink: ['#35205e', '#ff4d76'], shot: ['#ff5a3c', '#ffb02e', '#ff4fa0'], bolt: '#3a0d3f', boltG: '#ff2f6d', bar: ['#2c1c50', '#ff4d76'],
    env: [{ m: 'island', n: 15, r: [15, 42], s: [4.5, 11], zs: 1.2, A: '#5cc23a', B: '#b8744e' }, { m: 'island', n: 14, r: [9, 26], s: [1.2, 3], zs: 1.2, A: '#8bd83e', B: '#c98058' }, { m: 'balloon', n: 7, r: [11, 24], s: [1.8, 3], A: '#ffffff', B: '#ff6b57', up: 1 }],
    clouds: { n: 60, r: [10, 58], s: [8, 24], c: '#ffffff', a: .95 }, streak: ['#ffffff', .35], spin: .035, song: 0 },
  { name: 'The Hanging City', line: 'Nobody here has looked up in years.', giant: 'The Last Train', gid: 'train',
    pal: { deep: '#ff5c94', mid: '#2e1a78', high: '#0e0838', light: '#b9a4ff', amb: '#4a2f9e', rim: '#ff8fd0', emis: '#ffb45a', ray: '#ff7ab0' }, sky: [9, .3, .10, 0], fog: .0070, bloom: .55, bloomT: .9, rays: .35, vig: .6, cover: .12, ldir: [.5, .5, -.7], add: 1,
    ink: ['#1a1038', '#2ff0ff'], shot: ['#ffe14d', '#38f5ff', '#ff5ab8'], bolt: '#12041f', boltG: '#ff3a5e', bar: ['#1a1038', '#ff3a5e'],
    env: [{ m: 'tower', n: 46, r: [17, 34], s: [7, 13], zs: 6.4, A: '#33266e', B: '#8a5cff', q: 1, em: 1 }, { m: 'tower', n: 30, r: [34, 60], s: [10, 20], zs: 5, A: '#2a1f60', B: '#6a4ae0', q: 1, em: .8 }, { m: 'cable', n: 12, r: [9, 12], s: [14, 18], A: '#1a1038', B: '#ffcf6a', em: 1, flat: 1, side: 1 }],
    clouds: { n: 8, r: [12, 50], s: [10, 20], c: '#8a50c0', a: .16 }, streak: ['#7fe9ff', .5], spin: .05, song: 1 },
  { name: 'The Green Well', line: 'Every seed that ever fell is still growing.', giant: 'Mother Moth', gid: 'moth',
    pal: { deep: '#f4ff9e', mid: '#189a5c', high: '#07463f', light: '#f4ffc0', amb: '#1d7a5a', rim: '#e6ff8a', emis: '#d8ff5a', ray: '#eaff9a' }, sky: [6, .34, .06, 0], fog: .0066, bloom: .42, bloomT: .95, rays: .5, vig: .5, cover: .4, ldir: [-.3, .7, -.6], add: .55,
    ink: ['#3a0f3c', '#ff5ac8'], shot: ['#ff7a2f', '#fff06a', '#ff4fa8'], bolt: '#2a0530', boltG: '#ff39a6', bar: ['#4a2a18', '#ff5ac8'],
    env: [{ m: 'trunk', n: 13, r: [15, 23], s: [3.5, 6.5], len: 110, A: '#5b4630', B: '#5fae3a' }, { m: 'leaf', n: 56, r: [11, 26], s: [3.5, 8], A: '#1f8a4a', B: '#b8f04a', face: 1, em: .8 }, { m: 'mushroom', n: 22, r: [12, 24], s: [1.6, 4], A: '#ff6a4a', B: '#fff2cf', em: 1.1, tilt: .8 }],
    clouds: { n: 10, r: [8, 40], s: [8, 18], c: '#e8ffa0', a: .14 }, streak: ['#f7ffb0', .3], motes: 1, spin: .06, song: 2 },
  { name: 'The Drowned Bell', line: 'Under the rain is a sea. Under the sea, a town.', giant: 'Old Eight', gid: 'kraken',
    pal: { deep: '#0a3f9c', mid: '#18b0c8', high: '#c8fff2', light: '#d8fff6', amb: '#1a86b0', rim: '#a8fff0', emis: '#7affe0', ray: '#b8fff4' }, sky: [7, .42, .12, 0], fog: .0082, bloom: .5, bloomT: .9, rays: .25, vig: .5, cover: .3, ldir: [-.2, .5, -.85], add: .7,
    ink: ['#0a1440', '#ff7a5a'], shot: ['#ffd84a', '#ffffff', '#ff7a9e'], bolt: '#060a2a', boltG: '#ff4a4a', bar: ['#12304a', '#ff7a5a'],
    env: [{ m: 'column', n: 26, r: [12, 26], s: [3, 5], len: 16, A: '#5aa7ae', B: '#8fd0c4', tilt: .35 }, { m: 'coral', n: 44, r: [12, 24], s: [5, 11], A: '#e0386e', B: '#ffb04a', em: 1, tilt: .5 }, { m: 'ruin', n: 9, r: [0, 3], s: [15, 19], A: '#3f8c9c', B: '#62aeb2', flat: 1 }],
    clouds: { n: 6, r: [10, 40], s: [10, 20], c: '#a0ffff', a: .12 }, streak: ['#d8ffff', .3], bubbles: 1, spin: .03, song: 3 },
  { name: 'The Engine', line: 'It keeps the worlds turning. It forgot why.', giant: 'The Iron Heart', gid: 'heart',
    pal: { deep: '#ff9a34', mid: '#7e160c', high: '#1c040c', light: '#ffc58a', amb: '#6a1a18', rim: '#ff9a4a', emis: '#ff8a2a', ray: '#ff9a3a' }, sky: [12, .22, .10, 0], fog: .0070, bloom: .5, bloomT: .92, rays: .4, vig: .6, cover: .2, ldir: [.4, .3, -.85], add: .8,
    ink: ['#140a14', '#5affff'], shot: ['#5affff', '#ffffff', '#8a9aff'], bolt: '#120310', boltG: '#ff2a4a', bar: ['#1c1216', '#ffb02e'],
    env: [{ m: 'gear', n: 13, r: [18, 27], s: [8, 15], A: '#4a3238', B: '#a86a3a', em: .7, turn: .5, flat: 1 }, { m: 'gear', n: 5, r: [0, 0], s: [21, 24], A: '#3a262c', B: '#8a5230', em: .55, turn: -.3, flat: 1 }, { m: 'pipe', n: 20, r: [16, 28], s: [3, 6], len: 70, A: '#3c2830', B: '#d08040', em: 1 }, { m: 'ring', n: 9, r: [0, 0], s: [16, 17], A: '#4a3238', B: '#ffb060', em: .7, turn: .4, flat: 1 }],
    clouds: { n: 6, r: [12, 40], s: [9, 16], c: '#ff8040', a: .12 }, streak: ['#ffc060', .8], embers: 1, spin: .02, song: 4 },
  { name: 'The Glass Sky', line: 'All the light that was ever lost ends up here.', giant: 'The Seraph', gid: 'seraph',
    pal: { deep: '#ffe2f2', mid: '#7fa2f6', high: '#e88ae0', light: '#ffffff', amb: '#a8b4f0', rim: '#ffffff', emis: '#ffc0f0', ray: '#ffffff' }, sky: [6, .16, .06, 0], fog: .0062, bloom: .22, bloomT: 1.05, rays: .3, vig: .28, cover: .8, ldir: [.3, .75, -.6], add: .1,
    ink: ['#2a1a6a', '#ff2f8a'], shot: ['#6a2fff', '#ff2f8a', '#00a8d8'], bolt: '#1c0a4a', boltG: '#ff1f5a', bar: ['#3a2a8a', '#ff2f8a'],
    env: [{ m: 'crystal', n: 48, r: [14, 24], s: [3, 7], A: '#6f8cf0', B: '#ff8fdc', sym: 6, out: 1, em: .5 }, { m: 'crystal', n: 36, r: [24, 40], s: [6, 13], A: '#4fb4f0', B: '#b488ff', sym: 6, out: 1, em: .4 }, { m: 'hoop', n: 9, r: [0, 0], s: [13, 15], A: '#ffffff', B: '#ffffff', em: .8, flat: 1 }],
    clouds: { n: 14, r: [14, 50], s: [8, 20], c: '#ffffff', a: .35 }, streak: ['#ffffff', .6], spin: .09, song: 5 },
  { name: 'The Hush', line: 'Listen.', giant: 'The Quiet', gid: 'eclipse',
    pal: { deep: '#000000', mid: '#07070b', high: '#1b1b26', light: '#c8c8d8', amb: '#1a1a22', rim: '#ffffff', emis: '#e8e8ff', ray: '#8888a0' }, sky: [14, .10, .05, .5], fog: .0066, bloom: .5, bloomT: .85, rays: .12, vig: .7, cover: 0, ldir: [-.4, .5, -.75], add: 1,
    ink: ['#050508', '#ffffff'], shot: ['#ff5a5a', '#ffd84a', '#4ad8ff'], bolt: '#000000', boltG: '#ffffff', bar: ['#000000', '#ffffff'],
    env: [{ m: 'monolith', n: 40, r: [14, 26], s: [3, 7], len: 60, A: '#0a0a0e', B: '#0a0a0e', em: 1, out: 1 }, { m: 'monolith', n: 26, r: [28, 52], s: [6, 14], len: 90, A: '#0a0a0e', B: '#0a0a0e', em: .8 }, { m: 'hoop', n: 12, r: [0, 0], s: [11, 13], A: '#ffffff', B: '#ffffff', em: .5, flat: 1 }],
    clouds: { n: 0 }, streak: ['#ffffff', .5], spin: -.04, song: 6 },
];

// Formation scripts. [seconds after the previous, formation, creature, how many, size/options]
// Creatures: bird 1hp · ray 2hp shoots · beetle 4hp shoots spread · dart rams · jelly 2hp · drone 2hp shoots · shard 2hp · ink 2hp
const WAVES = [
  [[[1, 'ring', 'bird', 5], [6, 'vee', 'bird', 6], [6, 'stream', 'bird', 8]],
   [[1, 'overtake', 'bird', 8], [5, 'ring', 'ray', 4], [6, 'stream', 'bird', 10], [2, 'bloom', 'ray', 4]],
   [[1, 'spiral', 'bird', 12], [5, 'cross', 'ray', 5], [4, 'overtake', 'bird', 10], [4, 'ring', 'beetle', 3]]],
  [[[1, 'cross', 'drone', 6], [4, 'cross', 'drone', 6, -1], [4, 'wall', 'drone', 9], [4, 'dive', 'dart', 4]],
   [[1, 'bars', 'x', 5], [2, 'overtake', 'drone', 8], [6, 'helix', 'bird', 12], [4, 'ring', 'beetle', 3]],
   [[1, 'wall', 'drone', 12], [4, 'dive', 'dart', 6], [3, 'stream', 'bird', 14], [4, 'cross', 'beetle', 4]]],
  [[[1, 'spiral', 'bird', 14], [4, 'bloom', 'ray', 6], [4, 'dive', 'dart', 6], [3, 'stream', 'ray', 7]],
   [[1, 'bars', 'x', 6], [1, 'helix', 'bird', 14], [5, 'ring', 'beetle', 5], [3, 'overtake', 'bird', 12]],
   [[1, 'bloom', 'ray', 8], [4, 'spiral', 'bird', 16], [3, 'dive', 'dart', 8], [4, 'wall', 'beetle', 6]]],
  [[[1, 'drift', 'jelly', 7], [5, 'stream', 'ray', 9], [4, 'drift', 'jelly', 8], [3, 'dive', 'dart', 6]],
   [[1, 'overtake', 'ray', 8], [4, 'drift', 'jelly', 10], [3, 'bars', 'x', 6], [4, 'helix', 'bird', 16]],
   [[1, 'bloom', 'jelly', 10], [4, 'cross', 'ray', 8], [3, 'ring', 'beetle', 6], [3, 'stream', 'bird', 16]]],
  [[[1, 'wall', 'drone', 12], [3, 'dive', 'dart', 8], [3, 'ring', 'beetle', 5], [4, 'helix', 'drone', 12]],
   [[1, 'bars', 'x', 8], [2, 'cross', 'drone', 9], [3, 'cross', 'drone', 9, -1], [4, 'spiral', 'drone', 14]],
   [[1, 'overtake', 'drone', 12], [3, 'wall', 'beetle', 8], [4, 'dive', 'dart', 12], [3, 'stream', 'ray', 14]]],
  [[[1, 'bloom', 'shard', 12], [4, 'helix', 'shard', 14], [4, 'dive', 'dart', 10], [3, 'ring', 'beetle', 6]],
   [[1, 'spiral', 'shard', 18], [3, 'bars', 'x', 8], [3, 'overtake', 'bird', 18], [4, 'wall', 'shard', 12]],
   [[1, 'bloom', 'beetle', 8], [4, 'helix', 'shard', 18], [3, 'dive', 'dart', 12], [3, 'stream', 'shard', 18]]],
  [[[1, 'ring', 'inkling', 10], [4, 'spiral', 'inkling', 16], [4, 'dive', 'dart', 12], [3, 'bars', 'x', 6]],
   [[1, 'overtake', 'inkling', 16], [3, 'wall', 'beetle', 9], [4, 'helix', 'inkling', 18], [3, 'bars', 'x', 8]],
   [[1, 'bloom', 'inkling', 18], [3, 'stream', 'ray', 18], [3, 'dive', 'dart', 14], [3, 'ring', 'beetle', 8]]],
];
const FOES = {
  bird: { hp: 1, s: 1.5, pts: 100, fire: 0 }, ray: { hp: 2, s: 1.7, pts: 220, fire: 8 }, beetle: { hp: 4, s: 1.75, pts: 450, fire: 8, spread: 3 }, dart: { hp: 1, s: 1.5, pts: 150, fire: 0 },
  jelly: { hp: 2, s: 1.6, pts: 200, fire: 12 }, drone: { hp: 2, s: 1.6, pts: 200, fire: 10 }, shard: { hp: 2, s: 1.6, pts: 240, fire: 10 }, inkling: { hp: 2, s: 1.7, pts: 260, fire: 9 },
  knot: { hp: 6, s: 1.25, pts: 900, fire: 0 }, core: { hp: 30, s: 2, pts: 4000, fire: 0 },
};

// Powers come in four pairs. Two partners at rank 2 fuse.
const POWERS = [
  { id: 'chorus', name: 'Chorus', c: '#ff6a3d', txt: ['Mark 3 more', 'Mark 3 more', 'Mark 4 more'], pair: 1 },
  { id: 'fork', name: 'Fork', c: '#ff6a3d', txt: ['Hits split once', 'Hits split twice', 'Hits split 3 times'], pair: 0 },
  { id: 'echo', name: 'Echo', c: '#22b8ff', txt: ['2 shots repeat', '4 shots repeat', '7 shots repeat'], pair: 3 },
  { id: 'twins', name: 'Twins', c: '#22b8ff', txt: ['A spirit shoots with you', 'Two spirits', 'Three spirits'], pair: 2 },
  { id: 'bloom', name: 'Bloom', c: '#e23bd0', txt: ['Kills burst and spread', 'Bigger bursts', 'Huge bursts'], pair: 5 },
  { id: 'comet', name: 'Comet', c: '#e23bd0', txt: ['Full volley calls a comet', 'Heavier comet', 'Two comets'], pair: 4 },
  { id: 'halo', name: 'Halo', c: '#18b77a', txt: ['2 blades block shots', '3 blades', '4 blades'], pair: 7 },
  { id: 'lance', name: 'Lance', c: '#18b77a', txt: ['Holding burns 1 target', 'Burns 2 targets', 'Burns 3 targets'], pair: 6 },
];
const FUSIONS = [
  { id: 'storm', a: 0, b: 1, name: 'Arrow Storm', c: '#ff6a3d', txt: 'Every split splits again' },
  { id: 'canon', a: 2, b: 3, name: 'Canon', c: '#22b8ff', txt: 'Spirits copy your volley' },
  { id: 'nova', a: 4, b: 5, name: 'Supernova', c: '#e23bd0', txt: 'Comets clear the sky' },
  { id: 'prism', a: 6, b: 7, name: 'Prism', c: '#18b77a', txt: 'Every blade fires a beam' },
];
if (typeof module !== 'undefined') Object.assign(module.exports, { WORLDS, WAVES, FOES, POWERS, FUSIONS });
