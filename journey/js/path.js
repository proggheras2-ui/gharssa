// شاشة الطريق
import { CONFIG } from './config.js';
import { CUR, MSG, allNodes, status, currentNode, nodeTitle, disp } from './curriculum.js';
import { child, account, stageOf, streakNow, complete, save, wateredToday } from './state.js';
import * as A from './audio.js';
import { el, esc, ar, $, $$, gros, ICON, toast, confetti, rnd } from './ui.js';

const OFF = [0, -0.9, -1.5, -0.9, 0, 0.9, 1.5, 0.9];
const IC = { lesson: ICON.star, chest: ICON.basket, practice: ICON.pencil, test: ICON.trophy };
const DROPS = { lesson: CONFIG.drops.lesson, practice: CONFIG.drops.practice, test: CONFIG.drops.test };

export function counters() {
  const c = child(), st = stageOf(c.drops.total), s = streakNow();
  return `<button class="cnt stage" data-tip="stage" aria-label="مرحلة الغرسة: ${esc(st.name)}"><span class="gi">${gros(st.n, 'idle')}</span></button>
   <button class="cnt drop${s ? '' : ' dim'}" data-tip="streak" aria-label="أيام السقاية ${ar(s)}"><span class="e">💧</span><b>${ar(s)}</b></button>
   <button class="cnt fruit" data-tip="fruits" aria-label="الثمار ${ar(c.fruits)}"><span class="e">🍎</span><b>${ar(c.fruits)}</b></button>
   <button class="cnt leaf" data-tip="leaves" aria-label="الأوراق ${ar(c.leaves)}"><span class="e">🍃</span><b>${c.leavesOn ? ar(c.leaves) : '∞'}</b></button>`;
}
export function tipFor(k) {
  const c = child(), st = stageOf(c.drops.total), s = streakNow();
  return {
    stage: ['مرحلة الغرسة: ' + st.name, st.next == null ? 'ما شاء الله! غرستك شجرة التفاح.' : `معك ${ar(c.drops.total)} قطرة. باقي ${ar(st.next - c.drops.total)} قطرة لتصير ${st.nextName}.`],
    streak: ['أيام السقاية: ' + ar(s) + (c.clouds ? ' · ☁️ ' + ar(c.clouds) : ''), s ? `اسقِ غرستك اليوم بدرس واحد لتصير ${ar(s + (wateredToday() ? 0 : 1))}!` : 'أكمل درساً اليوم لتبدأ سلسلة السقاية!'],
    fruits: ['الثمار: ' + ar(c.fruits), 'اجمع الثمار من المهام وسلال الطريق، واصرفها في سلة غرس.'],
    leaves: ['الأوراق: ' + ar(c.leaves), 'كل خطأ يُسقط ورقة، وتعود ورقة كل ساعة، وتمتلئ كلها كل يوم.']
  }[k];
}
export function bindTips(root) {
  root.querySelectorAll('[data-tip]').forEach(b => b.onclick = e => {
    e.stopPropagation(); $$('.tip').forEach(t => t.remove());
    const [h, p] = tipFor(b.dataset.tip); const t = el('div', 'tip', `<b>${esc(h)}</b>${esc(p)}`); t.setAttribute('role', 'status');
    document.body.appendChild(t); const r = b.getBoundingClientRect();
    t.style.top = (r.bottom + 10) + 'px'; t.style.left = Math.max(12, Math.min(innerWidth - t.offsetWidth - 12, r.left + r.width / 2 - t.offsetWidth / 2)) + 'px';
    setTimeout(() => addEventListener('click', () => t.remove(), { once: true }), 0);
  });
}

