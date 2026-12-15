// Five hand-drawn canvas paintings. Each is drawn twice: variant 0 = THE ORIGINAL,
// variant 1 = THE COPY. The copy flips exactly the differences listed in SCENES[i].diffs
// (x, y, r in painting space, 544x352) and nothing else, so a gold ring always lands
// on a real, visible change. All texture uses a hash of the index (never a sequential
// RNG), so a variant branch can never shift the rest of the picture.

export const PW = 544, PH = 352;
const hash = (i, s) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };

export const SCENES = [
  { name: 'Harbor at Dawn', sub: 'Painting I', diffs: [
    { x: 428, y: 74, r: 40, label: "the sun's halo" },
    { x: 118, y: 50, r: 34, label: 'a small dawn cloud' },
    { x: 486, y: 126, r: 30, label: 'the lighthouse lamp' },
    { x: 84, y: 198, r: 26, label: 'a lit cottage window' },
    { x: 312, y: 208, r: 34, label: "the sail's stripe" },
    { x: 300, y: 112, r: 26, label: 'the mast flag' },
    { x: 176, y: 92, r: 28, label: 'an extra gull' },
    { x: 66, y: 312, r: 32, label: 'a dockside barrel' },
  ]},
  { name: 'The Forest Cabin', sub: 'Painting II', diffs: [
    { x: 342, y: 66, r: 34, label: 'chimney smoke' },
    { x: 262, y: 202, r: 30, label: 'the round window' },
    { x: 352, y: 238, r: 28, label: 'the porch lantern' },
    { x: 452, y: 284, r: 34, label: 'the woodpile' },
    { x: 80, y: 316, r: 32, label: 'a red mushroom' },
    { x: 468, y: 238, r: 36, label: 'the deer' },
    { x: 74, y: 148, r: 30, label: 'the owl' },
    { x: 196, y: 328, r: 32, label: 'violets by the path' },
  ]},
  { name: 'Market Lane', sub: 'Painting III', diffs: [
    { x: 128, y: 176, r: 40, label: 'the striped awning' },
    { x: 272, y: 80, r: 32, label: 'the clock hands' },
    { x: 196, y: 56, r: 26, label: 'a bunting flag' },
    { x: 384, y: 66, r: 28, label: 'a paper lantern' },
    { x: 92, y: 212, r: 30, label: 'the shop sign' },
    { x: 104, y: 312, r: 36, label: 'the apple crate' },
    { x: 458, y: 282, r: 36, label: 'the market cat' },
    { x: 262, y: 306, r: 34, label: 'flowers in the basket' },
    { x: 472, y: 208, r: 30, label: 'the potted blooms' },
  ]},
  { name: 'Observatory Night', sub: 'Painting IV', diffs: [
    { x: 84, y: 68, r: 36, label: 'the moon' },
    { x: 396, y: 60, r: 36, label: 'the comet' },
    { x: 212, y: 92, r: 28, label: 'a constellation star' },
    { x: 474, y: 98, r: 34, label: "the planet's ring" },
    { x: 272, y: 196, r: 42, label: 'the dome light' },
    { x: 452, y: 242, r: 36, label: 'the telescope lens' },
    { x: 186, y: 286, r: 28, label: 'a lit observatory window' },
    { x: 92, y: 298, r: 32, label: 'the fence owl' },
  ]},
  { name: 'Garden Tea Party', sub: 'Painting V', diffs: [
    { x: 186, y: 104, r: 42, label: 'the parasol panels' },
    { x: 268, y: 238, r: 32, label: 'the teapot' },
    { x: 334, y: 224, r: 30, label: 'cherries on the cake' },
    { x: 434, y: 128, r: 30, label: 'the butterfly' },
    { x: 158, y: 270, r: 34, label: 'the chair cushion' },
    { x: 472, y: 238, r: 32, label: 'the birdbath bird' },
    { x: 364, y: 70, r: 28, label: 'a string-light bulb' },
    { x: 272, y: 320, r: 34, label: 'the cat under the table' },
  ]},
];

// ---- tiny painting primitives (all in painting space) ----
function makePen(c) {
  const P = {
    c,
    rect(x, y, w, h, col, r = 0) { c.fillStyle = col; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); },
    circ(x, y, r, col) { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); },
    ell(x, y, rx, ry, col, rot = 0) { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, 7); c.fill(); },
    poly(pts, col) { c.fillStyle = col; c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fill(); },
    line(x1, y1, x2, y2, col, w = 2) { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); },
    arc(x, y, r, a1, a2, col, w = 2) { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.arc(x, y, r, a1, a2); c.stroke(); },
    sky(stops) { const g = c.createLinearGradient(0, 0, 0, PH); stops.forEach(([o, col]) => g.addColorStop(o, col)); c.fillStyle = g; c.fillRect(0, 0, PW, PH); },
    cloud(x, y, s, col) { P.ell(x, y, 34 * s, 13 * s, col); P.ell(x - 22 * s, y + 4 * s, 24 * s, 10 * s, col); P.ell(x + 24 * s, y + 4 * s, 26 * s, 11 * s, col); P.ell(x + 2 * s, y - 8 * s, 22 * s, 12 * s, col); },
    pine(x, y, s, col, trunk = '#4a3220') {
      P.rect(x - 3 * s, y - 14 * s, 6 * s, 16 * s, trunk);
      [[0, -78, 30], [-20, -46, 36], [-34, -14, 42]].forEach(([dy, top, half]) =>
        P.poly([[x - half * s, y + dy * s], [x + half * s, y + dy * s], [x, y + top * s]], col));
    },
    bird(x, y, s, col) { P.arc(x - 9 * s, y, 9 * s, 3.5, 5.9, col, 2.4 * s); P.arc(x + 9 * s, y, 9 * s, 3.5, 5.9, col, 2.4 * s); },
    flower(x, y, s, petal, core = '#ffd95e') {
      for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; P.circ(x + Math.cos(a) * 5 * s, y + Math.sin(a) * 5 * s, 4.4 * s, petal); }
      P.circ(x, y, 3.4 * s, core);
    },
    glow(x, y, r, col) { const g = c.createRadialGradient(x, y, 2, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(255,220,120,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); },
    string(x1, y1, cx, cy, x2, y2, col = '#5a4030', w = 2.2) { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x1, y1); c.quadraticCurveTo(cx, cy, x2, y2); c.stroke(); },
  };
  return P;
}

