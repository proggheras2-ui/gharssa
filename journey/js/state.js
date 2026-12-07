// الحالة والحفظ المحلي. مفتاح واحد ghars-journey-v1، ولكل طفل سجلّه.
// إن كان الزائر مسجّل الدخول بحساب الموقع (ghars_acc) فله طفل خاص باسمه.
import { CONFIG } from './config.js';

const pad = n => String(n).padStart(2, '0');
export const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const dayDiff = (a, b) => Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 864e5);

function newChild(name = '') {
  const t = dayKey();
  return {
    name, createdAt: t, dailyGoal: 20, restDay: 5, leavesOn: true,
    drops: { total: 0, today: 0, todayDate: t, last7: [] },
    fruits: 0, leaves: CONFIG.leavesMax, leavesUpdatedAt: Date.now(), clouds: 2,
    streak: { current: 0, best: 0, lastDay: '', goal: 0 },
    bestCombo: 0, completed: [], lessonsDone: 0, mastery: {}, intro: [],
    quests: { date: t, items: [] }, badges: [], owned: [], equipped: {}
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
    if (!S.children[acc.id]) {
      // أول دخول بالحساب: ينتقل تقدّم الضيف إليه إن وُجد
      const g = S.children.c1;
      S.children[acc.id] = g && (g.completed.length || g.drops.total) ? Object.assign(JSON.parse(JSON.stringify(g)), { name: acc.name }) : newChild(acc.name);
      if (g && (g.completed.length || g.drops.total)) delete S.children.c1;
    }
    S.children[acc.id].name = acc.name || S.children[acc.id].name;
    S.activeChild = acc.id;
  } else {
    if (!S.children[S.activeChild] || String(S.activeChild).startsWith('acc_')) {
      const local = Object.keys(S.children).find(k => !k.startsWith('acc_'));
      S.activeChild = local || 'c1';
      if (!S.children[S.activeChild]) S.children[S.activeChild] = newChild('');
    }
  }
  const c = child();
  // حقول أُضيفت لاحقاً
  const d = newChild(); for (const k in d) if (c[k] === undefined) c[k] = d[k];
  roll();
  window.__jSettings = S.settings;
  save();
  return S;
}
export const state = () => S;
export const child = () => S.children[S.activeChild];
export function save() { try { localStorage.setItem(CONFIG.storeKey, JSON.stringify(S)); } catch (e) { } }

// بداية يوم جديد: قطرات اليوم صفر، والأوراق تمتلئ. وورقة كل ساعة.
export function roll() {
  const c = child(), t = dayKey();
  if (c.drops.todayDate !== t) {
    if (c.drops.todayDate) { c.drops.last7.push({ d: c.drops.todayDate, n: c.drops.today }); c.drops.last7 = c.drops.last7.slice(-7); }
    c.drops.today = 0; c.drops.todayDate = t; c.leaves = CONFIG.leavesMax; c.leavesUpdatedAt = Date.now();
  }
  if (c.leaves < CONFIG.leavesMax) {
    const h = Math.floor((Date.now() - (c.leavesUpdatedAt || Date.now())) / 36e5);
    if (h > 0) { c.leaves = Math.min(CONFIG.leavesMax, c.leaves + h); c.leavesUpdatedAt = Date.now(); }
  }
}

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

// سقاية اليوم: أول درس في اليوم يزيد السلسلة
export function water() {
  const c = child(), t = dayKey(); const s = c.streak;
  if (s.lastDay === t) return { first: false, streak: s.current };
  s.current = s.lastDay && dayDiff(s.lastDay, t) === 1 ? s.current + 1 : 1;
  s.lastDay = t; s.best = Math.max(s.best, s.current); save();
  return { first: true, streak: s.current };
}
export const wateredToday = () => child().streak.lastDay === dayKey();
export function streakNow() { const s = child().streak; if (!s.lastDay) return 0; const d = dayDiff(s.lastDay, dayKey()); return d <= 1 ? s.current : 0; }

export const isDone = id => child().completed.includes(id);
export function complete(id) { const c = child(); if (!c.completed.includes(id)) c.completed.push(id); save(); }

export function loseLeaf() { const c = child(); if (!c.leavesOn) return c.leaves; if (c.leaves > 0) { if (c.leaves === CONFIG.leavesMax) c.leavesUpdatedAt = Date.now(); c.leaves--; } save(); return c.leaves; }
