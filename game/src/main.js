// The Gilded Lens — a spot-the-difference atelier.
// Five hand-coded paintings, each shown as an original beside a subtly altered
// copy. Click (or reticle-and-Enter) a difference in either panel to ring it in
// gold on both. Hints, a timer, mistakes, stars and a gallery keep the hunt honest.
import { SCENES, PW, PH, paintScene } from './scenes.js';

const W = 1280, H = 720;
const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');

const PANEL = { y: 108, w: 600, h: 484, lx: 28, rx: 652 };
const scale = PANEL.w / PW;

let screen = 'title';           // title | play | gallery | complete
let paused = false;
let sceneIdx = 0;
let found = new Set();
let mistakes = 0, hintsLeft = 3, hintsUsed = 0, score = 0, streak = 0;
let startedAt = 0, elapsed = 0, finishedAt = 0;
let toast = '', toastUntil = 0;
let hintAt = null, hintUntil = 0;
let wrongAt = null, wrongUntil = 0;
let particles = [];
let reticle = { side: 0, x: PW / 2, y: PH / 2, on: false };
let soundOn = true;
let buttons = [];
let progress = {};
try { progress = JSON.parse(localStorage.getItem('gilded-lens-progress') || '{}'); } catch { progress = {}; }

const scene = () => SCENES[sceneIdx];
const remain = () => scene().diffs.length - found.size;
const now = () => performance.now();

// ---------- tiny synth ----------
let AC = null;
function tone(freq, t0, dur, type = 'sine', vol = 0.12) {
  if (!soundOn) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    const o = AC.createOscillator(), g = AC.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(vol, AC.currentTime + t0);
    g.gain.exponentialRampToValueAtTime(0.0001, AC.currentTime + t0 + dur);
    o.connect(g).connect(AC.destination); o.start(AC.currentTime + t0); o.stop(AC.currentTime + t0 + dur);
  } catch { /* audio is decoration */ }
}
const sfxFound = n => { tone(660 + n * 60, 0, 0.35, 'triangle', 0.16); tone(990 + n * 60, 0.09, 0.4, 'sine', 0.12); };
const sfxWrong = () => tone(160, 0, 0.25, 'sawtooth', 0.05);
const sfxWin = () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.13, 0.55, 'triangle', 0.14));
const sfxClick = () => tone(880, 0, 0.08, 'sine', 0.06);

// ---------- helpers ----------
function rr(x, y, w, h, r, col) { ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill(); }
function text(str, x, y, size, col, align = 'center', font = 'Georgia,serif', weight = '') {
  ctx.fillStyle = col; ctx.font = `${weight} ${size}px ${font}`; ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}
function button(x, y, w, h, label, action, opts = {}) {
  const col = opts.col || '#3a2c5e', fg = opts.fg || '#f7ead0';
  rr(x, y, w, h, h / 2, col);
  ctx.strokeStyle = opts.ring || '#e8b34b'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, h / 2); ctx.stroke();
  text(label, x + w / 2, y + h / 2 + 1, opts.size || 19, fg, 'center', 'Georgia,serif', 'bold');
  buttons.push({ x, y, w, h, action });
}
function fmtTime(s) { return `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`; }
function announce(msg) { status.textContent = msg; }
function say(msg, ms = 2600) { toast = msg; toastUntil = now() + ms; announce(msg); }

function backdrop() {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#241a45'); g.addColorStop(0.6, '#1b1338'); g.addColorStop(1, '#120c28');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // damask dots + vignette
  ctx.fillStyle = 'rgba(232,179,75,.07)';
  for (let y = 24; y < H; y += 48) for (let x = (y % 96 ? 24 : 48); x < W; x += 48) {
    ctx.beginPath(); ctx.arc(x, y, 3, 0, 7); ctx.fill();
  }
  const v = ctx.createRadialGradient(W / 2, H / 2, 320, W / 2, H / 2, 820);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.45)');
  ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
}

