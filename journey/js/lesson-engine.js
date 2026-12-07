// محرك الدرس: يولّد ١٢ تمريناً من حروف الدرس، ويديرها، ويعيد كل خطأ بصيغة أخرى
import { CONFIG } from './config.js';
import { LET, MSG, lettersBefore, disp } from './curriculum.js';
import { child, save, loseLeaf } from './state.js';
import * as M from './mastery.js';
import * as A from './audio.js';
import { el, esc, ar, $, shuffle, pick, rnd, wait, gros, ICON, confirmBox, vibrate, reduced } from './ui.js';
import * as intro from './exercises/intro.js';
import * as sound from './exercises/sound.js';
import * as listen from './exercises/listen.js';
import * as picture from './exercises/picture.js';
import * as match from './exercises/match.js';

const EX = { intro, sound, listen, picture, match };
const ALL = () => Object.keys(LET).filter(L => L !== 'ء');

/* ---------- توليد الدرس ---------- */
function optionsFor(L, n, pool, needSound) {
  const ok = x => x !== L && LET[x] && (!needSound || LET[x].audioSound);
  const sim = (LET[L].similar || []).filter(ok);
  const near = pool.filter(ok);
  const rest = ALL().filter(ok);
  const d = [];
  for (const src of [shuffle(sim).slice(0, n > 3 ? 2 : 1), shuffle(near), shuffle(rest)]) for (const x of src) { if (d.length >= n - 1) break; if (!d.includes(x)) d.push(x); }
  return shuffle([L, ...d.slice(0, n - 1)]);
}
function typesFor(L) {
  const t = ['listen']; if (picture.canUse(L, api0)) t.push('picture'); if (sound.canUse(L, api0)) t.push('sound'); return t;
}
const api0 = { get LET() { return LET; } };

