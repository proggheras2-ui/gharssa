// صفحة ولي الأمر (محمية بسؤال حسابي)، والخصوصية، وشاشة التثبيت، وتبديل الأطفال
import { CUR, LET, disp } from './curriculum.js';
import { child, save, account, settings, resetChild, dayKey, addDays, childrenList, switchChild, addChild } from './state.js';
import * as M from './mastery.js';
import * as A from './audio.js';
import { el, esc, ar, gros, toast, confirmBox } from './ui.js';
import { installed, isIOS, canPrompt, promptInstall, askPermission } from './notifications.js';

const DAYS = ['أحد', 'إثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'];

/* ---------- البوابة: سؤال حسابي يتغيّر كل مرة ---------- */
export function gate(main, onPass, onBack) {
  const a = 6 + (Math.random() * 9 | 0), b = 2 + (Math.random() * 7 | 0);
  main.innerHTML = `<div class="page"><div class="gate"><div class="g">${gros(7, 'think')}</div><h1>لولي الأمر</h1><p>أجب عن السؤال لتدخل</p>
    <form class="gq" novalidate><label for="gAns">كم ${ar(a)} × ${ar(b)}؟</label><input id="gAns" inputmode="numeric" autocomplete="off" dir="ltr" maxlength="3"><div class="perr" role="alert"></div>
    <button class="btn wide" type="submit">دخول</button><button class="btn ghost wide" type="button" data-back>رجوع</button></form></div></div>`;
  const f = main.querySelector('form'), inp = main.querySelector('#gAns');
  f.onsubmit = e => { e.preventDefault(); const v = +String(inp.value).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)); if (v === a * b) onPass(); else { main.querySelector('.perr').textContent = 'الإجابة غير صحيحة، حاول مرة أخرى'; inp.value = ''; inp.focus(); } };
  main.querySelector('[data-back]').onclick = onBack; setTimeout(() => inp.focus(), 100);
}

