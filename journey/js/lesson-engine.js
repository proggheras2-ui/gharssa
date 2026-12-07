// محرك الدرس: يولّد ١٢ تمريناً من حروف الدرس، ويديرها، ويعيد كل خطأ بصيغة أخرى
import { CONFIG } from './config.js';
import { LET, MSG, lettersBefore, disp, V } from './curriculum.js';
import { child, save, loseLeaf, refillLeaves, debugOn } from './state.js';
import * as M from './mastery.js';
import * as A from './audio.js';
import { el, esc, ar, $, shuffle, pick, rnd, wait, gros, ICON, confirmBox, vibrate, reduced } from './ui.js';
import * as intro from './exercises/intro.js';
import * as sound from './exercises/sound.js';
import * as listen from './exercises/listen.js';
import * as picture from './exercises/picture.js';
import * as match from './exercises/match.js';
import * as odd from './exercises/odd.js';
import * as dots from './exercises/dots.js';
import * as trace from './exercises/trace.js';

const EX = { intro, sound, listen, picture, match, odd, dots, trace };
const ALL = () => Object.keys(LET).filter(L => L !== 'ء');

/* ---------- توليد الدرس ---------- */
export let TRACE = {};
export async function loadTrace() { try { TRACE = await fetch('data/trace.json').then(r => r.json()); } catch (e) { TRACE = {}; } }
const api0 = { get LET() { return LET; }, get TRACE() { return TRACE; }, pickOne: a => rnd(a) };

function optionsFor(L, n, pool, needSound) {
  const ok = x => x !== L && LET[x] && (!needSound || LET[x].audioSound);
  const sim = (LET[L].similar || []).filter(ok);
  const near = pool.filter(ok);
  const rest = ALL().filter(ok);
  const d = [];
  for (const src of [shuffle(sim).slice(0, n > 3 ? 2 : 1), shuffle(near), shuffle(rest)]) for (const x of src) { if (d.length >= n - 1) break; if (!d.includes(x)) d.push(x); }
  return shuffle([L, ...d.slice(0, n - 1)]);
}
// أنواع الأسئلة الممكنة لكل حرف (التعرّف والمطابقة والكتابة تُضاف منفصلة)
function typesFor(L, early) {
  const t = ['listen', 'dots'];
  if (picture.canUse(L, api0)) t.push('picture');
  if (sound.canUse(L, api0)) t.push('sound');
  if (!early && odd.canUse(L, api0)) t.push('odd');
  return t;
}
function makeQ(type, L, nOpt, pool) {
  if (type === 'odd') return odd.make(L, api0, nOpt);
  if (type === 'dots') return { type, L };
  return { type, L, options: optionsFor(L, nOpt, pool, type === 'sound') };
}

