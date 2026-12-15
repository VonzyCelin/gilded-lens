// The Gilded Lens — a spot-the-difference atelier.
// Five paintings, each hung twice (THE ORIGINAL / THE COPY). Click either panel where
// the copyist slipped; found differences are ringed in gold on BOTH panels and entered
// in the catalogue. Hints, streaks, a timer, stars and a gallery complete the hunt.
// Screenshot staging: ?shot=title|play|market|end arranges a real mid-game state.
import { SCENES, PW, PH, drawPainting } from './scenes.js';
import { sfx } from './audio.js';

const cv = document.getElementById('stage');
const c = cv.getContext('2d');
const W = 1280, H = 720;
const GOLD = '#e8c15a', GOLD2 = '#f6df9a', INK = '#f3ead2', DIM = '#b8ab8e', PANEL = '#241b38';

// Painting frames in play: inner picture is exactly PW x PH.
const FRAMES = [
  { x: 36, y: 118, label: 'THE ORIGINAL' },
  { x: 664, y: 118, label: 'THE COPY' },
];
const FW = PW + 36, FH = PH + 62; // frame outer size (plaque strip at the bottom)

const S = {
  mode: 'title',           // title | gallery | play
  scene: 0, found: new Set(), hints: 3, mistakes: 0, score: 0, streak: 0,
  seconds: 0, paused: false, complete: false, completeAt: 0, stars: 0,
  hintDiff: -1, hintUntil: 0, particles: [], marks: [], toast: '', toastUntil: 0,
  reticle: { panel: 0, x: PW / 2, y: PH / 2, on: false },
  progress: SCENES.map(() => 0), frozen: false, lastFound: -1, lastFoundAt: 0,
};
try { const p = JSON.parse(localStorage.getItem('gilded-lens') || 'null'); if (Array.isArray(p)) S.progress = p.slice(0, 5).concat([0, 0, 0, 0, 0]).slice(0, 5); } catch {}

