// قوة كل حرف من ٠ إلى ١٠٠، ومواعيد المراجعة بعد ١ و٣ و٧ و١٤ يوماً
import { CONFIG } from './config.js';
import { child, save, dayKey, dayDiff } from './state.js';

const STEPS = [1, 3, 7, 14];
export function get(L) { return child().mastery[L] || null; }

// القوة بعد التضاؤل مع الوقت
export function strength(L) {
  const m = get(L); if (!m) return 0;
  const days = m.last ? dayDiff(m.last, dayKey()) : 0;
  const due = STEPS[Math.min(m.step || 0, STEPS.length - 1)];
  const decay = days > due ? Math.min(40, (days - due) * 4) : 0;
  return Math.max(0, Math.min(100, m.s - decay));
}

export function record(L, ok, listen) {
  const c = child(); const m = c.mastery[L] || (c.mastery[L] = { s: 0, last: '', step: 0, wrong: 0, right: 0 });
  if (ok) { m.s = Math.min(100, m.s + (listen ? CONFIG.mastery.rightListen : CONFIG.mastery.right)); m.right++; if (m.last !== dayKey()) m.step = Math.min(STEPS.length - 1, (m.step || 0) + (m.last ? 1 : 0)); }
  else { m.s = Math.max(0, m.s - CONFIG.mastery.wrong); m.wrong++; m.step = 0; }
  m.last = dayKey(); save();
}

export const introduced = L => child().intro.includes(L);
export function markIntro(L) { const c = child(); if (!c.intro.includes(L)) { c.intro.push(L); save(); } }

// أضعف الحروف التي تعلّمها الطفل (للمراجعة)
export function weakest(pool, n) {
  return pool.filter(L => get(L)).sort((a, b) => strength(a) - strength(b)).slice(0, n);
}
export const learned = () => Object.keys(child().mastery);
export const MASTERED = 80;
export const masteredCount = () => Object.keys(child().mastery).filter(L => strength(L) >= MASTERED).length;
// حروفي الصعبة = أضعف ٤ حروف تعلّمها الطفل، وما حان موعد مراجعته
export function hard(n = 4) {
  const ls = Object.keys(child().mastery);
  const due = ls.filter(L => { const m = get(L); const d = m.last ? dayDiff(m.last, dayKey()) : 0; return d >= STEPS[Math.min(m.step || 0, STEPS.length - 1)]; });
  return [...new Set([...ls.sort((a, b) => strength(a) - strength(b)).slice(0, n), ...due])].slice(0, Math.max(n, 2));
}
