// الحالة والحفظ المحلي. مفتاح واحد ghars-journey-v1، ولكل طفل سجلّه.
// إن كان الزائر مسجّل الدخول بحساب الموقع (ghars_acc) فله طفل خاص باسمه.
import { CONFIG } from './config.js';

const pad = n => String(n).padStart(2, '0');
// أداة الاختبار (?debug=1) تستطيع تقديم التاريخ أياماً
export const debugOn = /debug=1/.test(location.search);
export function dayOffset() { try { return debugOn ? +(localStorage.getItem('ghars-journey-dbg') || 0) : 0; } catch (e) { return 0; } }
export function now() { return new Date(Date.now() + dayOffset() * 864e5); }
export const dayKey = (d = now()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const dayDiff = (a, b) => Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 864e5);
export const addDays = (k, n) => { const d = new Date(k + 'T12:00:00'); d.setDate(d.getDate() + n); return dayKey(d); };
export const weekday = k => new Date(k + 'T12:00:00').getDay(); // ٠ الأحد … ٥ الجمعة

function newChild(name = '') {
  const t = dayKey();
  return {
    name, createdAt: t, dailyGoal: 20, restDay: 5, leavesOn: true,
    drops: { total: 0, today: 0, todayDate: t, last7: [] },
    fruits: 0, leaves: CONFIG.leavesMax, leavesUpdatedAt: Date.now(), clouds: 2,
    streak: { current: 0, best: 0, lastDay: '', goal: 0, days: [], cloudDays: [], wilted: false, seen: '' },
    bestCombo: 0, completed: [], lessonsDone: 0, mastery: {}, intro: [],
    quests: { date: t, items: [] }, month: { key: '', n: 0 }, questsDone: 0,
    badges: [], owned: [], equipped: {}, traced: 0, perfect: 0,
    log: {}, onboarded: false, level: 0
  };
}

let S = null;
export function account() {
  try {
    const tok = localStorage.getItem('ghars_acc_tok'); const a = tok ? JSON.parse(localStorage.getItem('ghars_acc') || 'null') : null;
    return a && (a.email || a.name) ? { name: a.name || '', photo: a.photo || '', email: a.email || '', id: 'acc_' + hash(a.email || a.name) } : null;
  } catch (e) { return null; }
}
function hash(s) { let h = 5381; for (const c of String(s).toLowerCase()) h = (h * 33 ^ c.charCodeAt(0)) >>> 0; return h.toString(36); }

export function load() {
  try { S = JSON.parse(localStorage.getItem(CONFIG.storeKey) || 'null'); } catch (e) { S = null; }
  if (!S || typeof S !== 'object' || !S.children) S = { version: CONFIG.version, activeChild: 'c1', children: {}, settings: { sound: true, haptics: true, reduceMotion: false, reminderTime: '16:00' } };
  S.version = CONFIG.version;
  const acc = account();
  if (acc) {
    if (S.pick && S.children[S.pick] && S.pickAcc === acc.id) { S.activeChild = S.pick; }
    else if (!S.children[acc.id]) {
      // أول دخول بالحساب: ينتقل تقدّم الضيف إليه إن وُجد
      const g = S.children.c1; const has = g && (g.completed.length || g.drops.total);
      S.children[acc.id] = has ? Object.assign(JSON.parse(JSON.stringify(g)), { name: acc.name }) : newChild(acc.name);
      if (has) delete S.children.c1;
    }
    if (!(S.pick && S.children[S.pick] && S.pickAcc === acc.id)) { S.children[acc.id].name = acc.name || S.children[acc.id].name; S.activeChild = acc.id; }
  } else if (!S.children[S.activeChild] || String(S.activeChild).startsWith('acc_')) {
    const local = Object.keys(S.children).find(k => !k.startsWith('acc_'));
    S.activeChild = local || 'c1';
    if (!S.children[S.activeChild]) S.children[S.activeChild] = newChild('');
  }
  const c = child();
  const d = newChild(); for (const k in d) if (c[k] === undefined) c[k] = d[k];
  for (const k in d.streak) if (c.streak[k] === undefined) c.streak[k] = d.streak[k];
  window.__jSettings = S.settings;
  save();
  return S;
}
export const state = () => S;
export const child = () => S.children[S.activeChild];
export function save() { try { localStorage.setItem(CONFIG.storeKey, JSON.stringify(S)); } catch (e) { } }

