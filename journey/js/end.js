// احتفالات نهاية الدرس: تظهر فقط الشاشات التي تحقّق شرطها، كل واحدة بزر «تابع»
import { CONFIG } from './config.js';
import { LET, MSG, disp, V, VT } from './curriculum.js';
import { child, save, addDrops, water, stageOf, complete, dayKey, addDays, isRest, account, logLesson } from './state.js';
import { questProgress, checkBadges, milestone } from './rewards.js';
import * as A from './audio.js';
import { el, esc, ar, gros, confetti, countUp } from './ui.js';

function screen(html, buttons, cls = '') {
  return new Promise(res => {
    const v = el('section', 'endv ' + cls); v.innerHTML = `<div class="bd">${html}</div><div class="ft"><div class="in"></div></div>`;
    const ft = v.querySelector('.ft .in');
    buttons.forEach(b => { const x = el('button', 'btn ' + (b.cls || ''), esc(b.t)); x.type = 'button'; x.onclick = () => { if (b.stay) return b.fn && b.fn(v); if (b.fn && b.fn(v) === false) return; A.stop(); v.remove(); res(b.v); }; ft.appendChild(x); });
    v.querySelectorAll('.goal').forEach(g => g.onclick = () => { v.querySelectorAll('.goal').forEach(x => x.classList.remove('sel')); g.classList.add('sel'); v.dataset.pick = g.dataset.n; v.querySelector('.goals').classList.remove('need'); A.sfx.tap(); });
    document.body.appendChild(v); ft.lastChild.focus();
  });
}
const DAYS = ['أحد', 'إثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'];