// ---- Painting I: Harbor at Dawn ----
function harbor(P, v) {
  P.sky([[0, '#7fb2dd'], [.45, '#f6c98b'], [.62, '#f9e0ae'], [.63, '#3d7ea6'], [1, '#1d4e6e']]);
  if (v === 0) { P.glow(428, 74, 74, 'rgba(255,214,110,.85)'); P.arc(428, 74, 47, 0, 7, 'rgba(255,236,170,.9)', 5); P.arc(428, 74, 57, 0, 7, 'rgba(255,214,110,.45)', 3); }
  P.circ(428, 74, 33, '#ffdf8a'); P.circ(428, 74, 27, '#ffeeb4');
  P.cloud(250, 44, .9, 'rgba(255,244,224,.92)'); P.cloud(58, 96, .75, 'rgba(255,238,214,.85)');
  if (v === 0) P.cloud(118, 50, .62, 'rgba(255,250,238,.95)');
  P.cloud(356, 116, .55, 'rgba(255,240,218,.7)');
  P.bird(320, 66, .8, '#33506b'); P.bird(352, 84, .6, '#33506b'); P.bird(120, 130, .65, '#3c5a76');
  if (v === 0) P.bird(176, 92, .95, '#26435e');
  // distant headland + lighthouse
  P.poly([[330, 222], [544, 196], [544, 240], [380, 244]], '#5d7d8c');
  P.poly([[452, 240], [544, 224], [544, 262], [470, 264]], '#46586a');
  for (let i = 0; i < 5; i++) P.rect(474, 132 + i * 22, 24, 22, i % 2 ? '#e8e2d4' : '#c8452c');
  P.poly([[470, 134], [502, 134], [486, 112]], '#37424f');
  if (v === 0) { P.poly([[486, 126], [404, 108], [410, 136]], 'rgba(255,230,150,.34)'); P.glow(486, 126, 28, 'rgba(255,224,130,.9)'); P.circ(486, 126, 7, '#fff3b0'); }
  else { P.rect(479, 119, 14, 14, '#2c3540'); P.circ(486, 126, 4, '#57616c'); }
  // cottages on the left shore
  P.poly([[0, 238], [210, 226], [226, 258], [0, 268]], '#7a8a6a');
  const cottage = (x, y, w, wall, roof) => {
    P.rect(x, y, w, 52, wall); P.poly([[x - 6, y], [x + w + 6, y], [x + w / 2, y - 30]], roof);
    P.rect(x + w / 2 - 8, y + 22, 16, 30, '#5a4030');
  };
  cottage(26, 182, 74, '#f3e3c2', '#a84a34'); cottage(118, 192, 62, '#e8d8ee', '#5d6f9e'); cottage(186, 202, 48, '#f6e8ce', '#7a9e6a');
  P.rect(72, 190, 15, 15, v === 0 ? '#ffd95e' : '#3a4a5a'); P.line(79.5, 190, 79.5, 205, '#8a6a3a', 2); P.line(72, 197.5, 87, 197.5, '#8a6a3a', 2);
  if (v === 0) P.glow(79, 197, 20, 'rgba(255,217,94,.55)');
  P.rect(132, 204, 13, 13, '#ffd95e'); P.rect(198, 214, 11, 11, '#4a5a6a');
  // sea sparkle + waves
  for (let i = 0; i < 46; i++) { const x = hash(i, 3) * PW, y = 238 + hash(i, 4) * 104; P.arc(x, y, 7 + hash(i, 5) * 8, 3.4, 5.9, 'rgba(255,255,255,.4)', 2); }
  for (let i = 0; i < 14; i++) P.line(402 + hash(i, 6) * 52, 232 + i * 8, 428 + hash(i, 7) * 40, 232 + i * 8, 'rgba(255,214,120,.65)', 3);
  // fishing boat
  P.line(292, 118, 292, 282, '#5a4030', 5);
  P.poly([[296, 128], [296, 262], [368, 262]], '#fdf6e3');
  P.poly([[288, 140], [288, 262], [228, 262]], '#f3e7cf');
  P.poly([[296, 196], [296, 222], [340, 222]], v === 0 ? '#c8452c' : '#1f8a8a');
  P.poly([[288, 186], [288, 208], [254, 208]], '#e8b84b');
  if (v === 0) { P.poly([[292, 112], [322, 120], [292, 130]], '#c8452c'); }
  P.poly([[214, 268], [382, 268], [356, 300], [238, 300]], '#7a4a2e');
  P.rect(214, 262, 168, 9, '#96603a');
  P.circ(262, 284, 7, '#f3e3c2'); P.circ(300, 284, 7, '#f3e3c2'); P.circ(338, 284, 7, '#f3e3c2');
  P.ell(298, 308, 92, 8, 'rgba(255,255,255,.28)');
  P.circ(320, 250, 8, '#e8b48c'); P.poly([[312, 258], [328, 258], [330, 270], [310, 270]], '#33506b'); P.arc(320, 248, 9, 3.2, 6.2, '#c8452c', 5);
  // dock + barrels
  P.rect(0, 322, 230, 30, '#6a4a30');
  for (let i = 0; i < 7; i++) P.line(8 + i * 34, 322, 8 + i * 34, 352, '#54382a', 3);
  const barrel = (x, y) => { P.ell(x, y, 15, 19, '#96603a'); P.arc(x, y - 8, 14, .2, 2.9, '#5a4030', 3); P.arc(x, y + 8, 14, .2, 2.9, '#5a4030', 3); P.ell(x, y - 17, 12, 5, '#b57e4e'); };
  barrel(34, 306); barrel(98, 308);
  if (v === 0) barrel(66, 312);
  P.rect(140, 296, 34, 28, '#a87c4e'); P.line(140, 296, 174, 324, '#7a5a34', 3); P.line(174, 296, 140, 324, '#7a5a34', 3);
  P.circ(196, 310, 13, 'none'); P.arc(196, 310, 13, 0, 7, '#e8e2d4', 6); P.arc(196, 310, 13, -.6, .8, '#c8452c', 6);
}