/* ---------- بداية كل يوم ---------- */
// تُستدعى عند فتح التطبيق: قطرات اليوم، والأوراق، والسلسلة (غيمة المطر ويوم الإجازة)
export function roll() {
  const c = child(), t = dayKey(); const ev = { clouds: 0, broken: false };
  if (c.drops.todayDate !== t) {
    if (c.drops.todayDate) { c.drops.last7.push({ d: c.drops.todayDate, n: c.drops.today }); c.drops.last7 = c.drops.last7.slice(-7); }
    c.drops.today = 0; c.drops.todayDate = t; c.leaves = CONFIG.leavesMax; c.leavesUpdatedAt = Date.now();
  }
  if (c.leaves < CONFIG.leavesMax) {
    const h = Math.floor((Date.now() + dayOffset() * 864e5 - (c.leavesUpdatedAt || Date.now())) / 36e5);
    if (h > 0) { c.leaves = Math.min(CONFIG.leavesMax, c.leaves + h); c.leavesUpdatedAt = Date.now() + dayOffset() * 864e5; }
  }
  const s = c.streak;
  if (s.lastDay && s.current > 0) {
    // الأيام الفائتة بين آخر سقاية وأمس
    for (let k = addDays(s.lastDay, 1); dayDiff(k, t) >= 1; k = addDays(k, 1)) {
      if (isRest(k)) continue;
      if (c.clouds > 0) { c.clouds--; s.cloudDays.push(k); s.lastDay = k; ev.clouds++; }
      else { s.current = 0; s.wilted = true; ev.broken = true; break; }
    }
    s.cloudDays = s.cloudDays.slice(-14);
  }
  if (ev.clouds || ev.broken) s.seen = '';
  save();
  return ev;
}
export const isRest = k => { const r = child().restDay; return r !== null && r !== undefined && r >= 0 && weekday(k) === r; };

export function stageOf(total) {
  const st = (window.Gros && window.Gros.STAGES) || [];
  let n = 1; CONFIG.stages.forEach((v, i) => { if (total >= v) n = i + 1; });
  const next = CONFIG.stages[n] ?? null;
  const lo = CONFIG.stages[n - 1];
  return { n, name: (st[n - 1] || {}).name || '', next, nextName: (st[n] || {}).name || '', pct: next == null ? 100 : Math.round((total - lo) / (next - lo) * 100) };
}

export function addDrops(n) {
  const c = child(); const before = stageOf(c.drops.total).n;
  c.drops.total += n; c.drops.today += n; save();
  return { before, after: stageOf(c.drops.total).n };
}

// سقاية اليوم: أول درس في اليوم يزيد السلسلة. يوم الإجازة لا يزيدها ولا يكسرها.
export function water() {
  const c = child(), t = dayKey(); const s = c.streak;
  if (s.days.includes(t)) return { first: false, streak: s.current };
  s.days.push(t); s.days = s.days.slice(-21); s.wilted = false;
  if (isRest(t) && s.current > 0) { save(); return { first: true, streak: s.current, rest: true }; }
  let cont = false;
  if (s.lastDay && s.current > 0) { cont = true; for (let k = addDays(s.lastDay, 1); dayDiff(k, t) >= 1; k = addDays(k, 1)) if (!isRest(k)) { cont = false; break; } }
  s.current = cont ? s.current + 1 : 1; s.lastDay = t; s.best = Math.max(s.best, s.current); save();
  return { first: true, streak: s.current };
}
export const wateredToday = () => child().streak.days.includes(dayKey());
export function streakNow() { return child().streak.current || 0; }

export const isDone = id => child().completed.includes(id);
export function complete(id) { const c = child(); if (!c.completed.includes(id)) c.completed.push(id); save(); }

export function loseLeaf() { const c = child(); if (!c.leavesOn) return c.leaves; if (c.leaves > 0) { if (c.leaves === CONFIG.leavesMax) c.leavesUpdatedAt = Date.now() + dayOffset() * 864e5; c.leaves--; } save(); return c.leaves; }
export function refillLeaves() { const c = child(); c.leaves = CONFIG.leavesMax; c.leavesUpdatedAt = Date.now(); save(); }

export function hasBadge(id) { return child().badges.includes(id); }
export function giveBadge(id) { const c = child(); if (c.badges.includes(id)) return false; c.badges.push(id); save(); return true; }
export function resetChild() { const c = child(); const n = newChild(c.name); S.children[S.activeChild] = n; save(); }

/* ---------- تعدد الأطفال على الجهاز نفسه ---------- */
export function childrenList() { return Object.entries(S.children).map(([id, c]) => ({ id, name: c.name || 'طفل', stage: stageOf(c.drops.total).n, active: id === S.activeChild })); }
export function switchChild(id) { if (!S.children[id]) return; S.activeChild = id; const a = account(); S.pick = id; S.pickAcc = a ? a.id : null; save(); }
export function addChild(name) { const id = 'c' + Date.now().toString(36); S.children[id] = newChild(name); switchChild(id); return id; }
export function removeChild() { const id = S.activeChild; resetChild(); return id; }
// سجل الأيام للتقرير: الدقائق والدروس لكل يوم
export function logLesson(ms) { const c = child(), t = dayKey(); const L = c.log[t] || (c.log[t] = { min: 0, lessons: 0 }); L.min += Math.max(1, Math.round(ms / 60000)); L.lessons++; const keys = Object.keys(c.log).sort(); while (keys.length > 60) delete c.log[keys.shift()]; save(); }
export const settings = () => S.settings;