/* ---------- صفحة ولي الأمر ---------- */
export function parentPage(main, refresh) {
  const c = child(), s = settings(), acc = account(); const t = dayKey();
  const days = [...Array(7)].map((_, i) => addDays(t, i - 6));
  const mx = Math.max(5, ...days.map(d => (c.log[d] || {}).min || 0));
  const learned = Object.keys(c.mastery);
  const mastered = learned.filter(L => M.strength(L) >= M.MASTERED);
  const hard = learned.map(L => { const m = c.mastery[L]; const n = m.right + m.wrong; return { L, rate: n ? Math.round(m.wrong / n * 100) : 0, n }; }).filter(x => x.rate > 0).sort((a, b) => b.rate - a.rate).slice(0, 6);
  const week = days.reduce((a, d) => { const L = c.log[d] || {}; a.min += L.min || 0; a.les += L.lessons || 0; return a; }, { min: 0, les: 0 });
  const opt = (v, cur, t) => `<option value="${v}"${String(v) === String(cur) ? ' selected' : ''}>${t}</option>`;
  main.innerHTML = `<div class="page parent"><div class="ptop"><div><h1>لولي الأمر</h1><p>${esc(c.name || 'طفلك')} · تقرير وإعدادات</p></div></div>
   <div class="card2"><h2>آخر ٧ أيام <small>${ar(week.min)} دقيقة · ${ar(week.les)} ${week.les > 2 && week.les < 11 ? 'دروس' : 'درساً'}</small></h2>
    <div class="bars">${days.map(d => { const L = c.log[d] || {}; const h = Math.round((L.min || 0) / mx * 100); return `<div class="bc"><span class="bv">${L.min ? ar(L.min) : ''}</span><i style="height:${Math.max(h, L.min ? 6 : 2)}%"></i><small>${DAYS[new Date(d + 'T12:00:00').getDay()]}</small></div>`; }).join('')}</div><p class="subq" style="font-weight:500;font-size:15px">الأعمدة بالدقائق</p></div>
   <div class="card2"><h2>الحروف المتقنة <small>${ar(mastered.length)} / ${ar(28)}</small></h2><div class="chips">${mastered.length ? mastered.map(L => `<span class="chipL">${esc(disp(L))}</span>`).join('') : '<p class="subq" style="font-weight:500">لم يتقن حروفاً بعد</p>'}</div></div>
   <div class="card2"><h2>الحروف الصعبة</h2>${hard.length ? hard.map(x => `<div class="hrow"><span class="chipL">${esc(disp(x.L))}</span><div class="qbar" style="flex:1;margin:0"><i style="--w:${x.rate}%;background:var(--g-coral)"></i><span>نسبة الخطأ ${ar(x.rate)}٪</span></div></div>`).join('') : '<p class="subq" style="font-weight:500">لا توجد حروف صعبة الآن</p>'}
    <button class="btn y wide" type="button" data-share style="margin-top:10px">📋 مشاركة التقرير</button></div>
   <div class="card2"><h2>الإعدادات</h2><div class="set">
    <label>الهدف اليومي<select data-k="dailyGoal">${[[10, '٥ دقائق · ١٠ قطرات'], [20, '١٠ دقائق · ٢٠ قطرة'], [30, '١٥ دقيقة · ٣٠ قطرة'], [50, '٢٠ دقيقة · ٥٠ قطرة']].map(([v, t]) => opt(v, c.dailyGoal, t)).join('')}</select></label>
    <label>يوم الإجازة<select data-k="restDay">${opt(-1, c.restDay, 'بلا إجازة')}${DAYS.map((d, i) => opt(i, c.restDay, d)).join('')}</select></label>
    <label>وقت التذكير<input type="time" data-s="reminderTime" value="${esc(s.reminderTime || '16:00')}"></label>
    ${tog('leavesOn', 'نظام الأوراق', c.leavesOn, 'c')}${tog('sound', 'الأصوات', s.sound !== false, 's')}${tog('haptics', 'الاهتزاز', s.haptics !== false, 's')}${tog('reduceMotion', 'حركة مخفّفة', !!s.reduceMotion, 's')}
    <button class="btn w wide" type="button" data-notify>🔔 تفعيل التذكير على هذا الجهاز</button></div></div>
   <div class="card2"><h2>الحساب</h2>${acc ? `<p class="subq" style="font-weight:500">التقدّم محفوظ باسم حساب <b>${esc(acc.name)}</b> على هذا الجهاز. المزامنة بين الأجهزة قادمة في المرحلة القادمة.</p>` : `<p class="subq" style="font-weight:500">التقدّم محفوظ على هذا الجهاز فقط. سجّل الدخول ليُحفظ باسم طفلك.</p><a class="btn y wide" href="../games/index.html?acc=1">احفظ التقدّم</a>`}
    <p class="subq" style="font-weight:500;margin-top:8px">لاستعادة التقدّم على جهاز آخر: سجّل الدخول بنفس الحساب في موقع غرس.</p>
    ${installed() ? '' : '<button class="btn n wide" type="button" data-install style="margin-top:8px">📲 ثبّت التطبيق</button>'}</div>
   <div class="card2 danger"><h2>مسح تقدّم هذا الطفل</h2><p class="subq" style="font-weight:500">تُحذف كل القطرات والثمار والأوسمة وتعود الغرسة بذرة.</p><button class="btn r wide" type="button" data-reset>مسح التقدّم</button></div>
   <a class="plink" href="#/privacy">الخصوصية في رحلة غرس</a></div>`;
  function tog(k, t, on, src) { return `<label class="tg"><span>${t}</span><input type="checkbox" data-${src}="${k}"${on ? ' checked' : ''}><i></i></label>`; }
  main.querySelectorAll('[data-k]').forEach(x => x.onchange = () => { c[x.dataset.k] = +x.value; save(); toast('تم الحفظ ✓'); });
  main.querySelectorAll('[data-s]').forEach(x => x.onchange = () => { s[x.dataset.s] = x.type === 'checkbox' ? x.checked : x.value; save(); applySettings(); toast('تم الحفظ ✓'); });
  main.querySelectorAll('[data-c]').forEach(x => x.onchange = () => { c[x.dataset.c] = x.checked; save(); toast('تم الحفظ ✓'); refresh && refresh(); });
  main.querySelector('[data-notify]').onclick = async () => { const r = await askPermission(); toast(r === 'granted' ? 'تم تفعيل التذكير ✓' : r === 'unsupported' ? 'هذا المتصفح لا يدعم التذكير' : 'لم يُسمح بالتذكير من المتصفح'); };
  main.querySelector('[data-share]').onclick = () => share(c, mastered, hard, week);
  const ins = main.querySelector('[data-install]'); if (ins) ins.onclick = () => installScreen(true);
  main.querySelector('[data-reset]').onclick = async () => {
    const no1 = await confirmBox({ title: 'مسح تقدّم هذا الطفل؟', text: 'لا يمكن التراجع عن هذا', yes: 'لا، ارجع', no: 'نعم، امسح' }); if (no1) return;
    const no2 = await confirmBox({ title: 'هل أنت متأكد تماماً؟', text: 'ستعود الغرسة بذرة وتُحذف كل الأوسمة', yes: 'لا، ارجع', no: 'امسح نهائياً' }); if (no2) return;
    resetChild(); toast('تم مسح التقدّم'); location.hash = '#/path';
  };
}
export function applySettings() { const s = settings(); A.setEnabled(s.sound !== false); document.documentElement.classList.toggle('reduce', !!s.reduceMotion || matchMedia('(prefers-reduced-motion: reduce)').matches); window.__jSettings = s; }