export function build(node) {
  const mode = node.type === 'lesson' ? 'lesson' : node.type; // lesson | practice | test
  const unit = node.unit;
  const focus = mode === 'lesson' ? node.focus.slice() : unit.items.slice();
  const before = [...lettersBefore(unit.id), ...unit.items].filter(L => M.get(L) && !focus.includes(L));
  const size = mode === 'test' ? CONFIG.testSize : mode === 'practice' ? CONFIG.practiceSize : CONFIG.lessonSize;
  const nOpt = (node.ui === 0 && node.ni < 2) ? CONFIG.optionsEarly : CONFIG.optionsLater;
  const pool = [...new Set([...focus, ...before])];
  const items = []; let last = null;
  const q = (L, type) => {
    const types = typesFor(L); if (!type || !types.includes(type)) { const c = types.filter(t => t !== (last && last.type)); type = rnd(c.length ? c : types); }
    const it = { type, L, options: optionsFor(L, nOpt, pool, type === 'sound') }; items.push(it); last = it; return it;
  };
  // الحروف الجديدة: تعرّف أولاً ثم سؤالان سهلان
  if (mode === 'lesson') for (const L of focus) if (!M.introduced(L)) { items.push(last = { type: 'intro', L }); q(L, 'listen'); q(L, typesFor(L).includes('picture') ? 'picture' : 'sound'); }
  // الباقي: ٧٠٪ حروف الدرس و٣٠٪ مراجعة أضعف الحروف السابقة
  const review = mode === 'practice' ? M.weakest(unit.items, 4) : M.weakest(before, 3);
  const practicePool = mode === 'practice' && review.length ? review : focus;
  let matchAt = (mode !== 'test' && pool.length >= 3) ? Math.max(items.length + 1, Math.floor(size * .55)) : -1;
  let guard = 0;
  while (items.filter(i => i.type !== 'intro').length < size - (matchAt >= 0 ? 1 : 0) && guard++ < 80) {
    if (matchAt >= 0 && items.length >= matchAt) { addMatch(); matchAt = -1; continue; }
    const fromReview = review.length && mode === 'lesson' && Math.random() > CONFIG.newShare;
    const src = mode === 'practice' ? practicePool : fromReview ? review : focus;
    let L = rnd(src); if (last && last.L === L && src.length > 1) L = rnd(src.filter(x => x !== L));
    q(L);
  }
  if (matchAt >= 0) addMatch();
  function addMatch() {
    const set = pick(pool.includes(focus[0]) ? [...focus, ...shuffle(before)].slice(0, Math.max(4, focus.length)) : pool, Math.min(4, pool.length));
    const variant = set.every(L => LET[L].wordStarts) ? 'picture' : 'sound';
    items.push(last = { type: 'match', L: set[0], options: set, variant });
  }
  const total = items.length;
  return { mode, node, items, total, pass: mode === 'test' ? CONFIG.testPass : 0 };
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
    const queue = plan.items.slice(); let done = 0, combo = 0, best = 0, firstTry = 0, asked = 0, cur = null, ctl = null, isLocked = false, sheet = null, finished = false;
    const seen = new Set(), wrongs = [], peeked = new Set(); let cls = 'c1';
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
      body, LET, disp,
      title: k => MSG.titles[k],
      play: (a, o) => A.play(a, o),
      tap: () => A.sfx.tap(), pair: () => A.sfx.pair(),
      setReady(v, label) { chk.disabled = !v; if (label) chk.textContent = label; },
      locked: () => isLocked,
      check: () => check(),
      done: r => matchDone(r),
      miss: L => { M.record(L, false); breakCombo(); leaf(); A.sfx.no(); vibrate(CONFIG.vibrate.no); }
    };

    function breakCombo() { combo = 0; setCombo(); }
    function leaf() {
      if (!c.leavesOn) return; const before = c.leaves; loseLeaf(); drawLeaves();
      if (before > 0 && !reduced()) { const r = $('.leaves', root).getBoundingClientRect(); const f = el('span', 'fall', '🍃'); f.style.left = r.left + 'px'; f.style.top = r.top + 'px'; document.body.appendChild(f); setTimeout(() => f.remove(), 700); }
      A.sfx.leaf();
    }

    function show() {
      cur = queue.shift(); if (!cur) return finish();
      isLocked = false; body.innerHTML = ''; const ex = el('div', 'ex'); body.appendChild(ex); body.scrollTop = 0;
      chk.textContent = 'تحقّق'; chk.disabled = true; skp.hidden = cur.type === 'intro'; foot.hidden = false;
      ctl = EX[cur.type].render(cur, { ...api, body: ex });
      if (cur.type === 'match') chk.hidden = true; else chk.hidden = false;
      if (cur.type === 'intro') chk.disabled = false;
    }

    function firstAttempt(ok) {
      const key = cur.uid || (cur.uid = Math.random().toString(36).slice(2));
      if (!seen.has(key) && !cur.retry) { seen.add(key); asked++; if (ok) firstTry++; else if (window.__jcur) console.warn('first-try-miss', cur.type, cur.L); }
    }

    async function check() {
      if (isLocked || !cur) return;
      if (cur.type === 'intro') { isLocked = true; M.markIntro(cur.L); done++; setProg(); A.stop(); return next(); }
      const v = ctl.value && ctl.value(); if (!v) return;
      isLocked = true; const ok = v === cur.L; A.stop();
      ctl.mark(ok, cur.L); firstAttempt(ok);
      M.record(cur.L, ok, ctl.listen);
      if (ok) { combo++; best = Math.max(best, combo); done++; setProg(); setCombo(); A.sfx.ok(); vibrate(CONFIG.vibrate.ok); feedback(true); }
      else { wrongs.push(cur.L); breakCombo(); leaf(); A.sfx.no(); vibrate(CONFIG.vibrate.no); requeue(); feedback(false); }
    }

    function requeue() {
      const types = typesFor(cur.L).filter(t => t !== cur.type);
      const type = types.length ? rnd(types) : cur.type;
      const nOpt = cur.options ? cur.options.length : 3;
      queue.push({ type, L: cur.L, options: optionsFor(cur.L, nOpt, plan.items.map(i => i.L), type === 'sound'), retry: true });
    }

    function skip() {
      if (isLocked || !cur || cur.type === 'intro') return;
      isLocked = true; A.stop();
      if (cur.type === 'match') { firstAttempt(false); done++; setProg(); breakCombo(); return next(); }
      firstAttempt(false); breakCombo(); requeue(); ctl.mark && ctl.mark(false, cur.L); feedback(false, true);
    }

    function matchDone(r) {
      isLocked = true; firstAttempt(r.ok); done++; setProg(); cur.options.forEach(L => M.record(L, true));
      if (r.ok) { combo++; best = Math.max(best, combo); setCombo(); }
      A.sfx.ok(); feedback(true);
    }

    function feedback(ok, skipped) {
      foot.hidden = true;
      sheet = el('div', 'sheet ' + (ok ? 'ok' : 'no')); sheet.setAttribute('role', 'status');
      const L = cur.L, d = LET[L];
      if (ok) {
        const i = Math.random() * MSG.praise.length | 0;
        sheet.innerHTML = `<div class="in"><div class="row"><span class="mk">✓</span><b>${esc(MSG.praise[i])}</b></div><button class="btn wide go" type="button">تابع</button></div>`;
        if (Math.random() < .5) A.play(MSG.praiseAudio[i]);
      } else {
        sheet.innerHTML = `<div class="in"><div class="row"><span class="mk">✕</span><b>${skipped ? 'لا بأس' : 'انتبه!'}</b></div>
          <div class="ans">الإجابة الصحيحة: <span>${esc(disp(L))}</span><button class="spk" type="button" aria-label="اسمع">${ICON.spk}</button></div>
          <button class="btn r wide go" type="button">تابع</button></div>`;
        const aud = [MSG.voice.answer[1], ...(ctl.answerAudio ? ctl.answerAudio() : [d.audioName])];
        sheet.querySelector('.spk').onclick = () => A.play(aud.slice(1));
        A.play(aud);
      }
      root.appendChild(sheet);
      const go = sheet.querySelector('.go'); go.onclick = () => { sheet.remove(); sheet = null; next(); }; go.focus();
    }

    async function next() {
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
      resolveRun({ completed: true, accuracy: acc, bestCombo: best, wrongs: [...new Set(wrongs)], passed: plan.mode !== 'test' || acc >= plan.pass });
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
    [MSG.voice.answer[1], MSG.voice.combo5[1], MSG.voice.combo10[1], ...MSG.praiseAudio].forEach(p => paths.add(p));
    plan.items.forEach(it => (it.options || [it.L]).concat(it.L).forEach(L => { const d = LET[L]; [d.audioName, d.audioSound, d.wordStarts && d.wordAudio].forEach(p => p && paths.add(p)); }));
    body.innerHTML = `<div class="soon"><div class="g">${gros(7, 'think')}</div><p>نجهّز الدرس...</p></div>`;
    Promise.race([A.preload([...paths]), wait(6000)]).then(() => show());
  });
}
