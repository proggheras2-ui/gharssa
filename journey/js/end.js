// احتفالات نهاية الدرس (المرحلة ١: أكملت الدرس + نمو الغرسة)
import { CONFIG } from './config.js';
import { LET, MSG, disp } from './curriculum.js';
import { child, addDrops, water, stageOf, complete } from './state.js';
import * as A from './audio.js';
import { el, esc, ar, gros, confetti, countUp, ICON, toast } from './ui.js';

function screen(html, buttons) {
  return new Promise(res => {
    const v = el('section', 'endv'); v.innerHTML = `<div class="bd">${html}</div><div class="ft"><div class="in"></div></div>`;
    const ft = v.querySelector('.ft .in');
    buttons.forEach(b => { const x = el('button', 'btn ' + (b.cls || ''), esc(b.t)); x.type = 'button'; x.onclick = () => { if (b.stay) return b.fn && b.fn(); A.stop(); v.remove(); res(b.v); }; ft.appendChild(x); });
    document.body.appendChild(v); ft.lastChild.focus();
  });
}

export async function celebrate(plan, r) {
  const c = child(); const node = plan.node;
  if (plan.mode === 'test' && !r.passed) {
    await screen(`<div class="g">${gros(stageOf(c.drops.total).n, 'cheer')}</div><h1>حاول مرة أخرى</h1><p>أجبت ${ar(Math.round(r.accuracy * 100))}٪ صحيحاً، والنجاح من ٨٠٪. راجع الحروف ثم جرّب!</p>`, [{ t: 'تابع', v: 1 }]);
    return { unlocked: false };
  }
  const D = CONFIG.drops;
  let drops = plan.mode === 'test' ? D.test : plan.mode === 'practice' ? D.practice : D.lesson + (r.accuracy >= D.accurateAt ? D.accurate : 0);
  const w = water(); if (w.first) drops += D.firstOfDay;
  complete(node.id); c.lessonsDone = (c.lessonsDone || 0) + 1; c.bestCombo = Math.max(c.bestCombo || 0, r.bestCombo);
  const g = addDrops(drops);
  const pct = Math.round(r.accuracy * 100);
  const accT = pct >= 90 ? 'ممتاز!' : pct >= 70 ? 'جيد جداً' : 'أحسنت المحاولة';
  const html = `<div class="g">${gros(g.after, 'joy')}</div><h1>${plan.mode === 'test' ? 'اجتزت اختبار الوحدة!' : 'أكملت الدرس!'}</h1>
    <div class="stats">${r.bestCombo >= 5 ? `<div class="stat r"><div class="h">🔥 أطول سلسلة</div><div class="v" data-n="${r.bestCombo}">٠</div></div>` : ''}
    <div class="stat t"><div class="h">💧 القطرات</div><div class="v" data-n="${drops}">٠</div></div>
    <div class="stat y"><div class="h">🎯 ${accT}</div><div class="v" data-n="${pct}" data-s="٪">٠</div></div></div>`;
  confetti(true); A.sfx.win(); A.play(MSG.voice.done[1]);
  setTimeout(() => document.querySelectorAll('.endv .stat .v').forEach((v, i) => setTimeout(() => countUp(v, +v.dataset.n, 900, v.dataset.s || ''), i * 350)), 300);
  const btns = [{ t: 'تابع', v: 1 }];
  if (r.wrongs.length) btns.unshift({ t: 'راجع أخطائي', cls: 'w', stay: true, fn: () => review(r.wrongs) });
  await screen(html, btns);
  if (g.after > g.before) {
    const s = stageOf(c.drops.total);
    A.sfx.unlock(); confetti();
    await screen(`<div class="g">${gros(g.after, 'wow')}</div><h1>كبرت غرستك!</h1><p style="font-size:22px;margin:0">صارت غرستك الآن: <b>${esc(s.name)}</b></p>`, [{ t: 'تابع', v: 1 }]);
  }
  return { unlocked: true };
}

function review(letters) {
  const m = el('div', 'modal'); m.setAttribute('role', 'dialog');
  m.innerHTML = `<div class="box"><div class="g">${gros(7, 'think')}</div><h3>حروف أخطأت فيها</h3><p>المسها لتسمعها مرة أخرى</p><div class="revlist"></div><button class="btn wide" type="button">حسناً</button></div>`;
  const list = m.querySelector('.revlist');
  letters.forEach(L => { const b = el('button', '', esc(disp(L))); b.type = 'button'; b.setAttribute('aria-label', 'حرف ' + LET[L].name); b.onclick = () => A.play([LET[L].audioName, LET[L].wordStarts ? LET[L].wordAudio : null]); list.appendChild(b); });
  m.querySelector('.btn').onclick = () => m.remove(); m.onclick = e => { if (e.target === m) m.remove(); };
  document.body.appendChild(m);
}
