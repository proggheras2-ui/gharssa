// أدوات الواجهة المشتركة
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export function el(tag, cls, html) { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
export const ar = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
export const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const pick = (a, n) => shuffle(a).slice(0, n);
export const rnd = a => a[Math.random() * a.length | 0];
export const wait = ms => new Promise(r => setTimeout(r, ms));
export const reduced = () => document.documentElement.classList.contains('reduce') || matchMedia('(prefers-reduced-motion: reduce)').matches;

export function gros(stage = 7, mood = 'idle', title) {
  try { return window.Gros ? window.Gros.svg({ stage, mood, title }) : ''; } catch (e) { return ''; }
}

export const ICON = {
  star: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2.6l2.9 6 6.5.8-4.8 4.5 1.2 6.5L12 17.3l-5.8 3.1 1.2-6.5L2.6 9.4l6.5-.8z"/></svg>',
  basket: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" d="M7 10l3-6M17 10l-3-6"/><path fill="currentColor" d="M3 10h18l-2 9.2a2 2 0 0 1-2 1.6H7a2 2 0 0 1-2-1.6z"/><path stroke="#fff" stroke-opacity=".55" stroke-width="1.8" stroke-linecap="round" d="M9 13v5M12 13v5M15 13v5"/></svg>',
  pencil: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M15.6 3.4a2 2 0 0 1 2.8 0l2.2 2.2a2 2 0 0 1 0 2.8L9 20H4v-5z"/><path stroke="#fff" stroke-opacity=".6" stroke-width="1.8" d="M13.5 5.5l5 5"/></svg>',
  trophy: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M7 3h10v4a5 5 0 0 1-10 0z"/><path fill="none" stroke="currentColor" stroke-width="2" d="M7 5H4v1.5A3.5 3.5 0 0 0 7.5 10M17 5h3v1.5A3.5 3.5 0 0 1 16.5 10"/><path fill="currentColor" d="M11 12h2v4h3v3H8v-3h3z"/></svg>',
  lock: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6 10h12v10H6z"/><path fill="none" stroke="currentColor" stroke-width="2.4" d="M8.5 10V7.5a3.5 3.5 0 0 1 7 0V10"/></svg>',
  check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" d="M6 6l12 12M18 6L6 18"/></svg>',
  spk: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M4 9v6h4l5 4V5L8 9z"/><path fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" d="M16 8.5a5 5 0 010 7M18.5 6a8.5 8.5 0 010 12"/></svg>',
  book: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v16H6.5A2.5 2.5 0 0 0 4 20.5z"/><path fill="none" stroke="currentColor" stroke-width="2" d="M4 20.5A1.5 1.5 0 0 0 5.5 22H20"/></svg>',
  path: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="7" cy="5" r="3" fill="currentColor"/><circle cx="17" cy="12" r="3" fill="currentColor"/><circle cx="8" cy="19" r="3" fill="currentColor"/><path fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="2 3" d="M9 7l6 3M15 14l-5 3"/></svg>',
  letters: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="8" height="8" rx="2" fill="currentColor"/><rect x="13" y="3" width="8" height="8" rx="2" fill="currentColor" opacity=".6"/><rect x="3" y="13" width="8" height="8" rx="2" fill="currentColor" opacity=".6"/><rect x="13" y="13" width="8" height="8" rx="2" fill="currentColor"/></svg>',
  quest: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2.4"/><circle cx="12" cy="12" r="5" fill="none" stroke="currentColor" stroke-width="2.4"/><circle cx="12" cy="12" r="1.8" fill="currentColor"/></svg>',
  shop: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M3 10h18l-2 9.2a2 2 0 0 1-2 1.6H7a2 2 0 0 1-2-1.6z"/><path fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" d="M7 10l3-6M17 10l-3-6"/></svg>',
  me: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9zm0 2c-4.4 0-8 2.4-8 5.3V21h16v-1.7C20 16.4 16.4 14 12 14z"/></svg>',
  up: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" d="M12 19V5M6 11l6-6 6 6"/></svg>',
  down: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" d="M12 5v14M6 13l6 6 6-6"/></svg>'
};

let toastT = 0;
export function toast(msg, ms = 1800) {
  $$('.toast').forEach(t => t.remove());
  const t = el('div', 'toast', esc(msg)); t.setAttribute('role', 'status'); document.body.appendChild(t);
  clearTimeout(toastT); toastT = setTimeout(() => t.remove(), ms);
}

// نافذة تأكيد بزرين؛ الأول بارز
export function confirmBox({ mood = 'sad', title, text, yes, no }) {
  return new Promise(res => {
    const m = el('div', 'modal'); m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true');
    m.innerHTML = `<div class="box"><div class="g">${gros(7, mood)}</div><h3>${esc(title)}</h3>${text ? `<p>${esc(text)}</p>` : ''}
      <button class="btn wide" data-a="1">${esc(yes)}</button><button class="btn ghost wide" data-a="0">${esc(no)}</button></div>`;
    const done = v => { m.remove(); document.removeEventListener('keydown', key); res(v); };
    const key = e => { if (e.key === 'Escape') done(true); };
    m.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) done(b.dataset.a === '1'); else if (e.target === m) done(true); });
    document.addEventListener('keydown', key);
    document.body.appendChild(m); m.querySelector('[data-a="1"]').focus();
  });
}