let buttons = [];
function button(x, y, w, h, label, action, opts = {}) {
  buttons.push({ x, y, w, h, label, action, ...opts });
  c.save();
  const g = c.createLinearGradient(x, y, x, y + h);
  if (opts.primary) { g.addColorStop(0, '#f0cd72'); g.addColorStop(1, '#c99a34'); }
  else { g.addColorStop(0, '#3a2e56'); g.addColorStop(1, '#2a2144'); }
  c.fillStyle = g; c.beginPath(); c.roundRect(x, y, w, h, h / 2); c.fill();
  c.strokeStyle = opts.primary ? '#ffe9a0' : 'rgba(232,193,90,.55)'; c.lineWidth = 1.6; c.stroke();
  c.fillStyle = opts.primary ? '#33270a' : INK;
  c.font = `600 ${opts.size || 17}px Georgia, serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(label, x + w / 2, y + h / 2 + 1);
  c.restore();
}
function text(str, x, y, size, col = INK, align = 'left', weight = 400, font = 'Georgia, serif') {
  c.fillStyle = col; c.font = `${weight} ${size}px ${font}`; c.textAlign = align; c.textBaseline = 'middle';
  c.fillText(str, x, y);
}
const fmtTime = s => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const remaining = () => SCENES[S.scene].diffs.length - S.found.size;

function backdrop() {
  const g = c.createRadialGradient(W / 2, 300, 120, W / 2, 360, 900);
  g.addColorStop(0, '#2e2450'); g.addColorStop(.6, '#1d1633'); g.addColorStop(1, '#120d20');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.strokeStyle = 'rgba(232,193,90,.16)'; c.lineWidth = 2; c.strokeRect(14, 14, W - 28, H - 28);
  c.strokeStyle = 'rgba(232,193,90,.08)'; c.strokeRect(22, 22, W - 44, H - 44);
  // soft wall-sconce glows in the top corners (kept clear of header text)
  [36, W - 36].forEach(x => {
    const rg = c.createRadialGradient(x, 36, 4, x, 36, 150);
    rg.addColorStop(0, 'rgba(255,214,120,.28)'); rg.addColorStop(1, 'rgba(255,214,120,0)');
    c.fillStyle = rg; c.beginPath(); c.arc(x, 36, 150, 0, 7); c.fill();
  });
}

function gildedFrame(x, y, w, h, label) {
  const g = c.createLinearGradient(x, y, x + w, y + h);
  g.addColorStop(0, '#8a6428'); g.addColorStop(.25, '#e8c15a'); g.addColorStop(.5, '#a87c34');
  g.addColorStop(.75, '#f0d488'); g.addColorStop(1, '#8a6428');
  c.save();
  c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 22; c.shadowOffsetY = 8;
  c.fillStyle = g; c.beginPath(); c.roundRect(x, y, w, h, 10); c.fill();
  c.restore();
  c.strokeStyle = 'rgba(70,48,10,.8)'; c.lineWidth = 2; c.beginPath(); c.roundRect(x + 7, y + 7, w - 14, h - 14, 7); c.stroke();
  c.strokeStyle = 'rgba(255,240,190,.65)'; c.lineWidth = 1.4; c.beginPath(); c.roundRect(x + 13, y + 13, w - 26, h - 26, 5); c.stroke();
  // corner rosettes
  [[x + 16, y + 16], [x + w - 16, y + 16], [x + 16, y + h - 16], [x + w - 16, y + h - 16]].forEach(([cx, cy]) => {
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; c.fillStyle = '#f6df9a'; c.beginPath(); c.arc(cx + Math.cos(a) * 5, cy + Math.sin(a) * 5, 3.2, 0, 7); c.fill(); }
    c.fillStyle = '#8a6428'; c.beginPath(); c.arc(cx, cy, 3, 0, 7); c.fill();
  });
  if (label) {
    const pw = 190, px = x + w / 2 - pw / 2, py = y + h - 42;
    const pg = c.createLinearGradient(px, py, px, py + 30);
    pg.addColorStop(0, '#f0d488'); pg.addColorStop(1, '#b58a3a');
    c.fillStyle = pg; c.beginPath(); c.roundRect(px, py, pw, 30, 6); c.fill();
    c.strokeStyle = 'rgba(70,48,10,.7)'; c.lineWidth = 1.4; c.stroke();
    text(label, x + w / 2, py + 16, 16, '#3a2a08', 'center', 700);
  }
}

function goldRing(cx, cy, r, now, fresh) {
  const pulse = fresh ? 1 + Math.sin(now / 160) * .05 : 1;
  c.save();
  c.shadowColor = 'rgba(255,200,60,.9)'; c.shadowBlur = 12;
  c.strokeStyle = GOLD; c.lineWidth = 4.5;
  c.beginPath(); c.arc(cx, cy, r * pulse, 0, 7); c.stroke();
  c.strokeStyle = 'rgba(255,246,210,.95)'; c.lineWidth = 1.8;
  c.beginPath(); c.arc(cx, cy, (r - 5) * pulse, 0, 7); c.stroke();
  c.shadowBlur = 0;
  // check badge
  const bx = cx + r * .72, by = cy - r * .72;
  c.fillStyle = GOLD; c.beginPath(); c.arc(bx, by, 11, 0, 7); c.fill();
  c.strokeStyle = '#7a5a14'; c.lineWidth = 1.6; c.stroke();
  c.strokeStyle = '#33270a'; c.lineWidth = 2.6; c.lineCap = 'round';
  c.beginPath(); c.moveTo(bx - 5, by); c.lineTo(bx - 1.5, by + 4); c.lineTo(bx + 5.5, by - 4.5); c.stroke();
  c.restore();
}

function counterPill(cx, cy, n, total) {
  const label = n === 0 ? 'Every difference catalogued!' : `${n} difference${n === 1 ? '' : 's'} remain`;
  c.font = '700 24px Georgia, serif';
  const w = Math.max(320, c.measureText(label).width + 120), h = 48;
  const x = cx - w / 2, y = cy - h / 2;
  c.save();
  c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 14; c.shadowOffsetY = 4;
  const g = c.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, '#f6df9a'); g.addColorStop(.5, '#e8c15a'); g.addColorStop(1, '#c99a34');
  c.fillStyle = g; c.beginPath(); c.roundRect(x, y, w, h, h / 2); c.fill();
  c.restore();
  c.strokeStyle = '#7a5a14'; c.lineWidth = 2; c.beginPath(); c.roundRect(x + 3, y + 3, w - 6, h - 6, h / 2 - 3); c.stroke();
  // magnifier glyph
  c.strokeStyle = '#33270a'; c.lineWidth = 3.4; c.lineCap = 'round';
  c.beginPath(); c.arc(x + 36, cy - 3, 10, 0, 7); c.stroke();
  c.beginPath(); c.moveTo(x + 43, cy + 5); c.lineTo(x + 52, cy + 14); c.stroke();
  text(label, cx + 18, cy + 1, 24, '#33270a', 'center', 700);
  return { x, y, w, h };
}

function pips(cx, cy, total, foundCount) {
  const gap = 26, x0 = cx - (total - 1) * gap / 2;
  for (let i = 0; i < total; i++) {
    c.beginPath(); c.arc(x0 + i * gap, cy, 8, 0, 7);
    if (i < foundCount) { c.fillStyle = GOLD; c.fill(); c.strokeStyle = '#7a5a14'; }
    else { c.fillStyle = 'rgba(255,255,255,.08)'; c.fill(); c.strokeStyle = 'rgba(232,193,90,.6)'; }
    c.lineWidth = 1.8; c.stroke();
    if (i < foundCount) { c.strokeStyle = '#33270a'; c.lineWidth = 2.2; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0 + i * gap - 3.5, cy); c.lineTo(x0 + i * gap - 1, cy + 3); c.lineTo(x0 + i * gap + 4, cy - 3.5); c.stroke(); }
  }
}

function starsRow(cx, cy, n, r = 17) {
  for (let i = 0; i < 3; i++) {
    const x = cx + (i - 1) * (r * 2 + 12);
    c.save(); c.translate(x, cy); c.beginPath();
    for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rad = k % 2 ? r * .45 : r; c[k ? 'lineTo' : 'moveTo'](Math.cos(a) * rad, Math.sin(a) * rad); }
    c.closePath();
    if (i < n) { c.shadowColor = 'rgba(255,205,70,.9)'; c.shadowBlur = 14; c.fillStyle = GOLD; }
    else c.fillStyle = 'rgba(255,255,255,.14)';
    c.fill(); c.strokeStyle = 'rgba(122,90,20,.8)'; c.lineWidth = 1.6; c.stroke(); c.restore();
  }
}

// ---------------- play ----------------
function startScene(i) {
  S.mode = 'play'; S.scene = i; S.found = new Set(); S.hints = 3; S.mistakes = 0;
  S.streak = 0; S.seconds = 0; S.paused = false; S.complete = false; S.hintDiff = -1;
  S.particles = []; S.marks = []; S.lastFound = -1;
  S.toast = `Find ${SCENES[i].diffs.length} differences — click either painting.`; S.toastUntil = performance.now() + 3400;
}
function burst(x, y) {
  for (let i = 0; i < 26; i++) {
    const a = Math.random() * Math.PI * 2, sp = 40 + Math.random() * 150;
    S.particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 50, life: 1, r: 2 + Math.random() * 3.5, col: ['#f6df9a', '#e8c15a', '#fff3c8', '#e87aa0'][i % 4] });
  }
}
function guess(panel, px, py, now) {
  if (S.mode !== 'play' || S.paused || S.complete) return;
  const diffs = SCENES[S.scene].diffs;
  let best = -1, bestD = 1e9;
  diffs.forEach((d, i) => { const dist = Math.hypot(px - d.x, py - d.y); if (dist < d.r + 12 && dist < bestD) { best = i; bestD = dist; } });
  const fx = FRAMES[panel].x + 18, fy = FRAMES[panel].y + 18;
  if (best >= 0 && !S.found.has(best)) {
    S.found.add(best); S.streak++; S.lastFound = best; S.lastFoundAt = now;
    const pts = 100 + (S.streak - 1) * 25; S.score += pts;
    if (S.hintDiff === best) S.hintDiff = -1;
    burst(fx + diffs[best].x, fy + diffs[best].y);
    burst(FRAMES[1 - panel].x + 18 + diffs[best].x, FRAMES[1 - panel].y + 18 + diffs[best].y);
    S.toast = `Catalogued: ${diffs[best].label}  (+${pts})`; S.toastUntil = now + 2600;
    sfx.find(S.streak);
    if (remaining() === 0) finishScene(now);
  } else if (best >= 0) {
    S.toast = `Already catalogued: ${diffs[best].label}.`; S.toastUntil = now + 1800;
  } else {
    S.mistakes++; S.streak = 0; S.score = Math.max(0, S.score - 25);
    S.marks.push({ panel, x: px, y: py, until: now + 900 });
    S.toast = 'The copyist was faithful there.  (−25)'; S.toastUntil = now + 1800;
    sfx.mistake();
  }
}
function finishScene(now) {
  S.complete = true; S.completeAt = now;
  const timeBonus = Math.max(0, 300 - Math.floor(S.seconds)) ;
  S.score += timeBonus;
  S.stars = (S.mistakes <= 2 && S.hints >= 2) ? 3 : (S.mistakes <= 6 ? 2 : 1);
  if (S.stars > S.progress[S.scene]) {
    S.progress[S.scene] = S.stars;
    try { localStorage.setItem('gilded-lens', JSON.stringify(S.progress)); } catch {}
  }
  sfx.complete();
}
function useHint(now) {
  if (S.mode !== 'play' || S.paused || S.complete) return;
  if (S.hints <= 0) { S.toast = 'No hints left for this painting.'; S.toastUntil = now + 1800; return; }
  const open = SCENES[S.scene].diffs.map((d, i) => i).filter(i => !S.found.has(i));
  if (!open.length) return;
  S.hints--; S.score = Math.max(0, S.score - 40);
  S.hintDiff = open[Math.floor(Math.random() * open.length)];
  S.hintUntil = now + 3200;
  S.toast = 'The lens glimmers where the copyist slipped…  (−40)'; S.toastUntil = now + 2400;
  sfx.hint();
}

function drawPlay(now) {
  const sc = SCENES[S.scene];
  text('THE GILDED LENS', 48, 44, 21, GOLD2, 'left', 700);
  text(`${sc.sub} · ${sc.name}`, 48, 72, 17, DIM, 'left', 400);
  counterPill(W / 2, 56, remaining(), sc.diffs.length);
  text(`Score ${S.score}`, W - 48, 42, 21, INK, 'right', 700);
  text(`${fmtTime(S.seconds)}   ·   Mistakes ${S.mistakes}${S.streak > 1 ? `   ·   Streak ×${S.streak}` : ''}`, W - 48, 70, 16, DIM, 'right');

  FRAMES.forEach((f, panel) => {
    gildedFrame(f.x, f.y, FW, FH, f.label);
    drawPainting(c, S.scene, panel, f.x + 18, f.y + 18, PW, PH);
    // found rings on BOTH panels
    sc.diffs.forEach((d, i) => {
      if (S.found.has(i)) goldRing(f.x + 18 + d.x, f.y + 18 + d.y, d.r, now, i === S.lastFound && now - S.lastFoundAt < 1600);
    });
    // hint ring (dashed, pulsing) on both panels too
    if (S.hintDiff >= 0 && now < S.hintUntil) {
      const d = sc.diffs[S.hintDiff], r = d.r + 8 + Math.sin(now / 180) * 5;
      c.save(); c.strokeStyle = '#8ef2ff'; c.lineWidth = 3.4; c.setLineDash([9, 7]); c.lineDashOffset = -now / 40;
      c.shadowColor = 'rgba(120,230,255,.9)'; c.shadowBlur = 12;
      c.beginPath(); c.arc(f.x + 18 + d.x, f.y + 18 + d.y, r, 0, 7); c.stroke(); c.restore();
    }
    // mistake marks
    S.marks.filter(m => m.panel === panel && now < m.until).forEach(m => {
      const a = Math.min(1, (m.until - now) / 400);
      c.strokeStyle = `rgba(240,90,90,${a})`; c.lineWidth = 4; c.lineCap = 'round';
      const x = f.x + 18 + m.x, y = f.y + 18 + m.y;
      c.beginPath(); c.moveTo(x - 11, y - 11); c.lineTo(x + 11, y + 11); c.moveTo(x + 11, y - 11); c.lineTo(x - 11, y + 11); c.stroke();
    });
    // keyboard reticle
    if (S.reticle.on && S.reticle.panel === panel && !S.complete) {
      const x = f.x + 18 + S.reticle.x, y = f.y + 18 + S.reticle.y;
      c.strokeStyle = '#8ef2ff'; c.lineWidth = 2.6;
      c.beginPath(); c.arc(x, y, 17, 0, 7); c.stroke();
      c.beginPath(); c.moveTo(x - 26, y); c.lineTo(x - 8, y); c.moveTo(x + 8, y); c.lineTo(x + 26, y);
      c.moveTo(x, y - 26); c.lineTo(x, y - 8); c.moveTo(x, y + 8); c.lineTo(x, y + 26); c.stroke();
    }
  });

  // bottom catalogue panel (the completion modal takes its place when finished)
  const by = 548;
  if (!S.complete) {
  c.fillStyle = 'rgba(20,14,36,.72)'; c.beginPath(); c.roundRect(36, by, W - 72, 138, 14); c.fill();
  c.strokeStyle = 'rgba(232,193,90,.4)'; c.lineWidth = 1.6; c.stroke();
  text('CATALOGUED', 60, by + 26, 15, GOLD, 'left', 700);
  const foundLabels = sc.diffs.filter((d, i) => S.found.has(i)).map(d => d.label);
  if (!foundLabels.length) text('Nothing catalogued yet — compare the pair and click where the copy differs.', 60, by + 62, 17, DIM);
  else {
    let cx = 60, cy = by + 58;
    c.font = '16px Georgia, serif';
    foundLabels.forEach(lab => {
      const w = c.measureText(lab).width + 34;
      if (cx + w > 760) { cx = 60; cy += 36; }
      c.fillStyle = 'rgba(232,193,90,.16)'; c.beginPath(); c.roundRect(cx, cy - 15, w, 30, 15); c.fill();
      c.strokeStyle = 'rgba(232,193,90,.55)'; c.lineWidth = 1.3; c.stroke();
      text('✓', cx + 15, cy + 1, 15, GOLD, 'center', 700);
      text(lab, cx + 27, cy + 1, 16, INK);
      cx += w + 10;
    });
  }
  pips(1010, by + 30, sc.diffs.length, S.found.size);
  if (!S.complete) {
    button(806, by + 56, 150, 44, `Hint  (${S.hints} left)`, () => useHint(performance.now()));
    button(968, by + 56, 118, 44, S.paused ? 'Resume' : 'Pause', () => { S.paused = !S.paused; sfx.click(); });
    button(1098, by + 56, 118, 44, 'Gallery', () => { S.mode = 'gallery'; sfx.click(); });
  }
  if (now < S.toastUntil && !S.complete) text(S.toast, 60, by + 118, 17, GOLD2);
  }

  // particles
  S.particles = S.particles.filter(p => p.life > 0);
  S.particles.forEach(p => {
    c.globalAlpha = Math.max(0, p.life); c.fillStyle = p.col;
    c.beginPath(); c.arc(p.x, p.y, p.r, 0, 7); c.fill(); c.globalAlpha = 1;
  });

  if (S.paused && !S.complete) {
    c.fillStyle = 'rgba(10,7,20,.72)'; c.fillRect(0, 0, W, H);
    text('Paused', W / 2, 300, 54, GOLD2, 'center', 700);
    text('The paintings wait, patiently mismatched.', W / 2, 348, 19, DIM, 'center');
    button(W / 2 - 110, 384, 220, 52, 'Resume the hunt', () => { S.paused = false; }, { primary: true, size: 19 });
    button(W / 2 - 110, 452, 220, 48, 'Back to gallery', () => { S.mode = 'gallery'; S.paused = false; });
  }
  if (S.complete) drawComplete(now);
}

function drawComplete(now) {
  const sc = SCENES[S.scene];
  const last = S.scene === SCENES.length - 1;
  const allDone = S.progress.every(p => p > 0);
  c.fillStyle = 'rgba(10,7,20,.16)'; c.fillRect(0, 0, W, H);
  const mw = 700, mh = 196, mx = W / 2 - mw / 2, my = 496;
  c.save();
  c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 30; c.shadowOffsetY = 10;
  const g = c.createLinearGradient(mx, my, mx, my + mh);
  g.addColorStop(0, '#33265a'); g.addColorStop(1, '#211840');
  c.fillStyle = g; c.beginPath(); c.roundRect(mx, my, mw, mh, 18); c.fill();
  c.restore();
  c.strokeStyle = GOLD; c.lineWidth = 2.4; c.beginPath(); c.roundRect(mx + 4, my + 4, mw - 8, mh - 8, 15); c.stroke();
  text(last && allDone ? 'The whole collection is catalogued!' : 'Painting complete!', W / 2, my + 38, 32, GOLD2, 'center', 700);
  starsRow(W / 2, my + 80, S.stars, 19);
  text(`${sc.diffs.length} of ${sc.diffs.length} differences  ·  ${fmtTime(S.seconds)}  ·  ${S.mistakes} mistake${S.mistakes === 1 ? '' : 's'}  ·  Score ${S.score}`,
    W / 2, my + 116, 18, INK, 'center');
  if (!last) button(W / 2 - 252, my + 134, 236, 46, 'Next painting →', () => startScene(S.scene + 1), { primary: true, size: 18 });
  else button(W / 2 - 252, my + 134, 236, 46, 'Hunt again', () => startScene(0), { primary: true, size: 18 });
  button(W / 2 + 16, my + 134, 236, 46, 'Gallery', () => { S.mode = 'gallery'; });
}

// ---------------- title ----------------
function drawTitle(now) {
  text('THE GILDED LENS', W / 2, 74, 58, GOLD2, 'center', 700);
  text('a spot-the-difference atelier  ·  five paintings, each copied once, imperfectly', W / 2, 116, 19, DIM, 'center');
  const pw = 400, ph = Math.round(pw * PH / PW), fw = pw + 30, fh = ph + 58;
  const y = 146;
  [[W / 2 - fw - 22, 'THE ORIGINAL', 0], [W / 2 + 22, 'THE COPY', 1]].forEach(([x, label, variant]) => {
    gildedFrame(x, y, fw, fh, label);
    drawPainting(c, 0, variant, x + 15, y + 15, pw, ph);
    // two example rings, so the mechanic reads at a glance
    [0, 4].forEach(i => {
      const d = SCENES[0].diffs[i];
      goldRing(x + 15 + d.x / PW * pw, y + 15 + d.y / PH * ph, d.r / PW * pw, now, false);
    });
  });
  counterPill(W / 2, y + fh + 42, 6, 8);
  text('Click either painting where the copyist slipped. Gold rings mark each catalogued difference — on both panels.',
    W / 2, y + fh + 92, 17, DIM, 'center');
  button(W / 2 - 252, y + fh + 116, 240, 54, 'Begin the hunt', () => startScene(0), { primary: true, size: 20 });
  button(W / 2 + 12, y + fh + 116, 240, 54, 'Visit the gallery', () => { S.mode = 'gallery'; sfx.click(); }, { size: 20 });
  text('41 differences hide across the collection  ·  hints, streaks & stars  ·  keyboard: arrows + Enter, Tab swaps panel, H hint, P pause',
    W / 2, H - 34, 15, 'rgba(184,171,142,.85)', 'center');
}

// ---------------- gallery ----------------
function drawGallery(now) {
  text('THE GALLERY', W / 2, 66, 44, GOLD2, 'center', 700);
  text('Choose a painting. Every copy hides its differences in plain sight.', W / 2, 104, 18, DIM, 'center');
  const tw = 224, th = Math.round(tw * PH / PW), fw = tw + 24, fh = th + 96;
  SCENES.forEach((sc, i) => {
    const x = 44 + i * (fw + 14), y = 150;
    gildedFrame(x, y, fw, fh, null);
    drawPainting(c, i, 0, x + 12, y + 12, tw, th);
    // a teasing half-pair: the copy's bottom strip, aligned under the original
    c.save(); c.beginPath(); c.rect(x + 12, y + 12 + th - 26, tw, 26); c.clip();
    drawPainting(c, i, 1, x + 12, y + 12, tw, th); c.restore();
    c.fillStyle = 'rgba(20,14,36,.55)'; c.fillRect(x + 12, y + 12 + th - 26, tw, 26);
    text('…and its copy', x + fw / 2, y + 12 + th - 13, 13, GOLD2, 'center');
    text(sc.sub, x + fw / 2, y + fh - 66, 14, GOLD, 'center', 700);
    text(sc.name, x + fw / 2, y + fh - 42, 17, INK, 'center', 700);
    starsRow(x + fw / 2, y + fh - 16, S.progress[i], 10);
    buttons.push({ x, y, w: fw, h: fh, action: () => startScene(i) });
  });
  const total = S.progress.reduce((a, b) => a + b, 0);
  text(total ? `Collection stars: ${total} of 15` : 'No paintings catalogued yet — the first copy awaits.', W / 2, 512, 19, DIM, 'center');
  button(W / 2 - 130, 548, 260, 52, 'Begin with Painting I', () => startScene(0), { primary: true, size: 19 });
  text('Each painting: 8–9 differences  ·  3 hints  ·  mistakes cost 25, streaks pay extra', W / 2, 648, 16, DIM, 'center');
}

// ---------------- loop / input ----------------
let lastT = performance.now();
function frame(now) {
  const dt = Math.min(.05, (now - lastT) / 1000); lastT = now;
  if (S.mode === 'play' && !S.paused && !S.complete && !S.frozen) S.seconds += dt;
  S.particles.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt; p.life -= dt * 1.15; });
  buttons = [];
  backdrop();
  if (S.mode === 'title') drawTitle(now);
  else if (S.mode === 'gallery') drawGallery(now);
  else drawPlay(now);
  requestAnimationFrame(frame);
}

function toCanvas(e) {
  const r = cv.getBoundingClientRect();
  return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H };
}
cv.addEventListener('pointerdown', e => {
  sfx.unlock();
  const { x, y } = toCanvas(e), now = performance.now();
  for (let i = buttons.length - 1; i >= 0; i--) {
    const b = buttons[i];
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) { b.action(); return; }
  }
  if (S.mode === 'play') {
    FRAMES.forEach((f, panel) => {
      const px = x - (f.x + 18), py = y - (f.y + 18);
      if (px >= 0 && px <= PW && py >= 0 && py <= PH) guess(panel, px, py, now);
    });
  }
});
window.addEventListener('keydown', e => {
  const now = performance.now(), r = S.reticle;
  if (e.key === 'Tab') { e.preventDefault(); r.on = true; r.panel = 1 - r.panel; }
  else if (e.key.startsWith('Arrow')) {
    e.preventDefault(); r.on = true;
    const step = e.shiftKey ? 26 : 11;
    if (e.key === 'ArrowLeft') r.x -= step; if (e.key === 'ArrowRight') r.x += step;
    if (e.key === 'ArrowUp') r.y -= step; if (e.key === 'ArrowDown') r.y += step;
    r.x = Math.max(6, Math.min(PW - 6, r.x)); r.y = Math.max(6, Math.min(PH - 6, r.y));
  }
  else if (e.key === 'Enter' || e.key === ' ') { if (S.mode === 'play') { r.on = true; guess(r.panel, r.x, r.y, now); } else if (S.mode !== 'play') startScene(0); }
  else if (e.key === 'h' || e.key === 'H') useHint(now);
  else if (e.key === 'p' || e.key === 'P' || e.key === 'Escape') { if (S.mode === 'play' && !S.complete) S.paused = !S.paused; }
});

// ---------------- screenshot staging ----------------
// ?shot=title|play|market|end arranges a genuine state (real found set, score, timer)
// and freezes the clock, so the four dossier screenshots are honest and reproducible.
(function stage() {
  const q = new URLSearchParams(location.search);
  const shot = q.get('shot');
  if (!shot) return;
  S.frozen = true;
  const now = performance.now();
  if (shot === 'title') { S.mode = 'title'; }
  else if (shot === 'play' || shot === 'market') {
    const idx = shot === 'play' ? 0 : 2;
    startScene(idx);
    const picks = shot === 'play' ? [0, 2, 4] : [0, 1, 5, 6];
    picks.forEach(i => S.found.add(i));
    S.score = shot === 'play' ? 375 : 525; S.streak = picks.length;
    S.mistakes = 1; S.hints = 2; S.seconds = shot === 'play' ? 84 : 137;
    S.lastFound = picks[picks.length - 1]; S.lastFoundAt = now - 400;
    S.toast = `Catalogued: ${SCENES[idx].diffs[S.lastFound].label}`;
    S.toastUntil = now + 60000;
  } else if (shot === 'end') {
    startScene(4);
    SCENES[4].diffs.forEach((d, i) => S.found.add(i));
    S.score = 1240; S.streak = 8; S.mistakes = 1; S.hints = 2; S.seconds = 186;
    S.progress = [3, 2, 3, 2, 3];
    S.complete = true; S.stars = 3; S.completeAt = now;
    S.lastFound = 7; S.lastFoundAt = now - 400;
  }
})();

requestAnimationFrame(frame);