// ---- Painting II: The Forest Cabin ----
function cabin(P, v) {
  P.sky([[0, '#274b63'], [.55, '#5d8a7a'], [.72, '#a8c69a'], [.73, '#3f6b4a'], [1, '#274a34']]);
  P.circ(66, 52, 22, '#f3ecd8'); P.circ(76, 46, 19, '#274b63');
  for (let i = 0; i < 34; i++) P.circ(hash(i, 11) * PW, hash(i, 12) * 110, 1.6, 'rgba(255,255,255,.8)');
  for (let i = 0; i < 9; i++) P.pine(20 + i * 64 + hash(i, 13) * 18, 236, .95 + hash(i, 14) * .5, '#2c5a44');
  P.pine(46, 268, 1.5, '#1f4634'); P.pine(508, 272, 1.45, '#1f4634'); P.pine(486, 240, 1.0, '#2c5a44');
  if (v === 0) { // owl on the left pine
    P.ell(74, 150, 13, 17, '#8a6a4a'); P.circ(69, 142, 6, '#f3e3c2'); P.circ(79, 142, 6, '#f3e3c2');
    P.circ(69, 142, 2.6, '#222'); P.circ(79, 142, 2.6, '#222'); P.poly([[71, 148], [77, 148], [74, 153]], '#e8b84b');
    P.ell(74, 160, 8, 9, '#c8a878');
  }
  // cabin
  P.rect(152, 186, 216, 118, '#8a5f3a');
  for (let i = 0; i < 6; i++) P.line(152, 202 + i * 18, 368, 202 + i * 18, '#6f4a2c', 4);
  P.poly([[132, 192], [388, 192], [332, 118], [188, 118]], '#5a3a2a');
  P.poly([[132, 192], [388, 192], [376, 176], [144, 176]], '#7a4a34');
  P.rect(322, 96, 26, 52, '#9a8a7a'); P.rect(318, 90, 34, 12, '#7a6a5a');
  if (v === 0) { P.circ(338, 78, 11, 'rgba(240,244,246,.9)'); P.circ(350, 60, 14, 'rgba(240,244,246,.8)'); P.circ(338, 40, 17, 'rgba(240,244,246,.65)'); P.circ(356, 24, 13, 'rgba(240,244,246,.5)'); }
  P.circ(262, 202, 24, '#5a4030'); P.circ(262, 202, 19, v === 0 ? '#ffd95e' : '#7fb2dd');
  P.line(262, 183, 262, 221, '#5a4030', 3); P.line(243, 202, 281, 202, '#5a4030', 3);
  if (v === 0) P.glow(262, 202, 40, 'rgba(255,217,94,.5)');
  P.rect(176, 224, 44, 80, '#5d6f4a'); P.circ(212, 266, 4, '#e8b84b'); P.arc(198, 224, 22, 3.14, 0, '#4a5a3a', 6);
  P.rect(300, 226, 38, 34, '#ffd95e'); P.line(319, 226, 319, 260, '#5a4030', 3); P.line(300, 243, 338, 243, '#5a4030', 3);
  P.rect(150, 300, 222, 10, '#6f4a2c');
  // porch lantern
  P.line(352, 206, 352, 222, '#333', 3);
  if (v === 0) { P.glow(352, 238, 34, 'rgba(255,200,90,.8)'); P.rect(343, 224, 18, 26, '#3a2e22', 3); P.circ(352, 238, 7, '#ffe9a0'); }
  else { P.rect(343, 224, 18, 26, '#3a2e22', 3); P.circ(352, 238, 6, '#4a5560'); }
  // path + flowers
  P.poly([[196, 352], [238, 304], [262, 304], [268, 352]], '#c8b088');
  for (let i = 0; i < 5; i++) P.ell(224 + hash(i, 15) * 22, 316 + i * 8, 11, 4.5, '#a8906a');
  for (let i = 0; i < 16; i++) P.flower(20 + hash(i, 16) * 500, 322 + hash(i, 17) * 24, .8, ['#e87aa0', '#ffd95e', '#f3f0ff'][i % 3]);
  if (v === 0) for (let i = 0; i < 7; i++) P.flower(172 + hash(i, 18) * 52, 318 + hash(i, 19) * 20, 1.05, '#9a6ae8', '#ffe9a0');
  // mushrooms
  const shroom = (x, y, s) => { P.rect(x - 4 * s, y, 8 * s, 14 * s, '#f3e3c2', 3); P.arc(x, y + 2 * s, 15 * s, 3.14, 0, '#c8452c'); P.poly([[x - 15 * s, y + 2 * s], [x + 15 * s, y + 2 * s], [x, y - 13 * s]], '#c8452c'); P.circ(x - 6 * s, y - 6 * s, 2.6 * s, '#fff'); P.circ(x + 5 * s, y - 9 * s, 2.2 * s, '#fff'); };
  shroom(48, 324, .85); shroom(112, 332, .65);
  if (v === 0) shroom(80, 316, 1.15);
  // woodpile
  const log = (x, y) => { P.circ(x, y, 11, '#c8a878'); P.arc(x, y, 7, 0, 7, '#a87c4e', 2); P.arc(x, y, 3.5, 0, 7, '#8a5f3a', 2); };
  [428, 452, 476].forEach(x => log(x, 314)); [440, 464].forEach(x => log(x, 296));
  if (v === 0) log(452, 278);
  // deer
  if (v === 0) {
    P.ell(468, 240, 30, 17, '#a87c5a'); P.poly([[488, 232], [504, 204], [514, 208], [500, 240]], '#a87c5a');
    P.ell(512, 204, 11, 8, '#b58a64', -.5); P.circ(516, 202, 2.4, '#222'); P.circ(522, 208, 3, '#5a4030');
    P.line(508, 196, 500, 178, '#7a5a3a', 3); P.line(504, 186, 494, 182, '#7a5a3a', 2.5); P.line(512, 194, 514, 176, '#7a5a3a', 3); P.line(513, 184, 522, 178, '#7a5a3a', 2.5);
    [[448, 252], [462, 254], [482, 254], [494, 250]].forEach(([x, y]) => P.line(x, y, x - 2, 286, '#8a6444', 5));
    P.circ(440, 232, 7, '#f3e3c2'); P.circ(466, 236, 4, 'rgba(255,255,255,.7)'); P.circ(482, 244, 3.4, 'rgba(255,255,255,.7)');
  }
  for (let i = 0; i < 26; i++) P.line(hash(i, 20) * PW, 330 + hash(i, 21) * 20, hash(i, 20) * PW + 3, 322 + hash(i, 21) * 20, '#4a7a52', 2);
}

