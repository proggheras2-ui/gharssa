// تمرين ٨: اكتب الحرف — منقول من لعبة «اكتب الحرف» (نفس بيانات المسارات والتحقق)
import { el, ar, ICON } from '../ui.js';
import { head } from './common.js';

export const id = 'trace';
export const canUse = (L, api) => !!(api.TRACE && api.TRACE[L]);
const NS = 'http://www.w3.org/2000/svg';
const mk = (t, a = {}, par) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); if (par) par.appendChild(e); return e; };

export function render(item, api) {
  const L = item.L, d = api.LET[L], T = api.TRACE[L]; const [title, tAudio] = api.title('trace');
  const wrap = el('div', 'trwrap'); const svg = mk('svg', { viewBox: '0 0 200 200', 'aria-label': 'لوحة كتابة حرف ' + d.name }); wrap.appendChild(svg);
  const row = el('div', 'qtools');
  const again = el('button', 'btn w', 'امسح وأعد'); again.type = 'button';
  const hear = el('button', 'spk', ICON.spk); hear.type = 'button'; hear.setAttribute('aria-label', 'اسمع الحرف');
  row.append(hear, again);
  const tip = el('p', 'subq', 'ابدأ من الدائرة الصفراء، واتبع الأسهم الحمراء');
  api.body.append(head(api, title, [tAudio, d.audioName]), wrap, tip, row);
  hear.onclick = () => api.play(d.audioName);
  const gGuide = mk('g', {}, svg), gArrow = mk('g', {}, svg), gInk = mk('g', {}, svg), gTop = mk('g', {}, svg);
  (T.g || []).forEach(([x, y]) => mk('circle', { cx: x, cy: y, r: 3.4, fill: '#283370', opacity: .42 }, gGuide));
  const strokes = T.s.map(dd => { const g = mk('path', { d: dd, fill: 'none', stroke: '#283370', 'stroke-width': 9, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-dasharray': '0.1 10', opacity: 0 }, gGuide); const len = g.getTotalLength(); const pts = []; for (let s = 0; s <= len; s += 3) pts.push(g.getPointAtLength(s)); return { g, len, pts }; });
  const dots = (T.d || []).map(([x, y]) => ({ x, y, c: mk('circle', { cx: x, cy: y, r: 8, fill: 'none', stroke: '#283370', 'stroke-width': 3, 'stroke-dasharray': '2 3.2', opacity: .45 }, gGuide) }));
  let si = 0, idx = 0, errs = 0, moves = 0, drawing = false, cur = null, done = false, demoRaf = 0, tm = [];
  const later = (f, ms) => tm.push(setTimeout(f, ms));
  const showGuides = () => {
    gArrow.innerHTML = ''; gTop.innerHTML = '';
    if (si < strokes.length) {
      const S = strokes[si]; S.g.setAttribute('opacity', 1); const n = Math.max(2, Math.round(S.len / 34));
      for (let j = 1; j <= n; j++) { const s = Math.min(S.len - 2, j * S.len / (n + 1)); const a = S.g.getPointAtLength(s), b = S.g.getPointAtLength(Math.min(S.len, s + 2)); const ang = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI; mk('path', { d: 'M-6 -6 L6 0 L-6 6 Z', fill: '#DE4A52', transform: `translate(${a.x} ${a.y}) rotate(${ang})` }, gArrow); }
      const st = S.pts[0]; mk('circle', { cx: st.x, cy: st.y, r: 10, fill: '#FDB515', class: 'tstart' }, gTop); const tx = mk('text', { x: st.x, y: st.y + 5, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, fill: '#283370' }, gTop); tx.textContent = ar(si + 1);
    } else dots.forEach(D => { if (!D.ok) mk('circle', { cx: D.x, cy: D.y, r: 11, fill: 'none', stroke: '#DE4A52', 'stroke-width': 2.5, class: 'tdot' }, gTop); });
  };
  const demo = () => { cancelAnimationFrame(demoRaf); if (si >= strokes.length) return; const S = strokes[si]; const ball = mk('circle', { r: 7, fill: '#DE4A52', opacity: .9 }, gTop); let t0 = null; const f = ts => { t0 = t0 || ts; const q = Math.min(1, (ts - t0) / 1700); const pt = S.g.getPointAtLength(q * S.len); ball.setAttribute('cx', pt.x); ball.setAttribute('cy', pt.y); if (q < 1 && !drawing) demoRaf = requestAnimationFrame(f); else ball.remove(); }; demoRaf = requestAnimationFrame(f); };
  const reset = () => { si = 0; idx = 0; errs = 0; moves = 0; done = false; gInk.innerHTML = ''; strokes.forEach((S, i) => { S.g.setAttribute('stroke', '#283370'); S.g.setAttribute('stroke-dasharray', '0.1 10'); S.g.setAttribute('opacity', i === 0 ? 1 : .35); S.g.setAttribute('stroke-width', 9); }); dots.forEach(D => { D.ok = false; D.c.setAttribute('fill', 'none'); D.c.setAttribute('opacity', .45); D.c.setAttribute('stroke-dasharray', '2 3.2'); }); showGuides(); later(demo, 500); };
  const pos = e => { const b = svg.getBoundingClientRect(); return { x: (e.clientX - b.left) * 200 / b.width, y: (e.clientY - b.top) * 200 / b.height }; };
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const strokeDone = () => { const S = strokes[si]; S.g.setAttribute('stroke', '#0AA4AD'); S.g.setAttribute('stroke-dasharray', 'none'); S.g.setAttribute('opacity', 1); S.g.setAttribute('stroke-width', 12); gInk.innerHTML = ''; api.pair(); si++; idx = 0; showGuides(); if (si < strokes.length) later(demo, 600); else if (dots.length) tip.textContent = 'ضع النقاط في مكانها'; else letterDone(); };
  const letterDone = () => { if (done) return; done = true; const a = Math.max(0, 1 - errs / Math.max(8, moves * .5)); tm.forEach(clearTimeout); api.done({ ok: a >= .7, traced: 1, quality: a }); };
  svg.addEventListener('pointerdown', e => {
    if (done || api.locked()) return; e.preventDefault(); cancelAnimationFrame(demoRaf); const P = pos(e);
    if (si >= strokes.length) { const D = dots.find(D => !D.ok && dist(D, P) < 16); if (D) { D.ok = true; D.c.setAttribute('fill', '#0AA4AD'); D.c.setAttribute('stroke', '#0AA4AD'); D.c.setAttribute('opacity', 1); D.c.setAttribute('stroke-dasharray', 'none'); api.tap(); showGuides(); if (dots.every(x => x.ok)) letterDone(); } else errs++; return; }
    drawing = true; try { svg.setPointerCapture(e.pointerId); } catch (er) { }
    cur = mk('polyline', { points: `${P.x},${P.y}`, fill: 'none', stroke: '#0AA4AD', 'stroke-width': 11, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: .85 }, gInk);
    if (idx === 0 && dist(P, strokes[si].pts[0]) > 20) { tip.textContent = 'ابدأ من الدائرة الصفراء'; errs++; }
  });
  svg.addEventListener('pointermove', e => {
    if (!drawing || done) return; const P = pos(e); cur.setAttribute('points', cur.getAttribute('points') + ` ${P.x.toFixed(1)},${P.y.toFixed(1)}`); moves++;
    const S = strokes[si]; let best = -1; for (let j = idx; j < Math.min(S.pts.length, idx + 9); j++) if (dist(P, S.pts[j]) < 17) best = j;
    if (best >= 0) idx = Math.max(idx, best); else if (!S.pts.some(q => dist(P, q) < 24)) errs++;
    if (idx >= S.pts.length - 3) { drawing = false; strokeDone(); }
  });
  const up = () => { if (!drawing) return; drawing = false; if (idx < 4) gInk.innerHTML = ''; };
  svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
  again.onclick = () => { api.tap(); tm.forEach(clearTimeout); tm = []; reset(); };
  api.play([tAudio, d.audioName]); reset(); api.setReady(false);
  // للاختبار الآلي فقط
  if (api.debug) wrap.dataset.auto = '1', wrap._finish = () => { si = strokes.length; dots.forEach(D => D.ok = true); letterDone(); };
  return { selfCheck: true };
}
