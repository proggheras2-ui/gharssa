// قراءة المنهج وتحديد حالة كل محطة
import { isDone } from './state.js';

export let CUR = null, LET = null, MSG = null;
export async function loadData() {
  const get = p => fetch(p, { cache: 'no-cache' }).then(r => r.json());
  [CUR, LET, MSG] = await Promise.all([get('data/curriculum.json'), get('data/letters.json'), get('data/messages.json')]);
}

// كل محطات المستويات المفتوحة بالترتيب
export function allNodes() {
  const out = [];
  CUR.levels.forEach(L => (L.units || []).forEach((u, ui) => u.nodes.forEach((n, ni) => out.push({ ...n, level: L, unit: u, ui, ni }))));
  return out;
}
export function findNode(id) { return allNodes().find(n => n.id === id) || null; }

// المحطة الحالية = أول محطة غير مكتملة
export function currentNode() { return allNodes().find(n => !isDone(n.id)) || null; }

export function status(n) {
  if (isDone(n.id)) return 'done';
  const cur = currentNode(); return cur && cur.id === n.id ? 'cur' : 'locked';
}

// الحروف التي سبقت هذه الوحدة (للمراجعة)
export function lettersBefore(unitId) {
  const res = [];
  for (const L of CUR.levels) for (const u of L.units || []) { if (u.id === unitId) return res; res.push(...u.items); }
  return res;
}

export function nodeTitle(n) {
  const T = { lesson: 'درس', chest: 'سلة ثمار', practice: 'تدريب', test: 'اختبار الوحدة' };
  if (n.type === 'lesson') return n.review ? 'نراجع الحروف' : 'حروف ' + n.focus.map(disp).join(' و');
  return T[n.type];
}
export const disp = L => L === 'ه' ? 'هـ' : L;

// جملة غروس: الملف المسجّل، وقارئ المتصفح احتياطاً إن لم يوجد
export const V = k => MSG.voice[k] ? { path: MSG.voice[k][1], tts: MSG.voice[k][0] } : null;
export const VT = k => MSG.voice[k] ? MSG.voice[k][0] : '';