// اختبار تحديد المستوى: سؤالان من كل وحدة + سؤال، بلا إعادة للخطأ ولا أوراق
export function buildPlacement(units) {
  const items = []; units.forEach(u => pick(u.items, 2).forEach(L => items.push({ ...makeQ(picture.canUse(L, api0) && Math.random() < .5 ? 'picture' : 'listen', L, 4, ALL()), unit: u.id })));
  const u = rnd(units); const L = rnd(u.items); items.push({ ...makeQ('listen', L, 4, ALL()), unit: u.id });
  return { mode: 'placement', node: null, items, total: items.length, pass: 0, nOpt: 4, noRetry: true };
}
// node: محطة من الطريق، أو {type:'hard'|'letter'|'refill', items:[...]}
export function build(node) {
  const mode = node.type === 'lesson' ? 'lesson' : node.type; // lesson | practice | test | hard | letter | refill
  const unit = node.unit || null;
  const focus = mode === 'lesson' ? node.focus.slice() : unit ? unit.items.slice() : node.items.slice();
  const before = unit ? [...lettersBefore(unit.id), ...unit.items].filter(L => M.get(L) && !focus.includes(L)) : M.learned().filter(L => !focus.includes(L));
  const size = mode === 'test' ? CONFIG.testSize : mode === 'practice' ? CONFIG.practiceSize : mode === 'letter' ? 8 : mode === 'hard' ? CONFIG.practiceSize : mode === 'refill' ? 5 : CONFIG.lessonSize;
  const early = unit && node.ui === 0 && node.ni < 2;
  const nOpt = early ? CONFIG.optionsEarly : CONFIG.optionsLater;
  const pool = [...new Set([...focus, ...before])];
  const items = []; let last = null;
  const q = (L, type) => {
    const types = typesFor(L, early || mode === 'refill').filter(t => mode !== 'refill' || t === 'listen' || t === 'picture');
    if (!type || !types.includes(type)) { const c = types.filter(t => t !== (last && last.type)); type = rnd(c.length ? c : types); }
    const it = makeQ(type, L, nOpt, pool); items.push(it); last = it; return it;
  };
  // الحروف الجديدة: تعرّف أولاً ثم سؤالان سهلان
  if (mode === 'lesson') for (const L of focus) if (!M.introduced(L)) { items.push(last = { type: 'intro', L }); q(L, 'listen'); q(L, typesFor(L, true).includes('picture') ? 'picture' : 'sound'); }
  const review = mode === 'practice' ? M.weakest(unit.items, 4) : M.weakest(before, 3);
  const src0 = mode === 'practice' && review.length ? review : focus;
  let matchAt = (['lesson', 'practice', 'hard'].includes(mode) && pool.length >= 3) ? Math.max(items.length + 1, Math.floor(size * .55)) : -1;
  let traceAt = (mode === 'lesson' || mode === 'letter') && focus.some(L => TRACE[L]) ? Math.max(items.length + 2, Math.floor(size * .8)) : -1;
  const extra = () => (matchAt >= 0 ? 1 : 0) + (traceAt >= 0 ? 1 : 0);
  let guard = 0;
  while (items.filter(i => i.type !== 'intro').length < size - extra() && guard++ < 80) {
    if (matchAt >= 0 && items.length >= matchAt) { addMatch(); matchAt = -1; continue; }
    if (traceAt >= 0 && items.length >= traceAt) { addTrace(); traceAt = -1; continue; }
    const fromReview = review.length && mode === 'lesson' && Math.random() > CONFIG.newShare;
    const src = fromReview ? review : src0;
    let L = rnd(src); if (last && last.L === L && src.length > 1) L = rnd(src.filter(x => x !== L));
    q(L);
  }
  if (matchAt >= 0) addMatch();
  if (traceAt >= 0) addTrace();
  function addMatch() {
    const set = pick([...new Set([...focus, ...shuffle(before)])].slice(0, Math.max(4, focus.length)), Math.min(4, pool.length));
    const variant = set.every(L => LET[L].wordStarts) ? 'picture' : 'sound';
    items.push(last = { type: 'match', L: set[0], options: set, variant });
  }
  function addTrace() { const L = rnd(focus.filter(x => TRACE[x])); items.push(last = { type: 'trace', L }); }
  return { mode, node, items, total: items.length, pass: mode === 'test' ? CONFIG.testPass : 0, nOpt };
}

