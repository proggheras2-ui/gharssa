/* استمارة التسجيل في برنامج غرس: خطوات ذكية تُبنى من إعدادات لوحة التحكم، وتحقق برقم الهوية، وتحديث بلا تكرار */
(function () {
  var D = document, box = D.getElementById('regPage'); if (!box) return;
  var API = window.GHARS_API || '';
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var AR = function (n) { return String(n).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); };
  var dig = function (v) { return String(v || '').replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); }).replace(/\D/g, ''); };
  var api = function (a, data) { return fetch(API, { method: 'POST', body: JSON.stringify(Object.assign({ a: a }, data || {})) }).then(function (r) { return r.json(); }).catch(function () { return { ok: false, error: 'تعذّر الاتصال، تحقّق من الإنترنت ثم حاول مرة أخرى' }; }); };

  var css = D.createElement('style');
  css.textContent = [
    '#regPage{max-width:760px;margin:0 auto}',
    '.rg{background:#fff;border:2px solid #D9E2EE;border-radius:28px;box-shadow:0 22px 40px -30px rgba(40,51,112,.55);overflow:hidden}',
    '.rg-top{background:linear-gradient(135deg,#0AA4AD,#283370);color:#fff;padding:22px 24px 18px}',
    '.rg-top h2{margin:0;font-size:clamp(24px,4.6vw,32px)}.rg-top p{margin:6px 0 0;opacity:.92;line-height:1.8}',
    '.rg-steps{display:flex;gap:6px;margin-top:14px}.rg-steps i{flex:1;height:8px;border-radius:6px;background:rgba(255,255,255,.25)}.rg-steps i.on{background:#FDB515}.rg-steps i.done{background:#fff}',
    '.rg-sl{margin-top:8px;font-size:15px;opacity:.9;font-weight:700}',
    '.rg-body{padding:22px 24px;display:flex;flex-direction:column;gap:18px}',
    '.rg-st{margin:0;font-size:22px;color:#283370}.rg-sd{margin:-10px 0 0;color:#5A6390;line-height:1.8}',
    '.rg-f{display:flex;flex-direction:column;gap:8px}.rg-f>label,.rg-lb{font-weight:700;color:#283370;font-size:17px}',
    '.rg-f .req{color:#DE4A52}.rg-f .opt{color:#8592A8;font-weight:500;font-size:14px}',
    '.rg-h{font-size:14px;color:#5A6390;margin-top:-4px;line-height:1.7}',
    '.rg-in{font:inherit;font-size:17px;color:#283370;border:2px solid #D9E2EE;border-radius:16px;padding:12px 14px;background:#F6F8FB;width:100%;box-sizing:border-box;min-height:52px}',
    '.rg-in:focus{outline:none;border-color:#0AA4AD;background:#fff;box-shadow:0 0 0 4px rgba(10,164,173,.12)}',
    'textarea.rg-in{min-height:96px;resize:vertical}select.rg-in{appearance:none;background-image:linear-gradient(45deg,transparent 50%,#283370 50%),linear-gradient(135deg,#283370 50%,transparent 50%);background-position:18px 23px,24px 23px;background-size:6px 6px;background-repeat:no-repeat;padding-left:40px}',
    '.rg-big{font-size:clamp(26px,7vw,34px);letter-spacing:4px;text-align:center;direction:ltr;font-weight:700}',
    '.rg-pills{display:flex;flex-wrap:wrap;gap:8px}.rg-pill{font:inherit;border:2px solid #D9E2EE;background:#fff;color:#283370;border-radius:999px;padding:10px 18px;font-size:16px;font-weight:700;cursor:pointer;min-height:46px;transition:all .15s}',
    '.rg-pill:hover{border-color:#0AA4AD}.rg-pill.on{background:#0AA4AD;border-color:#0AA4AD;color:#fff;box-shadow:0 4px 0 #07818A}',
    '.rg-radios{display:grid;gap:8px}.rg-radios .rg-pill{border-radius:14px;text-align:right}',
    '.rg-checks{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:8px}',
    '.rg-ck{display:flex;align-items:center;gap:10px;border:2px solid #D9E2EE;border-radius:14px;padding:10px 12px;cursor:pointer;font-weight:700;color:#283370;background:#fff;min-height:48px}',
    '.rg-ck input{width:20px;height:20px;accent-color:#0AA4AD;flex:none}.rg-ck.on{border-color:#0AA4AD;background:#DDF4F5}',
    '.rg-cnt{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}.rg-cnt label{display:flex;flex-direction:column;gap:6px;font-size:14px;font-weight:700;color:#5A6390}.rg-cnt input{text-align:center;font-size:22px;font-weight:700}',
    '.rg-hl{display:grid;grid-template-columns:1fr 1fr;gap:10px}.rg-hb{font:inherit;border:2px solid #D9E2EE;background:#fff;border-radius:18px;padding:14px;cursor:pointer;font-weight:700;font-size:16px;color:#283370;display:flex;flex-direction:column;align-items:center;gap:4px;text-align:center}',
    '.rg-hb .hmd{font-size:14px;color:#07818A;font-weight:700;margin-bottom:-2px}.rg-hb svg{width:34px;height:34px}.rg-hb[data-h="0"] svg{color:#0AA4AD}.rg-hb[data-h="1"] svg{color:#DE4A52}.rg-hb.on{border-color:#0AA4AD;background:#DDF4F5;box-shadow:0 4px 0 #0AA4AD}.rg-hb.on.y{border-color:#DE4A52;background:#FBE3E4;box-shadow:0 4px 0 #DE4A52}',
    '.rg-det{margin-top:-2px}',
    '.rg-file{display:flex;align-items:center;gap:12px;border:2px dashed #B4C0D2;border-radius:16px;padding:14px;cursor:pointer;color:#283370;font-weight:700;background:#F6F8FB}.rg-file input{display:none}.rg-file svg{width:28px;height:28px;color:#0AA4AD;flex:none}',
    '.rg-tel{display:flex;direction:ltr;border:2px solid #D9E2EE;border-radius:16px;overflow:hidden;background:#F6F8FB}.rg-tel:focus-within{border-color:#0AA4AD;background:#fff;box-shadow:0 0 0 4px rgba(10,164,173,.12)}.rg-tel span{display:grid;place-items:center;padding:0 14px;background:#EEF3F8;color:#283370;font-weight:700;font-size:17px;border-right:2px solid #D9E2EE}.rg-tel input{border:0!important;box-shadow:none!important;border-radius:0;flex:1;min-width:0;text-align:left;letter-spacing:1px}',
    '.rg-f.bad .rg-tel{border-color:#DE4A52}',
    '.rg-geo{font:inherit;align-self:flex-start;display:inline-flex;align-items:center;gap:8px;border:2px solid #0AA4AD;background:#DDF4F5;color:#07818A;border-radius:14px;padding:10px 16px;font-weight:700;font-size:16px;cursor:pointer;min-height:48px}.rg-geo svg{width:22px;height:22px}.rg-geo:disabled{opacity:.6}',
    '.rg-tl{margin:0;padding:0 22px 0 0;line-height:1.9;color:#283370}.rg-tl li{margin-bottom:4px}',
    '.rg-pay{display:flex;align-items:center;gap:14px;text-align:right;text-decoration:none;border-radius:20px;padding:14px 16px;color:#283370;background:#FFF3D6;border:2px solid #FDB515;box-shadow:0 5px 0 #D9960A;transition:transform .12s}.rg-pay:active{transform:translateY(4px);box-shadow:0 1px 0 #D9960A}',
    '.rg-pay.t{background:#E8EAF4;border-color:#283370;box-shadow:0 5px 0 #1B2350}.rg-pay .pi{width:52px;height:52px;border-radius:16px;background:#FDB515;display:grid;place-items:center;flex:none}.rg-pay.t .pi{background:#283370;color:#fff}.rg-pay .pi svg{width:28px;height:28px}',
    '.rg-pay b{display:block;font-size:18px}.rg-pay small{display:block;font-size:14px;color:#5A6390}.rg-pay .ar{margin-inline-start:auto;font-size:22px;font-weight:700}',
    '.rg-about{border:2px solid #D9E2EE;border-radius:20px;background:#F6F8FB;overflow:hidden}.rg-about summary{cursor:pointer;list-style:none;display:flex;align-items:center;gap:10px;padding:14px 16px;font-weight:700;color:#283370;font-size:17px}.rg-about summary::-webkit-details-marker{display:none}.rg-about summary svg{width:24px;height:24px;color:#0AA4AD;flex:none}.rg-about summary:after{content:"⌄";margin-inline-start:auto;transition:transform .2s}.rg-about[open] summary:after{transform:rotate(180deg)}',
    '.rg-ab{padding:0 16px 14px;max-height:300px;overflow:auto;line-height:1.9;color:#283370}.rg-ab p{margin:0 0 6px;padding-inline-start:14px;position:relative}.rg-ab p:before{content:"";position:absolute;right:0;top:12px;width:6px;height:6px;border-radius:50%;background:#FDB515}.rg-ab a{color:#07818A;font-weight:700}',
    '.rg-fee{border:2px solid #FDB515;background:#FFF8E6;border-radius:22px;padding:16px;display:flex;flex-direction:column;gap:10px}',
    '.rg-fh{display:flex;align-items:center;gap:10px;font-size:19px;color:#283370}.rg-fh svg{width:30px;height:30px}',
    '.rg-fee ul{margin:0;padding:0 22px 0 0;line-height:1.9;color:#283370;font-weight:700}.rg-fee li::marker{color:#D9960A}',
    '.rg-disc{background:#0AA4AD;color:#fff;border-radius:16px;padding:12px 14px;display:flex;flex-direction:column;gap:2px}.rg-disc .tag{align-self:flex-start;background:#FDB515;color:#283370;border-radius:999px;padding:2px 12px;font-size:13px;font-weight:700}.rg-disc b{font-size:17px;line-height:1.7}.rg-disc small{font-size:15px;opacity:.95;font-weight:700}',
    '.rg-pol{font:inherit;display:flex;align-items:center;gap:10px;width:100%;border:2px dashed #0AA4AD;background:#DDF4F5;color:#07818A;border-radius:16px;padding:12px 14px;font-weight:700;font-size:16px;cursor:pointer;text-align:right}.rg-pol svg{width:24px;height:24px;flex:none}',
    '.rg-gentle{background:#DDF4F5;color:#07818A;border-radius:16px;padding:12px 14px;font-weight:700;line-height:1.8}',
    '.rg-note{background:#EEF3F8;border-radius:16px;padding:12px 14px;color:#283370}.rg-note b{display:block;margin-bottom:2px}',
    '.rg-err{color:#B5343C;font-size:14px;font-weight:700;min-height:0}.rg-f.bad .rg-in,.rg-f.bad .rg-pill,.rg-f.bad .rg-ck,.rg-f.bad .rg-hb{border-color:#DE4A52}',
    '.rg-ft{display:flex;gap:10px;padding:16px 24px 22px;border-top:2px solid #EEF3F8}',
    '.rg-btn{font:inherit;border:0;border-radius:16px;min-height:54px;padding:10px 22px;font-size:18px;font-weight:700;cursor:pointer;background:#0AA4AD;color:#fff;box-shadow:0 4px 0 #07818A;flex:1;display:inline-flex;align-items:center;justify-content:center;gap:8px;text-decoration:none}',
    '.rg-btn:active{transform:translateY(3px);box-shadow:0 1px 0 #07818A}.rg-btn:disabled{background:#D9E2EE;color:#8592A8;box-shadow:0 4px 0 #B4C0D2;cursor:default}',
    '.rg-btn.w{background:#fff;color:#283370;border:2px solid #D9E2EE;box-shadow:0 4px 0 #D9E2EE;flex:0 0 auto}.rg-btn.y{background:#FDB515;color:#283370;box-shadow:0 4px 0 #D9960A}.rg-btn.n{background:#283370;box-shadow:0 4px 0 #1B2350}',
    '.rg-ban{border-radius:18px;padding:14px 16px;font-weight:700;line-height:1.8}.rg-ban.ok{background:#DDF4F5;color:#07818A}.rg-ban.info{background:#FFF3D6;color:#7A5600}.rg-ban.bad{background:#FBE3E4;color:#B5343C}',
    '.rg-consent{display:flex;gap:12px;align-items:flex-start;background:#FFF3D6;border:2px solid #F7D88A;border-radius:18px;padding:14px;cursor:pointer;line-height:1.9;color:#283370;font-weight:700}.rg-consent input{width:24px;height:24px;margin-top:4px;accent-color:#283370;flex:none}',
    '.rg-terms{background:#F6F8FB;border-radius:16px;padding:14px;line-height:1.9;white-space:pre-line;color:#283370;max-height:260px;overflow:auto}',
    '.rg-sum{display:grid;gap:6px;background:#F6F8FB;border-radius:16px;padding:14px}.rg-sum div{display:flex;justify-content:space-between;gap:10px}.rg-sum b{color:#283370}.rg-sum span{color:#5A6390}',
    '.rg-modal{position:fixed;inset:0;z-index:200;background:rgba(27,35,80,.6);display:grid;place-items:center;padding:16px}',
    '.rg-mb{background:#fff;border-radius:28px;max-width:460px;width:100%;padding:24px;display:flex;flex-direction:column;gap:12px;text-align:center;animation:rgp .25s ease-out}',
    '.rg-mb .ic{width:84px;height:84px;border-radius:50%;background:#DDF4F5;color:#0AA4AD;display:grid;place-items:center;font-size:44px;margin:0 auto}.rg-mb h3{margin:0;font-size:24px;color:#283370}.rg-mb p{margin:0;color:#5A6390;line-height:1.8}',
    '@keyframes rgp{0%{opacity:0;transform:scale(.92)}100%{opacity:1;transform:none}}',
    '.rg-load{padding:40px;text-align:center;color:#5A6390;font-weight:700}',
    '@media (max-width:560px){.rg-body,.rg-top{padding-inline:16px}.rg-ft{padding-inline:16px}.rg-cnt{gap:6px}.rg-cnt label{font-size:12px}}'
  ].join('');
  D.head.appendChild(css);

  var IC = {
    ok: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 21s-7.5-4.6-9.6-9.4C1 8.3 3.1 4.5 6.9 4.5c2.1 0 3.6 1.1 5.1 3 1.5-1.9 3-3 5.1-3 3.8 0 5.9 3.8 4.5 7.1C19.5 16.4 12 21 12 21z"/></svg>',
    med: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" d="M6 3v6a4 4 0 0 0 8 0V3M10 13v2a5 5 0 0 0 10 0v-2"/><circle cx="20" cy="11" r="2" fill="none" stroke="currentColor" stroke-width="2.2"/></svg>',
    clip: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" d="M21 11.5l-8.6 8.6a5.5 5.5 0 0 1-7.8-7.8l8.6-8.6a3.7 3.7 0 0 1 5.2 5.2l-8.6 8.6a1.8 1.8 0 0 1-2.6-2.6l7.9-7.9"/></svg>',
    pin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6a2.5 2.5 0 0 1 0 5.5z"/></svg>',
    card: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="5" width="19" height="14" rx="3" fill="none" stroke="#283370" stroke-width="2.2"/><path stroke="#283370" stroke-width="2.6" d="M2.5 10h19"/><path stroke="#283370" stroke-width="2.2" stroke-linecap="round" d="M6.5 15h4"/></svg>',
    bus: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="3" width="16" height="15" rx="3" fill="none" stroke="currentColor" stroke-width="2.2"/><path stroke="currentColor" stroke-width="2.2" d="M4 11h16M8 21v-3M16 21v-3"/><circle cx="8" cy="14.5" r="1.2" fill="currentColor"/><circle cx="16" cy="14.5" r="1.2" fill="currentColor"/></svg>',
    info: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5" fill="none" stroke="currentColor" stroke-width="2.2"/><path stroke="currentColor" stroke-width="2.6" stroke-linecap="round" d="M12 11v6M12 7.5v.1"/></svg>',
    check: '<svg viewBox="0 0 24 24" aria-hidden="true" style="width:46px;height:46px"><path fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" d="M5 12.5l4.5 4.5L19 7.5"/></svg>'
  };
  // التعريف بالبرنامج في بداية التسجيل (الروابط تصير قابلة للضغط)
  var about = function () {
    var t = String(cfg.about || '').trim(); if (!t) return '';
    var lines = t.split(/\n+/).map(function (x) { return x.trim(); }).filter(Boolean);
    var link = function (x) { return esc(x).replace(/(https?:\/\/[^\s<]+)/g, function (u) { var lbl = /wa\.me/.test(u) ? 'تواصل عبر واتساب' : 'افتح الرابط'; return '<a href="' + u + '" target="_blank" rel="noopener">' + lbl + '</a>'; }); };
    return '<details class="rg-about" open><summary>' + IC.info + 'تعرّف على برنامج غرس</summary><div class="rg-ab">' + lines.map(function (x) { return '<p>' + link(x.replace(/^\d+[.)-]\s*/, '')) + '</p>'; }).join('') + '</div></details>';
  };
  // بطاقة الرسوم والخصم: بعد الهوية مباشرة، واضحة ومرتبة
  var feesCard = function () {
    var F = cfg.fees || {}; var L = (F.lines || []).filter(Boolean); if (!L.length && !F.discount) return '';
    return '<div class="rg-fee"><div class="rg-fh">' + IC.card + '<b>رسوم البرنامج</b></div><ul>' + L.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ul>' +
      (F.discount ? '<div class="rg-disc"><span class="tag">خصم السداد المبكر</span><b>' + esc(F.discount) + '</b>' + (F.until ? '<small>' + esc(F.until) + '</small>' : '') + '</div>' : '') + '</div>';
  };
  var policyLink = function () { return cfg.policy ? '<button type="button" class="rg-pol" id="rgPol">' + IC.info + 'اقرأ سياسة البرنامج والتنويه كاملة</button>' : ''; };
  var policyModal = function () {
    var m = D.createElement('div'); m.className = 'rg-modal'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true');
    m.innerHTML = '<div class="rg-mb" style="text-align:right;max-width:560px"><h3>سياسة البرنامج</h3><div class="rg-terms" style="max-height:55vh">' + String(cfg.policy).split(/\n+/).filter(Boolean).map(function (l) { return '<p style="margin:0 0 8px">' + esc(l) + '</p>'; }).join('') + '</div><button class="rg-btn" type="button">قرأت السياسة</button></div>';
    D.body.appendChild(m); m.querySelector('button').onclick = function () { m.remove(); }; m.onclick = function (e) { if (e.target === m) m.remove(); };
  };
  var tel9 = function (v) { var x = dig(v); if (/^(00)?966/.test(x)) x = x.replace(/^(00)?966/, ''); if (x.charAt(0) === '0') x = x.slice(1); return x.slice(0, 9); };
  var geoBtn = function (f) { return f.geo ? '<button type="button" class="rg-geo">' + IC.pin + '<span> استخدم موقعي الحالي</span></button>' : ''; };
  var cfg = null, steps = [], d = {}, mode = 'new', p4 = '', si = 0, keyF = null, verF = null;
  // تظهر الاستمارة فوراً: آخر إعدادات محفوظة على الجهاز (أو افتراضية)، وتُحدَّث بهدوء من الخادم
  var KEY = 'ghars_reg_cfg', fresh = false, started = false;
  var use = function (c) {
    cfg = c; steps = cfg.steps; keyF = verF = null;
    steps.forEach(function (st) { st.fields.forEach(function (f) { if (f.key) keyF = f; if (f.verify) verF = f; if (f.def != null && d[f.id] == null) d[f.id] = f.def; }); });
    if (!keyF) keyF = { id: 'kid', label: 'رقم هوية الطالب', key: true };
  };
  var closed = function () { box.innerHTML = '<div class="rg"><div class="rg-top"><h2>' + esc(cfg.title) + '</h2></div><div class="rg-body"><div class="rg-ban info">' + esc(cfg.closedMsg) + '</div></div></div>'; };
  var cached = null; try { cached = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { }
  use(cached || { title: 'سجّل ابنك الآن', intro: '', about: '', open: true, steps: [] });
  if (cfg.open === false) closed(); else idStep();
  api('reg.cfg').then(function (r) {
    if (!r.ok) { if (!cached) { var x = D.getElementById('rgIdX'); if (x) x.innerHTML = '<div class="rg-ban bad">' + esc(r.error || 'تعذّر الاتصال، حدّث الصفحة') + '</div>'; } return; }
    try { localStorage.setItem(KEY, JSON.stringify(r.cfg)); } catch (e) { }
    var same = cached && JSON.stringify(cached) === JSON.stringify(r.cfg); fresh = true; use(r.cfg);
    if (!cfg.open) return closed();
    if (!same && !started) { var v = D.getElementById('rgId') ? D.getElementById('rgId').value : ''; idStep(); if (v) D.getElementById('rgId').value = v; }
    if (waiting) { var w = waiting; waiting = null; w(); }
  });
  var waiting = null;

  function frame(title, desc, body, foot, pos) {
    var n = steps.length + 2;
    box.innerHTML = '<div class="rg"><div class="rg-top"><h2>' + esc(cfg.title) + '</h2>' + (pos === 0 ? '<p>' + esc(cfg.intro) + '</p>' : '') +
      '<div class="rg-steps" aria-hidden="true">' + Array.apply(null, Array(n)).map(function (_, i) { return '<i class="' + (i < pos ? 'done' : i === pos ? 'on' : '') + '"></i>'; }).join('') + '</div>' +
      '<div class="rg-sl">الخطوة ' + AR(pos + 1) + ' من ' + AR(n) + '</div></div>' +
      '<div class="rg-body">' + (title ? '<h3 class="rg-st">' + esc(title) + '</h3>' : '') + (desc ? '<p class="rg-sd">' + esc(desc) + '</p>' : '') + body + '</div><div class="rg-ft">' + foot + '</div></div>';
    var top = box.getBoundingClientRect().top + scrollY - 90; if (scrollY > top) scrollTo({ top: top, behavior: 'smooth' });
  }

  /* ---------- الخطوة الأولى: رقم الهوية ---------- */
  function idStep() {
    var types = keyF.idTypes || []; if (types.length && !d.__idType) d.__idType = types[0];
    frame('', '',
      about() + '<h3 class="rg-st">' + esc(keyF ? keyF.label : 'رقم الهوية') + '</h3><p class="rg-sd">نتحقق أولاً: إن كان ابنك مسجّلاً مسبقاً نعرض بياناته لتحديثها بدل تسجيله مرتين.</p>' +
      (types.length ? '<div class="rg-f"><span class="rg-lb">نوع الهوية</span><div class="rg-pills" id="rgIdT">' + types.map(function (t) { return '<button type="button" class="rg-pill' + (t === d.__idType ? ' on' : '') + '" data-v="' + esc(t) + '">' + esc(t) + '</button>'; }).join('') + '</div></div>' : '') +
      '<div class="rg-f"><input class="rg-in rg-big" id="rgId" autocomplete="off" aria-label="رقم الهوية" value="' + esc(d[keyF.id] || '') + '"><div class="rg-err" id="rgIdE" role="alert"></div></div><div id="rgIdX"></div>',
      '<button class="rg-btn" type="button" id="rgIdGo">تحقّق ومتابعة</button>', 0);
    var inp = D.getElementById('rgId'), go = D.getElementById('rgIdGo'), err = D.getElementById('rgIdE'), x = D.getElementById('rgIdX');
    var pass = function () { return d.__idType === 'جواز سفر'; };
    var norm = function (v) { var t = String(v || '').replace(/[٠-٩]/g, function (q) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(q); }).toUpperCase(); return pass() ? t.replace(/[^A-Z0-9]/g, '').slice(0, 20) : t.replace(/\D/g, '').slice(0, 10); };
    var mode0 = function () { inp.setAttribute('inputmode', pass() ? 'text' : 'numeric'); inp.placeholder = pass() ? 'رقم الجواز' : '١٠ أرقام'; inp.maxLength = pass() ? 20 : 10; inp.value = norm(inp.value); };
    mode0();
    D.querySelectorAll('#rgIdT .rg-pill').forEach(function (b) { b.onclick = function () { D.querySelectorAll('#rgIdT .rg-pill').forEach(function (y) { y.classList.remove('on'); }); b.classList.add('on'); d.__idType = b.dataset.v; mode0(); err.textContent = ''; x.innerHTML = ''; inp.focus(); }; });
    var check = function () {
      var id = norm(inp.value); if (pass() ? id.length < 5 : id.length !== 10) { err.textContent = pass() ? 'اكتب رقم الجواز كاملاً' : 'رقم الهوية يجب أن يكون ١٠ أرقام'; inp.focus(); return; }
      err.textContent = ''; go.disabled = true; go.textContent = 'جارٍ التحقق…';
      if (!fresh) { waiting = check; return; }
      started = true;
      api('reg.lookup', { id: id, idType: d.__idType }).then(function (r) {
        go.disabled = false; go.textContent = 'تحقّق ومتابعة';
        if (!r.ok) { err.textContent = r.error; return; }
        d[keyF.id] = id;
        if (!r.exists) { mode = 'new'; si = 0; step(); return; }
        if (r.locked) { x.innerHTML = '<div class="rg-ban info">هذا الطالب مسجّل مسبقاً في برنامج غرس. ' + esc(r.msg || 'لتعديل بياناته تواصل مع إدارة البرنامج.') + '</div>'; return; }
        verify(id);
      });
    };
    inp.oninput = function () { inp.value = norm(inp.value); err.textContent = ''; x.innerHTML = ''; if (!pass() && inp.value.length === 10) check(); };
    inp.onkeydown = function (e) { if (e.key === 'Enter') check(); };
    go.onclick = check; setTimeout(function () { inp.focus(); }, 200);
  }
  function verify(id) {
    var x = D.getElementById('rgIdX');
    x.innerHTML = '<div class="rg-ban ok">هذا الطالب مسجّل مسبقاً في برنامج غرس، يمكنك استعراض بياناته وتحديثها من هنا.</div>' +
      '<div class="rg-f"><label for="rgP4">للتأكد أنك ولي الأمر: اكتب آخر ٤ أرقام من ' + esc(verF ? verF.label : 'جوال ولي الأمر') + '</label><input class="rg-in rg-big" id="rgP4" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="••••"><div class="rg-err" id="rgP4E" role="alert"></div></div>';
    var p = D.getElementById('rgP4'), e = D.getElementById('rgP4E'), go = D.getElementById('rgIdGo');
    go.textContent = 'عرض البيانات'; p.focus();
    var send = function () {
      var v = dig(p.value); if (v.length !== 4) { e.textContent = 'اكتب ٤ أرقام'; return; }
      go.disabled = true; go.textContent = 'جارٍ التحقق…';
      api('reg.lookup', { id: id, p4: v, idType: d.__idType }).then(function (r) {
        go.disabled = false; go.textContent = 'عرض البيانات';
        if (!r.ok) { e.textContent = r.error; return; }
        p4 = v; mode = 'edit'; Object.keys(r.data || {}).forEach(function (k) { if (r.data[k] !== '' && r.data[k] != null) d[k] = r.data[k]; });
        steps.forEach(function (st) { st.fields.forEach(function (f) { if (f.type === 'checks' && typeof d[f.id] === 'string') d[f.id] = d[f.id] ? d[f.id].split(/،\s*|,\s*/) : []; }); });
        si = 0; step();
      });
    };
    p.oninput = function () { p.value = dig(p.value).slice(0, 4); e.textContent = ''; if (p.value.length === 4) send(); };
    go.onclick = send;
  }

  /* ---------- الخطوات ---------- */
  var shown = function (f) {
    if (!f.showIf) return true; var v = d[f.showIf.field]; if (v && typeof v === 'object' && 'list' in v) v = v.list || 'سليم';
    if (f.showIf.eq != null) return String(v) === String(f.showIf.eq); if (f.showIf.ne != null) return !!v && String(v) !== String(f.showIf.ne); return true;
  };
  function step() {
    var st = steps[si]; var fields = st.fields.filter(function (f) { return !f.key; });
    if (!fields.length) { si++; return si < steps.length ? step() : review(); }
    var hasTerms = fields.some(function (f) { return f.split || f.all; });
    // في الخطوة الأولى: بطاقة الرسوم أولاً، ثم عنوان الخطوة (مثل «التسجيل في النقل») وأسئلتها
    var fc = si === 0 ? feesCard() : '';
    frame(fc ? '' : st.title, fc ? '' : st.desc, (mode === 'edit' && si === 0 ? '<div class="rg-ban ok">تعديل بيانات طالب مسجّل. غيّر ما تريد ثم احفظ في الخطوة الأخيرة.</div>' : '') + (fc ? fc + '<h3 class="rg-st">' + esc(st.title) + '</h3>' + (st.desc ? '<p class="rg-sd">' + esc(st.desc) + '</p>' : '') : '') + fields.map(field).join(''),
      '<button class="rg-btn w" type="button" id="rgBack">→ رجوع</button><button class="rg-btn" type="button" id="rgNext">التالي</button>', si + 1);
    fields.forEach(bind);
    var pl = D.getElementById('rgPol'); if (pl) pl.onclick = policyModal;
    D.getElementById('rgBack').onclick = function () { if (si === 0) idStep(); else { si--; step(); } };
    D.getElementById('rgNext').onclick = function () { if (validate(fields)) { si++; si < steps.length ? step() : review(); } };
  }
  function lbl(f) { return '<label class="rg-lb" for="f_' + f.id + '">' + esc(f.label) + (f.required ? ' <span class="req">*</span>' : ' <span class="opt">(اختياري)</span>') + '</label>' + (f.help ? '<div class="rg-h">' + esc(f.help) + '</div>' : ''); }
  function field(f) {
    var v = d[f.id], h = '';
    if (f.type === 'note') return '<div class="rg-note"><b>' + esc(f.label) + '</b>' + esc(f.help || '') + '</div>';
    var wrap = function (inner) { return '<div class="rg-f" id="w_' + f.id + '"' + (shown(f) ? '' : ' hidden') + '>' + lbl(f) + inner + '<div class="rg-err" role="alert"></div></div>'; };
    switch (f.type) {
      case 'textarea': return wrap('<textarea class="rg-in" id="f_' + f.id + '">' + esc(v || '') + '</textarea>' + geoBtn(f));
      case 'date': return wrap('<input class="rg-in" type="date" id="f_' + f.id + '" value="' + esc(v || '') + '">');
      case 'tel': return wrap('<div class="rg-tel"><span>+966</span><input class="rg-in" id="f_' + f.id + '" inputmode="numeric" maxlength="14" placeholder="5XXXXXXXX" autocomplete="tel-national" value="' + esc(tel9(v)) + '"></div>');
      case 'id': case 'number': return wrap('<input class="rg-in" id="f_' + f.id + '" inputmode="numeric" dir="ltr" style="text-align:right" value="' + esc(v || '') + '"' + (f.type === 'tel' ? ' maxlength="10" placeholder="05xxxxxxxx"' : f.type === 'id' ? ' maxlength="10"' : '') + '>');
      case 'select': {
        var opts = f.options || [], oth = v && opts.indexOf(v) < 0;
        return wrap('<select class="rg-in" id="f_' + f.id + '"><option value="">اختر…</option>' + opts.map(function (o) { return '<option' + (o === v ? ' selected' : '') + '>' + esc(o) + '</option>'; }).join('') + (f.other ? '<option value="__o"' + (oth ? ' selected' : '') + '>غير ذلك</option>' : '') + '</select>' + (f.other ? '<input class="rg-in" id="o_' + f.id + '" placeholder="اكتب التوضيح"' + (oth ? '' : ' hidden') + ' value="' + esc(oth ? v : '') + '">' : ''));
      }
      case 'pills': case 'radio': {
        var opts2 = f.options || [], oth2 = v && opts2.indexOf(v) < 0;
        return wrap('<div class="' + (f.type === 'pills' ? 'rg-pills' : 'rg-radios') + '" role="radiogroup">' + opts2.map(function (o) { return '<button type="button" class="rg-pill' + (o === v ? ' on' : '') + '" data-v="' + esc(o) + '" role="radio" aria-checked="' + (o === v) + '">' + esc(o) + '</button>'; }).join('') + (f.other ? '<button type="button" class="rg-pill' + (oth2 ? ' on' : '') + '" data-v="__o">غير ذلك</button>' : '') + '</div>' + (f.other ? '<input class="rg-in" id="o_' + f.id + '" placeholder="اكتب التوضيح"' + (oth2 ? '' : ' hidden') + ' value="' + esc(oth2 ? v : '') + '">' : ''));
      }
      case 'checks': {
        var arr = Array.isArray(v) ? v : [];
        return wrap('<div class="rg-checks">' + (f.options || []).map(function (o) { var on = arr.indexOf(o) >= 0; return '<label class="rg-ck' + (on ? ' on' : '') + '"><input type="checkbox" value="' + esc(o) + '"' + (on ? ' checked' : '') + '>' + esc(o) + '</label>'; }).join('') + '</div>');
      }
      case 'counts': {
        var c = Array.isArray(v) ? v : [];
        return wrap('<div class="rg-cnt">' + (f.parts || []).map(function (p, i) { return '<label>' + esc(p) + '<input class="rg-in" inputmode="numeric" maxlength="2" data-i="' + i + '" value="' + esc(c[i] != null ? c[i] : '') + '"></label>'; }).join('') + '</div>');
      }
      case 'health': {
        var hv = v && typeof v === 'object' ? v : { list: '', detail: '' }; var sick = hv.list && hv.list !== 'سليم';
        var sel = sick ? hv.list.split(/،\s*/) : []; var det = {}; String(hv.detail || '').split(/\s*؛\s*/).forEach(function (x) { var m = x.match(/^(.+?):\s*(.*)$/); if (m) det[m[1]] = m[2]; });
        return wrap('<div class="rg-hl"><button type="button" class="rg-hb' + (hv.list === 'سليم' ? ' on' : '') + '" data-h="0">' + IC.ok + '<small class="hmd">الحمد لله</small>سليم ولا يعاني من أي حالة</button><button type="button" class="rg-hb y' + (sick ? ' on' : '') + '" data-h="1">' + IC.med + 'نعم، توجد حالة صحية أو ملاحظات</button></div>' +
          '<div class="rg-checks rg-hc"' + (sick ? '' : ' hidden') + '>' + (f.options || []).map(function (o) { var name = o.replace(/\*$/, ''), on = sel.indexOf(name) >= 0; return '<div><label class="rg-ck' + (on ? ' on' : '') + '"><input type="checkbox" value="' + esc(name) + '"' + (on ? ' checked' : '') + '>' + esc(name) + '</label>' + (/\*$/.test(o) ? '<input class="rg-in rg-det" data-d="' + esc(name) + '" placeholder="' + (name === 'أخرى' ? 'اذكر الحالة' : 'يُذكر نوعها') + '"' + (on ? '' : ' hidden') + ' value="' + esc(det[name] || '') + '">' : '') + '</div>'; }).join('') + '</div>');
      }
      case 'file': return wrap('<label class="rg-file">' + IC.clip + '<b id="fn_' + f.id + '">' + (v && v.name ? esc(v.name) : 'اختر ملفاً (PDF أو صورة)') + '</b><input type="file" id="f_' + f.id + '" accept="application/pdf,image/*"></label>');
      default: return wrap('<input class="rg-in" id="f_' + f.id + '" value="' + esc(v || '') + '"' + (f.placeholder ? ' placeholder="' + esc(f.placeholder) + '"' : '') + '>' + geoBtn(f));
    }
  }
  function refreshShown() { steps[si] && steps[si].fields.forEach(function (f) { var w = D.getElementById('w_' + f.id); if (w) w.hidden = !shown(f); }); }
  function bind(f) {
    var w = D.getElementById('w_' + f.id); if (!w) return;
    var set = function (v) { d[f.id] = v; w.classList.remove('bad'); w.querySelector('.rg-err').textContent = ''; refreshShown(); };
    var inp = D.getElementById('f_' + f.id), oth = D.getElementById('o_' + f.id);
    if (['text', 'textarea', 'date', 'id', 'number', undefined].indexOf(f.type) >= 0 && inp) inp.oninput = function () { if (f.type !== 'text' && f.type !== 'textarea' && f.type !== 'date') inp.value = dig(inp.value); set(inp.value); };
    if (f.type === 'tel') { if (d[f.id]) d[f.id] = tel9(d[f.id]); inp.oninput = function () { var x = dig(inp.value); if (/^(00)?966/.test(x)) x = x.replace(/^(00)?966/, ''); if (x.charAt(0) === '0') x = x.slice(1); inp.value = x.slice(0, 9); set(inp.value); }; }
    var gb = w.querySelector('.rg-geo'); if (gb) gb.onclick = function () {
      var er = w.querySelector('.rg-err');
      if (!navigator.geolocation) { er.textContent = 'جهازك لا يدعم تحديد الموقع، الصق رابط الموقع من خرائط Google'; return; }
      gb.disabled = true; gb.lastChild.textContent = ' جارٍ تحديد موقعك…';
      navigator.geolocation.getCurrentPosition(function (pos) {
        var u = 'https://maps.google.com/?q=' + pos.coords.latitude.toFixed(6) + ',' + pos.coords.longitude.toFixed(6);
        inp.value = u; set(u); gb.disabled = false; gb.lastChild.textContent = ' تم إضافة موقعك الحالي ✓';
      }, function (e) { gb.disabled = false; gb.lastChild.textContent = ' استخدم موقعي الحالي'; er.textContent = e.code === 1 ? 'اسمح للمتصفح بالوصول إلى موقعك ثم حاول مرة أخرى' : 'تعذّر تحديد الموقع، حاول مرة أخرى أو الصق الرابط'; }, { enableHighAccuracy: true, timeout: 15000 });
    };
    if (f.type === 'select') { inp.onchange = function () { if (oth) oth.hidden = inp.value !== '__o'; set(inp.value === '__o' ? (oth.value || '') : inp.value); if (inp.value === '__o' && oth) oth.focus(); }; if (oth) oth.oninput = function () { set(oth.value); }; }
    if (f.type === 'pills' || f.type === 'radio') {
      w.querySelectorAll('.rg-pill').forEach(function (b) { b.onclick = function () { w.querySelectorAll('.rg-pill').forEach(function (x) { x.classList.remove('on'); x.setAttribute('aria-checked', 'false'); }); b.classList.add('on'); b.setAttribute('aria-checked', 'true'); var o = b.dataset.v === '__o'; if (oth) { oth.hidden = !o; if (o) oth.focus(); } set(o ? (oth ? oth.value : '') : b.dataset.v); }; });
      if (oth) oth.oninput = function () { set(oth.value); };
    }
    if (f.type === 'checks') {
      var ex = (f.exclusive && f.exclusive.length ? f.exclusive : (f.options || []).filter(function (o) { return /المرة الأولى|للمرة الأولى|أول مرة|لأول مرة|لم يشارك|مستجد/.test(o); }));
      var lock = function () { var exOn = [].slice.call(w.querySelectorAll('input:checked')).some(function (x) { return ex.indexOf(x.value) >= 0; }); w.querySelectorAll('input[type=checkbox]').forEach(function (x) { var dis = exOn && ex.indexOf(x.value) < 0; x.disabled = dis; x.parentNode.style.opacity = dis ? .45 : ''; }); };
      w.querySelectorAll('input[type=checkbox]').forEach(function (c) { c.onchange = function () {
        if (c.checked && ex.indexOf(c.value) >= 0) w.querySelectorAll('input[type=checkbox]').forEach(function (x) { if (x !== c) { x.checked = false; x.parentNode.classList.remove('on'); } });
        c.parentNode.classList.toggle('on', c.checked); lock(); set([].slice.call(w.querySelectorAll('input:checked')).map(function (x) { return x.value; })); }; });
      lock();
    }
    if (f.type === 'counts') w.querySelectorAll('input').forEach(function (c) { c.oninput = function () { c.value = dig(c.value).slice(0, 2); var a = Array.isArray(d[f.id]) ? d[f.id].slice() : ['', '', '']; a[+c.dataset.i] = c.value; set(a); }; });
    if (f.type === 'health') {
      var hc = w.querySelector('.rg-hc');
      var collect = function () { var list = [].slice.call(hc.querySelectorAll('input[type=checkbox]:checked')).map(function (x) { return x.value; }); var det = [].slice.call(hc.querySelectorAll('.rg-det')).filter(function (x) { return !x.hidden && x.value.trim(); }).map(function (x) { return x.dataset.d + ': ' + x.value.trim(); }); set({ list: list.join('، '), detail: det.join(' ؛ '), sick: true }); };
      w.querySelectorAll('.rg-hb').forEach(function (b) { b.onclick = function () { w.querySelectorAll('.rg-hb').forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on'); if (b.dataset.h === '0') { hc.hidden = true; set({ list: 'سليم', detail: '' }); } else { hc.hidden = false; collect(); } }; });
      hc.querySelectorAll('input[type=checkbox]').forEach(function (c) { c.onchange = function () { c.closest('.rg-ck').classList.toggle('on', c.checked); var dd = c.closest('div').querySelector('.rg-det'); if (dd) { dd.hidden = !c.checked; if (c.checked) dd.focus(); } collect(); }; });
      hc.querySelectorAll('.rg-det').forEach(function (x) { x.oninput = collect; });
    }
    if (f.type === 'file') inp.onchange = function () {
      var file = inp.files[0]; if (!file) return;
      if (file.size > 5 * 1024 * 1024) { w.querySelector('.rg-err').textContent = 'حجم الملف أكبر من ٥ ميجابايت'; inp.value = ''; return; }
      var r = new FileReader(); r.onload = function () { set({ name: file.name, type: file.type, data: r.result }); D.getElementById('fn_' + f.id).textContent = file.name; }; r.readAsDataURL(file);
    };
  }
  function validate(fields) {
    var first = null;
    fields.forEach(function (f) {
      var w = D.getElementById('w_' + f.id); if (!w || w.hidden || f.type === 'note') return;
      var v = d[f.id], msg = '';
      if (f.required && f.type !== 'file') {
        if (f.type === 'counts') { if (!Array.isArray(v) || v.length < (f.parts || []).length || v.some(function (x) { return x === '' || x == null; })) msg = 'أكمل الأرقام الثلاثة'; }
        else if (f.type === 'health') { if (!v || !v.list) msg = v && v.sick ? 'اختر حالة واحدة على الأقل' : 'اختر أحد الخيارين'; }
        else if (f.all && f.options) { if (!Array.isArray(v) || f.options.some(function (o) { return v.indexOf(o) < 0; })) msg = 'يجب الموافقة على جميع البنود'; }
        else if (v == null || String(v).trim() === '' || (Array.isArray(v) && !v.length)) msg = 'هذا الحقل مطلوب';
      }
      if (!msg && v && f.type === 'tel' && !/^5\d{8}$/.test(dig(v))) msg = 'رقم الجوال ٩ أرقام ويبدأ بـ 5';
      if (!msg && v && f.type === 'id' && dig(v).length !== 10) msg = 'يجب أن يكون ١٠ أرقام';
      if (!msg && f.type === 'health' && v && v.sick) { var need = [].slice.call(w.querySelectorAll('.rg-det')).filter(function (x) { return !x.hidden && !x.value.trim(); }); if (need.length) msg = 'اكتب التوضيح للحالات المختارة'; }
      if (msg) { w.classList.add('bad'); w.querySelector('.rg-err').textContent = msg; if (!first) first = w; }
    });
    if (first) { first.scrollIntoView({ behavior: 'smooth', block: 'center' }); var i = first.querySelector('input,select,textarea,button'); if (i) setTimeout(function () { i.focus({ preventScroll: true }); }, 300); return false; }
    return true;
  }

  /* ---------- المراجعة والإقرار ---------- */
  function review() {
    var nameF = null; steps.forEach(function (st) { st.fields.forEach(function (f) { if (!nameF && f.type === 'text' && /اسم/.test(f.label) && /طالب|الابن|الطفل/.test(f.label)) nameF = f; }); });
    frame(mode === 'edit' ? 'حفظ التعديلات' : 'الإقرار والإرسال', '',
      '<div class="rg-sum"><div><span>رقم الهوية</span><b dir="ltr">' + esc(d[keyF.id]) + '</b></div>' + (nameF && d[nameF.id] ? '<div><span>اسم الطالب</span><b>' + esc(d[nameF.id]) + '</b></div>' : '') + '</div>' +
      (String(cfg.policy || '').trim() ? '<div class="rg-f"><span class="rg-lb">سياسة البرنامج</span><div class="rg-terms" style="max-height:340px"><ol class="rg-tl">' + String(cfg.policy).split(/\n+/).map(function (l) { return l.replace(/^[\s\-–•*\d٠-٩.)(]+/, '').trim(); }).filter(Boolean).map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ol></div></div>' : '') +
      ((cfg.termsList || []).length ? '<div class="rg-f"><span class="rg-lb">اشتراطات البرنامج</span><div class="rg-terms"><ol class="rg-tl">' + cfg.termsList.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ol></div></div>' : '') +
      '<label class="rg-consent"><input type="checkbox" id="rgOk">' + esc(cfg.consent) + '</label><div class="rg-err" id="rgSE" role="alert"></div>',
      '<button class="rg-btn w" type="button" id="rgBack">→ رجوع</button><button class="rg-btn y" type="button" id="rgSend" disabled>' + (mode === 'edit' ? 'حفظ وتحديث البيانات' : 'إرسال التسجيل') + '</button>', steps.length + 1);
    var ok = D.getElementById('rgOk'), send = D.getElementById('rgSend');
    ok.onchange = function () { send.disabled = !ok.checked; };
    D.getElementById('rgBack').onclick = function () { si = steps.length - 1; step(); };
    send.onclick = function () {
      send.disabled = true; send.textContent = 'جارٍ الإرسال…';
      var out = {}; steps.forEach(function (st) { st.fields.forEach(function (f) { if (f.type === 'note') return; var w = D.getElementById('w_' + f.id); if (!shown(f)) return; var v = d[f.id]; if (f.type === 'health' && v) v = { list: v.list, detail: v.detail }; if (v !== undefined) out[f.id] = v; }); });
      out[keyF.id] = d[keyF.id]; out.__idType = d.__idType || '';
      api('reg.submit', { data: out, p4: p4 }).then(function (r) {
        if (!r.ok) { send.disabled = false; send.textContent = mode === 'edit' ? 'حفظ وتحديث البيانات' : 'إرسال التسجيل'; D.getElementById('rgSE').textContent = r.error || 'تعذّر الإرسال'; return; }
        done(r, nameF);
      });
    };
  }
  function done(r, nameF) {
    var m = D.createElement('div'); m.className = 'rg-modal'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true');
    m.innerHTML = '<div class="rg-mb"><div class="ic">' + IC.check + '</div><h3>' + (r.isNew ? 'تم استلام التسجيل' : 'تم تحديث البيانات') + '</h3><div class="rg-gentle">' + esc(r.doneMsg) + '</div>' +
      '<div class="rg-sum" style="text-align:right">' + (nameF && d[nameF.id] ? '<div><span>الطالب</span><b>' + esc(d[nameF.id]) + '</b></div>' : '') + '<div><span>رقم الهوية</span><b dir="ltr">' + esc(d[keyF.id]) + '</b></div></div>' +
      (r.payProgram ? '<a class="rg-pay" href="' + esc(r.payProgram) + '" target="_blank" rel="noopener"><span class="pi">' + IC.card + '</span><span><b>سداد رسوم البرنامج</b><small>متجر غراس · دفع آمن</small></span><span class="ar">←</span></a>' : '') +
      (r.payTransport ? '<a class="rg-pay t" href="' + esc(r.payTransport) + '" target="_blank" rel="noopener"><span class="pi">' + IC.bus + '</span><span><b>سداد رسوم النقل</b><small>' + (r.transport ? 'لأنك اخترت الاشتراك في النقل' : 'لمن يرغب في الاشتراك في النقل') + '</small></span><span class="ar">←</span></a>' : '') +
      '<button class="rg-btn w" type="button" style="flex:auto">إغلاق</button></div>';
    D.body.appendChild(m); m.querySelector('button').onclick = function () { m.remove(); d = {}; mode = 'new'; p4 = ''; steps.forEach(function (st) { st.fields.forEach(function (f) { if (f.def != null) d[f.id] = f.def; }); }); idStep(); };
  }
})();