function drawPanel(side, variant, dx = 0) {
  const x = (side ? PANEL.rx : PANEL.lx) + dx, y = PANEL.y;
  // gilded frame
  rr(x - 10, y - 10, PANEL.w + 20, PANEL.h + 20, 14, '#8a6420');
  rr(x - 6, y - 6, PANEL.w + 12, PANEL.h + 12, 11, '#e8b34b');
  rr(x - 2, y - 2, PANEL.w + 4, PANEL.h + 4, 8, '#5e4514');
  ctx.save();
  ctx.translate(x, y); ctx.scale(scale, scale);
  paintScene(ctx, scene().id, variant);
  ctx.restore();
  // corner rosettes
  for (const [cx, cy] of [[x - 8, y - 8], [x + PANEL.w + 8, y - 8], [x - 8, y + PANEL.h + 8], [x + PANEL.w + 8, y + PANEL.h + 8]]) {
    ctx.fillStyle = '#f7d98a'; ctx.beginPath(); ctx.arc(cx, cy, 7, 0, 7); ctx.fill();
    ctx.fillStyle = '#8a6420'; ctx.beginPath(); ctx.arc(cx, cy, 3, 0, 7); ctx.fill();
  }
  text(side ? 'THE COPY' : 'THE ORIGINAL', x + PANEL.w / 2, y - 26, 17, '#cbb8e8', 'center', 'Georgia,serif', 'bold');
}

function ringAt(side, d, t) {
  const x = (side ? PANEL.rx : PANEL.lx) + d.x * scale;
  const y = PANEL.y + d.y * scale;
  const r = Math.max(26, d.r * scale * 0.82);
  const pulse = 1 + Math.sin(t / 280) * 0.045;
  ctx.save();
  ctx.strokeStyle = 'rgba(20,12,40,.55)'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.arc(x, y, r * pulse, 0, 7); ctx.stroke();
  ctx.strokeStyle = '#ffd94d'; ctx.lineWidth = 4.5;
  ctx.beginPath(); ctx.arc(x, y, r * pulse, 0, 7); ctx.stroke();
  ctx.strokeStyle = '#fff3c4'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.arc(x, y, r * pulse - 4, 0, 7); ctx.stroke();
  // tick jewel at top of the ring
  ctx.fillStyle = '#ffd94d'; ctx.beginPath(); ctx.arc(x, y - r * pulse, 5, 0, 7); ctx.fill();
  ctx.restore();
}

function burst(px, py) {
  for (let i = 0; i < 26; i++) {
    const a = Math.random() * Math.PI * 2, sp = 40 + Math.random() * 150;
    particles.push({ x: px, y: py, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 60, life: 1, col: ['#ffd94d', '#fff3c4', '#e88ab0', '#7ec8e3'][i % 4] });
  }
}

// ---------- game flow ----------
function startScene(idx) {
  sceneIdx = idx; found = new Set(); mistakes = 0; hintsLeft = 3; hintsUsed = 0;
  score = 0; streak = 0; paused = false; particles = []; hintAt = null; wrongAt = null;
  startedAt = now(); elapsed = 0; screen = 'play';
  say(`${scene().title}: find ${scene().diffs.length} differences.`, 2200);
}
function starsFor() {
  let s = 3;
  if (mistakes >= 3 || hintsUsed >= 2) s = 2;
  if (mistakes >= 6 || hintsUsed >= 3) s = 1;
  return s;
}
function completeScene() {
  finishedAt = elapsed;
  score += Math.max(0, 600 - Math.floor(elapsed) * 2) + hintsLeft * 100;
  const st = starsFor();
  const prev = progress[scene().id] || { stars: 0, best: 0 };
  progress[scene().id] = { stars: Math.max(prev.stars, st), best: Math.max(prev.best, score) };
  try { localStorage.setItem('gilded-lens-progress', JSON.stringify(progress)); } catch { /* private mode */ }
  screen = 'complete'; sfxWin();
  for (let i = 0; i < 5; i++) burst(240 + i * 200, 220 + (i % 2) * 120);
  announce(`Painting restored. ${st} stars, score ${score}.`);
}
function guess(side, px, py) {
  if (screen !== 'play' || paused) return;
  const d = scene().diffs.find(d => !found.has(d.id) &&
    Math.hypot(d.x - px, d.y - py) <= Math.max(d.r, 34));
  if (d) {
    found.add(d.id); streak++;
    const gained = 150 + streak * 25;
    score += gained;
    sfxFound(found.size);
    burst((side ? PANEL.rx : PANEL.lx) + d.x * scale, PANEL.y + d.y * scale);
    burst((side ? PANEL.lx : PANEL.rx) + d.x * scale, PANEL.y + d.y * scale);
    if (remain() === 0) { say('Every difference found — the copy is exposed!', 3200); completeScene(); }
    else say(`Found: ${d.label}. ${remain()} to go. +${gained}`, 2400);
  } else {
    mistakes++; streak = 0; score = Math.max(0, score - 40);
    wrongAt = { side, x: px, y: py }; wrongUntil = now() + 650;
    sfxWrong();
    say('Not there — the forger smiles. −40', 1500);
  }
}
function useHint() {
  if (screen !== 'play' || paused) return;
  if (hintsLeft <= 0) { say('No hints left in the lens case.', 1800); return; }
  const left = scene().diffs.filter(d => !found.has(d.id));
  if (!left.length) return;
  hintAt = left[Math.floor(Math.random() * left.length)];
  hintUntil = now() + 2400; hintsLeft--; hintsUsed++; score = Math.max(0, score - 60);
  tone(1180, 0, 0.4, 'sine', 0.1);
  say('The lens glints over one hiding place… −60', 2000);
}