// ---- Painting III: Market Lane ----
function market(P, v) {
  P.sky([[0, '#8ec9e8'], [.5, '#cfe8f2'], [.62, '#f6e3ba'], [.63, '#b09a7a'], [1, '#8a7458']]);
  P.cloud(90, 40, .8, 'rgba(255,255,255,.9)'); P.cloud(462, 34, .7, 'rgba(255,255,255,.85)');
  // clock tower at the end of the lane
  P.rect(238, 66, 68, 170, '#e8d8b8'); P.poly([[230, 70], [314, 70], [272, 22]], '#7a4a5e');
  P.circ(272, 80, 25, '#fdf6e3'); P.arc(272, 80, 25, 0, 7, '#5a4030', 4);
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; P.circ(272 + Math.cos(a) * 19, 80 + Math.sin(a) * 19, 1.8, '#5a4030'); }
  if (v === 0) { P.line(272, 80, 272, 64, '#333', 4); P.line(272, 80, 286, 88, '#333', 3.5); }
  else { P.line(272, 80, 258, 70, '#333', 4); P.line(272, 80, 272, 96, '#333', 3.5); }
  P.circ(272, 80, 3.5, '#c8452c');
  P.rect(258, 150, 28, 44, '#5d6f9e', 12); P.rect(250, 116, 16, 20, '#ffd95e'); P.rect(282, 116, 16, 20, '#7fb2dd');
  // buildings
  const building = (x, y, w, h, wall, roof) => {
    P.rect(x, y, w, h, wall); P.poly([[x - 5, y], [x + w + 5, y], [x + w - 14, y - 26], [x + 14, y - 26]], roof);
    for (let r = 0; r < 2; r++) for (let cix = 0; cix < 2; cix++) {
      P.rect(x + 14 + cix * (w - 40), y + 18 + r * 44, 20, 26, (r + cix) % 2 ? '#7fb2dd' : '#ffd95e');
      P.line(x + 24 + cix * (w - 40), y + 18 + r * 44, x + 24 + cix * (w - 40), y + 44 + r * 44, '#5a4030', 2);
    }
  };
  building(6, 92, 104, 170, '#f2c99a', '#a84a34'); building(434, 92, 104, 170, '#c8d8ee', '#5d6f9e');
  building(104, 122, 76, 130, '#f6e3c8', '#7a9e6a'); building(366, 122, 76, 130, '#f2d0d8', '#8a5a7a');
  // bunting across the lane
  P.string(92, 34, 272, 94, 452, 34);
  const flagCols = ['#c8452c', '#e8b84b', '#1f8a8a', '#e87aa0', '#5d6f9e', '#7a9e6a', '#e87a3a', '#9a6ae8'];
  for (let i = 0; i < 8; i++) {
    const t = i / 7, x = 108 + t * 328, y = 40 + Math.sin(t * Math.PI) * 26;
    const col = (i === 2) ? (v === 0 ? '#c8452c' : '#1f8a8a') : flagCols[i];
    P.poly([[x - 13, y], [x + 13, y], [x, y + 26]], col);
  }
  // paper lanterns on a second string
  P.string(112, 64, 280, 118, 412, 50);
  [150, 228, 316].forEach((x, i) => { const y = 84 + Math.sin((x - 108) / 328 * Math.PI) * 14; P.line(x, y - 14, x, y - 4, '#5a4030', 2); P.ell(x, y + 8, 13, 15, ['#e87aa0', '#ffd95e', '#7ac8c8'][i]); P.line(x - 13, y + 8, x + 13, y + 8, 'rgba(0,0,0,.18)', 2); });
  if (v === 0) { P.line(384, 52, 384, 62, '#5a4030', 2); P.ell(384, 76, 14, 16, '#e85a4a'); P.line(370, 76, 398, 76, 'rgba(0,0,0,.2)', 2); P.glow(384, 76, 26, 'rgba(255,180,90,.5)'); }
  // left stall with striped awning
  P.rect(52, 196, 152, 66, '#a87c4e'); P.rect(52, 196, 152, 12, '#8a6444');
  for (let i = 0; i < 6; i++) {
    const col = i % 2 ? '#fdf6e3' : (v === 0 ? '#c8452c' : '#1f8a8a');
    P.poly([[42 + i * 28, 198], [70 + i * 28, 198], [62 + i * 28, 148], [50 + i * 28, 148]], col);
    P.arc(56 + i * 28, 198, 14, 0, Math.PI, col, 9);
  }
  P.line(48, 148, 206, 148, '#5a4030', 4);
  for (let i = 0; i < 8; i++) P.circ(66 + i * 18, 190, 7.5, ['#e8b84b', '#e87a3a', '#c8452c'][i % 3]);
  P.rect(66, 216, 30, 34, '#c8a878'); P.rect(108, 216, 30, 34, '#b58a5e'); P.rect(150, 216, 30, 34, '#c8a878');
  // hanging shop sign
  P.line(92, 168, 92, 186, '#5a4030', 3); P.rect(70, 186, 44, 52, '#5d4630', 6); P.rect(75, 191, 34, 42, '#f6e3ba', 4);
  if (v === 0) { P.ell(92, 212, 15, 11, '#e8a84b'); P.arc(92, 208, 10, 3.3, 6.1, '#c87f2e', 4); P.line(82, 206, 88, 214, '#c87f2e', 2.5); P.line(94, 204, 100, 212, '#c87f2e', 2.5); }
  else { P.ell(92, 212, 16, 9, '#4a9ec8'); P.poly([[106, 212], [118, 202], [118, 222]], '#35779e'); P.circ(82, 209, 2.6, '#fff'); P.arc(90, 212, 8, 4.2, 5.6, '#35779e', 2.5); }
  // right stall
  P.rect(344, 196, 152, 66, '#a87c4e'); P.rect(344, 196, 152, 12, '#8a6444');
  for (let i = 0; i < 6; i++) {
    const col = i % 2 ? '#fdf6e3' : '#5d6f9e';
    P.poly([[334 + i * 28, 198], [362 + i * 28, 198], [354 + i * 28, 148], [342 + i * 28, 148]], col);
    P.arc(348 + i * 28, 198, 14, 0, Math.PI, col, 9);
  }
  P.line(340, 148, 498, 148, '#5a4030', 4);
  for (let i = 0; i < 7; i++) { P.rect(356 + i * 20, 168, 12, 24, ['#9a6ae8', '#e87aa0', '#1f8a8a', '#e8b84b'][i % 4], 4); }
  P.rect(360, 216, 34, 34, '#c8a878'); P.rect(406, 216, 34, 34, '#b58a5e');
  // potted blooms by the right stall
  P.poly([[458, 222], [486, 222], [481, 248], [463, 248]], '#b55a34');
  P.circ(472, 208, 15, '#4a7a52');
  for (let i = 0; i < 6; i++) P.flower(460 + hash(i, 31) * 24, 196 + hash(i, 32) * 22, .85, v === 0 ? '#e8457a' : '#ffd95e');
  // cobblestones
  for (let r = 0; r < 4; r++) for (let i = 0; i < 12; i++) P.ell(26 + i * 46 + (r % 2) * 22, 282 + r * 19, 19, 7.5, r % 2 ? '#a8906f' : '#b89f7c');
  // apple crate foreground left
  P.rect(64, 300, 80, 40, '#96603a'); P.line(64, 313, 144, 313, '#6f4a2c', 3); P.line(64, 327, 144, 327, '#6f4a2c', 3);
  for (let i = 0; i < 7; i++) { const x = 78 + (i % 4) * 18, y = 300 - Math.floor(i / 4) * 13; P.circ(x, y, 9.5, v === 0 ? '#d83a34' : '#7ab84a'); P.line(x, y - 9, x + 3, y - 15, '#5a4030', 2.5); P.ell(x + 6, y - 12, 5, 3, '#4a7a52', -.6); }
  // bicycle with flower basket
  P.arc(196, 326, 21, 0, 7, '#37424f', 4); P.arc(252, 326, 21, 0, 7, '#37424f', 4);
  P.line(196, 326, 222, 300, '#c8452c', 4); P.line(222, 300, 252, 326, '#c8452c', 4); P.line(222, 300, 218, 326, '#c8452c', 4);
  P.line(196, 326, 218, 326, '#c8452c', 4); P.line(252, 326, 246, 296, '#37424f', 4); P.line(236, 294, 256, 294, '#37424f', 4);
  P.line(222, 300, 218, 290, '#37424f', 4); P.rect(206, 286, 24, 7, '#5a4030', 3);
  P.poly([[248, 302], [276, 302], [270, 324], [254, 324]], '#a87c4e');
  if (v === 0) for (let i = 0; i < 5; i++) P.flower(252 + i * 6, 298 - (i % 2) * 6, .8, ['#e87aa0', '#ffd95e', '#e8457a'][i % 3]);
  // shoppers
  const shopper = (x, y, dress, skin) => { P.circ(x, y - 34, 9, skin); P.arc(x, y - 36, 10, 3.2, 6.2, '#5a4030', 6); P.poly([[x - 13, y + 22], [x + 13, y + 22], [x + 6, y - 24], [x - 6, y - 24]], dress); P.rect(x + 10, y - 8, 14, 18, '#c8a878', 3); };
  shopper(312, 292, '#1f8a8a', '#e8b48c'); shopper(160, 278, '#e87aa0', '#c8885e');
  // market cat on a crate
  P.rect(428, 306, 62, 36, '#a87c4e'); P.line(428, 318, 490, 318, '#7a5a34', 3);
  if (v === 0) { // sitting cat, tail curled round its paws
    P.arc(452, 300, 24, 2.4, 5.6, '#c86a24', 7);
    P.ell(458, 290, 17, 19, '#e88a3a'); P.ell(458, 296, 10, 13, '#f6c98b');
    P.circ(458, 266, 13, '#e88a3a');
    P.poly([[447, 258], [446, 244], [455, 254]], '#e88a3a'); P.poly([[461, 254], [470, 244], [469, 258]], '#e88a3a');
    P.poly([[449, 255], [448, 248], [453, 253]], '#f2a8b8'); P.poly([[463, 253], [468, 248], [467, 255]], '#f2a8b8');
    P.circ(453, 265, 2.2, '#222'); P.circ(463, 265, 2.2, '#222');
    P.poly([[456, 270], [460, 270], [458, 273]], '#c85a6a');
    P.line(446, 270, 438, 268, 'rgba(90,64,48,.7)', 1.6); P.line(470, 270, 478, 268, 'rgba(90,64,48,.7)', 1.6);
    P.line(450, 306, 450, 296, '#c86a24', 4); P.line(466, 306, 466, 296, '#c86a24', 4);
  } else { P.circ(458, 296, 12, '#e8b84b'); P.circ(444, 300, 10, '#e87a3a'); P.circ(472, 300, 10, '#d83a34'); }
}

