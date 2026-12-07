// الصفحات: حروفي، المهام، سلة غرس، دليل الوحدة، ملفي
import { CUR, LET, MSG, disp, V, VT, allNodes } from './curriculum.js';
import { child, save, account, stageOf, streakNow, isDone } from './state.js';
import * as M from './mastery.js';
import { quests, msToMidnight, month, BADGES, monthBadges } from './rewards.js';
import * as A from './audio.js';
import { el, esc, ar, gros, ICON, toast, confetti } from './ui.js';
import { childrenBox, bindChildren } from './parent.js';

const LEVEL1 = () => CUR.levels[0].units.flatMap(u => u.items);
// الحروف التي وصل إليها الطفل: حروف الوحدات المفتوحة أو التي تدرّب عليها
function reached() {
  const set = new Set(M.learned());
  CUR.levels[0].units.forEach(u => { if (u.nodes.some(n => isDone(n.id)) ) u.items.forEach(L => set.add(L)); });
  return set;
}

/* ---------- حروفي ---------- */
export function lettersPage(main, go) {
  const R = reached(); const hard = M.hard();
  main.innerHTML = `<div class="page"><div class="ptop"><div><h1>حروف العربية</h1><p>إلمس أي حرف لتسمعه</p></div></div>
    <button class="btn y wide" type="button" id="hardBtn" ${hard.length ? '' : 'disabled'}>💪 تدرّب على حروفي الصعبة</button>
    ${hard.length ? '' : '<p class="subq" style="margin-top:-8px">أكمل درساً أولاً لتظهر حروفك الصعبة</p>'}
    <div class="lgrid">${LEVEL1().map(L => { const s = Math.round(M.strength(L)); return `<button class="lc${R.has(L) ? '' : ' far'}${s >= 100 ? ' gold' : ''}" type="button" data-l="${L}" aria-label="حرف ${esc(LET[L].name)}، الإتقان ${ar(s)}٪"><b>${esc(disp(L))}</b><small>${esc(LET[L].name)}</small><span class="mb"><i style="width:${s}%"></i></span></button>`; }).join('')}</div>
    ${['الحركات', 'المدود والتنوين', 'السكون والشدّة'].map(t => `<div class="lock-sec">${ICON.lock}<b>${t}</b><span style="margin-inline-start:auto">قريباً</span></div>`).join('')}</div>`;
  A.play(V('lettersTap'));
  main.querySelector('#hardBtn').onclick = () => go('#/practice/hard');
  main.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { const L = b.dataset.l; A.play(LET[L].audioName); letterSheet(L, go); });
}
function letterSheet(L, go) {
  document.querySelectorAll('.lsheet,.modal.ls').forEach(x => x.remove());
  const d = LET[L], s = Math.round(M.strength(L)), m = M.get(L);
  const bg = el('div', 'modal ls'); bg.style.background = 'rgba(27,35,80,.35)';
  const sh = el('div', 'lsheet'); sh.setAttribute('role', 'dialog');
  sh.innerHTML = `<div class="in"><div class="big">${esc(disp(L))}</div><b style="font-size:24px">${esc(d.name)}</b>
    ${d.wordStarts ? `<button class="back" type="button" data-w><img src="assets/img/${d.wordImage}" alt=""> ${esc(d.word)} 🔊</button>` : ''}
    <div class="sbar" style="width:100%"><i style="width:${s}%"></i></div><span class="pct">الإتقان: ${ar(s)}٪${m ? ` · أصبت ${ar(m.right)} وأخطأت ${ar(m.wrong)}` : ''}</span>
    <div class="row"><button class="btn w" type="button" data-x>إغلاق</button><button class="btn" type="button" data-p>تدرّب على هذا الحرف</button></div></div>`;
  const close = () => { sh.remove(); bg.remove(); };
  bg.onclick = close; sh.querySelector('[data-x]').onclick = close;
  sh.querySelector('[data-p]').onclick = () => { close(); go('#/practice/letter/' + encodeURIComponent(L)); };
  const w = sh.querySelector('[data-w]'); if (w) w.onclick = () => A.play(d.wordAudio);
  document.body.append(bg, sh); sh.querySelector('[data-p]').focus();
}