export function renderPath(main, { start, justDone } = {}) {
  const c = child(), acc = account(), cur = currentNode();
  let h = '';
  const nm = acc ? acc.name : c.name;
  h += `<div class="hello">${acc && acc.photo ? `<span class="av"><img src="${esc(acc.photo)}" alt=""></span>` : `<span class="av">${esc((nm || '★').trim()[0] || '★')}</span>`}
    <div><b>${nm ? 'أهلاً يا ' + esc(nm) : 'أهلاً بك في رحلة غرس!'}</b><small>${esc(rnd(MSG.pathHello))}</small></div></div>`;
  CUR.levels.forEach(L => {
    if (L.status !== 'open') { h += `<div class="soon-level"><span class="n">${ar(L.id)}</span><div><b>${esc(L.title)}</b>${esc(L.subtitle)}</div><em>قريباً</em></div>`; return; }
    L.units.forEach((u, ui) => {
      const unitNodes = u.nodes; const anyOpen = unitNodes.some(n => status(n) !== 'locked');
      if (ui > 0) h += `<div class="sep">الوحدة ${ar(ui + 1)}</div>` + (!anyOpen ? `<div class="jump"><button class="btn n" type="button" data-jump="${u.id}">اقفز هنا؟</button></div>` : '');
      h += `<section class="unit u-${ui % 4}${anyOpen ? '' : ' locked'}" data-unit="${u.id}">
        <div class="uhead"><div><small>المستوى ${ar(L.id)} · الوحدة ${ar(ui + 1)}</small><b>${esc(u.title)}</b><div class="lt">${u.items.map(x => `<span>${esc(disp(x))}</span>`).join('')}</div></div>
        <button class="gd" type="button" data-guide="${u.id}" aria-label="دليل الوحدة">${ICON.book}</button></div><div class="road">`;
      unitNodes.forEach((n, ni) => {
        const s = status(n); const x = OFF[ni % OFF.length];
        h += `<div class="nrow" data-row="${ni}"><button class="node ${s}" type="button" style="--x:calc(${x} * 46px)" data-node="${n.id}" aria-label="${esc(nodeTitle(n))}${s === 'done' ? '، مكتمل' : s === 'locked' ? '، مقفل' : '، الدرس الحالي'}">
          ${s === 'cur' ? `<svg class="ring" viewBox="0 0 100 100" aria-hidden="true"><circle class="bg" cx="50" cy="50" r="46"/><circle class="fg" cx="50" cy="50" r="46" stroke-dasharray="289" stroke-dashoffset="${289 * (1 - ni / unitNodes.length)}"/></svg><span class="go-bub">ابدأ</span>` : ''}
          ${s === 'locked' && n.type === 'lesson' ? ICON.lock : IC[n.type]}${s === 'done' ? `<span class="ck">${ICON.check}</span>` : ''}</button></div>`;
      });
      h += `</div></section>`;
    });
  });
  main.innerHTML = h;
  main.querySelectorAll('.road').forEach(drawTrail);
  placeGros(main, cur);
  bindNodes(main);
  if (justDone) {
    const nx = main.querySelector('.node.cur');
    if (nx) { nx.classList.add('unlocking'); A.sfx.unlock(); }
  }
  const target = main.querySelector('.node.cur') || main.querySelector('.node.done:last-of-type');
  if (target) requestAnimationFrame(() => target.scrollIntoView({ block: 'center', behavior: 'instant' in document.documentElement.style ? 'instant' : 'auto' }));
  fab(main);
}

const offOf = b => parseFloat((b.style.getPropertyValue('--x').match(/-?[\d.]+/) || [0])[0]);
function drawTrail(road) {
  const rows = [...road.querySelectorAll('.nrow')]; if (rows.length < 2) return;
  const W = road.clientWidth; const pts = rows.map(r => { const b = r.querySelector('.node'); return { x: W / 2 + offOf(b) * 46, y: r.offsetTop + r.offsetHeight / 2 - 10, done: b.classList.contains('done') }; });
  let d = '', dd = '';
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i], my = (a.y + b.y) / 2;
    const seg = `M${a.x} ${a.y} C${a.x} ${my} ${b.x} ${my} ${b.x} ${b.y}`;
    if (a.done) dd += seg; else d += seg;
  }
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('class', 'trail'); s.setAttribute('aria-hidden', 'true');
  s.innerHTML = `<path d="${d}"/><path class="done" d="${dd}"/>`; road.prepend(s);
}

function placeGros(main, cur) {
  main.querySelectorAll('.unit').forEach(u => {
    const road = u.querySelector('.road'); const curBtn = road.querySelector('.node.cur');
    let row, mood = 'idle';
    if (curBtn) { row = curBtn.closest('.nrow'); mood = 'welcome'; }
    else if (!u.classList.contains('locked')) { row = road.querySelectorAll('.nrow')[3]; mood = 'joy'; }
    if (!row) return;
    const off = offOf(row.querySelector('.node'));
    const wil = child().streak.wilted && !wateredToday();
    const g = el('div', 'gros-side' + (wil ? ' wilt' : ''), gros(stageOf(child().drops.total).n, wil ? 'sad' : mood));
    const side = off > 0 ? 'left' : 'right'; g.style[side] = 'calc(50% - 165px)'; g.style.top = (row.offsetTop - 40) + 'px';
    if (off === 0) { g.style.right = 'auto'; g.style.left = 'calc(50% - 175px)'; }
    road.appendChild(g);
  });
}