// ---- Painting IV: Observatory Night ----
function observatory(P, v) {
  P.sky([[0, '#0e1838'], [.55, '#22355e'], [.78, '#3a4a72'], [.79, '#26354e'], [1, '#16233a']]);
  for (let i = 0; i < 130; i++) { const x = hash(i, 41) * PW, y = hash(i, 42) * 250; P.circ(x, y, hash(i, 43) * 1.7 + .6, `rgba(255,255,255,${.45 + hash(i, 44) * .55})`); }
  P.poly([[120, 0], [250, 0], [430, 230], [340, 230]], 'rgba(200,214,255,.10)');
  P.poly([[170, 0], [230, 0], [390, 230], [350, 230]], 'rgba(220,230,255,.10)');
  // moon: crescent vs full
  P.glow(84, 68, 58, 'rgba(240,240,210,.5)');
  P.circ(84, 68, 27, '#f6efce');
  if (v === 0) { P.circ(98, 58, 23, '#14224a'); }
  else { P.circ(74, 58, 5, '#ddd2ac'); P.circ(94, 78, 6, '#ddd2ac'); P.circ(88, 62, 3.5, '#e6dcba'); }
  // comet
  if (v === 0) {
    for (let i = 0; i < 5; i++) P.line(396 - i * 4, 60 + i * 3, 320 - i * 10, 22 + i * 9, `rgba(170,220,255,${.55 - i * .1})`, 5 - i * .7);
    P.glow(396, 60, 30, 'rgba(190,230,255,.9)'); P.circ(396, 60, 8, '#eaf7ff');
  }
  // constellation (one star differs)
  const stars = [[168, 118], [196, 96], [232, 108], [258, 78], [292, 96]];
  for (let i = 0; i < stars.length - 1; i++) P.line(stars[i][0], stars[i][1], stars[i + 1][0], stars[i + 1][1], 'rgba(180,205,255,.45)', 1.6);
  stars.forEach(([x, y], i) => { if (i === 1 && v === 1) return; P.glow(x, y, 12, 'rgba(200,225,255,.8)'); P.circ(x, y, 3.4, '#fff'); });
  if (v === 0) { P.glow(212, 92, 16, 'rgba(255,230,160,.9)'); P.circ(212, 92, 4.4, '#fff6d8'); P.line(196, 96, 212, 92, 'rgba(255,230,160,.6)', 1.6); P.line(212, 92, 232, 108, 'rgba(255,230,160,.6)', 1.6); }
  // ringed planet
  P.circ(474, 98, 19, '#e8b48c'); P.arc(474, 98, 19, .4, 2.4, '#c8885e', 5); P.arc(474, 92, 15, 3.6, 5.8, '#f2cfae', 4);
  if (v === 0) { P.ell(474, 102, 36, 9, 'rgba(0,0,0,0)'); P.c.arc; P.c.strokeStyle = '#f0d9a8'; P.c.lineWidth = 5; P.c.beginPath(); P.c.ellipse(474, 102, 37, 10, -.28, 0, 7); P.c.stroke(); P.c.strokeStyle = 'rgba(240,217,168,.5)'; P.c.lineWidth = 3; P.c.beginPath(); P.c.ellipse(474, 102, 45, 13, -.28, 0, 7); P.c.stroke(); }
  // hill + pines
  P.poly([[0, 352], [0, 292], [180, 258], [380, 258], [544, 296], [544, 352]], '#1d2f47');
  P.pine(36, 322, 1.25, '#12233a', '#0c1828'); P.pine(516, 326, 1.3, '#12233a', '#0c1828'); P.pine(84, 306, .9, '#162a44', '#0c1828'); P.pine(478, 304, .85, '#162a44', '#0c1828');
  // observatory building + dome
  P.rect(168, 252, 208, 72, '#cbbfa8'); P.rect(168, 252, 208, 10, '#a89a80');
  for (let i = 0; i < 5; i++) P.line(196 + i * 38, 262, 196 + i * 38, 324, 'rgba(0,0,0,.12)', 3);
  P.arc(272, 252, 78, 3.14, 0, '#8a9ab2'); P.poly([[194, 252], [350, 252], [272, 174]], '#8a9ab2');
  P.c.beginPath(); P.c.arc(272, 252, 78, Math.PI, 0); P.c.closePath(); P.c.fillStyle = '#93a5bd'; P.c.fill();
  P.c.beginPath(); P.c.arc(272, 252, 78, Math.PI, 0); P.c.strokeStyle = '#5d6f8a'; P.c.lineWidth = 4; P.c.stroke();
  [224, 248, 296, 320].forEach(x => P.arc(272, 252, Math.abs(x - 272) + 30, 3.6, 5.8, 'rgba(70,90,120,.5)', 2.5));
  if (v === 0) {
    P.poly([[258, 252], [286, 252], [272, 178]], '#ffe9a0');
    P.poly([[266, 186], [280, 186], [356, 60], [330, 48]], 'rgba(255,233,160,.28)');
    P.glow(272, 200, 44, 'rgba(255,233,160,.55)');
  } else { P.poly([[258, 252], [286, 252], [272, 178]], '#3a4a66'); }
  P.circ(272, 172, 6, '#e8b84b');
  P.rect(178, 274, 22, 26, v === 0 ? '#ffd95e' : '#2c3a54');
  if (v === 0) P.glow(189, 287, 26, 'rgba(255,217,94,.6)');
  P.rect(252, 282, 40, 42, '#5a4630', 16); P.circ(284, 304, 3.5, '#e8b84b');
  P.rect(322, 274, 22, 26, '#ffd95e'); P.line(333, 274, 333, 300, '#5a4030', 2.5);
  P.rect(216, 274, 22, 26, '#7fb2dd');
  // terrace telescope
  P.rect(392, 310, 92, 12, '#8a7a62');
  P.line(432, 310, 414, 338, '#5a4630', 5); P.line(432, 310, 452, 338, '#5a4630', 5); P.line(432, 310, 432, 338, '#5a4630', 5);
  P.c.save(); P.c.translate(432, 284); P.c.rotate(v === 0 ? -.62 : -.18);
  P.rect(-8, -52, 17, 66, '#b58a3a', 7); P.rect(-11, -58, 23, 14, '#8a6428', 5); P.rect(-5, 10, 11, 16, '#6a4a20', 4);
  P.circ(0, -51, 6.5, v === 0 ? '#bfeaff' : '#3a4a5a');
  P.c.restore();
  if (v === 0) P.glow(462, 240, 26, 'rgba(170,225,255,.75)');
  // fence + owl
  for (let i = 0; i < 6; i++) P.rect(36 + i * 26, 306, 7, 34, '#4a3a2a');
  P.line(30, 316, 176, 316, '#5a4630', 5); P.line(30, 332, 176, 332, '#5a4630', 5);
  if (v === 0) {
    P.ell(92, 298, 13, 16, '#7a5a3e'); P.circ(87, 290, 6, '#f3e3c2'); P.circ(97, 290, 6, '#f3e3c2');
    P.circ(87, 290, 2.6, '#161616'); P.circ(97, 290, 2.6, '#161616'); P.poly([[89, 296], [95, 296], [92, 301]], '#e8b84b');
    P.ell(92, 308, 8, 8, '#c8a878');
  }
  // path lanterns
  [228, 316].forEach(x => { P.line(x, 352, x, 330, '#333', 3); P.glow(x, 326, 18, 'rgba(255,210,110,.7)'); P.circ(x, 326, 5.5, '#ffe9a0'); });
}