/* ---------- المهام ---------- */
export function questsPage(main) {
  const qs = quests(), mo = month(), c = child();
  const h = Math.max(1, Math.round(msToMidnight() / 36e5));
  const allB = [...BADGES, ...monthBadges()];
  main.innerHTML = `<div class="page"><div class="banner"><div class="g">${gros(stageOf(c.drops.total).n, 'clap')}</div><div><b>أكمل المهام لتربح الثمار!</b>تتجدد كل يوم 🧺</div></div>
    <div class="card2"><h2>مهام اليوم <small>باقي ${ar(h)} ${h === 1 ? 'ساعة' : h <= 10 ? 'ساعات' : 'ساعة'}</small></h2><div class="qlist" style="width:100%">${qs.map(q => `<div class="qcard${q.n >= q.goal ? ' full' : ''}"><span class="qi">${q.ic}</span><div class="qm"><b>${esc(q.t)}</b><div class="qbar"><i style="--w:${Math.round(q.n / q.goal * 100)}%"></i><span>${ar(q.n)} / ${ar(q.goal)}</span></div></div><span class="bk">🧺</span></div>`).join('')}</div></div>
    <div class="card2"><h2>تحدّي شهر ${esc(mo.name)}</h2><p style="margin:0 0 8px;color:var(--g-soft)">أكمل ${ar(mo.goal)} مهمة هذا الشهر لتربح وسام الشهر</p><div class="qbar"><i style="--w:${Math.min(100, Math.round(mo.n / mo.goal * 100))}%"></i><span>${ar(Math.min(mo.n, mo.goal))} / ${ar(mo.goal)}</span></div></div>
    <div class="card2"><h2>الأوسمة <small>${ar(allB.filter(b => c.badges.includes(b.id)).length)} / ${ar(allB.length)}</small></h2><div class="badges">${allB.map(b => `<div class="badge${c.badges.includes(b.id) ? ' on' : ''}"><img src="../assets/img/${b.img}.png" alt=""><b>${esc(b.t)}</b><small>${esc(b.d)}</small></div>`).join('')}</div></div></div>`;
}

/* ---------- سلة غرس ---------- */
export function shopPage(main, refresh) {
  const c = child();
  const items = [
    { id: 'cloud', im: '☁️', t: 'غيمة المطر', d: 'تسقي غرستك يوماً كاملاً إن غبت (الحد الأقصى غيمتان)', price: 50 },
    { id: 'pot', im: '🪴', t: 'أصص للغرسة', d: 'ألوان وأشكال لأصيص الغرسة', price: 30, soon: true },
    { id: 'wear', im: '🎩', t: 'ملابس لغروس', d: 'قبعة، نظارة، وشاح', price: 50, soon: true }
  ];
  main.innerHTML = `<div class="page"><div class="ptop"><div><h1>سلة غرس</h1><p>اصرف ثمارك على هدايا لغرستك</p></div></div>
    <div class="card2"><div class="balance">🍎 ${ar(c.fruits)}</div><p class="subq">ثمارك الآن</p></div>
    ${items.map(it => `<div class="shop-row"><span class="im">${it.im}</span><div class="tx"><b>${it.t}${it.id === 'cloud' ? ` <small style="display:inline;color:var(--g-teal-d)">(معك ${ar(c.clouds)})</small>` : ''}</b><small>${it.d}</small></div>
      ${it.soon ? '<button class="btn w" type="button" disabled>قريباً</button>' : `<button class="btn y" type="button" data-buy="${it.id}" ${c.fruits < it.price || c.clouds >= 2 ? 'disabled' : ''}>${ar(it.price)} 🍎</button>`}</div>`).join('')}
    <p class="subq">لا يوجد في رحلة غرس أي شراء بمال حقيقي.</p></div>`;
  const b = main.querySelector('[data-buy="cloud"]');
  if (b) b.onclick = () => { if (c.fruits < 50 || c.clouds >= 2) return; c.fruits -= 50; c.clouds++; save(); A.sfx.win(); confetti(); toast('اشتريت غيمة مطر ☁️'); refresh(); };
}