// قصاصات بألوان الهوية (منقولة من صفحة الألعاب)
export function confetti(big) {
  if (reduced()) return;
  let fx = $('#fx'); if (!fx) { fx = el('canvas'); fx.id = 'fx'; fx.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:85'; document.body.appendChild(fx); }
  const cx = fx.getContext('2d'); fx.width = innerWidth; fx.height = innerHeight;
  const C = ['#FDB515', '#DE4A52', '#0AA4AD', '#FFFFFF', '#283370']; let parts = [];
  const add = (x, y, vx0) => { for (let i = 0; i < (big ? 110 : 140); i++) parts.push({ x: x + (Math.random() - .5) * 120, y, vx: vx0 + (Math.random() - .5) * 14, vy: -Math.random() * (big ? 18 : 14) - 4, r: Math.random() * 7 + 4, c: C[i % 5], a: Math.random() * 6, s: Math.random() * .3 - .15, st: i % 4 === 0 }); };
  if (big) { add(innerWidth * .15, innerHeight * .75, 6); add(innerWidth * .85, innerHeight * .75, -6); add(innerWidth / 2, innerHeight * .35, 0); } else add(innerWidth / 2, innerHeight * .35, 0);
  cancelAnimationFrame(confetti.raf);
  (function step() {
    cx.clearRect(0, 0, fx.width, fx.height);
    parts.forEach(p => { p.vy += .2; p.x += p.vx; p.y += p.vy; p.a += p.s; cx.save(); cx.translate(p.x, p.y); cx.rotate(p.a); cx.fillStyle = p.c; cx.strokeStyle = 'rgba(40,51,112,.25)';
      if (p.st) { cx.beginPath(); for (let k = 0; k < 10; k++) { const rr = k % 2 ? p.r * .45 : p.r * 1.1, an = k * Math.PI / 5; cx.lineTo(Math.sin(an) * rr, -Math.cos(an) * rr); } cx.fill(); } else cx.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); cx.restore(); });
    parts = parts.filter(p => p.y < fx.height + 40);
    if (parts.length) confetti.raf = requestAnimationFrame(step); else cx.clearRect(0, 0, fx.width, fx.height);
  })();
}

export function vibrate(p) { try { if (window.__jSettings && !window.__jSettings.haptics) return; navigator.vibrate && navigator.vibrate(p); } catch (e) { } }

// عدّ تصاعدي للأرقام
export function countUp(node, to, ms = 900, suffix = '') {
  if (reduced()) { node.textContent = ar(to) + suffix; return; }
  const t0 = performance.now();
  const f = t => { const p = Math.min(1, (t - t0) / ms); node.textContent = ar(Math.round(to * (1 - Math.pow(1 - p, 3)))) + suffix; if (p < 1) requestAnimationFrame(f); };
  requestAnimationFrame(f);
}