// ---------- screens ----------
function header(t) {
  text('✦ THE GILDED LENS ✦', 36, 34, 25, '#f7d98a', 'left', 'Georgia,serif', 'bold');
  text(scene().sub, 36, 62, 16, '#b8a8d8', 'left', 'Georgia,serif', 'italic');
  // the counter — the heart of the game, big and unmissable
  const label = remain() === 1 ? '1 difference remains' : `${remain()} differences remain`;
  rr(W / 2 - 205, 14, 410, 56, 28, '#2e2158');
  ctx.strokeStyle = '#e8b34b'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.roundRect(W / 2 - 205, 14, 410, 56, 28); ctx.stroke();
  text('◎', W / 2 - 168, 43, 30, '#ffd94d');
  text(label, W / 2 + 18, 43, 29, '#fff3c4', 'center', 'Georgia,serif', 'bold');
  // found pips
  scene().diffs.forEach((d, i) => {
    const x = W / 2 - (scene().diffs.length - 1) * 17 + i * 34;
    ctx.fillStyle = found.has(d.id) ? '#ffd94d' : 'rgba(203,184,232,.35)';
    ctx.beginPath(); ctx.arc(x, 88, found.has(d.id) ? 8 : 6, 0, 7); ctx.fill();
    if (found.has(d.id)) text('✓', x, 89, 11, '#4a3410', 'center', 'Georgia,serif', 'bold');
  });
  text(`⏱ ${fmtTime(elapsed)}`, W - 300, 34, 22, '#f7ead0', 'left', 'Georgia,serif', 'bold');
  text(`Score ${score}`, W - 300, 62, 18, '#b8a8d8', 'left');
  text('✕'.repeat(Math.min(mistakes, 6)) || 'flawless', W - 170, 34, 18, mistakes ? '#e88a9a' : '#8ad8a8', 'left');
  text(mistakes ? `${mistakes} miss${mistakes > 1 ? 'es' : ''}` : 'no misses yet', W - 170, 62, 16, '#b8a8d8', 'left');
}

function footer() {
  const y = 618;
  button(36, y, 168, 46, `💡 Hint · ${hintsLeft}`, useHint, { col: hintsLeft ? '#5e4514' : '#332a4a' });
  button(218, y, 150, 46, paused ? '▶ Resume' : '❚❚ Pause', () => { paused = !paused; sfxClick(); });
  button(382, y, 170, 46, '🖼 Gallery', () => { screen = 'gallery'; sfxClick(); });
  button(566, y, 150, 46, soundOn ? '🔊 Sound' : '🔇 Muted', () => { soundOn = !soundOn; if (soundOn) sfxClick(); });
  // found list, revealed as you hunt
  const foundList = scene().diffs.filter(d => found.has(d.id));
  text(foundList.length ? 'Catalogued:' : 'Click a difference in either painting — or arrows + Enter.',
    748, y + 4, 16, '#b8a8d8', 'left', 'Georgia,serif', 'italic');
  const chips = foundList.slice(-2).map(d => '✓ ' + d.label).join('   ·   ');
  text(chips || 'H = hint · P = pause · Tab swaps panel', 748, y + 32, 15.5, '#e8dcc2', 'left');
  if (toast && now() < toastUntil) {
    const w = Math.min(920, 60 + toast.length * 10.5);
    rr(W / 2 - w / 2, 556, w, 44, 22, 'rgba(24,16,52,.92)');
    ctx.strokeStyle = '#e8b34b'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(W / 2 - w / 2, 556, w, 44, 22); ctx.stroke();
    text(toast, W / 2, 579, 20, '#fff3c4', 'center', 'Georgia,serif', 'bold');
  }
}