/* ---------- دليل الوحدة ---------- */
export function guidePage(main, uid, go) {
  let unit = null, ui = 0; CUR.levels.forEach(L => (L.units || []).forEach((u, i) => { if (u.id === uid) { unit = u; ui = i; } }));
  if (!unit) return go('#/path');
  main.innerHTML = `<div class="page"><button class="back" type="button" data-back>→ رجوع</button>
    <div class="ptop"><div style="width:90px">${gros(stageOf(child().drops.total).n, 'welcome')}</div><div><h1>دليل الوحدة ${ar(ui + 1)}</h1><p>${esc(VT('guide'))}</p></div></div>
    <div class="gl">${unit.items.map(L => { const d = LET[L]; return `<button class="lb" type="button" data-l="${L}"><span class="spk" style="min-width:48px;min-height:48px">${ICON.spk}</span><span class="L">${esc(disp(L))}</span><span class="w">${esc(d.name)}${d.wordStarts ? ' · ' + esc(d.word) : ''}</span>${d.wordStarts ? `<img src="assets/img/${d.wordImage}" alt="">` : ''}</button>`; }).join('')}</div>
    ${unit.tip ? `<div class="tipbox"><b>لولي الأمر</b>${esc(unit.tip)}</div>` : ''}</div>`;
  A.play(V('guide'));
  main.querySelector('[data-back]').onclick = () => history.length > 1 ? history.back() : go('#/path');
  main.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { const d = LET[b.dataset.l]; A.play([d.audioName, d.wordStarts ? d.wordAudio : null]); });
}

/* ---------- ملفي ---------- */
export function profilePage(main) {
  const c = child(), acc = account(), st = stageOf(c.drops.total);
  const nm = (acc && acc.name) || c.name || 'بطل غرس';
  const allB = [...BADGES, ...monthBadges()];
  main.innerHTML = `<div class="page"><div class="prof"><div class="g${c.streak.wilted ? ' wilt' : ''}">${gros(st.n, c.streak.wilted ? 'sad' : 'idle')}</div><h1>${esc(nm)}</h1><p class="subq">غرستك: ${esc(st.name)}</p>
    <div class="sbar" style="width:min(320px,80%)"><i style="width:${st.pct}%"></i></div><small class="subq" style="font-weight:500">${st.next == null ? 'وصلت إلى آخر مرحلة!' : 'باقي ' + ar(st.next - c.drops.total) + ' قطرة لتصير ' + esc(st.nextName)}</small></div>
    <div class="pstats"><div class="pst"><span class="e">💧</span><div><b>${ar(streakNow())}</b><small>أيام السقاية</small></div></div>
    <div class="pst"><span class="e">🌱</span><div><b>${ar(c.drops.total)}</b><small>مجموع القطرات</small></div></div>
    <div class="pst"><span class="e">📖</span><div><b>${ar(M.masteredCount())} / ${ar(28)}</b><small>حروف متقنة</small></div></div>
    <div class="pst"><span class="e">🔥</span><div><b>${ar(c.bestCombo || 0)}</b><small>أطول متتالية</small></div></div></div>
    <div class="card2"><h2>الأوسمة <small>${ar(allB.filter(b => c.badges.includes(b.id)).length)} / ${ar(allB.length)}</small></h2><div class="badges">${allB.map(b => `<div class="badge${c.badges.includes(b.id) ? ' on' : ''}"><img src="../assets/img/${b.img}.png" alt=""><b>${esc(b.t)}</b></div>`).join('')}</div></div>
    ${childrenBox()}
    <button class="btn n wide" type="button" data-parent>لولي الأمر</button>
    ${acc ? '' : '<a class="btn y wide" href="../games/index.html?acc=1">احفظ تقدّمي</a>'}</div>`;
  main.querySelector('[data-parent]').onclick = () => { location.hash = '#/parent'; };
  bindChildren(main);
}
