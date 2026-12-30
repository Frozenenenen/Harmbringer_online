// =============================================================================
// Heraldry: coats of arms, flags and colours of the factions (Kevin, 29.12.2026: the colours of the game, the signs of
// the real powers of 1371 / 1471). Everything is drawn on a canvas, there are no picture files.
// Welfen: the Saxon steed (on their seals since 1361; the lion of Lüneburg was too close to that of Meissen, Kevin 29.12.2026). Hanse: white over red with the cog. Askanier: bear of Anhalt, 1471 the eagle of
// Brandenburg. Grafen: nettle leaf of Holstein and Schaumburg. Mecklenburg: crowned bull's head. Wettiner: lion of Meissen.
// Klerus: key and crozier. Danes: three lions with hearts. Dithmarschen: spear and axe of the peasants. Order: black cross.
// Witches: cauldron and broom. No crescent, with or without star: it reads as the flag of Turkey (Kevin, 29.12.2026).
// =============================================================================
// field: ground of flag and shield, ink: charge, trim: second colour of the clothes. main, chest: colour of the clothes and of the
// charge on them where they differ from field and ink. wild: spirits, they raise no flags.
const HERALDRY = {
  welfen: { field: '#c9a227', ink: '#1f3f7a', trim: '#1f3f7a', charge: 'horse' }, hanse: { field: '#8a2f2f', ink: '#c9a24a', trim: '#e2dccb', charge: 'cog', over: '#e2dccb' },
  askanier: { field: '#2f5f8a', ink: '#ddd8c8', trim: '#ddd8c8', charge: 'bear' }, brandenburg: { field: '#e2dccb', ink: '#a32a24', trim: '#2f5f8a', main: '#2f5f8a', chest: '#e2dccb', charge: 'eagle' },
  grafen: { field: '#c0603a', ink: '#eee6d4', trim: '#e8dfca', charge: 'nettle' }, mecklenburg: { field: '#3b8fb0', ink: '#1c1a1c', trim: '#d8b24a', charge: 'bull' },
  wettiner: { field: '#a8842c', ink: '#1c1814', trim: '#241f1a', charge: 'lion2', bars: 0.13 }, klerus: { field: '#e6e0cc', ink: '#8a2a2a', trim: '#8a2a2a', charge: 'keys' },
  daenemark: { field: '#a03030', ink: '#dcb850', trim: '#dcb850', charge: 'lions' }, schweden: { field: '#2a5a9a', ink: '#dcb850', trim: '#dcb850', charge: 'crowns' }, dithmarschen: { field: '#4a7a3a', ink: '#ece4cf', trim: '#ece4cf', charge: 'arms' }, orden: { field: '#ddd9cf', ink: '#1a1a1e', trim: '#ddd9cf', main: '#1e1e24', chest: '#ddd9cf', charge: 'cross' },
  wodan: { field: '#6a6a72', ink: '#16161a', trim: '#16161a', charge: 'raven' }, hexen: { field: '#3e5a3a', ink: '#ddd6b8', trim: '#ddd6b8', charge: 'cauldron', wild: true }, spreewald: { field: '#3f8a7a', ink: '#e0d8b0', trim: '#e0d8b0', charge: 'snake', wild: true },
  wattenmeer: { field: '#4a6a8a', ink: '#d6c484', trim: '#d6c484', charge: 'bell', wild: true }, heidegeister: { field: '#7a5a4a', ink: '#d9b6d0', trim: '#d9b6d0', charge: 'heather', wild: true },
  untote: { field: '#3f1f5e', ink: '#ddd6c4', trim: '#ddd6c4', charge: 'skull' }
};
// Outlines in a box of 100 x 100; p = filled, l = line with its width.
const CHARGES = {
  horse: { p: ['@H'], cut: [['22,15 24,15', 2.4], ['11,29 15,29', 1.2], ['36,12 30,17 33,24', 1.3], ['47,22 38,24 40,34', 1.3], ['56,32 48,34', 1.3], ['50,52 60,58 57,68', 1.3], ['88,50 90,62', 1.3]] },
  lion2: { p: ['@L2', '@Q2'], l: [['@T2', 4]], cut: [['50,10 53,10', 2], ['52,32 58,36 56,42', 1.5]] },
  lions: { sub: ['walk', 8, -6, 0.48, 'walk', 8, 26, 0.48, 'walk', 8, 58, 0.48], stretch: 1.75 },
  walk: { p: ['@L3'], l: [['@T3', 4]] },
  bear: { p: ['@B', '0,58 0,100 100,100 100,97 66,97 66,84 40,84 40,68 34,68 34,74 24,74 24,68 16,68 16,58 10,58 10,64 5,64 5,58'], cut: [['22,20 24,20', 2.4], ['0,72 40,72', 1.2], ['0,86 66,86', 1.2], ['20,72 20,86', 1.2], ['34,86 34,100', 1.2], ['50,86 50,100', 1.2]] },
  eagle: { p: ['@AD'], cut: [['46,9 49,9', 2], ['18,34 26,40 30,52', 1.3], ['82,34 74,40 70,52', 1.3], ['12,40 20,48 22,60', 1.3], ['88,40 80,48 78,60', 1.3]] },
  bull: { p: ['50,96 40,94 35,86 36,74 30,60 26,48 27,38 20,40 10,36 6,30 16,28 26,31 33,28 50,26 67,28 74,31 84,28 94,30 90,36 80,40 73,38 74,48 70,60 64,74 65,86 60,94', '26,33 14,28 6,16 8,2 14,0 14,12 20,20 34,26', '74,33 86,28 94,16 92,2 86,0 86,12 80,20 66,26'], gold: ['34,24 30,6 39,14 44,3 50,13 56,3 61,14 70,6 66,24'], cut: [['36,48 43,51', 3.4], ['64,48 57,51', 3.4], ['43,84 45,87', 3], ['57,84 55,87', 3], ['44,92 56,92', 1.6]] },
  cog: { p: ['4,66 14,70 14,62 24,62 24,71 76,71 76,60 88,60 88,69 97,64 88,86 78,92 22,92 11,84'], l: [['50,8 50,72', 3.2], ['50,16 90,62', 1.2], ['50,16 10,62', 1.2]], white: ['24,20 76,20 80,38 76,58 24,58 20,38'], red: ['24,20 37,20 36,58 24,58 20,38', '50,20 63,20 64,58 50,58'], gold: ['50,2 66,6 50,12'], cut: [['14,78 86,78', 1.4], ['18,85 82,85', 1.4]] },
  keys: { l: [['22,96 70,26', 6], ['78,96 30,26', 6], ['70,26 74,14 66,4 54,6 52,16 60,20', 5]], ring: [[27, 18, 10, 5]], p: ['72,72 84,63 88,69 82,73 86,79 80,83 77,79'] },
  crowns: { sub: ['crown', 2, 4, 0.46, 'crown', 52, 4, 0.46, 'crown', 27, 52, 0.46] },
  crown: { p: ['12,84 8,30 30,54 50,10 70,54 92,30 88,84', '10,90 90,90 90,100 10,100'], dots: [[8, 24, 7], [50, 6, 7], [92, 24, 7]] },
  arms: { l: [['20,96 78,20', 5], ['80,96 26,16', 5]], p: ['84,4 86,22 72,28 70,16', '10,24 26,0 46,8 38,16 32,26 24,32'] },
  cross: { p: ['40,2 60,2 56,34 98,30 98,50 56,46 62,98 38,98 44,46 2,50 2,30 44,34'] },
  raven: { p: ['2,28 16,20 22,12 34,8 44,14 50,26 64,34 82,52 98,72 96,78 80,72 84,84 72,78 64,70 58,74 58,88 66,92 50,92 53,76 46,74 44,90 50,95 34,94 39,74 28,64 22,48 22,34 14,30'], cut: [['28,18 31,18', 2.6], ['44,38 58,50 76,64', 1.5], ['38,46 52,60 66,66', 1.5]] },
  cauldron: { l: [['90,4 52,50', 5], ['30,84 24,98', 6], ['66,84 72,98', 6]], p: ['14,50 82,50 82,57 78,59 82,70 76,82 64,90 32,90 20,82 14,70 18,59 14,57', '64,30 72,38 58,50 40,50'], dots: [[20, 40, 5], [32, 34, 7], [22, 24, 4], [36, 18, 4.5]], ring: [[12, 66, 6, 3], [84, 66, 6, 3]], cut: [['18,59 78,59', 2], ['63,33 70,39', 2], ['64,40 52,50', 1.4]] },
  snake: { l: [['24,96 58,98 78,88 72,74 42,68 24,56 34,42 62,40 74,30 62,18 46,20', 9]], p: ['50,10 34,12 22,20 34,29 50,28'], gold: ['32,11 28,0 36,5 41,-2 45,5 52,0 50,10'], cut: [['36,18 38,18', 2.6]] },
  bell: { p: ['50,8 62,12 70,26 72,54 86,74 14,74 28,54 30,26 38,12', '42,78 58,78 56,90 44,90'], ring: [[50, 6, 5, 3]], cut: [['24,64 76,64', 2], ['32,30 68,30', 1.6]] },
  heather: { l: [['50,98 50,30', 3], ['50,70 28,46', 2.4], ['50,70 72,46', 2.4], ['50,84 34,72', 2], ['50,84 66,72', 2]], dots: [[50, 8, 6], [42, 18, 6], [58, 18, 6], [44, 30, 6], [56, 30, 6], [24, 26, 5.5], [18, 36, 5.5], [30, 36, 5.5], [24, 45, 5], [76, 26, 5.5], [82, 36, 5.5], [70, 36, 5.5], [76, 45, 5]] },
  skull: { p: ['50,14 68,18 78,32 76,48 68,56 66,68 34,68 32,56 24,48 22,32 32,18'], l: [['12,72 88,96', 6], ['88,72 12,96', 6]], dots: [[10, 70, 5], [13, 77, 5], [90, 70, 5], [87, 77, 5], [10, 97, 5], [90, 97, 5]], gold: ['28,16 24,0 36,8 42,-2 50,7 58,-2 64,8 76,0 72,16'], cut: [['36,38 39,40', 11], ['64,38 61,40', 11], ['50,50 50,54', 4], ['42,62 42,68', 2], ['50,62 50,68', 2], ['58,62 58,68', 2]] }
};
const CHARGE_PATHS = {
  H: '27,3 24,10 21,12 10,25 9,28 10,30 13,30 25,23 28,27 30,34 29,35 21,37 18,38 18,41 17,51 11,56 11,57 11,60 13,61 15,61 22,54 25,46 32,46 26,56 26,58 30,67 24,72 24,75 25,76 28,77 30,76 35,69 35,58 43,52 45,52 48,54 55,62 55,64 53,74 53,76 54,79 62,86 58,92 54,93 52,94 52,95 52,98 54,99 56,99 61,97 69,87 70,85 70,84 67,77 68,75 69,75 72,80 74,82 83,85 84,86 83,92 77,95 77,96 77,99 79,100 80,100 87,97 89,94 91,82 90,80 83,74 82,61 80,54 84,51 85,51 87,54 87,63 86,72 87,72 90,70 96,77 97,78 98,76 97,66 99,53 98,49 90,40 86,38 83,39 77,47 76,48 60,38 60,37 62,36 62,35 54,29 55,28 58,28 58,27 49,19 49,18 50,17 50,16 42,10 32,6 29,6',
  L2: '43,5 47,2 53,0 58,2 63,4 65,8 66,13 70,21 69,29 66,36 66,42 63,47 61,51 65,57 67,62 66,67 67,74 71,79 74,83 72,88 72,93 69,98 63,100 56,99 53,95 54,91 60,88 62,84 58,81 54,76 53,71 54,65 49,62 47,65 47,71 49,76 45,82 39,86 32,88 25,86 24,82 27,78 34,78 39,75 40,68 35,65 36,60 41,57 49,58 58,58 55,53 51,48 49,44 43,46 36,50 29,55 24,60 19,61 15,58 15,53 18,50 24,49 31,44 36,39 33,36 27,31 21,25 16,20 12,17 11,12 14,8 19,6 25,8 27,13 29,19 35,25 37,26 43,23 47,19 41,16 39,12 40,8',
  T2: '67,62 74,66 80,64 82,57 80,49 77,41 76,34',
  Q2: '76,34 77,25 80,19 78,13 83,15 88,19 86,26 82,32',
  L3: '21,26 23,30 26,26 28,30 32,27 32,31 36,28 36,34 42,42 44,44 56,43 67,41 75,43 80,50 85,55 92,55 97,56 99,64 97,71 92,73 85,73 83,69 89,68 91,63 85,62 75,62 68,55 65,54 59,56 60,62 68,63 68,68 63,69 56,70 51,72 44,71 44,67 50,64 54,64 53,60 52,56 44,60 34,62 33,65 26,66 10,71 3,73 0,69 1,64 7,64 17,61 26,56 21,58 10,55 3,47 0,42 0,36 3,32 6,33 6,40 10,48 16,52 21,52 15,47 18,44 15,41 13,38 18,34 21,32',
  T3: '77,43 85,47 96,45 99,38 94,32 85,32 75,32 63,38 53,39 48,35 49,30 55,30',
  B: '12,16 16,13 21,8 28,3 34,3 38,4 39,10 45,13 52,16 61,24 69,33 78,39 84,47 88,55 91,67 89,73 93,81 91,88 87,93 81,95 71,97 69,95 76,91 81,89 82,84 78,78 70,73 64,73 59,76 56,81 51,85 46,86 38,81 39,78 47,76 48,68 51,61 46,57 40,59 37,62 30,65 22,64 19,61 22,58 29,56 33,51 31,51 23,51 15,51 9,49 10,45 15,43 22,45 29,42 31,37 29,32 26,29 20,28 16,26 21,24 21,22 15,21 13,19',
  AD: '46,0 43,1 41,3 41,5 43,5 44,6 40,7 39,12 43,12 47,14 47,16 42,22 42,24 40,25 39,27 36,28 36,31 36,31 31,30 28,27 25,23 26,22 27,23 29,23 30,15 28,15 27,16 26,14 21,12 21,9 13,9 14,12 10,15 7,15 7,17 10,19 5,28 5,30 8,30 8,31 6,45 8,45 9,47 8,53 8,56 6,58 6,59 8,60 11,58 12,58 12,68 11,70 11,74 13,75 17,69 20,70 23,62 25,62 27,58 29,57 31,55 33,54 35,53 36,54 34,60 31,64 32,71 33,71 35,69 40,70 43,64 44,63 45,64 45,67 43,71 38,75 37,76 37,78 40,79 40,80 36,84 36,88 38,88 39,87 40,88 42,94 44,94 45,92 46,92 49,100 51,100 55,92 56,94 58,94 60,90 60,87 61,87 62,88 64,88 63,83 60,80 60,79 63,78 63,76 57,71 55,66 56,63 57,63 60,70 65,70 67,71 69,71 70,64 67,61 65,52 67,55 69,55 70,57 72,57 74,61 76,62 78,66 80,70 83,69 87,75 89,75 89,70 88,69 88,60 89,58 92,59 91,54 91,47 92,46 94,46 94,45 93,41 92,33 92,32 95,32 95,30 89,19 89,18 91,17 91,15 89,15 85,13 85,10 75,9 75,11 76,11 77,12 73,15 71,16 69,17 71,22 73,21 74,24 72,27 67,31 66,31 65,28 63,28 61,25 61,20 60,18 60,15 59,5 58,4 58,3 56,2 56,0'
};
const Heraldry = {
  time: { value: 0 }, yaw: { value: 0 }, tex: {}, mats: {},
  // Name of the arms of a faction in this epoch (like the crests of the interface).
  key(f) { const a = (Era.data && Era.data.art) || {}; return a[f] || this.NAMES[f] || null; },
  NAMES: { UNDEAD: 'untote', HANSE: 'hanse', GUELPHS: 'welfen', ASKANIER: 'askanier', CLERGY: 'klerus', WITCHES: 'hexen', GRAFEN: 'grafen', MECKLENBURG: 'mecklenburg', WETTINER: 'wettiner', WODAN: 'wodan', SPREEWALD: 'spreewald', WATTENMEER: 'wattenmeer', HEATHSPIRITS: 'heidegeister', DAENEMARK: 'daenemark', SCHWEDEN: 'schweden', DITHMARSCHEN: 'dithmarschen', ORDEN: 'orden' },
  of(f) { return HERALDRY[this.key(f)] || null; },
  points(s) { return (s[0] === '@' ? CHARGE_PATHS[s.slice(1)] : s).split(' ').map(p => p.split(',').map(Number)); },
  // Draws a charge into the square x, y, size. back: colour of the ground, for eyes and lines.
  charge(g, name, x, y, size, ink, back) {
    const C = CHARGES[name], k = size / 100, way = (s, close) => { g.beginPath(); this.points(s).forEach(([a, b], i) => g[i ? 'lineTo' : 'moveTo'](x + a * k, y + b * k)); if (close) g.closePath(); };
    if (C.sub) { for (let i = 0; i < C.sub.length; i += 4) { const [n, a, b, s] = C.sub.slice(i, i + 4); g.save(); g.translate(x + a * k, y + b * k); g.scale(C.stretch, 1); this.charge(g, n, 0, 0, size * s, ink, back); g.restore(); } return; }
    g.lineJoin = g.lineCap = 'round';
    const line = ([s, w], c) => { way(s); g.strokeStyle = c; g.lineWidth = w * k; g.stroke(); }, fill = (s, c) => { way(s, true); g.fillStyle = c; g.fill(); }, disc = (a, b, r, c) => { g.beginPath(); g.arc(x + a * k, y + b * k, r * k, 0, 7); g.fillStyle = c; g.fill(); };
    for (const l of C.l || []) line(l, ink); for (const p of C.p || []) fill(p, ink); for (const [a, b, r] of C.dots || []) disc(a, b, r, ink);
    for (const [a, b, r, w] of C.ring || []) { g.beginPath(); g.arc(x + a * k, y + b * k, r * k, 0, 7); g.strokeStyle = ink; g.lineWidth = w * k; g.stroke(); }
    for (const p of C.white || []) fill(p, '#efe8d6'); for (const p of C.red || []) fill(p, '#a83232'); for (const p of C.gold || []) fill(p, '#d8b040');
    for (const l of C.cut || []) line(l, back);
  },
  nettle(g, x, y, s, ink, field) {      // white shield with a toothed inner edge
    const k = s / 100, P = [], In = [[14, 8], [86, 8], [86, 50], [74, 76], [50, 94], [26, 76], [14, 50]], per = 3;
    g.beginPath(); In.forEach(([a, b], i) => g[i ? 'lineTo' : 'moveTo'](x + a * k, y + b * k)); g.closePath(); g.fillStyle = ink; g.fill();
    for (let i = 0; i < In.length; i++) { const [a, b] = In[i], [c, d] = In[(i + 1) % In.length]; for (let j = 0; j < per; j++) for (const [t, q] of [[j / per, 0.92], [(j + 0.5) / per, 0.52]]) P.push([50 + (a + (c - a) * t - 50) * q, 46 + (b + (d - b) * t - 46) * q]); }
    g.beginPath(); P.forEach(([a, b], i) => g[i ? 'lineTo' : 'moveTo'](x + a * k, y + b * k)); g.closePath(); g.fillStyle = field; g.fill();
    g.beginPath(); [[36, 32], [64, 32], [64, 50], [50, 66], [36, 50]].forEach(([a, b], i) => g[i ? 'lineTo' : 'moveTo'](x + a * k, y + b * k)); g.closePath(); g.fillStyle = ink; g.fill();
  },
  // The whole arms on a rectangle, or only the charge on nothing (bare).
  draw(g, w, h, key, bare) {
    const H = HERALDRY[key], ink = (bare && H.chest) || H.ink, s = Math.min(w, h) * (bare ? 0.96 : 0.76), x = (w - s) / 2, y = (h - s) / 2;
    if (!bare) {
      g.fillStyle = H.field; g.fillRect(0, 0, w, h); if (H.over) { g.fillStyle = H.over; g.fillRect(0, 0, w, h * 0.5); }
      if (H.bars) { g.globalAlpha = 0.28; g.fillStyle = H.ink; for (let i = 0; i < 4; i++) g.fillRect(0, h * (0.06 + i * 0.25), w, h * H.bars); g.globalAlpha = 1; }
    }
    if (H.charge === 'nettle') this.nettle(g, x, y, s, ink, H.field); else this.charge(g, H.charge, x, y, s, ink, H.over && !bare ? '#5a3a22' : (bare && H.main) || H.field);
    if (key === 'daenemark' && !bare) for (const [a, b] of [[0.10, 0.2], [0.9, 0.42], [0.10, 0.62], [0.9, 0.82]]) { g.beginPath(); g.arc(a * w, b * h, w * 0.03, 0, 7); g.fillStyle = H.ink; g.fill(); }
  },
  // Canvas texture: 'flag' = ground and charge, 'charge' = only the charge, 'shield' = cut to a shield.
  texture(key, kind = 'flag') {
    const id = key + kind; if (this.tex[id]) return this.tex[id];
    const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
    if (key === 'fremd') { g.fillStyle = '#8a8a8a'; g.fillRect(0, 0, 256, 256); }
    else { if (kind === 'shield') { g.beginPath(); g.moveTo(20, 10); g.lineTo(236, 10); g.lineTo(236, 130); g.quadraticCurveTo(226, 210, 128, 250); g.quadraticCurveTo(30, 210, 20, 130); g.closePath(); g.save(); g.clip(); }
      this.draw(g, 256, 256, key, kind === 'charge'); if (kind === 'shield') { g.restore(); g.strokeStyle = '#1a120a'; g.lineWidth = 12; g.stroke(); } if (kind === 'flag') { const H = HERALDRY[key]; g.strokeStyle = H.trim; g.lineWidth = 14; g.strokeRect(5, 5, 246, 246); } }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return this.tex[id] = t;
  },
  // Cloth of a flag: hangs from its left edge and waves; the wind always blows across the view (yaw), so the arms can be read. hide: on the world map it follows the fog of war.
  material(key, world) {
    const id = key + (world ? 'w' : 'b'); if (this.mats[id]) return this.mats[id];
    const m = new THREE.MeshStandardMaterial({ map: this.texture(key), roughness: 0.85, side: THREE.DoubleSide, emissive: 0xffffff, emissiveMap: this.texture(key), emissiveIntensity: 0.22 }); if (world) Fow.patch(m, true);
    const old = m.onBeforeCompile; m.onBeforeCompile = (sh, r) => {
      if (old) old(sh, r); sh.uniforms.flagTime = this.time; sh.uniforms.flagYaw = this.yaw;
      sh.vertexShader = 'uniform float flagTime, flagYaw;\n' + sh.vertexShader.replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n  objectNormal = vec3(sin(flagYaw), 0.25, cos(flagYaw));').replace('#include <begin_vertex>', `#include <begin_vertex>
        { float fx = uv.x, ph = flagTime * 3.2 - fx * 5.0;
        #ifdef USE_INSTANCING
          ph += instanceMatrix[3].x * 0.7 + instanceMatrix[3].z;
        #endif
        transformed.z += sin(ph) * 0.16 * fx + sin(ph * 1.7 + uv.y * 2.0) * 0.05 * fx; transformed.y -= 0.12 * fx * fx;
        transformed.xz = vec2(cos(flagYaw) * transformed.x + sin(flagYaw) * transformed.z, cos(flagYaw) * transformed.z - sin(flagYaw) * transformed.x); }`);
    };
    m.customProgramCacheKey = () => 'flag' + (world ? 1 : 0); return this.mats[id] = m;
  },
  cloth(w, h) { return new THREE.PlaneGeometry(w, h, 8, 2).translate(w / 2, 0, 0); },
  // One flag on its pole, foot at 0.
  flag(f, { pole = 4.6, w = 1.5, h = 1.5, world = false } = {}) {
    const key = this.key(f) || 'fremd', g = new THREE.Group(), p = new THREE.Mesh(new THREE.CylinderGeometry(pole * 0.012, pole * 0.016, pole, 6).translate(0, pole / 2, 0), this.wood = this.wood || new THREE.MeshStandardMaterial({ color: 0x4a3826, roughness: 0.9 }));
    const c = new THREE.Mesh(this.cloth(w, h), this.material(key, world)); c.position.set(0, pole - h / 2 - 0.1, 0); p.castShadow = c.castShadow = true; g.add(p, c); return g;
  }
};
