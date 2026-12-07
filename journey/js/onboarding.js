// التهيئة: ثماني شاشات في أول زيارة فقط، بلا حساب
import { child, save, account } from './state.js';
import * as A from './audio.js';
import { el, esc, ar, gros } from './ui.js';
import { askPermission } from './notifications.js';

const say = t => A.play({ tts: t });
const SIG = n => `<svg viewBox="0 0 24 24" aria-hidden="true" class="sig">${[0, 1, 2].map(i => `<rect x="${3 + i * 7}" y="${16 - i * 6}" width="5" height="${6 + i * 6}" rx="1.5" fill="${i < n ? 'currentColor' : '#D9E2EE'}"/>`).join('')}</svg>`;

export function onboarding() {
  return new Promise(done => {
    const c = child(), acc = account();
    const st = { name: acc ? acc.name : '', know: 0, where: 'start', min: 0 };
    const root = el('section', 'onb'); root.setAttribute('aria-label', 'أهلاً بك في رحلة غرس');
    document.body.appendChild(root); document.body.style.overflow = 'hidden';
    let i = 0;
    const steps = [welcome, hello, name, know, where, minutes, remind];
    const visible = () => steps.filter(f => !(f === name && acc) && !(f === where && st.know < 2));
    function frame({ big, bub, body = '', canGo = true, label = 'متابعة', extra = '' }) {
      const list = visible(); const pos = list.indexOf(steps[i]);
      root.innerHTML = `<div class="ot"><button class="x" type="button" aria-label="رجوع" ${pos ? '' : 'hidden'}>→</button><div class="pbar"><i style="width:${Math.round((pos + 1) / list.length * 100)}%"></i></div></div>
        <div class="ob">${big ? `<div class="og big">${gros(7, 'welcome')}</div><div class="obub c">${esc(bub)}</div>` : `<div class="ohead"><div class="og">${gros(7, 'idle')}</div><div class="obub">${esc(bub)}</div></div>`}${body}</div>
        <div class="of">${extra}<button class="btn wide go" type="button" ${canGo ? '' : 'disabled'}>${esc(label)}</button></div>`;
      root.querySelector('.x').onclick = () => { do i--; while (i > 0 && !visible().includes(steps[i])); steps[i](); };
      return root;
    }
    const setBub = t => { const b = root.querySelector('.obub'); if (b) b.textContent = t; say(t); const g = root.querySelector('.og'); if (g) { g.innerHTML = gros(7, 'clap'); setTimeout(() => { if (g.isConnected) g.innerHTML = gros(7, 'idle'); }, 1400); } };
    const next = () => { A.sfx.tap(); do i++; while (i < steps.length && !visible().includes(steps[i])); if (i >= steps.length) return finish(); steps[i](); };
    const goBtn = () => root.querySelector('.go');

    function welcome() { const t = acc ? `أهلاً يا ${acc.name}! أنا غروس!` : 'أهلاً! أنا غروس!'; frame({ big: true, bub: t }); goBtn().onclick = () => { A.unlock(); next(); }; setTimeout(() => A.play('voice/hello2.mp3'), 250); }
    function hello() { const t = 'هيا نبدأ رحلتنا مع الحروف!'; frame({ big: true, bub: t }); goBtn().onclick = next; say(t); }
    function name() {
      const t = 'ما اسمك؟';
      frame({ bub: t, body: `<div class="ofield"><input id="oName" maxlength="20" autocomplete="off" placeholder="اسمك" value="${esc(st.name)}" aria-label="اسمك الأول"><small>اكتب اسمك الأول فقط</small></div>`, extra: '<button class="btn ghost" type="button" data-skip>تخطَّ</button>' });
      const inp = root.querySelector('#oName'); let tt = 0;
      inp.oninput = () => { st.name = inp.value.trim().replace(/[<>]/g, ''); clearTimeout(tt); if (st.name.length >= 2) tt = setTimeout(() => setBub(`اسم جميل يا ${st.name}!`), 700); };
      goBtn().onclick = next; root.querySelector('[data-skip]').onclick = () => { st.name = ''; next(); };
      say(t); setTimeout(() => inp.focus(), 200);
    }
    function cards(opts, key, onPick) {
      return `<div class="ocards">${opts.map((o, k) => `<button class="ocard${st[key] === o.v ? ' sel' : ''}" type="button" data-v="${o.v}">${o.ic || ''}<b>${esc(o.t)}</b>${o.s ? `<small>${esc(o.s)}</small>` : ''}</button>`).join('')}</div>`;
    }
    function bindCards(key, map) {
      root.querySelectorAll('.ocard').forEach(b => b.onclick = () => { root.querySelectorAll('.ocard').forEach(x => x.classList.remove('sel')); b.classList.add('sel'); const v = isNaN(+b.dataset.v) ? b.dataset.v : +b.dataset.v; st[key] = v; goBtn().disabled = false; setBub(map(v)); });
    }
    function know() {
      const t = 'كم تعرف من الحروف؟';
      frame({ bub: t, canGo: !!st.know, body: cards([{ v: 1, t: 'طفلي جديد على الحروف', ic: SIG(1) }, { v: 2, t: 'يعرف بعض الحروف', ic: SIG(2) }, { v: 3, t: 'يعرف الحروف كلها', ic: SIG(3) }], 'know') });
      bindCards('know', v => ({ 1: 'سنبدأ من البداية!', 2: 'رائع! سنراجعها معاً', 3: 'ممتاز! لنختبر مستواك' })[v]);
      goBtn().onclick = next; say(t);
    }
    function where() {
      const t = 'من أين نبدأ؟';
      frame({ bub: t, canGo: true, body: cards([{ v: 'start', t: 'ابدأ من الأول', s: 'من الوحدة الأولى خطوة خطوة', ic: '<span class="oic">🌱</span>' }, { v: 'test', t: 'حدّد مستواي', s: 'اختبار قصير يفتح الوحدات التي تعرفها', ic: '<span class="oic">🎯</span>' }], 'where') });
      bindCards('where', v => v === 'test' ? 'اختبار قصير من ١٥ سؤالاً!' : 'هيّا نبدأ من البداية!');
      goBtn().onclick = next; say(t);
    }
    function minutes() {
      const t = 'كم دقيقة تتعلّم كل يوم؟';
      const W = { 5: 4, 10: 8, 15: 12, 20: 16 };
      frame({ bub: t, canGo: !!st.min, body: cards([[5, 'خفيف'], [10, 'منتظم'], [15, 'جاد'], [20, 'بطل']].map(([v, s]) => ({ v, t: `${ar(v)} دقائق`, s })), 'min') });
      bindCards('min', v => `في أسبوع ستتعرّف على ${ar(W[v])} حروف!`);
      goBtn().onclick = next; say(t);
    }
    function remind() {
      const t = 'سأذكّرك كل يوم لتسقي غرستك!';
      frame({ bub: t, body: `<div class="mocknote"><img src="assets/img/icon-192.png" alt=""><div><b>رحلة غرس</b><span>غرسة ${esc(st.name || 'طفلك')} عطشانة 💧 درس واحد يسقيها!</span></div></div>`, label: 'نعم، ذكّرني', extra: '<button class="btn ghost" type="button" data-skip>ليس الآن</button>' });
      goBtn().onclick = async () => { await askPermission(); next(); };
      root.querySelector('[data-skip]').onclick = next; say(t);
    }
    function finish() {
      c.name = acc ? c.name : st.name; c.know = st.know;
      const goals = { 5: 10, 10: 20, 15: 30, 20: 50 }; c.dailyGoal = goals[st.min] || 20; c.minutes = st.min || 10;
      c.onboarded = true; save();
      root.remove(); document.body.style.overflow = '';
      done({ placement: st.know >= 2 && st.where === 'test' });
    }
    steps[0]();
  });
}