export async function celebrate(plan, r) {
  const c = child(); const node = plan.node; const D = CONFIG.drops;
  if (plan.mode === 'test' && !r.passed) {
    A.play(V('testFail'));
    await screen(`<div class="g">${gros(stageOf(c.drops.total).n, 'cheer')}</div><h1>${esc(VT('testFail'))}</h1><p class="lead">أجبت ${ar(Math.round(r.accuracy * 100))}٪ صحيحاً، والنجاح من ٨٠٪. راجع الحروف ثم جرّب!</p>`, [{ t: 'تابع', v: 1 }]);
    return { unlocked: false };
  }
  let drops = plan.mode === 'test' ? D.test : plan.mode === 'lesson' ? D.lesson + (r.accuracy >= D.accurateAt ? D.accurate : 0) : D.practice;
  logLesson(r.ms || 180000);
  const w = water(); if (w.first) drops += D.firstOfDay;
  const firstEver = !c.lessonsDone;
  let unitDone = false, fruitsWon = 0;
  if (node && node.id) {
    complete(node.id);
    if (node.unit && node.unit.nodes.every(n => c.completed.includes(n.id)) && !c.completed.includes('unit:' + node.unit.id)) { c.completed.push('unit:' + node.unit.id); unitDone = true; c.fruits += 20; fruitsWon += 20; }
  }
  c.lessonsDone = (c.lessonsDone || 0) + 1; c.bestCombo = Math.max(c.bestCombo || 0, r.bestCombo); if (r.perfect) c.perfect = (c.perfect || 0) + 1; save();
  const g = addDrops(drops);

  /* ١. أكملت الدرس */
  const pct = Math.round(r.accuracy * 100);
  const accT = pct >= 90 ? 'ممتاز!' : pct >= 70 ? 'جيد جداً' : 'أحسنت المحاولة';
  const T = plan.mode === 'test' ? VT('testPass') : plan.mode === 'lesson' ? 'أكملت الدرس!' : 'أكملت التدريب!';
  const html = `<div class="g">${gros(g.after, 'joy')}</div><h1>${esc(T)}</h1>
    <div class="stats">${r.bestCombo >= 5 ? `<div class="stat r"><div class="h">🔥 أطول سلسلة</div><div class="v" data-n="${r.bestCombo}">٠</div></div>` : ''}
    <div class="stat t"><div class="h">💧 القطرات</div><div class="v" data-n="${drops}">٠</div></div>
    <div class="stat y"><div class="h">🎯 ${accT}</div><div class="v" data-n="${pct}" data-s="٪">٠</div></div></div>`;
  confetti(true); A.sfx.win(); A.play(plan.mode === 'test' ? V('testPass') : MSG.voice.done[1]);
  setTimeout(() => document.querySelectorAll('.endv .stat .v').forEach((v, i) => setTimeout(() => countUp(v, +v.dataset.n, 900, v.dataset.s || ''), i * 350)), 300);
  const btns = [{ t: 'تابع', v: 1 }];
  if (r.wrongs.length) btns.unshift({ t: 'راجع أخطائي', cls: 'w', stay: true, fn: () => review(r.wrongs) });
  await screen(html, btns);

  /* ٢. نمو الغرسة */
  if (g.after > g.before) {
    const s = stageOf(c.drops.total);
    A.sfx.unlock(); confetti(); A.play(V('grow'));
    await screen(`<div class="g grow">${gros(g.after, 'wow')}</div><h1>${esc(VT('grow'))}</h1><p class="lead">صارت غرستك الآن: <b>${esc(s.name)}</b></p>
      <div class="sbar"><i style="width:${s.pct}%"></i></div><small class="muted">${s.next == null ? 'وصلت إلى آخر مرحلة!' : 'باقي ' + ar(s.next - c.drops.total) + ' قطرة لتصير ' + esc(s.nextName)}</small>`, [{ t: 'تابع', v: 1 }]);
  }

  /* ٣. سقيت غرستك اليوم (أول درس في اليوم) */
  if (w.first) {
    A.sfx.drop(); A.play(V('watered'));
    await screen(`<div class="water"><span class="drop">💧</span><div class="g">${gros(stageOf(c.drops.total).n, 'joy')}</div></div>
      <div class="bign">${ar(w.streak)}</div><div class="bigl">${w.streak === 1 ? 'يوم سقاية' : 'أيام سقاية'}</div>${w.rest ? '<p class="lead">اليوم يوم إجازة.. سقيت غرستك والسلسلة محفوظة!</p>' : ''}
      ${week()}<p class="lead">تعلّم كل يوم حتى تبقى غرستك خضراء!</p>`, [{ t: 'تابع', v: 1 }], 'wv');
  }

  /* ٤. هدف السقاية (بعد أول درس في حياة الطفل) */
  if (firstEver && !c.streak.goal) {
    A.play(V('goalAsk'));
    const G = [[7, 'جيد'], [14, 'رائع'], [30, 'مذهل'], [50, 'لا يُوقَف']];
    await screen(`<div class="g sm">${gros(stageOf(c.drops.total).n, 'think')}</div><h1>${esc(VT('goalAsk'))}</h1>
      <div class="goals">${G.map(([n, t]) => `<button class="goal" type="button" data-n="${n}"><b>${ar(n)} يوماً</b><span>${t}</span></button>`).join('')}</div>`,
      [{ t: 'أستطيع!', cls: 'y', fn: v => { const p = +v.dataset.pick; if (!p) { v.querySelector('.goals').classList.add('need'); return false; } c.streak.goal = p; save(); } }]);
    A.play(V('goalOk'));
    await screen(`<div class="g">${gros(stageOf(c.drops.total).n, 'cheer')}</div><h1>هدفك ${ar(c.streak.goal)} يوماً!</h1><p class="lead">${esc(VT('goalOk'))}</p>`, [{ t: 'تابع', v: 1 }]);
  }

  /* ٥. أيام السقاية المميزة */
  const ms = w.first ? milestone(w.streak) : 0;
  if (ms) {
    confetti(true); A.sfx.win(); A.play(V('streakDay'));
    await screen(`<div class="g">${gros(stageOf(c.drops.total).n, 'wow')}</div><div class="bign">${ar(ms)}</div><div class="bigl">يوم سقاية متتالية!</div><p class="lead">ربحت ٢٠ ثمرة ووساماً جديداً 🍎</p>`, [{ t: 'رائع!', cls: 'y', v: 1 }]);
  }

  /* ٦. المهام اليومية */
  const qp = questProgress({ lesson: plan.mode === 'lesson', bestCombo: r.bestCombo, perfect: r.perfect && plan.mode === 'lesson', hard: plan.mode === 'hard', traced: r.traced || 0 });
  if (qp.newly.length) {
    fruitsWon += qp.newly.length * 5; A.play(V('quest'));
    await screen(`<h1>${esc(VT('quest'))}</h1><div class="qlist">${qp.items.map(q => `<div class="qcard${q.n >= q.goal ? ' full' : ''}${!q.was && q.n >= q.goal ? ' new' : ''}"><span class="qi">${q.ic}</span><div class="qm"><b>${esc(q.t)}</b><div class="qbar"><i style="--w:${Math.round(q.n / q.goal * 100)}%"></i><span>${ar(q.n)} / ${ar(q.goal)}</span></div></div><span class="bk">🧺</span></div>`).join('')}</div>`, [{ t: 'تابع', v: 1 }], 'qv');
  }

  /* ٧. سلة الثمار */
  if (fruitsWon) {
    confetti(); A.sfx.win(); A.play(V(unitDone ? 'unitDone' : 'fruits'));
    await screen(`<div class="basket">🧺<span class="fly">🍎</span><span class="fly f2">🍎</span><span class="fly f3">🍎</span></div><h1>ربحت ${ar(fruitsWon)} ثمرة!</h1>${unitDone ? `<p class="lead">${esc(VT('unitDone'))} ربحت ٢٠ ثمرة على إنهاء الوحدة.</p>` : ''}<p class="lead">معك الآن ${ar(c.fruits)} 🍎</p>`, [{ t: 'تابع', v: 1 }]);
  }

  /* ٨. أوسمة جديدة */
  const got = checkBadges({ unitDone, perfect: r.perfect && plan.mode === 'lesson' });
  if (got.length) {
    A.sfx.unlock(); confetti();
    await screen(`<h1>وسام جديد!</h1><div class="badges big">${got.map(b => `<div class="badge on"><img src="../assets/img/${b.img}.png" alt=""><b>${esc(b.t)}</b><small>${esc(b.d)}</small></div>`).join('')}</div>`, [{ t: 'رائع!', cls: 'y', v: 1 }]);
  }

  /* ٩. احفظ رحلتك (للضيف بعد الدرس الأول ثم كل ٣ دروس) */
  if (!account() && c.lessonsDone % 3 === 1) {
    A.play(V('save'));
    await screen(`<div class="g">${gros(stageOf(c.drops.total).n, 'welcome')}<span class="phone">📱</span></div><h1>احفظ رحلتك</h1><p class="lead">${esc(VT('save'))}</p>`,
      [{ t: 'لاحقاً', cls: 'w', v: 0 }, { t: 'احفظ تقدّمي', cls: 'y', fn: () => { location.href = '../games/index.html?acc=1'; return false; } }]);
  }
  return { unlocked: !!(node && node.id), unitDone };

  function week() {
    const t = dayKey(); const start = addDays(t, -new Date(t + 'T12:00:00').getDay());
    return `<div class="week">${[0, 1, 2, 3, 4, 5, 6].map(i => { const k = addDays(start, i); const on = c.streak.days.includes(k), cl = c.streak.cloudDays.includes(k), rest = isRest(k);
      return `<div class="wd${on ? ' on' : ''}${k === t ? ' today' : ''}${cl ? ' cl' : ''}"><small>${DAYS[i]}</small><span>${on ? '✓' : (cl || rest) ? '☁️' : ''}</span></div>`; }).join('')}</div>`;
  }
}

function review(letters) {
  const m = el('div', 'modal'); m.setAttribute('role', 'dialog');
  m.innerHTML = `<div class="box"><div class="g">${gros(7, 'think')}</div><h3>حروف أخطأت فيها</h3><p>إلمسها لتسمعها مرة أخرى</p><div class="revlist"></div><button class="btn wide" type="button">حسناً</button></div>`;
  const list = m.querySelector('.revlist');
  letters.forEach(L => { const b = el('button', '', esc(disp(L))); b.type = 'button'; b.setAttribute('aria-label', 'حرف ' + LET[L].name); b.onclick = () => A.play([LET[L].audioName, LET[L].wordStarts ? LET[L].wordAudio : null]); list.appendChild(b); });
  m.querySelector('.btn').onclick = () => m.remove(); m.onclick = e => { if (e.target === m) m.remove(); };
  document.body.appendChild(m);
}