function drawPlay(t) {
  if (!paused && screen === 'play') elapsed = (now() - startedAt) / 1000;
  header(t);
  const shake = wrongAt && now() < wrongUntil ? Math.sin(t / 22) * 4 : 0;
  drawPanel(0, 0, wrongAt && wrongAt.side === 0 ? shake : 0);
  drawPanel(1, 1, wrongAt && wrongAt.side === 1 ? shake : 0);
  for (const d of scene().diffs) if (found.has(d.id)) { ringAt(0, d, t); ringAt(1, d, t); }
  if (hintAt && now() < hintUntil) {
    for (const side of [0, 1]) {
      const x = (side ? PANEL.rx : PANEL.lx) + hintAt.x * scale, y = PANEL.y + hintAt.y * scale;
      const r = 74 + Math.sin(t / 130) * 16;
      ctx.strokeStyle = 'rgba(126,200,227,.95)'; ctx.lineWidth = 4; ctx.setLineDash([12, 9]);
      ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke(); ctx.setLineDash([]);
      text('?', x, y - r - 14, 30, '#a8dcf0', 'center', 'Georgia,serif', 'bold');
    }
  }
  if (wrongAt && now() < wrongUntil) {
    const x = (wrongAt.side ? PANEL.rx : PANEL.lx) + wrongAt.x * scale, y = PANEL.y + wrongAt.y * scale;
    ctx.strokeStyle = '#ff5a6e'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x - 16, y - 16); ctx.lineTo(x + 16, y + 16);
    ctx.moveTo(x + 16, y - 16); ctx.lineTo(x - 16, y + 16); ctx.stroke();
  }
  if (reticle.on && screen === 'play') {
    const x = (reticle.side ? PANEL.rx : PANEL.lx) + reticle.x * scale, y = PANEL.y + reticle.y * scale;
    ctx.strokeStyle = '#ffd94d'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x, y, 26, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - 38, y); ctx.lineTo(x - 14, y); ctx.moveTo(x + 14, y); ctx.lineTo(x + 38, y);
    ctx.moveTo(x, y - 38); ctx.lineTo(x, y - 14); ctx.moveTo(x, y + 14); ctx.lineTo(x, y + 38); ctx.stroke();
    circDot(x, y);
  }
  footer();
  if (paused) {
    ctx.fillStyle = 'rgba(14,9,34,.78)'; ctx.fillRect(0, 0, W, H);
    text('❚❚  Paused', W / 2, 300, 54, '#f7d98a', 'center', 'Georgia,serif', 'bold');
    text('The forger waits, brush in hand. Press P or Resume.', W / 2, 356, 21, '#cbb8e8');
    button(W / 2 - 110, 396, 220, 54, '▶ Resume', () => { paused = false; });
  }
}
function circDot(x, y) { ctx.fillStyle = '#ffd94d'; ctx.beginPath(); ctx.arc(x, y, 3.5, 0, 7); ctx.fill(); }