// ---- Painting V: Garden Tea Party ----
function garden(P, v) {
  P.sky([[0, '#a8dcf2'], [.42, '#dff2e2'], [.55, '#bfe3ae'], [.56, '#79b96a'], [1, '#4a8a4e']]);
  P.circ(492, 48, 26, '#fff0b0'); P.glow(492, 48, 52, 'rgba(255,240,170,.7)');
  P.cloud(110, 42, .85, 'rgba(255,255,255,.95)'); P.cloud(330, 30, .65, 'rgba(255,255,255,.9)');
  P.bird(238, 58, .7, '#4a6a7a'); P.bird(268, 74, .55, '#4a6a7a');
  // trees + hedge
  const tree = (x, y, s) => { P.rect(x - 6 * s, y, 12 * s, 54 * s, '#6f4a2c'); P.circ(x, y - 34 * s, 44 * s, '#3f7a44'); P.circ(x - 34 * s, y - 12 * s, 30 * s, '#4c8a50'); P.circ(x + 34 * s, y - 14 * s, 32 * s, '#35703e'); for (let i = 0; i < 7; i++) P.circ(x - 34 * s + hash(i, x) * 68 * s, y - 58 * s + hash(i, x + 1) * 48 * s, 4 * s, '#e87aa0'); };
  tree(52, 196, 1.05); tree(496, 190, 1.0); tree(150, 168, .72);
  P.rect(0, 196, PW, 34, '#3a6e40');
  for (let i = 0; i < 22; i++) P.circ(14 + i * 25, 200 + hash(i, 51) * 10, 15, i % 2 ? '#437a48' : '#35663a');
  for (let i = 0; i < 30; i++) P.flower(hash(i, 52) * PW, 202 + hash(i, 53) * 24, .75, ['#e87aa0', '#ffd95e', '#fff'][i % 3]);
  // string lights between the trees
  P.string(80, 38, 272, 114, 464, 38, '#5a4630');
  for (let i = 0; i < 9; i++) {
    const t = i / 8, x = 92 + t * 360, y = 44 + Math.sin(t * Math.PI) * 34;
    if (i === 6 && v === 1) { P.circ(x, y + 8, 5, '#8a8a7a'); continue; }
    P.line(x, y, x, y + 6, '#5a4630', 2);
    P.glow(x, y + 12, 17, 'rgba(255,220,130,.75)');
    P.circ(x, y + 12, 6, ['#ffd95e', '#e87aa0', '#7ac8c8'][i % 3]);
  }
  // lawn texture + flower beds
  for (let i = 0; i < 40; i++) P.line(hash(i, 54) * PW, 318 + hash(i, 55) * 30, hash(i, 54) * PW + 3, 310 + hash(i, 55) * 30, '#5da05e', 2);
  P.ell(70, 336, 74, 17, '#6a4a30'); P.ell(478, 338, 70, 16, '#6a4a30');
  for (let i = 0; i < 12; i++) { P.flower(18 + hash(i, 56) * 104, 326 + hash(i, 57) * 18, .95, ['#e8457a', '#ffd95e', '#9a6ae8'][i % 3]); P.flower(428 + hash(i, 58) * 100, 328 + hash(i, 59) * 18, .95, ['#e87aa0', '#fff', '#e8b84b'][i % 3]); }
  // parasol
  P.line(196, 262, 182, 118, '#8a6444', 5);
  for (let i = 0; i < 6; i++) {
    const a1 = Math.PI + i * Math.PI / 6, a2 = Math.PI + (i + 1) * Math.PI / 6;
    P.poly([[186, 118], [186 + Math.cos(a1) * 104, 118 + Math.sin(a1) * 62], [186 + Math.cos(a2) * 104, 118 + Math.sin(a2) * 62]],
      i % 2 ? '#fdf6e3' : (v === 0 ? '#e8457a' : '#1f8a8a'));
  }
  P.circ(186, 108, 6, '#e8b84b');
  // chairs
  const chair = (x, y, flip, cushion) => {
    P.rect(x - 26, y - 52, 52, 58, '#fdf6e3', 8); P.rect(x - 19, y - 45, 38, 44, cushion, 6);
    P.rect(x - 30, y + 4, 60, 13, '#f3e7cf', 5);
    P.line(x - 24, y + 16, x - 26, y + 48, '#c8b088', 5); P.line(x + 24, y + 16, x + 26, y + 48, '#c8b088', 5);
    P.ell(x, y + 52, 34, 6, 'rgba(0,0,0,.16)');
  };
  chair(158, 292, 1, v === 0 ? '#e8457a' : '#5d6f9e');
  chair(392, 292, -1, '#7a9e6a');
  // table + cloth
  P.ell(275, 338, 108, 11, 'rgba(0,0,0,.18)');
  P.poly([[186, 262], [364, 262], [348, 330], [202, 330]], '#fdfaf0');
  for (let i = 0; i < 6; i++) P.arc(202 + i * 29, 330, 15, 0, Math.PI, '#e8dcc2', 4);
  P.ell(275, 262, 92, 17, '#ffffff'); P.ell(275, 260, 92, 16, '#fdf6e3');
  P.line(206, 278, 214, 330, 'rgba(0,0,0,.08)', 5); P.line(344, 278, 336, 330, 'rgba(0,0,0,.08)', 5);
  // teapot
  const pot = v === 0 ? '#e8457a' : '#1f8a8a';
  P.ell(268, 240, 25, 19, pot); P.arc(268, 228, 15, 3.3, 6.1, pot, 8); P.circ(268, 220, 5.5, '#e8b84b');
  P.poly([[244, 236], [226, 224], [240, 250]], pot); P.arc(294, 240, 11, -1.2, 1.2, pot, 6);
  P.circ(258, 242, 4, 'rgba(255,255,255,.75)'); P.circ(276, 248, 3.4, 'rgba(255,255,255,.75)');
  // cups + vase
  [[222, 256], [312, 258]].forEach(([x, y]) => { P.ell(x, y + 6, 15, 4.5, '#e8dcc2'); P.poly([[x - 11, y - 6], [x + 11, y - 6], [x + 8, y + 6], [x - 8, y + 6]], '#fff'); P.ell(x, y - 6, 11, 3.5, '#b57e4e'); });
  P.poly([[348, 262], [362, 262], [358, 238], [352, 238]], '#5d6f9e');
  P.flower(346, 230, 1.0, '#e87aa0'); P.flower(362, 226, 1.0, '#ffd95e'); P.flower(354, 218, 1.05, '#e8457a');
  // cake stand with cherries
  P.line(334, 252, 334, 236, '#c8a878', 5); P.ell(334, 254, 24, 5, '#e8dcc2');
  P.rect(312, 214, 44, 22, '#f6d8e2', 5); P.rect(312, 214, 44, 9, '#fff', 5);
  const cherries = v === 0 ? [[320, 212], [334, 208], [348, 212]] : [[327, 211]];
  cherries.forEach(([x, y]) => { P.circ(x, y, 6.5, '#c81e3a'); P.circ(x - 2, y - 2, 2, 'rgba(255,255,255,.8)'); P.line(x, y - 6, x + 4, y - 12, '#4a7a3a', 2); });
  // butterfly
  if (v === 0) {
    P.ell(422, 120, 15, 10, '#9a6ae8', -.7); P.ell(446, 120, 15, 10, '#b58af2', .7);
    P.ell(424, 138, 11, 8, '#7a4ac8', .6); P.ell(444, 138, 11, 8, '#8a5ae0', -.6);
    P.ell(434, 129, 4, 13, '#3a2e4a'); P.circ(434, 115, 4.5, '#3a2e4a');
    P.line(432, 112, 424, 102, '#3a2e4a', 2); P.line(436, 112, 444, 102, '#3a2e4a', 2);
    P.circ(420, 118, 3.4, '#ffd95e'); P.circ(448, 118, 3.4, '#ffd95e');
  }
  // birdbath + bird
  P.line(472, 268, 472, 322, '#b8c4c8', 10); P.ell(472, 326, 26, 7, '#9aaab0');
  P.ell(472, 262, 36, 11, '#c8d4d8'); P.ell(472, 259, 30, 8, '#8ec9e8');
  if (v === 0) {
    P.ell(472, 240, 15, 11, '#4a9ec8', -.3); P.circ(484, 231, 8, '#5db2dc');
    P.poly([[491, 231], [501, 234], [491, 237]], '#e8b84b'); P.circ(486, 229, 2, '#161616');
    P.poly([[459, 244], [444, 254], [462, 252]], '#35779e'); P.ell(470, 244, 9, 6, '#bfe6f5', -.3);
    P.line(468, 250, 468, 258, '#e8a84b', 2.5); P.line(476, 250, 476, 258, '#e8a84b', 2.5);
  }
  // cat under the table
  if (v === 0) {
    P.ell(272, 320, 26, 13, '#5a5a6e'); P.circ(296, 312, 12, '#5a5a6e');
    P.poly([[288, 304], [290, 292], [296, 302]], '#5a5a6e'); P.poly([[300, 302], [306, 292], [307, 304]], '#5a5a6e');
    P.circ(292, 311, 2.2, '#ffd95e'); P.circ(301, 311, 2.2, '#ffd95e');
    P.arc(246, 316, 16, 2.8, 4.6, '#48485a', 6); P.line(258, 310, 260, 328, '#48485a', 4); P.line(282, 310, 284, 328, '#48485a', 4);
  }
  // picnic basket + hat
  P.rect(96, 314, 46, 28, '#c8a878', 5); P.arc(119, 314, 20, 3.14, 0, '#a87c4e', 5); P.line(96, 326, 142, 326, '#a87c4e', 3);
  P.ell(420, 330, 30, 8, '#f6e3ba'); P.arc(420, 330, 17, 3.14, 0, '#f6e3ba'); P.arc(420, 328, 17, 3.14, 0, '#e8457a', 5);
}

const PAINTERS = [harbor, cabin, market, observatory, garden];

/** Draw painting `idx` (variant 0 original / 1 copy) into rect x,y,w,h. */
export function drawPainting(c, idx, variant, x, y, w, h) {
  c.save();
  c.beginPath(); c.roundRect(x, y, w, h, 4); c.clip();
  c.translate(x, y); c.scale(w / PW, h / PH);
  PAINTERS[idx](makePen(c), variant);
  // canvas weave + vignette so it reads as a painting, identical on both panels
  c.fillStyle = 'rgba(255,255,255,.035)';
  for (let i = 0; i < PW; i += 6) c.fillRect(i, 0, 1, PH);
  const g = c.createRadialGradient(PW / 2, PH / 2, PH * .45, PW / 2, PH / 2, PW * .72);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(30,18,8,.20)');
  c.fillStyle = g; c.fillRect(0, 0, PW, PH);
  c.restore();
}