function bindNodes(main) {
  main.querySelectorAll('[data-node]').forEach(b => b.onclick = e => {
    e.stopPropagation(); A.sfx.tap();
    const old = main.querySelector('.npop'); if (old) { const same = old.dataset.for === b.dataset.node; old.remove(); if (same) return; }
    const n = allNodes().find(x => x.id === b.dataset.node); const s = status(n);
    const lessons = n.unit.nodes.filter(x => x.type === 'lesson'); const li = lessons.indexOf(lessons.find(x => x.id === n.id));
    const p = el('div', 'npop' + (s === 'locked' ? ' lk' : '')); p.dataset.for = n.id;
    const sub = n.type === 'lesson' ? `الدرس ${ar(li + 1)} من ${ar(lessons.length)}` : n.type === 'test' ? '١٥ سؤالاً، والنجاح من ٨٠٪' : n.type === 'chest' ? 'هدية على الطريق!' : 'تدرّب على حروفك الصعبة';
    if (s === 'locked') p.innerHTML = `<b>${esc(nodeTitle(n))}</b><small>أكمل الدروس قبلها لتفتح هذا ${n.type === 'lesson' ? 'الدرس' : 'المحطة'}</small>`;
    else if (n.type === 'chest') p.innerHTML = s === 'done' ? `<b>سلة الثمار</b><small>فتحتها من قبل 🍎</small>` : `<b>سلة الثمار</b><small>${sub}</small><button class="btn w" type="button" data-open>افتح السلة</button>`;
    else p.innerHTML = `<b>${esc(nodeTitle(n))}</b><small>${sub}</small><button class="btn w" type="button" data-go>${s === 'done' ? 'أعد التدريب' : 'ابدأ'} +${ar(DROPS[n.type])} 💧</button>`;
    const row = b.closest('.nrow'); row.appendChild(p); p.style.top = (b.offsetHeight + 22) + 'px';
    const go = p.querySelector('[data-go]'); if (go) { go.onclick = () => location.hash = '#/lesson/' + n.id; go.focus(); }
    const op = p.querySelector('[data-open]'); if (op) op.onclick = () => openChest(n);
    setTimeout(() => addEventListener('click', function f(ev) { if (!p.contains(ev.target)) { p.remove(); removeEventListener('click', f); } }), 0);
  });
  main.querySelectorAll('[data-guide]').forEach(b => b.onclick = () => location.hash = '#/guide/' + b.dataset.guide);
  main.querySelectorAll('[data-jump]').forEach(b => b.onclick = () => location.hash = '#/jump/' + b.dataset.jump);
}

function openChest(n) {
  const c = child(); c.fruits += CONFIG.chestFruits; complete(n.id); save();
  A.sfx.win(); confetti();
  const m = el('div', 'modal'); m.innerHTML = `<div class="box"><div class="g">${gros(7, 'clap')}</div><h3>ربحت ${ar(CONFIG.chestFruits)} ثمار! 🍎</h3><p>اجمع الثمار واصرفها قريباً في سلة غرس</p><button class="btn y wide" type="button">رائع!</button></div>`;
  document.body.appendChild(m); const b = m.querySelector('.btn'); b.focus();
  b.onclick = () => { m.remove(); window.dispatchEvent(new HashChangeEvent('hashchange')); };
}

function fab(main) {
  let f = $('.fab'); if (!f) { f = el('button', 'fab'); f.type = 'button'; f.setAttribute('aria-label', 'ارجع إلى الدرس الحالي'); document.body.appendChild(f); }
  const t = () => main.querySelector('.node.cur');
  f.onclick = () => { const n = t(); n && n.scrollIntoView({ block: 'center', behavior: 'smooth' }); };
  const upd = () => { const n = t(); if (!n || !document.body.contains(main) || main.dataset.view !== 'path') { f.hidden = true; return; } const r = n.getBoundingClientRect(); const off = r.bottom < 70 || r.top > innerHeight - 90; f.hidden = !off; f.innerHTML = r.top < 0 ? ICON.up : ICON.down; };
  removeEventListener('scroll', fab.h); fab.h = upd; addEventListener('scroll', upd, { passive: true }); upd();
}