async function share(c, mastered, hard, week) {
  const txt = `تقرير رحلة غرس — ${c.name || 'طفلي'}\nآخر ٧ أيام: ${ar(week.min)} دقيقة، ${ar(week.les)} دروس\nالحروف المتقنة (${ar(mastered.length)} من ${ar(28)}): ${mastered.map(disp).join(' ') || '—'}\nالحروف الصعبة: ${hard.map(x => disp(x.L) + ' (' + ar(x.rate) + '٪ خطأ)').join('، ') || '—'}\nأيام السقاية: ${ar(c.streak.current || 0)}`;
  try { await navigator.clipboard.writeText(txt); toast('نُسخ التقرير ✓ ألصقه في واتساب للمعلم'); }
  catch (e) { const m = el('div', 'modal'); m.innerHTML = `<div class="box"><h3>انسخ التقرير</h3><textarea readonly style="width:100%;min-height:160px;font:inherit;border-radius:12px;padding:8px">${esc(txt)}</textarea><button class="btn wide" type="button">حسناً</button></div>`; document.body.appendChild(m); m.querySelector('textarea').select(); m.querySelector('.btn').onclick = () => m.remove(); }
}

/* ---------- الخصوصية ---------- */
export function privacyPage(main) {
  main.innerHTML = `<div class="page"><button class="back" type="button" onclick="history.back()">→ رجوع</button><div class="card2 txt"><h2>الخصوصية في رحلة غرس</h2>
   <p>لا نجمع من الطفل إلا اسماً أول اختيارياً يظهر داخل الرحلة فقط.</p>
   <p>لا نطلب عمر الطفل ولا صورته ولا بريده ولا موقعه.</p>
   <p>لا توجد في الرحلة أدوات تحليل أو إعلانات خارجية.</p>
   <p>يُحفظ التقدّم على جهازك. وإن سجّل ولي الأمر الدخول بحساب موقع غرس، يُربط التقدّم بحساب ولي الأمر لا بحساب للطفل.</p>
   <p>يستطيع ولي الأمر مسح تقدّم أي طفل في أي وقت من صفحة «لولي الأمر».</p></div></div>`;
}

/* ---------- ثبّت رحلة غرس ---------- */
export function installScreen(force) {
  const c = child(); if (installed()) { if (force) toast('التطبيق مثبّت على هذا الجهاز ✓'); return Promise.resolve(); }
  if (!force && c.installShown) return Promise.resolve();
  c.installShown = true; save();
  return new Promise(res => {
    const ios = isIOS();
    const v = el('section', 'endv'); v.innerHTML = `<div class="bd"><div class="g">${gros(7, 'wow')}</div><h1>ثبّت رحلة غرس</h1><p class="lead">افتح الرحلة من أيقونة على شاشة الجوال، وتعمل الدروس حتى دون إنترنت.</p>
      ${ios ? `<ol class="ios"><li>اضغط زر المشاركة <b>⬆︎</b> أسفل Safari</li><li>اختر «إضافة إلى الشاشة الرئيسية» <b>➕</b></li><li>اضغط «إضافة»</li></ol>` : canPrompt() ? '' : '<p class="lead">من قائمة المتصفح ⋮ اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».</p>'}</div>
      <div class="ft"><div class="in"><button class="btn w" type="button" data-later>لاحقاً</button>${!ios && canPrompt() ? '<button class="btn y" type="button" data-go>ثبّت التطبيق</button>' : '<button class="btn" type="button" data-later>حسناً</button>'}</div></div>`;
    document.body.appendChild(v);
    v.querySelectorAll('[data-later]').forEach(b => b.onclick = () => { v.remove(); res(); });
    const g = v.querySelector('[data-go]'); if (g) g.onclick = async () => { await promptInstall(); v.remove(); res(); };
  });
}

/* ---------- تبديل الأطفال ---------- */
export function childrenBox() {
  const list = childrenList();
  return `<div class="card2"><h2>الأطفال على هذا الجهاز</h2><div class="kids">${list.map(k => `<button class="kid${k.active ? ' on' : ''}" type="button" data-kid="${k.id}"><span class="kg">${gros(k.stage, 'idle')}</span><b>${esc(k.name)}</b>${k.active ? '<small>الحالي</small>' : ''}</button>`).join('')}
    <button class="kid add" type="button" data-addkid><span class="kg plus">＋</span><b>إضافة طفل</b></button></div></div>`;
}
export function bindChildren(main) {
  main.querySelectorAll('[data-kid]').forEach(b => b.onclick = () => { if (b.classList.contains('on')) return; switchChild(b.dataset.kid); location.reload(); });
  const add = main.querySelector('[data-addkid]'); if (add) add.onclick = () => {
    const m = el('div', 'modal'); m.innerHTML = `<div class="box"><div class="g">${gros(1, 'welcome')}</div><h3>إضافة طفل</h3><form class="gq"><input maxlength="20" placeholder="الاسم الأول" aria-label="اسم الطفل"><button class="btn wide" type="submit">إضافة</button><button class="btn ghost wide" type="button" data-x>إلغاء</button></form></div>`;
    document.body.appendChild(m); const i = m.querySelector('input'); i.focus();
    m.querySelector('[data-x]').onclick = () => m.remove();
    m.querySelector('form').onsubmit = e => { e.preventDefault(); const n = i.value.trim().replace(/[<>]/g, ''); if (!n) return i.focus(); addChild(n); const c = child(); c.onboarded = true; save(); location.hash = '#/path'; location.reload(); };
  };
}