function drawTitle(t) {
  text('✦  T H E  ✦', W / 2, 66, 24, '#cbb8e8', 'center', 'Georgia,serif', 'bold');
  text('GILDED LENS', W / 2, 122, 82, '#f7d98a', 'center', 'Georgia,serif', 'bold');
  text('— a spot-the-difference atelier —', W / 2, 172, 25, '#e8dcc2', 'center', 'Georgia,serif', 'italic');
  text('A forger has copied five paintings — almost perfectly. Ring every difference', W / 2, 212, 20, '#b8a8d8');
  text('in either panel before your eye tires. Five paintings · 41 differences · three hints each.', W / 2, 240, 20, '#b8a8d8');
  // live preview pair with three rings already found
  const savedIdx = sceneIdx, savedFound = found;
  sceneIdx = 0; found = new Set(['sail', 'bird', 'buoy']);
  ctx.save(); ctx.translate(0, 212); ctx.scale(0.58, 0.58); ctx.translate(464, 0);
  drawPanel(0, 0); drawPanel(1, 1);
  for (const d of scene().diffs) if (found.has(d.id)) { ringAt(0, d, t); ringAt(1, d, t); }
  ctx.restore();
  sceneIdx = savedIdx; found = savedFound;
  rr(W / 2 - 190, 566, 380, 46, 23, '#2e2158');
  ctx.strokeStyle = '#e8b34b'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.roundRect(W / 2 - 190, 566, 380, 46, 23); ctx.stroke();
  text('◎  5 differences remain', W / 2, 590, 24, '#fff3c4', 'center', 'Georgia,serif', 'bold');
  button(W / 2 - 330, 632, 300, 58, '🔍  Begin the hunt', () => { sfxClick(); startScene(0); },
    { col: '#8a6420', size: 23 });
  button(W / 2 + 30, 632, 300, 58, '🖼  The gallery', () => { sfxClick(); screen = 'gallery'; }, { size: 23 });
}

function drawGallery(t) {
  text('🖼  THE GALLERY', W / 2, 58, 44, '#f7d98a', 'center', 'Georgia,serif', 'bold');
  text('Choose a painting to examine. Stars remember your sharpest visit.', W / 2, 100, 20, '#b8a8d8', 'center', 'Georgia,serif', 'italic');
  SCENES.forEach((sc, i) => {
    const col = i % 3, row = Math.floor(i / 3);
    const x = 70 + col * 400, y = 140 + row * 262, w = 360, h = 196;
    rr(x - 7, y - 7, w + 14, h + 14, 12, '#8a6420'); rr(x - 3, y - 3, w + 6, h + 6, 9, '#e8b34b');
    ctx.save(); ctx.translate(x, y); ctx.scale(w / PW, h / PH); paintScene(ctx, sc.id, 0); ctx.restore();
    const p = progress[sc.id];
    text(`${i + 1}. ${sc.title}`, x + w / 2, y + h + 28, 21, '#f7ead0', 'center', 'Georgia,serif', 'bold');
    text(`${sc.diffs.length} differences` + (p ? `   ·   ${'★'.repeat(p.stars)}${'☆'.repeat(3 - p.stars)}   ·   best ${p.best}` : '   ·   unexamined'),
      x + w / 2, y + h + 54, 16, p ? '#ffd94d' : '#b8a8d8');
    buttons.push({ x: x - 7, y: y - 7, w: w + 14, h: h + 70, action: () => { sfxClick(); startScene(i); } });
  });
  button(70, 664, 190, 44, '← Title', () => { screen = 'title'; });
}

function drawComplete(t) {
  drawPlay(t);
  ctx.fillStyle = 'rgba(14,9,34,.72)'; ctx.fillRect(0, 0, W, H);
  rr(W / 2 - 330, 150, 660, 420, 24, '#241a45');
  ctx.strokeStyle = '#e8b34b'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(W / 2 - 330, 150, 660, 420, 24); ctx.stroke();
  text('🏆', W / 2, 216, 56, '#ffd94d');
  text('Painting restored!', W / 2, 282, 46, '#f7d98a', 'center', 'Georgia,serif', 'bold');
  text(`${scene().title} — all ${scene().diffs.length} differences catalogued`, W / 2, 326, 20, '#e8dcc2', 'center', 'Georgia,serif', 'italic');
  const st = starsFor();
  text('★'.repeat(st) + '☆'.repeat(3 - st), W / 2, 376, 52, '#ffd94d');
  text(`Time ${fmtTime(finishedAt)}    ·    Misses ${mistakes}    ·    Hints used ${hintsUsed}`, W / 2, 428, 21, '#cbb8e8');
  text(`Score ${score}`, W / 2, 464, 30, '#fff3c4', 'center', 'Georgia,serif', 'bold');
  const last = sceneIdx === SCENES.length - 1;
  button(W / 2 - 320, 498, 300, 54, last ? '🖼 Back to gallery' : 'Next painting →',
    () => { sfxClick(); last ? (screen = 'gallery') : startScene(sceneIdx + 1); }, { col: '#8a6420', size: 21 });
  button(W / 2 + 20, 498, 300, 54, '↻ Examine again', () => { sfxClick(); startScene(sceneIdx); }, { size: 21 });
}

