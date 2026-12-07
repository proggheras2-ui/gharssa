// نقطة البداية: تحميل البيانات، والهيكل، والتنقل
import { loadData, findNode, CUR, status, LET, V, VT, allNodes } from './curriculum.js';
import { load, roll, child, save, account, complete, stageOf, debugOn, dayOffset, wateredToday, resetChild, dayKey } from './state.js';
import * as R from './router.js';
import { renderPath, counters, bindTips } from './path.js';
import { build, run, loadTrace } from './lesson-engine.js';
import { celebrate } from './end.js';
import { quests } from './rewards.js';
import * as P from './pages.js';
import * as M from './mastery.js';
import * as A from './audio.js';
import { el, esc, ar, $, gros, ICON, toast, confetti } from './ui.js';
import { onboarding } from './onboarding.js';
import { gate, parentPage, privacyPage, installScreen, applySettings } from './parent.js';
import { reminder, badge } from './notifications.js';
import { buildPlacement } from './lesson-engine.js';

const NAV = [['path', 'الطريق', ICON.path], ['letters', 'حروفي', ICON.letters], ['quests', 'المهام', ICON.quest], ['shop', 'السلة', ICON.shop], ['profile', 'ملفي', ICON.me]];
let main, side;

function shell() {
  const app = $('#app');
  app.innerHTML = `<div class="shell"><header class="topbar"><div class="in"><a href="../index.html" aria-label="موقع برنامج غرس"><img class="logo" src="../assets/img/ghars_h.png" alt="غرس"></a><div class="cnts"></div></div></header>
    <div class="layout"><main class="main" id="main" tabindex="-1"></main><aside class="side" aria-label="معلومات جانبية"></aside></div>
    <nav class="botnav" aria-label="القائمة"><div class="in"><a class="brandl" href="../index.html" aria-label="موقع برنامج غرس"><img src="../assets/img/ghars_h.png" alt="غرس"></a>
    ${NAV.map(([k, t, i]) => `<button class="nv" type="button" data-nav="${k}">${i}<span>${t}</span></button>`).join('')}</div></nav></div>`;
  main = $('#main'); side = $('.side');
  app.querySelectorAll('[data-nav]').forEach(b => b.onclick = () => R.go('#/' + b.dataset.nav));
}
function refreshTop() {
  const c = $('.cnts'); c.innerHTML = counters(); bindTips(c);
  const acc = account(); const qs = quests();
  side.innerHTML = `<div class="card"><div class="cnts" style="margin:0;justify-content:space-between">${counters()}</div></div>
    <div class="card"><h3>مهام اليوم</h3>${qs.map(q => `<div style="margin-top:8px"><b style="font-size:15px">${q.ic} ${esc(q.t)}</b><div class="qbar"><i style="--w:${Math.round(q.n / q.goal * 100)}%"></i><span>${ar(q.n)} / ${ar(q.goal)}</span></div></div>`).join('')}
    <button class="btn w wide" type="button" data-q style="margin-top:12px;min-height:46px;font-size:17px">كل المهام</button></div>
    ${acc ? '' : `<div class="card"><h3>احفظ تقدّمك</h3><p>سجّل دخولك في موقع غرس ليُحفظ تقدّم طفلك باسمه ويكمل من أي جهاز.</p><a class="btn y wide" href="../games/index.html?acc=1">احفظ تقدّمي</a></div>`}`;
  bindTips(side); side.querySelector('[data-q]').onclick = () => R.go('#/quests');
}
function setNav(k) { document.querySelectorAll('[data-nav]').forEach(b => { if (b.dataset.nav === k) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); }); }
function hideFab() { const f = $('.fab'); if (f) f.hidden = true; }

function view(k, fn) { setNav(k); refreshTop(); main.dataset.view = k; hideFab(); fn(); scrollTo(0, 0); }
function viewPath(opts) { setNav('path'); refreshTop(); main.dataset.view = 'path'; renderPath(main, opts || {}); }
function shop() { refreshTop(); P.shopPage(main, shop); }

async function startPlan(plan, { jump } = {}) {
  R.setGuard(() => run.exit && run.exit());
  const r = await run(plan, {});
  R.setGuard(null);
  let unlocked = false;
  if (r.completed) {
    const e = await celebrate(plan, r); unlocked = e.unlocked;
    if (jump && unlocked) plan.node.unit.nodes.forEach(n => complete(n.id));
  }
  if (r.completed && child().lessonsDone >= 3) await installScreen();
  badge();
  const back = plan.node && plan.node.id ? '#/path' : '#/letters';
  history.replaceState(null, '', back);
  if (back === '#/path') viewPath({ justDone: unlocked }); else R.resolve();
}

