// تحميل الأصوات وتشغيلها. الأصوات البشرية من ألعاب غرس، وجمل غروس مسجّلة.
// ما لا يوجد له ملف يُقرأ مؤقتاً بقارئ المتصفح (ar-SA).
const BASE = 'assets/audio/';
let ac = null, out = null, tok = 0, cur = null, enabled = true;
const bufs = new Map();

function AC() {
  if (ac) return ac;
  try { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; ac = new C(); out = ac.createGain(); out.gain.value = 1; out.connect(ac.destination); } catch (e) { ac = null; }
  return ac;
}
// أول لمسة تفعّل الصوت (قيد المتصفحات)
export function unlock() { const a = AC(); if (a && a.state === 'suspended') a.resume().catch(() => { }); }
['pointerdown', 'keydown', 'touchstart'].forEach(ev => addEventListener(ev, unlock, { capture: true, passive: true }));

export function setEnabled(v) { enabled = !!v; if (!enabled) stop(); }
export const isEnabled = () => enabled;

function load(path) {
  if (!bufs.has(path)) {
    bufs.set(path, fetch(BASE + path).then(r => { if (!r.ok) throw new Error(path); return r.arrayBuffer(); })
      .then(b => new Promise((res, rej) => { const a = AC(); if (!a) return rej(); const p = a.decodeAudioData(b, res, rej); if (p && p.then) p.then(res, rej); }))
      .catch(e => { bufs.delete(path); throw e; }));
  }
  return bufs.get(path);
}
export function preload(paths) { return Promise.all([...new Set(paths.map(p => p && typeof p === 'object' ? p.path : p).filter(p => typeof p === 'string'))].map(p => load(p).catch(() => null))); }

export function stop() {
  tok++;
  try { window.speechSynthesis && speechSynthesis.cancel(); } catch (e) { }
  if (cur) { try { cur.stop(); } catch (e) { } cur = null; }
}

let voice = null;
function ttsVoice() { try { const v = speechSynthesis.getVoices(); voice = voice || v.find(x => /^ar/i.test(x.lang)) || null; } catch (e) { } return voice; }
try { speechSynthesis.onvoiceschanged = ttsVoice; } catch (e) { }
function speak(text, rate) {
  return new Promise(res => {
    try {
      const S = window.speechSynthesis; if (!S || !text) return res();
      const u = new SpeechSynthesisUtterance(text); u.lang = 'ar-SA'; u.rate = .85 * rate; const v = ttsVoice(); if (v) u.voice = v;
      let d = false; const fin = () => { if (!d) { d = true; res(); } }; u.onend = fin; u.onerror = fin; setTimeout(fin, 1500 + text.length * 170); S.speak(u);
    } catch (e) { res(); }
  });
}

// يشغّل قائمة أصوات بالتتابع. العنصر: مسار ملف، أو {tts:'نص'}، أو {path, tts} (النص احتياط)
export async function play(items, { slow = false } = {}) {
  stop(); if (!enabled) return false;
  const my = tok; const rate = slow ? .7 : 1;
  for (const it of [].concat(items).filter(Boolean)) {
    if (my !== tok) return false;
    const path = typeof it === 'string' ? it : it.path, tts = typeof it === 'object' ? it.tts : null;
    let b = null;
    if (path) { try { b = await load(path); } catch (e) { b = null; } }
    if (my !== tok) return false;
    if (b && AC()) {
      await new Promise(r => { const s = ac.createBufferSource(); s.buffer = b; s.playbackRate.value = rate; s.connect(out); s.onended = r; cur = s; s.start(); setTimeout(r, (b.duration / rate + .3) * 1000); });
    } else if (tts) await speak(tts, rate);
  }
  return my === tok;
}

// مؤثرات قصيرة (WebAudio) — نفس أسلوب صفحة الألعاب
function tone(f, d, l, type = 'sine', v = .16) {
  const a = AC(); if (!a || !enabled) return;
  try { const t = a.currentTime + d, o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .015); g.gain.exponentialRampToValueAtTime(.001, t + l); o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + l + .05); } catch (e) { }
}
export const sfx = {
  ok() { tone(660, 0, .18, 'triangle'); tone(990, .1, .28, 'triangle'); },
  no() {
    const a = AC(); if (!a || !enabled) return;
    try { const t = a.currentTime, lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1800; lp.connect(a.destination);
      [[466, 0, .15], [349, .17, .3]].forEach(([f, d, l]) => { const o = a.createOscillator(), g = a.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(f, t + d); g.gain.setValueAtTime(0, t + d); g.gain.linearRampToValueAtTime(.14, t + d + .02); g.gain.exponentialRampToValueAtTime(.001, t + d + l); o.connect(g); g.connect(lp); o.start(t + d); o.stop(t + d + l + .05); }); } catch (e) { }
  },
  tap() { tone(520, 0, .07, 'sine', .08); },
  pair() { tone(784, 0, .12, 'triangle', .12); },
  drop() { tone(880, 0, .09, 'sine', .14); tone(1320, .06, .12, 'sine', .08); },
  win() { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .12, .35, 'triangle', .14)); tone(1319, .5, .6, 'triangle', .1); },
  unlock() { tone(392, 0, .12, 'square', .05); tone(587, .14, .2, 'triangle', .14); tone(784, .3, .3, 'triangle', .12); },
  leaf() { tone(300, 0, .25, 'sine', .08); }
};
