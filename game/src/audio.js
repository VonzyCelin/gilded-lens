// Tiny WebAudio synth: no audio files, every sound is an oscillator envelope.
let ctx = null;
function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, t0, dur, type = 'sine', gain = 0.16) {
  const a = ac(); if (!a) return;
  const o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.value = freq;
  const t = a.currentTime + t0;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + 0.05);
}
export const sfx = {
  unlock() { ac(); },
  find(streak = 0) { const b = 660 + Math.min(streak, 6) * 55; tone(b, 0, .35); tone(b * 1.5, .07, .4); tone(b * 2, .14, .5, 'sine', .1); },
  mistake() { tone(196, 0, .22, 'triangle', .14); tone(147, .08, .3, 'triangle', .12); },
  hint() { tone(1046, 0, .3, 'sine', .1); tone(1568, .1, .45, 'sine', .08); },
  click() { tone(880, 0, .12, 'sine', .07); },
  complete() { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, i * .11, .55, 'sine', .14)); },
};