/* ---------- تشغيل الدرس ---------- */
export function run(plan, { onExit }) {
  return new Promise(resolveRun => {
    const root = el('section', 'lesson'); root.setAttribute('aria-label', 'الدرس');
    root.innerHTML = `<div class="lbar"><button class="x" type="button" aria-label="خروج من الدرس">${ICON.x}</button>
      <div class="pbar c1" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-label="تقدّم الدرس"><span class="combo" aria-live="polite"></span><i></i></div>
      <div class="leaves" aria-label="الأوراق"><span class="e">🍃</span><b></b></div></div>
      <div class="lbody"></div>
      <div class="lfoot"><div class="in"><button class="btn ghost skp" type="button">تخطَّ</button><button class="btn chk" type="button" disabled>تحقّق</button></div></div>`;
    document.body.appendChild(root); document.body.style.overflow = 'hidden';
    const body = $('.lbody', root), bar = $('.pbar', root), barI = $('.pbar i', root), comboEl = $('.combo', root), leavesEl = $('.leaves b', root);
    const chk = $('.chk', root), skp = $('.skp', root), foot = $('.lfoot', root);
    const t0 = Date.now(); const queue = plan.items.slice(); let done = 0, combo = 0, best = 0, firstTry = 0, asked = 0, cur = null, ctl = null, isLocked = false, sheet = null, finished = false;
    const seen = new Set(), wrongs = [], peeked = new Set(), answers = []; let cls = 'c1', mistakes = 0, traced = 0, refilling = 0;
    const c = child();
    const drawLeaves = () => { leavesEl.textContent = c.leavesOn ? ar(c.leaves) : '∞'; };
    drawLeaves();
    const setProg = () => { const p = Math.round(done / plan.total * 100); barI.style.width = p + '%'; bar.setAttribute('aria-valuenow', p); };
    const setCombo = () => {
      comboEl.textContent = combo >= 2 ? `${ar(combo)} على التوالي` : '';
      const n = combo >= 10 ? 'c3' : combo >= 5 ? 'c2' : 'c1';
      if (n !== cls) { bar.classList.remove(cls); bar.classList.add(n); cls = n; bar.classList.remove('glow'); void bar.offsetWidth; bar.classList.add('glow'); }
    };
    setProg();

    const api = {
      body, LET, disp, MSG, TRACE, debug: debugOn, pickOne: a => rnd(a),
      title: k => { const t = MSG.titles[k]; return [t[0], { path: t[1], tts: t[0] }]; },
      play: (a, o) => A.play(a, o),
      tap: () => A.sfx.tap(), pair: () => A.sfx.pair(),
      setReady(v, label) { chk.disabled = !v; if (label) chk.textContent = label; },
      locked: () => isLocked,
      check: () => check(),
      done: r => selfDone(r),
      miss: L => { M.record(L, false); mistakes++; breakCombo(); leaf(); A.sfx.no(); vibrate(CONFIG.vibrate.no); }
    };

    function breakCombo() { combo = 0; setCombo(); }
    function leaf() {
      if (!c.leavesOn || refilling || plan.mode === 'refill') return; const before = c.leaves; loseLeaf(); drawLeaves();
      if (before > 0 && !reduced()) { const r = $('.leaves', root).getBoundingClientRect(); const f = el('span', 'fall', '🍃'); f.style.left = r.left + 'px'; f.style.top = r.top + 'px'; document.body.appendChild(f); setTimeout(() => f.remove(), 700); }
      A.sfx.leaf();
    }

    function show() {
      cur = queue.shift(); if (!cur) return finish();
      isLocked = false; body.innerHTML = ''; const ex = el('div', 'ex'); body.appendChild(ex); body.scrollTop = 0;
      chk.textContent = 'تحقّق'; chk.disabled = true; skp.hidden = cur.type === 'intro'; foot.hidden = false;
      ctl = EX[cur.type].render(cur, { ...api, body: ex });
      chk.hidden = !!ctl.selfCheck; skp.hidden = cur.type === 'intro';
      bar.classList.toggle('refill', !!cur.refill);
      if (cur.type === 'intro') chk.disabled = false;
    }

    function firstAttempt(ok) {
      const key = cur.uid || (cur.uid = Math.random().toString(36).slice(2));
      if (!seen.has(key) && !cur.retry && !cur.refill) { seen.add(key); asked++; answers.push({ L: cur.L, ok, unit: cur.unit }); if (ok) firstTry++; else if (window.__jcur) console.warn('first-try-miss', cur.type, cur.L); }
    }

    async function check() {
      if (isLocked || !cur) return;
      if (cur.type === 'intro') { isLocked = true; M.markIntro(cur.L); done++; setProg(); A.stop(); return next(); }
      const v = ctl.value && ctl.value(); if (!v) return;
      isLocked = true; const right = ctl.answer != null ? ctl.answer : cur.L; const ok = v === right; A.stop();
      ctl.mark(ok, cur.L); firstAttempt(ok);
      M.record(cur.L, ok, ctl.listen);
      if (ok) { combo++; best = Math.max(best, combo); if (cur.refill) refilled(); else { done++; setProg(); } setCombo(); A.sfx.ok(); vibrate(CONFIG.vibrate.ok); feedback(true); }
      else if (plan.noRetry) { wrongs.push(cur.L); mistakes++; breakCombo(); done++; setProg(); A.sfx.no(); feedback(false); }
      else { wrongs.push(cur.L); mistakes++; breakCombo(); leaf(); A.sfx.no(); vibrate(CONFIG.vibrate.no); requeue(); feedback(false); }
    }

    function requeue() {
      if (cur.refill) { queue.splice(refilling - 1 >= 0 ? 0 : 0, 0, { ...makeQ('listen', cur.L, plan.nOpt, plan.items.map(i => i.L)), refill: true }); return; }
      const types = typesFor(cur.L).filter(t => t !== cur.type);
      const type = types.length ? rnd(types) : cur.type;
      queue.push({ ...makeQ(type, cur.L, plan.nOpt, plan.items.map(i => i.L)), retry: true });
    }
    // نفاد الأوراق: تدريب من ٥ أسئلة سهلة على حروف يتقنها يعيد الأوراق ثم يكمل
    function refilled() { refilling--; if (refilling === 0) { refillLeaves(); drawLeaves(); bar.classList.remove('refill'); A.sfx.win(); toastBack(); } }
    function toastBack() { const t = el('div', 'toast', esc(MSG.voice.leavesBack[0]) + ' 🍃'); document.body.appendChild(t); setTimeout(() => t.remove(), 2200); A.play(V('leavesBack')); }
    function leavesOut() {
      return new Promise(res => {
        const p = el('div', 'peek sad');
        p.innerHTML = `<div class="bub">${esc(MSG.voice.leavesOut[0])}</div><div class="g">${gros(7, 'sad')}</div><button class="btn wide" type="button">هيّا نجمعها 🍃</button>`;
        root.appendChild(p); A.play(V('leavesOut'));
        const easy = M.learned().sort((a, b) => M.strength(b) - M.strength(a)).slice(0, 4); const src = easy.length >= 2 ? easy : plan.items.map(i => i.L);
        const b = p.querySelector('.btn'); b.focus();
        b.onclick = () => { p.remove(); refilling = 5; for (let i = 0; i < 5; i++) queue.unshift({ ...makeQ(rnd(['listen', 'picture'].filter(t => t === 'listen' || picture.canUse(src[i % src.length], api0))), src[i % src.length], 3, src), refill: true }); res(); };
      });
    }

    function skip() {
      if (isLocked || !cur || cur.type === 'intro') return;
      isLocked = true; A.stop();
      if (ctl.selfCheck) { firstAttempt(false); if (!cur.refill) { done++; setProg(); } mistakes++; breakCombo(); return next(); }
      firstAttempt(false); breakCombo(); if (plan.noRetry) { done++; setProg(); } else requeue(); ctl.mark && ctl.mark(false, cur.L); feedback(false, true);
    }

    function selfDone(r) {
      isLocked = true; firstAttempt(r.ok); done++; setProg();
      if (cur.type === 'match') cur.options.forEach(L => M.record(L, true)); else M.record(cur.L, r.ok);
      if (r.traced) { traced++; c.traced = (c.traced || 0) + 1; save(); }
      if (r.ok) { combo++; best = Math.max(best, combo); setCombo(); A.sfx.ok(); feedback(true); }
      else { mistakes++; breakCombo(); A.sfx.no(); feedback(false, false, 'حاول أن تتبع الخط بدقة أكثر'); }
    }

    function feedback(ok, skipped, note) {
      foot.hidden = true;
      sheet = el('div', 'sheet ' + (ok ? 'ok' : 'no')); sheet.setAttribute('role', 'status');
      const L = cur.L, d = LET[L];
      if (ok) {
        const i = Math.random() * MSG.praise.length | 0;
        sheet.innerHTML = `<div class="in"><div class="row"><span class="mk">✓</span><b>${esc(MSG.praise[i])}</b></div><button class="btn wide go" type="button">تابع</button></div>`;
        if (Math.random() < .5) A.play(MSG.praiseAudio[i]);
      } else {
        sheet.innerHTML = `<div class="in"><div class="row"><span class="mk">✕</span><b>${skipped ? 'لا بأس' : 'انتبه!'}</b></div>
          ${note ? `<div class="ans">${esc(note)}</div>` : `<div class="ans">الإجابة الصحيحة: <span class="${ctl.answerText ? 'tx' : ''}">${esc(ctl.answerText || disp(L))}</span><button class="spk" type="button" aria-label="اسمع">${ICON.spk}</button></div>`}
          <button class="btn r wide go" type="button">تابع</button></div>`;
        const aud = [MSG.voice.answer[1], ...(ctl.answerAudio ? ctl.answerAudio() : [d.audioName])];
        const sp = sheet.querySelector('.spk'); if (sp) sp.onclick = () => A.play(aud.slice(1));
        if (!note) A.play(aud);
      }
      root.appendChild(sheet);
      const go = sheet.querySelector('.go'); go.onclick = () => { sheet.remove(); sheet = null; next(); }; go.focus();
    }

    async function next() {
      if (c.leavesOn && c.leaves <= 0 && !refilling && plan.mode !== 'refill' && !plan.noRetry && queue.length) await leavesOut();
      // ظهور غروس عند ٥ و١٠ إجابات متتالية
      const at = CONFIG.comboGros.find(n => combo === n && !peeked.has(n));
      if (at && queue.length) { peeked.add(at); await peek(at); }
      show();
    }

    function peek(n) {
      return new Promise(res => {
        const p = el('div', 'peek'); const v = n >= 10 ? MSG.voice.combo10 : MSG.voice.combo5;
        p.innerHTML = `<div class="bub">${esc(v[0])}</div><div class="g">${gros(7, n >= 10 ? 'joy' : 'clap')}</div><button class="btn wide" type="button">تابع</button>`;
        root.appendChild(p); A.play(v[1]);
        const b = p.querySelector('.btn'); b.focus(); b.onclick = () => { p.remove(); res(); };
      });
    }

    function finish() {
      finished = true; cleanup();
      const acc = asked ? firstTry / asked : 1;
      resolveRun({ completed: true, accuracy: acc, bestCombo: best, wrongs: [...new Set(wrongs)], perfect: mistakes === 0, traced, ms: Date.now() - t0, answers, passed: plan.mode !== 'test' || acc >= plan.pass });
    }
    function cleanup() { A.stop(); document.removeEventListener('keydown', key); root.remove(); document.body.style.overflow = ''; }

    async function exit() {
      if (finished) return;
      const stay = await confirmBox({ title: 'هل تريد الخروج؟', text: 'سيضيع تقدّمك في هذا الدرس', yes: 'أكمل التعلّم', no: 'اخرج' });
      if (!stay) { finished = true; cleanup(); save(); resolveRun({ completed: false }); }
    }
    run.exit = exit; run.active = () => !finished;
    if (/debug=1/.test(location.search)) window.__jcur = () => cur;

    function key(e) {
      if (document.querySelector('.modal')) return;
      if (e.key === 'Enter') { e.preventDefault(); const pk = root.querySelector('.peek .btn'); if (pk) return pk.click(); if (sheet) return sheet.querySelector('.go').click(); if (!chk.disabled && !chk.hidden) check(); return; }
      if (/^[1-9]$/.test(e.key) && ctl && ctl.pickIndex && !isLocked) ctl.pickIndex(+e.key - 1);
      if (e.key === 'Escape') exit();
    }
    document.addEventListener('keydown', key);
    $('.x', root).onclick = exit; chk.onclick = () => check(); skp.onclick = skip;

    // تحميل أصوات الدرس كلها قبل أول تمرين
    const paths = new Set(Object.values(MSG.titles).map(t => t[1]));
    Object.values(MSG.dots.audio).forEach(p => paths.add(p));
    [MSG.voice.answer[1], MSG.voice.combo5[1], MSG.voice.combo10[1], ...MSG.praiseAudio].forEach(p => paths.add(p));
    plan.items.forEach(it => (it.options || [it.L]).concat(it.L).forEach(L => { const d = LET[L]; [d.audioName, d.audioSound, d.wordStarts && d.wordAudio].forEach(p => p && paths.add(p)); }));
    body.innerHTML = `<div class="soon"><div class="g">${gros(7, 'think')}</div><p>نجهّز الدرس...</p></div>`;
    Promise.race([A.preload([...paths]), wait(6000)]).then(async () => { if (c.leavesOn && c.leaves <= 0 && plan.mode !== 'refill' && !plan.noRetry) await leavesOut(); show(); });
  });
}