async function init() {
  shell();
  try { await Promise.all([loadData(), loadTrace()]); } catch (e) { main.innerHTML = '<div class="soon"><h2>تعذّر التحميل</h2><p>تأكّد من الإنترنت ثم حدّث الصفحة.</p></div>'; return; }
  load(); const ev = roll(); quests();
  const s = child();
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || (window.__jSettings && window.__jSettings.reduceMotion)) document.documentElement.classList.add('reduce');
  R.on(/^#\/path$/, () => viewPath());
  R.on(/^#\/lesson\/([\w-]+)$/, id => {
    const n = findNode(id);
    if (!n) return R.go('#/path', true);
    if (status(n) === 'locked') { toast('أكمل الدروس قبلها أولاً'); return R.go('#/path', true); }
    startPlan(build(n));
  });
  R.on(/^#\/jump\/([\w-]+)$/, uid => {
    const u = CUR.levels.flatMap(L => L.units || []).find(x => x.id === uid); if (!u) return R.go('#/path', true);
    startPlan(build(findNode(u.nodes[u.nodes.length - 1].id)), { jump: true });
  });
  R.on(/^#\/practice\/hard$/, () => {
    const hard = M.hard(); if (!hard.length) { toast('أكمل درساً أولاً'); return R.go('#/letters', true); }
    A.play(V('practiceHard')); startPlan(build({ type: 'hard', items: hard }));
  });
  R.on(/^#\/practice\/letter\/(.+)$/, L => { L = decodeURIComponent(L); if (!LET[L]) return R.go('#/letters', true); startPlan(build({ type: 'letter', items: [L] })); });
  R.on(/^#\/letters$/, () => view('letters', () => P.lettersPage(main, h => R.go(h))));
  R.on(/^#\/quests$/, () => view('quests', () => P.questsPage(main)));
  R.on(/^#\/shop$/, () => view('shop', shop));
  R.on(/^#\/profile$/, () => view('profile', () => P.profilePage(main)));
  R.on(/^#\/parent$/, () => view('profile', () => gate(main, () => parentPage(main, refreshTop), () => R.go('#/profile'))));
  R.on(/^#\/privacy$/, () => view('profile', () => privacyPage(main)));
  R.on(/^#\/guide\/([\w-]+)$/, uid => view('path', () => P.guidePage(main, uid, h => R.go(h))));
  $('.loading').remove();
  if (debugOn) debugPanel();
  applySettings(); badge();
  // أول زيارة: التهيئة ثم الدرس الأول مباشرة (أو اختبار تحديد المستوى)
  if (!s.onboarded && !s.completed.length && !s.lessonsDone && !/^#\/(lesson|practice)/.test(location.hash)) {
    viewPath(); history.replaceState(null, '', '#/path');
    const o = await onboarding();
    if (o.placement) placement(); else R.go('#/lesson/1-1-1');
  }
  else { R.resolve(); dayNotice(ev); setTimeout(reminder, 1500); }
  window.addEventListener('storage', e => { if (e.key === 'ghars_acc' || e.key === 'ghars_acc_tok') location.reload(); });
}

// عند الفتح: غيمة المطر سقت غرستك، أو غرستك عطشانة
function dayNotice(ev) {
  const c = child(); const t = dayKey();
  if (c.streak.seen === t || wateredToday()) return;
  let txt = '', mood = 'idle', k = '';
  if (ev.clouds) { txt = VT('cloud'); mood = 'joy'; k = 'cloud'; }
  else if (c.streak.wilted) { txt = VT('thirsty'); mood = 'sad'; k = 'thirsty'; }
  if (!txt) return;
  c.streak.seen = t; save();
  const m = el('div', 'modal'); m.setAttribute('role', 'dialog');
  m.innerHTML = `<div class="box"><div class="g${k === 'thirsty' ? ' wilt' : ''}" style="width:160px;margin-top:-90px">${gros(stageOf(c.drops.total).n, mood)}</div><h3>${esc(txt)}</h3>${k === 'cloud' ? `<p>☁️ بقي معك ${ar(c.clouds)} ${c.clouds === 1 ? 'غيمة' : 'غيوم'}</p>` : '<p>غرستك لا تموت أبداً، درس واحد يعيدها خضراء.</p>'}<button class="btn wide" type="button">${k === 'cloud' ? 'رائع!' : 'هيّا نسقيها 💧'}</button></div>`;
  document.body.appendChild(m); const b = m.querySelector('.btn'); b.focus(); b.onclick = () => m.remove();
  setTimeout(() => A.play(V(k)), 300);
}

// اختبار تحديد المستوى: يفتح الوحدات المتتالية التي أجاب فيها ٨٠٪ فأكثر
async function placement() {
  const units = CUR.levels[0].units; const plan = buildPlacement(units);
  R.setGuard(() => run.exit && run.exit());
  const r = await run(plan, {}); R.setGuard(null);
  let opened = 0;
  if (r.completed) {
    for (const u of units) {
      const a = r.answers.filter(x => x.unit === u.id); if (!a.length) break;
      if (a.filter(x => x.ok).length / a.length < .8) break;
      u.nodes.forEach(n => complete(n.id)); u.items.forEach(L => { M.markIntro(L); M.record(L, true); }); opened++;
    }
    if (opened) { confetti(true); A.sfx.win(); }
    const v = el('section', 'endv'); v.innerHTML = `<div class="bd"><div class="g">${gros(7, opened ? 'joy' : 'cheer')}</div><h1>${opened ? 'رائع! فتحنا لك ' + ar(opened) + (opened > 2 && opened < 11 ? ' وحدات' : ' وحدة') : 'سنبدأ من البداية!'}</h1><p class="lead">${opened ? 'تبدأ رحلتك من الوحدة ' + ar(Math.min(opened + 1, units.length)) : 'هيّا نتعلّم الحروف خطوة خطوة'}</p></div><div class="ft"><div class="in"><button class="btn" type="button">هيّا نبدأ</button></div></div>`;
    document.body.appendChild(v); await new Promise(res => v.querySelector('.btn').onclick = () => { v.remove(); res(); });
  }
  history.replaceState(null, '', '#/path'); viewPath({ justDone: !!opened });
}

function welcome() {
  const acc = account();
  const m = el('div', 'modal'); m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true');
  m.innerHTML = `<div class="box"><div class="g" style="width:170px;margin-top:-90px">${gros(7, 'welcome')}</div><h3>${acc ? 'أهلاً يا ' + esc(acc.name) + '!' : 'أهلاً! أنا غروس!'}</h3>
   <p>هيّا نبدأ رحلتنا مع الحروف! كل درس يسقي غرستك ويكبّرها.</p><button class="btn y wide" type="button">هيّا نبدأ!</button></div>`;
  document.body.appendChild(m); const b = m.querySelector('.btn'); b.focus();
  b.onclick = () => { A.unlock(); m.remove(); R.go('#/lesson/1-1-1'); };
  setTimeout(() => A.play('voice/hello2.mp3'), 300);
}

// أداة الاختبار المخفية: ?debug=1
function debugPanel() {
  const d = el('div', 'dbg min'); const off = dayOffset();
  d.innerHTML = `<span class="t">🛠 اختبار · اليوم ${off >= 0 ? '+' : ''}${off}</span>
   <button data-a="d1">التاريخ +١ يوم</button><button data-a="d-1">التاريخ −١ يوم</button><button data-a="d0">التاريخ اليوم</button>
   <button data-a="f">+١٠٠ ثمرة</button><button data-a="drops">+١٠٠ قطرة</button><button data-a="l0">الأوراق = ٠</button>
   <button data-a="u">فتح المستوى الأول</button><button data-a="m">إتقان عشوائي للحروف</button><button data-a="r">مسح التقدّم</button>`;
  document.body.appendChild(d);
  d.querySelector('.t').onclick = () => d.classList.toggle('min');
  d.onclick = e => {
    const a = e.target.dataset.a; if (!a) return; const c = child();
    const setOff = v => { try { localStorage.setItem('ghars-journey-dbg', v); } catch (er) { } };
    if (a === 'd1') setOff(off + 1); if (a === 'd-1') setOff(off - 1); if (a === 'd0') setOff(0);
    if (a === 'f') c.fruits += 100; if (a === 'drops') { c.drops.total += 100; c.drops.today += 100; } if (a === 'l0') c.leaves = 0;
    if (a === 'u') { allNodes().forEach(n => { if (n.level.id === 1) complete(n.id); }); CUR.levels[0].units.forEach(u => u.items.forEach(L => { M.markIntro(L); M.record(L, true); })); }
    if (a === 'm') CUR.levels[0].units.flatMap(u => u.items).forEach(L => { for (let i = 0; i < (Math.random() * 10 | 0); i++) M.record(L, Math.random() > .3); M.markIntro(L); });
    if (a === 'r') { resetChild(); setOff(0); }
    save(); location.reload();
  };
}

init();
