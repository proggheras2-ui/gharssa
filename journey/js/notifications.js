// التذكير المحلي (المرحلة ٣): الإذن، وتنبيه داخل التطبيق بعد وقت التذكير، وشارة على أيقونة التطبيق
import { child, settings, wateredToday, isRest, dayKey, now, save, streakNow } from './state.js';
import { MSG } from './curriculum.js';
import { el, esc, ar } from './ui.js';

export async function askPermission() {
  try { if (!('Notification' in window)) return 'unsupported'; if (Notification.permission !== 'default') return Notification.permission; return await Notification.requestPermission(); } catch (e) { return 'denied'; }
}

export function badge() {
  try {
    if (!('setAppBadge' in navigator)) return;
    if (wateredToday() || isRest(dayKey())) navigator.clearAppBadge(); else navigator.setAppBadge(1);
  } catch (e) { }
}

// يظهر مرة واحدة في اليوم: بعد وقت التذكير، بين ٧ صباحاً و٨ مساءً، وليس في يوم الإجازة
export function reminder() {
  const c = child(), s = settings(); const n = now(); const t = dayKey();
  if (wateredToday() || isRest(t) || c.remindSeen === t) return;
  const [h, m] = (s.reminderTime || '16:00').split(':').map(Number);
  const mins = n.getHours() * 60 + n.getMinutes();
  if (mins < h * 60 + m || n.getHours() < 7 || n.getHours() >= 20) return;
  c.remindSeen = t; save();
  const list = MSG.notify || []; const k = Math.random() * list.length | 0;
  const txt = (list[k] || '').replace('{الاسم}', c.name || 'طفلك').replace('{n}', ar(streakNow() || 1));
  const b = el('div', 'remind'); b.setAttribute('role', 'status');
  b.innerHTML = `<span>🌱</span><b>${esc(txt)}</b><button type="button" aria-label="إغلاق">✕</button>`;
  b.querySelector('button').onclick = () => b.remove();
  document.body.appendChild(b); setTimeout(() => b.remove(), 9000);
}

/* ---------- التثبيت كتطبيق ---------- */
let deferred = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; });
export const installed = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
export const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
export const canPrompt = () => !!deferred;
export async function promptInstall() { if (!deferred) return false; deferred.prompt(); const r = await deferred.userChoice.catch(() => null); deferred = null; return r && r.outcome === 'accepted'; }
