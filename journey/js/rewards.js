// القطرات والثمار والمهام اليومية والتحدي الشهري والأوسمة
import { CONFIG } from './config.js';
import { child, save, dayKey, now, giveBadge, hasBadge } from './state.js';
import * as M from './mastery.js';
import { ar } from './ui.js';

/* ---------- المهام اليومية ---------- */
const POOL = [
  { id: 'lessons2', t: 'أكمل درسين', goal: 2, ic: '⭐' },
  { id: 'combo10', t: 'أجب ١٠ إجابات صحيحة متتالية', goal: 1, ic: '🔥' },
  { id: 'perfect', t: 'أنهِ درساً بلا أي خطأ', goal: 1, ic: '🎯' },
  { id: 'hard', t: 'تدرّب على حروفك الصعبة مرة', goal: 1, ic: '💪' },
  { id: 'trace2', t: 'اكتب حرفين في تمرين «اكتب الحرف»', goal: 2, ic: '✏️' }
];
export function quests() {
  const c = child(), t = dayKey();
  if (c.quests.date !== t || !c.quests.items.length) {
    const goal = c.dailyGoal || 20;
    let seed = [...t].reduce((a, ch) => a * 31 + ch.charCodeAt(0) >>> 0, 7);
    const rnd = () => (seed = (seed * 1103515245 + 12345) >>> 0) / 4294967296;
    const pool = POOL.slice().sort(() => rnd() - .5).slice(0, 2);
    c.quests = { date: t, items: [{ id: 'drops', t: `اجمع ${ar(goal)} قطرة`, goal, ic: '💧', n: 0 }, ...pool.map(q => ({ ...q, n: 0 }))] };
    save();
  }
  return c.quests.items;
}
// تحديث المهام بعد الدرس. يعيد المهام التي اكتملت الآن.
export function questProgress(ev) {
  const c = child(); const items = quests(); const before = items.map(q => q.n >= q.goal);
  items.forEach(q => {
    if (q.id === 'drops') q.n = Math.min(q.goal, c.drops.today);
    if (q.id === 'lessons2' && ev.lesson) q.n = Math.min(q.goal, q.n + 1);
    if (q.id === 'combo10' && ev.bestCombo >= 10) q.n = 1;
    if (q.id === 'perfect' && ev.perfect) q.n = 1;
    if (q.id === 'hard' && ev.hard) q.n = 1;
    if (q.id === 'trace2' && ev.traced) q.n = Math.min(q.goal, q.n + ev.traced);
  });
  const newly = items.filter((q, i) => !before[i] && q.n >= q.goal);
  newly.forEach(() => { c.fruits += 5; c.questsDone = (c.questsDone || 0) + 1; monthAdd(); });
  save();
  return { items: items.map((q, i) => ({ ...q, was: before[i] })), newly };
}
export function msToMidnight() { const n = now(); const m = new Date(n); m.setHours(24, 0, 0, 0); return m - n; }

/* ---------- التحدي الشهري ---------- */
export function hijriMonth() {
  try { return new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', { month: 'long', year: 'numeric' }).format(now()).replace(/\s*هـ$/, ''); } catch (e) { return ''; }
}
const MONTH_GOAL = 20;
function monthAdd() {
  const c = child(); const k = hijriMonth();
  if (c.month.key !== k) c.month = { key: k, n: 0 };
  c.month.n++;
  if (c.month.n >= MONTH_GOAL) giveBadge('month:' + k);
}
export function month() { const c = child(), k = hijriMonth(); if (c.month.key !== k) c.month = { key: k, n: 0 }; return { name: k, n: c.month.n, goal: MONTH_GOAL }; }

/* ---------- الأوسمة (أيقونات من الموقع) ---------- */
export const BADGES = [
  { id: 'first-lesson', t: 'أول درس', d: 'أكملت أول درس في الرحلة', img: 'i_star_c' },
  { id: 'first-unit', t: 'أول وحدة', d: 'أنهيت وحدة كاملة', img: 'i_book_c' },
  { id: 'perfect', t: 'بلا أخطاء', d: 'أنهيت درساً بلا أي خطأ', img: 'i_sun_c' },
  { id: 'drops50', t: '٥٠ قطرة', d: 'جمعت ٥٠ قطرة في يوم واحد', img: 'i_leaf_c' },
  { id: 'streak7', t: '٧ أيام سقاية', d: 'سقيت غرستك ٧ أيام متتالية', img: 'i_spiral_c' },
  { id: 'streak30', t: '٣٠ يوماً', d: 'سقيت غرستك ٣٠ يوماً متتالية', img: 'i_tri_c' },
  { id: 'all-letters', t: 'إتقان الحروف', d: 'أتقنت كل الحروف', img: 'i_puzzle_c' },
  { id: 'writer', t: 'الكاتب', d: 'كتبت ١٠ حروف بإصبعك', img: 'i_pencil_c' }
];
export function monthBadges() { return child().badges.filter(b => b.startsWith('month:')).map(b => ({ id: b, t: 'بطل ' + b.slice(6), d: 'أكملت ٢٠ مهمة في شهر ' + b.slice(6), img: 'i_star4' })); }

// يفحص الأوسمة بعد كل درس. يعيد الأوسمة الجديدة.
export function checkBadges(ev) {
  const c = child(); const got = [];
  const give = id => { if (giveBadge(id)) got.push(BADGES.find(b => b.id === id)); };
  if (c.lessonsDone >= 1) give('first-lesson');
  if (ev.unitDone) give('first-unit');
  if (ev.perfect) give('perfect');
  if (c.drops.today >= 50) give('drops50');
  if (c.streak.current >= 7) give('streak7');
  if (c.streak.current >= 30) give('streak30');
  if ((c.traced || 0) >= 10) give('writer');
  if (M.masteredCount() >= 28) give('all-letters');
  return got.filter(Boolean);
}

// أيام السقاية المميزة: ٧ و١٤ و٣٠ و٥٠ و١٠٠
export const MILESTONES = [7, 14, 30, 50, 100];
export function milestone(streak) {
  const c = child(); if (!MILESTONES.includes(streak) || hasBadge('m' + streak)) return 0;
  giveBadge('m' + streak); c.fruits += 20; save(); return streak;
}
