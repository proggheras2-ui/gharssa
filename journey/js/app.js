// نقطة البداية: تحميل البيانات، والهيكل، والتنقل
import { loadData, findNode, CUR, status } from './curriculum.js';
import { load, child, save, account, complete } from './state.js';
import * as R from './router.js';
import { renderPath, counters, bindTips } from './path.js';
import { build, run } from './lesson-engine.js';
import { celebrate } from './end.js';
import * as A from './audio.js';
import { el, esc, $, gros, ICON, toast } from './ui.js';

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
  const acc = account();
  side.innerHTML = `<div class="card"><div class="cnts" style="margin:0;justify-content:space-between">${counters()}</div></div>
    <div class="card"><h3>مهام اليوم</h3><p>ثلاث مهام تتجدد كل يوم وتربح بها الثمار. قريباً!</p></div>
    ${acc ? '' : `<div class="card"><h3>احفظ تقدّمك</h3><p>سجّل دخولك في موقع غرس ليُحفظ تقدّم طفلك باسمه ويكمل من أي جهاز.</p><a class="btn y wide" href="../games/index.html">احفظ تقدّمي</a></div>`}`;
  bindTips(side);
}
function setNav(k) { document.querySelectorAll('[data-nav]').forEach(b => { if (b.dataset.nav === k) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); }); }

function viewPath(opts) {
  setNav('path'); refreshTop(); main.dataset.view = 'path';
  renderPath(main, opts || {});
}

function viewSoon(k) {
  setNav(k); refreshTop(); main.dataset.view = k; const f = $('.fab'); if (f) f.hidden = true;
  const T = { letters: 'حروفي', quests: 'المهام', shop: 'سلة غرس', profile: 'ملفي' };
  main.innerHTML = `<div class="soon"><div class="g">${gros(7, 'think')}</div><h2>${T[k]}</h2><p>غروس يجهّز هذه الصفحة.. قريباً إن شاء الله!</p><button class="btn" type="button">ارجع إلى الطريق</button></div>`;
  main.querySelector('.btn').onclick = () => R.go('#/path');
  scrollTo(0, 0);
}

async function startLesson(node, { jump } = {}) {
  if (!node) return R.go('#/path', true);
  const plan = build(node);
  R.setGuard(() => run.exit && run.exit());
  const r = await run(plan, {});
  R.setGuard(null);
  let unlocked = false;
  if (r.completed) {
    const e = await celebrate(plan, r); unlocked = e.unlocked;
    if (jump && unlocked) node.unit.nodes.forEach(n => complete(n.id));
  }
  history.replaceState(null, '', '#/path');
  viewPath({ justDone: unlocked });
}

async function init() {
  shell();
  try { await loadData(); } catch (e) { main.innerHTML = '<div class="soon"><h2>تعذّر التحميل</h2><p>تأكّد من الإنترنت ثم حدّث الصفحة.</p></div>'; return; }
  load();
  const s = child();
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) document.documentElement.classList.add('reduce');
  R.on(/^#\/path$/, () => viewPath());
  R.on(/^#\/lesson\/([\w-]+)$/, id => {
    const n = findNode(id);
    if (!n) return R.go('#/path', true);
    if (status(n) === 'locked') { toast('أكمل الدروس قبلها أولاً'); return R.go('#/path', true); }
    startLesson(n);
  });
  R.on(/^#\/jump\/([\w-]+)$/, uid => {
    const u = CUR.levels.flatMap(L => L.units || []).find(x => x.id === uid); if (!u) return R.go('#/path', true);
    const t = findNode(u.nodes[u.nodes.length - 1].id);
    startLesson(t, { jump: true });
  });
  R.on(/^#\/(letters|quests|shop|profile)$/, k => viewSoon(k));
  $('.loading').remove();
  // أول زيارة: يبدأ الدرس الأول مباشرة بعد ترحيب غروس (التهيئة الكاملة في المرحلة ٣)
  if (!s.completed.length && !location.hash.startsWith('#/lesson')) { viewPath(); welcome(); history.replaceState(null, '', '#/path'); }
  else R.resolve();
  window.addEventListener('storage', e => { if (e.key === 'ghars_acc' || e.key === 'ghars_acc_tok') location.reload(); });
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

init();
