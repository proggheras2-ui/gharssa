// التنقل بالـ hash: #/path ، #/lesson/1-1-2 ، #/letters …
const routes = [];
let guard = null, last = location.hash;
export function on(pattern, fn) { routes.push([pattern, fn]); }
// أثناء الدرس: زر الرجوع يُظهر نافذة التأكيد بدل الخروج مباشرة
export function setGuard(fn) { guard = fn; }
export function go(h, replace) { if (replace) { history.replaceState(null, '', h); resolve(); } else location.hash = h; }
export function resolve() {
  const h = location.hash || '#/path';
  if (guard && h !== last) { const g = guard; history.pushState(null, '', last); g(); return; }
  last = h;
  for (const [p, fn] of routes) { const m = h.match(p); if (m) return fn(...m.slice(1)); }
  go('#/path', true);
}
addEventListener('hashchange', resolve);