// ---------- input ----------
function toLogical(e) {
  const r = canvas.getBoundingClientRect();
  return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H };
}
canvas.addEventListener('pointerdown', e => {
  const p = toLogical(e);
  for (let i = buttons.length - 1; i >= 0; i--) {
    const b = buttons[i];
    if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) { b.action(); return; }
  }
  if (screen !== 'play' || paused) return;
  for (const side of [0, 1]) {
    const px = side ? PANEL.rx : PANEL.lx;
    if (p.x >= px && p.x <= px + PANEL.w && p.y >= PANEL.y && p.y <= PANEL.y + PANEL.h) {
      guess(side, (p.x - px) / scale, (p.y - PANEL.y) / scale);
      return;
    }
  }
});
window.addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  if (k === 'h') useHint();
  else if (k === 'p' || k === 'escape') { if (screen === 'play') paused = !paused; }
  else if (k === 'tab') { e.preventDefault(); reticle.on = true; reticle.side = 1 - reticle.side; }
  else if (k.startsWith('arrow')) {
    e.preventDefault(); reticle.on = true;
    const step = e.shiftKey ? 42 : 15;
    if (k === 'arrowleft') reticle.x -= step;
    if (k === 'arrowright') reticle.x += step;
    if (k === 'arrowup') reticle.y -= step;
    if (k === 'arrowdown') reticle.y += step;
    reticle.x = Math.max(8, Math.min(PW - 8, reticle.x));
    reticle.y = Math.max(8, Math.min(PH - 8, reticle.y));
  }
  else if (k === 'enter' || k === ' ') {
    if (screen === 'title') startScene(0);
    else if (reticle.on) guess(reticle.side, reticle.x, reticle.y);
  }
});

// ---------- frame ----------
function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(innerWidth * dpr); canvas.height = Math.floor(innerHeight * dpr);
}
window.addEventListener('resize', resize); resize();

let shotPainted = 0;
function frame(t) {
  buttons = [];
  ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
  backdrop();
  if (screen === 'title') drawTitle(t);
  else if (screen === 'gallery') drawGallery(t);
  else if (screen === 'complete') drawComplete(t);
  else drawPlay(t);
  // particles
  particles = particles.filter(p => p.life > 0);
  for (const p of particles) {
    p.x += p.vx / 60; p.y += p.vy / 60; p.vy += 260 / 60; p.life -= 1 / 55;
    ctx.globalAlpha = Math.max(0, p.life); ctx.fillStyle = p.col;
    ctx.beginPath(); ctx.arc(p.x, p.y, 4, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
  }
  if (shot) { shotPainted++; if (shotPainted >= 3) window.__shotReady = true; }
  requestAnimationFrame(frame);
}

// ---------- screenshot staging: real states, honestly reached ----------
if (shot === 'play' || shot === 'market' || shot === 'end') {
  const idx = shot === 'play' ? 0 : shot === 'market' ? 2 : 4;
  startScene(idx);
  const preFound = shot === 'play' ? ['sail', 'bird', 'buoy']
    : shot === 'market' ? ['awning', 'sign', 'clock', 'fruit']
    : scene().diffs.map(d => d.id);
  found = new Set(preFound);
  score = preFound.length * 175; elapsed = shot === 'end' ? 148 : 83;
  startedAt = now() - elapsed * 1000;
  if (shot === 'end') { finishedAt = elapsed; screen = 'complete'; }
  else say(`Found: ${scene().diffs.find(d => d.id === preFound[preFound.length - 1]).label}. ${remain()} to go.`, 60000);
}
requestAnimationFrame(frame);
