/* تقارير الحضور بهوية غرس: تقرير وليّ الأمر لكل طفل، والتقرير اليومي للمشرف، والتحميل PDF.
   يُستخدم في: صفحة التقارير، بوابة المعلمين، ولوحة التحكم (المعاينة). */
(function () {
  var me = document.currentScript && document.currentScript.src;
  var BASE = me ? new URL('.', me).href : 'assets/';
  var IMG = { gheras: BASE + 'img/gheras_h.png', ghars: BASE + 'img/ghars_h.png' };
  var AR = function (n) { return String(n).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var K = { P: ['حاضر', '#0AA4AD', '√'], L: ['متأخر', '#FDB515', 'م'], R: ['عن بعد', '#283370', 'ت'], E: ['غائب بعذر', 'rgba(222,74,82,.55)', '@'], A: ['غائب', '#DE4A52', 'x'], N: ['لم يُسجَّل', '#D9E2EE', '–'] };
  var pct = function (v) { return v == null ? '—' : AR(String(v).replace(/\.0$/, '')) + '٪'; };
  var lvl = function (x) { return x && /^\d/.test(x) ? 'المستوى ' + x : x; };
  var room = function (x) { return x && /^\d+$/.test(x) ? 'قاعة ' + x : x; };
  var dt = function (l) { return AR(String(l || '')); };

  var CSS = '' +
    '.grp{--ac:#0AA4AD;width:794px;box-sizing:border-box;background:#FFFFFF;color:#283370;font-family:"Ruqiaround",system-ui,sans-serif;direction:rtl;line-height:1.6}' +
    '.grp *{box-sizing:border-box}' +
    '.grp .g-hd{display:flex;align-items:center;justify-content:space-between;padding:26px 40px;background:#FFFFFF}' +
    '.grp .g-hd img{height:52px;width:auto;display:block}.grp .g-hd img+img{height:58px}' +
    '.grp .g-band{height:8px;display:grid;grid-template-columns:repeat(4,1fr)}.grp .g-band i{display:block}' +
    '.grp .g-ttl{background:#283370;color:#FFFFFF;padding:24px 40px;display:flex;justify-content:space-between;align-items:flex-end;gap:16px}' +
    '.grp .g-ttl h1{margin:0;font-size:30px;line-height:1.3}.grp .g-ttl p{margin:2px 0 0;font-size:15px;opacity:.85}' +
    '.grp .g-ttl .g-dt{font-size:14px;text-align:left;opacity:.9;white-space:nowrap}' +
    '.grp .g-bd{padding:26px 40px 10px;display:grid;gap:20px}' +
    '.grp .g-who{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}' +
    '.grp .g-who div{background:#EEF3F8;border-radius:14px;padding:10px 14px}.grp .g-who small{display:block;font-size:12px;color:#4a5488}.grp .g-who b{font-size:17px}' +
    '.grp .g-who .g-nm{grid-column:span 2}' +
    '.grp .g-intro{margin:0;font-size:15px;color:#4a5488}' +
    '.grp h2{margin:0 0 10px;font-size:19px;display:flex;align-items:center;gap:8px}.grp h2:before{content:"";width:6px;height:20px;border-radius:3px;background:var(--ac)}' +
    '.grp .g-sum{display:grid;grid-template-columns:190px minmax(0,1fr);gap:20px;align-items:center}' +
    '.grp .g-ring{width:170px;height:170px;border-radius:50%;display:grid;place-items:center;margin:auto}' +
    '.grp .g-ring>div{width:126px;height:126px;border-radius:50%;background:#FFFFFF;display:grid;place-items:center;text-align:center}' +
    '.grp .g-ring b{display:block;font-size:34px;line-height:1.1}.grp .g-ring small{font-size:13px;color:#4a5488}' +
    '.grp .g-tiles{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}' +
    '.grp .g-tile{border-radius:14px;padding:10px 12px;border:2px solid #D9E2EE;display:flex;align-items:center;gap:10px}' +
    '.grp .g-tile i{width:12px;height:12px;border-radius:50%;flex:none}.grp .g-tile b{font-size:22px;line-height:1.2}.grp .g-tile small{display:block;font-size:12px;color:#4a5488}' +
    '.grp .g-verdict{border-radius:14px;padding:10px 14px;font-weight:700;font-size:15px}' +
    '.grp table{width:100%;border-collapse:collapse;font-size:13px}' +
    '.grp th{background:#EEF3F8;color:#283370;font-weight:700;padding:7px 8px;text-align:right}' +
    '.grp td{padding:6px 8px;border-bottom:1px solid #E6ECF3}' +
    '.grp .g-bar{height:10px;border-radius:5px;background:#EEF3F8;overflow:hidden;display:flex;min-width:120px}.grp .g-bar i{display:block;height:100%}' +
    '.grp .g-chip{display:inline-block;border-radius:999px;padding:1px 10px;font-weight:700;font-size:12px;color:#FFFFFF}' +
    '.grp .g-days{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 18px}' +
    '.grp .g-note{font-size:12px;color:#4a5488;margin:0}' +
    '.grp .g-end{text-align:center;font-weight:700;font-size:16px;color:var(--ac);padding:10px 0 4px}' +
    '.grp .g-ft{height:14px;display:grid;grid-template-columns:repeat(4,1fr);margin-top:14px}.grp .g-ft i{display:block}' +
    '.grp .g-cls{display:grid;gap:14px}' +
    '.grp .g-cl{border:2px solid #D9E2EE;border-radius:16px;overflow:hidden;break-inside:avoid;page-break-inside:avoid}' +
    '.grp .g-cl .g-ch{display:flex;justify-content:space-between;align-items:center;gap:10px;background:#EEF3F8;padding:8px 14px}' +
    '.grp .g-cl .g-ch b{font-size:16px}.grp .g-cl .g-ch small{font-size:12px;color:#4a5488}' +
    '.grp .g-avoid{break-inside:avoid;page-break-inside:avoid}';
  function injectCSS() { if (document.getElementById('grp-css')) return; var s = document.createElement('style'); s.id = 'grp-css'; s.textContent = CSS; document.head.appendChild(s); }

  function head(title, sub, right, ac) {
    var band = '<div class="g-band"><i style="background:#283370"></i><i style="background:#0AA4AD"></i><i style="background:#FDB515"></i><i style="background:#DE4A52"></i></div>';
    return '<div class="g-hd"><img src="' + IMG.gheras + '" alt="جمعية غراس لتنمية الطفل" crossorigin="anonymous"><img src="' + IMG.ghars + '" alt="برنامج غرس" crossorigin="anonymous"></div>' + band +
      '<div class="g-ttl" style="border-bottom:6px solid ' + ac + '"><div><h1>' + esc(title) + '</h1><p>' + esc(sub) + '</p></div><div class="g-dt">' + right + '</div></div>';
  }
  function foot() { return '<div class="g-ft"><i style="background:#DE4A52"></i><i style="background:#FDB515"></i><i style="background:#0AA4AD"></i><i style="background:#283370"></i></div>'; }
  function ring(v, ac, label) {
    var p = v == null ? 0 : Math.max(0, Math.min(100, v));
    return '<div class="g-ring" style="background:conic-gradient(' + ac + ' ' + p + '%,#EEF3F8 0)"><div><span><b>' + pct(v) + '</b><small>' + label + '</small></span></div></div>';
  }
  function today() {
    try { return new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura-nu-arab', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date()); } catch (e) { return ''; }
  }

  /* تقرير وليّ الأمر لطفل واحد */
  function kidHTML(k, C) {
    C = C || {}; var ac = C.accent || '#0AA4AD', n = k.counts || {};
    var good = C.good == null ? 90 : C.good, mid = C.mid == null ? 75 : C.mid;
    var v = k.rate, vd = v == null ? ['لا توجد أيام مسجّلة بعد', '#EEF3F8', '#283370'] : v >= good ? ['ممتاز.. ما شاء الله على الانتظام، استمروا على هذا الحرص', '#E2F5F6', '#087A80'] : v >= mid ? ['جيد.. نرجو الحرص على الحضور ليكتمل أثر البرنامج', '#FFF4DC', '#7A5300'] : ['الحضور يحتاج متابعة.. نرجو التواصل مع إدارة البرنامج', '#FCE7E8', '#A8323A'];
    var h = '<div class="grp" style="--ac:' + ac + '">' + head(C.title || 'تقرير الحضور والغياب', C.subtitle || '', 'تاريخ الإصدار<br>' + esc(today()), ac) + '<div class="g-bd">';
    h += '<div class="g-who"><div class="g-nm"><small>اسم الطالب</small><b>' + esc(k.name) + '</b></div><div><small>المعلم</small><b>' + esc(k.teacher || '—') + '</b></div><div><small>القاعة · المرحلة</small><b>' + esc([room(k.room), lvl(k.level)].filter(Boolean).join(' · ') || '—') + '</b></div></div>';
    if (C.showNote !== false && C.intro) h += '<p class="g-intro">' + esc(C.intro) + '</p>';
    if (C.showSummary !== false) {
      var tile = function (key, cnt) { return '<div class="g-tile"><i style="background:' + K[key][1] + '"></i><div><b>' + AR(cnt || 0) + '</b><small>' + K[key][0] + '</small></div></div>'; };
      h += '<section class="g-avoid"><h2>ملخص الحضور</h2><div class="g-sum">' + ring(v, ac, 'نسبة الحضور') + '<div style="display:grid;gap:10px"><div class="g-tiles">' +
        tile('P', n.P) + tile('A', n.A) + tile('E', n.E) + tile('R', n.R) + tile('L', n.L) + '<div class="g-tile"><i style="background:#283370"></i><div><b>' + AR(k.total || 0) + '</b><small>إجمالي الأيام المحسوبة</small></div></div></div>' +
        '<div class="g-verdict" style="background:' + vd[1] + ';color:' + vd[2] + '">' + vd[0] + '</div></div></div>' +
        '<p class="g-note" style="margin-top:8px">يُحسب التقرير من أول يوم سُجّل فيه الطالب في البرنامج' + (k.since ? ' (' + dt(k.since) + ')' : '') + '، ولا تُحسب الأيام التي لم يُحضَّر فيها الفصل. نسبة الحضور = (حاضر + متأخر + عن بعد) ÷ أيام الدراسة' + (n.N ? '، وهناك ' + AR(n.N) + ' يوم لم يُسجَّل فيه حضوره' : '') + '.</p></section>';
    }
    if (C.showWeeks !== false && k.weeks && k.weeks.length) {
      h += '<section class="g-avoid"><h2>الحضور حسب الأسابيع</h2><table><thead><tr><th>الأسبوع</th><th>حاضر</th><th>غائب</th><th>بعذر</th><th>عن بعد</th><th>متأخر</th><th style="width:34%">النسبة</th></tr></thead><tbody>' +
        k.weeks.map(function (w) {
          var t = w.P + w.A + w.E + w.R + w.L; if (!t) t = 1;
          var seg = ['P', 'L', 'R', 'E', 'A'].map(function (x) { return w[x] ? '<i style="width:' + (w[x] / t * 100) + '%;background:' + K[x][1] + '"></i>' : ''; }).join('');
          return '<tr><td><b>' + esc(w.label || '—') + '</b></td><td>' + AR(w.P) + '</td><td>' + AR(w.A) + '</td><td>' + AR(w.E) + '</td><td>' + AR(w.R) + '</td><td>' + AR(w.L) + '</td><td><div class="g-bar">' + seg + '</div></td></tr>';
        }).join('') + '</tbody></table></section>';
    }
    if (C.showAbsences !== false) {
      var ab = (k.days || []).filter(function (d) { return d.k === 'A' || d.k === 'E'; });
      h += '<section class="g-avoid"><h2>أيام الغياب</h2>' + (ab.length ? '<table><thead><tr><th>اليوم</th><th>التاريخ</th><th>الأسبوع</th><th>الحالة</th></tr></thead><tbody>' +
        ab.map(function (d) { return '<tr><td>' + esc(d.day) + '</td><td>' + dt(d.label) + '</td><td>' + esc(d.week) + '</td><td><span class="g-chip" style="background:' + K[d.k][1] + '">' + K[d.k][0] + '</span></td></tr>'; }).join('') + '</tbody></table>' : '<p class="g-intro">لا يوجد غياب ولله الحمد.</p>') + '</section>';
    }
    if (C.showDays !== false && k.days && k.days.length) {
      var half = Math.ceil(k.days.length / 2), tb = function (arr) { return '<table><thead><tr><th>اليوم</th><th>التاريخ</th><th>الحالة</th></tr></thead><tbody>' + arr.map(function (d) { return '<tr><td>' + esc(d.day) + '</td><td>' + dt(d.label) + '</td><td><span class="g-chip" style="background:' + K[d.k][1] + (d.k === 'N' ? ';color:#283370' : '') + '">' + K[d.k][0] + '</span></td></tr>'; }).join('') + '</tbody></table>'; };
      h += '<section><h2>سجل الحضور اليومي</h2><div class="g-days">' + tb(k.days.slice(0, half)) + tb(k.days.slice(half)) + '</div></section>';
    }
    if (C.footer) h += '<div class="g-end">' + esc(C.footer) + '</div>';
    return h + '</div>' + foot() + '</div>';
  }

  /* التقرير اليومي للمشرف */
  function dailyHTML(D, opt) {
    opt = opt || {}; var ac = opt.accent || '#0AA4AD', all = { P: 0, A: 0, E: 0, R: 0, L: 0, N: 0 }, total = 0;
    var cls = D.classes.map(function (c) {
      var n = { P: 0, A: 0, E: 0, R: 0, L: 0, N: 0 };
      c.students.forEach(function (s) { n[s.s || 'N']++; all[s.s || 'N']++; total++; });
      var den = n.P + n.A + n.R + n.L, rate = den ? Math.round((n.P + n.R + n.L) / den * 1000) / 10 : null;
      var abs = c.students.filter(function (s) { return s.s === 'A' || s.s === 'E' || s.s === 'L' || s.s === 'R' || !s.s; });
      return '<div class="g-cl"><div class="g-ch"><div><b>' + esc(c.teacher || '—') + '</b> <small>' + esc([room(c.room), lvl(c.level)].filter(Boolean).join(' · ')) + '</small></div>' +
        '<div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap"><span class="g-chip" style="background:#0AA4AD">حاضر ' + AR(n.P) + '</span>' + (n.A ? '<span class="g-chip" style="background:#DE4A52">غائب ' + AR(n.A) + '</span>' : '') + (n.E ? '<span class="g-chip" style="background:rgba(222,74,82,.55)">بعذر ' + AR(n.E) + '</span>' : '') + (n.R ? '<span class="g-chip" style="background:#283370">عن بعد ' + AR(n.R) + '</span>' : '') + (n.L ? '<span class="g-chip" style="background:#FDB515;color:#283370">متأخر ' + AR(n.L) + '</span>' : '') + (n.N ? '<span class="g-chip" style="background:#C9D3E0;color:#283370">لم يُحضَّر ' + AR(n.N) + '</span>' : '') + '<b style="margin-inline-start:6px">' + pct(rate) + '</b></div></div>' +
        (abs.length ? '<table><tbody>' + abs.map(function (s) { var k = s.s || 'N'; return '<tr><td>' + esc(s.name) + '</td><td style="width:120px"><span class="g-chip" style="background:' + K[k][1] + (k === 'N' || k === 'L' ? ';color:#283370' : '') + '">' + K[k][0] + '</span></td></tr>'; }).join('') + '</tbody></table>' : '<p class="g-note" style="padding:8px 14px">حضر جميع الطلاب ✓</p>') + '</div>';
    }).join('');
    var den = all.P + all.A + all.R + all.L, rate = den ? Math.round((all.P + all.R + all.L) / den * 1000) / 10 : null;
    var tile = function (key, cnt) { return '<div class="g-tile"><i style="background:' + K[key][1] + '"></i><div><b>' + AR(cnt || 0) + '</b><small>' + K[key][0] + '</small></div></div>'; };
    return '<div class="grp" style="--ac:' + ac + '">' + head(opt.title || 'تقرير الحضور اليومي', 'برنامج غرس – جمعية غراس لتنمية الطفل', esc(opt.dateText || ''), ac) + '<div class="g-bd">' +
      '<section class="g-avoid"><h2>ملخص اليوم</h2><div class="g-sum">' + ring(rate, ac, 'نسبة الحضور') + '<div class="g-tiles">' + tile('P', all.P) + tile('A', all.A) + tile('E', all.E) + tile('R', all.R) + tile('L', all.L) +
      '<div class="g-tile"><i style="background:#283370"></i><div><b>' + AR(total) + '</b><small>إجمالي الطلاب · ' + AR(D.classes.length) + ' فصول</small></div></div></div></div>' +
      (all.N ? '<p class="g-note" style="margin-top:8px">' + AR(all.N) + ' طالبًا لم يُسجَّل تحضيرهم بعد في هذا اليوم.</p>' : '') + '</section>' +
      '<section><h2>تفاصيل الفصول</h2><p class="g-note" style="margin:-4px 0 10px">تظهر تحت كل فصل أسماء الغائبين والمتأخرين ومن حضر عن بعد فقط.</p><div class="g-cls">' + cls + '</div></section>' +
      (opt.by ? '<p class="g-note">أعدّ التحضير: ' + esc(opt.by) + '</p>' : '') + '</div>' + foot() + '</div>';
  }

  /* التحميل PDF */
  var libP = null;
  function lib() {
    if (window.html2pdf) return Promise.resolve();
    if (!libP) libP = new Promise(function (ok, no) { var s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js'; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
    return libP;
  }
  function pdf(html, name) {
    injectCSS();
    var host = document.createElement('div'); host.style.cssText = 'position:fixed;left:-10000px;top:0;width:794px;z-index:-1';
    host.innerHTML = html; document.body.appendChild(host);
    var imgs = [].slice.call(host.querySelectorAll('img')).map(function (im) { return im.complete ? 0 : new Promise(function (r) { im.onload = im.onerror = r; }); });
    return Promise.all([lib(), document.fonts ? document.fonts.ready : 0].concat(imgs)).then(function () {
      return window.html2pdf().set({ margin: [0, 0, 8, 0], filename: name + '.pdf', image: { type: 'jpeg', quality: 0.96 },
        html2canvas: { scale: 2, useCORS: true, backgroundColor: '#FFFFFF' }, jsPDF: { unit: 'px', format: [794, 1123], orientation: 'portrait', hotfixes: ['px_scaling'] },
        pagebreak: { mode: ['css', 'legacy'], avoid: ['.g-avoid', '.g-cl', 'tr'] } }).from(host.firstChild).save();
    }).then(function () { host.remove(); }, function () { host.remove(); return printDoc(html, name); });
  }
  // بديل عند تعذّر مكتبة PDF: نافذة طباعة (حفظ بصيغة PDF)
  function printDoc(html, name) {
    var f = document.createElement('iframe'); f.style.cssText = 'position:fixed;width:0;height:0;border:0;right:0;bottom:0';
    document.body.appendChild(f);
    var d = f.contentWindow.document;
    d.open(); d.write('<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>' + esc(name) + '</title><style>' +
      '@font-face{font-family:"Ruqiaround";src:url(' + BASE + 'fonts/Ruqiaround-Bold.otf) format("opentype");font-weight:700}' +
      '@font-face{font-family:"Ruqiaround";src:url(' + BASE + 'fonts/Ruqiaround-Medium.otf) format("opentype");font-weight:500}' +
      '@page{size:A4;margin:0}body{margin:0;-webkit-print-color-adjust:exact;print-color-adjust:exact}.grp{margin:auto}' + CSS + '</style></head><body>' + html + '</body></html>');
    d.close();
    return new Promise(function (ok) {
      setTimeout(function () { try { f.contentWindow.focus(); f.contentWindow.print(); } catch (e) {} setTimeout(function () { f.remove(); ok(); }, 1500); }, 700);
    });
  }

  /* التقرير اليومي للمشرف: صورة واحدة PNG بالأرقام الإجمالية (رسم مباشر على Canvas بلا مكتبات) */
  function loadImg(src) { return new Promise(function (ok) { var im = new Image(); im.onload = function () { ok(im); }; im.onerror = function () { ok(null); }; im.src = src; }); }
  function ensureFonts() {
    var fs = [['700', 'Ruqiaround-Bold.otf'], ['500', 'Ruqiaround-Medium.otf']].map(function (f) {
      try { var ff = new FontFace('RuqiaroundImg', 'url(' + BASE + 'fonts/' + f[1] + ')', { weight: f[0] }); return ff.load().then(function (x) { document.fonts.add(x); }, function () {}); } catch (e) { return 0; }
    });
    return Promise.all(fs);
  }
  function dailyTotals(D) {
    var n = { P: 0, A: 0, E: 0, R: 0, L: 0, N: 0 }, total = 0, done = 0;
    D.classes.forEach(function (c) { var k = 0; c.students.forEach(function (s) { n[s.s || 'N']++; total++; if (s.s) k++; }); if (k && k === c.students.length) done++; });
    var den = n.P + n.A + n.R + n.L;
    return { n: n, total: total, done: done, classes: D.classes.length, rate: den ? Math.round((n.P + n.R + n.L) / den * 1000) / 10 : null };
  }
  function dailyImage(D, opt) {
    opt = opt || {}; var ac = opt.accent || '#0AA4AD', T = dailyTotals(D), W = 1080, H = 1350, F = 'RuqiaroundImg, Ruqiaround, sans-serif';
    return Promise.all([ensureFonts(), loadImg(IMG.gheras), loadImg(IMG.ghars)]).then(function (r) {
      var cv = document.createElement('canvas'); cv.width = W; cv.height = H; var x = cv.getContext('2d');
      x.direction = 'rtl'; x.textBaseline = 'middle';
      var rr = function (X, Y, w, h, rad, fill, stroke) { x.beginPath(); x.moveTo(X + rad, Y); x.arcTo(X + w, Y, X + w, Y + h, rad); x.arcTo(X + w, Y + h, X, Y + h, rad); x.arcTo(X, Y + h, X, Y, rad); x.arcTo(X, Y, X + w, Y, rad); x.closePath(); if (fill) { x.fillStyle = fill; x.fill(); } if (stroke) { x.strokeStyle = stroke; x.lineWidth = 3; x.stroke(); } };
      var txt = function (s, X, Y, size, w, col, align) { x.font = (w || 700) + ' ' + size + 'px ' + F; x.fillStyle = col || '#283370'; x.textAlign = align || 'center'; x.fillText(s, X, Y); };
      x.fillStyle = '#FFFFFF'; x.fillRect(0, 0, W, H);
      // الكليشة: الشعاران فقط
      var g = r[1], h2 = r[2];
      if (g) { var gh = 92, gw = g.width * gh / g.height; x.drawImage(g, W - 70 - gw, 44, gw, gh); }
      if (h2) { var hh = 100, hw = h2.width * hh / h2.height; x.drawImage(h2, 70, 40, hw, hh); }
      ['#0AA4AD', '#FDB515', '#DE4A52'].forEach(function (c, i) { x.fillStyle = c; x.fillRect(W - (i + 1) * W / 3, 176, W / 3 + 1, 12); });
      // العنوان
      x.fillStyle = '#283370'; x.fillRect(0, 188, W, 190); x.fillStyle = ac; x.fillRect(0, 372, W, 8);
      txt(opt.title || 'تقرير الحضور اليومي', W / 2, 262, 64, 700, '#FFFFFF');
      txt(opt.dateText || '', W / 2, 330, 34, 500, '#FFFFFF');
      // الدائرة
      var cx = W / 2, cy = 560, R0 = 150;
      x.lineWidth = 46; x.strokeStyle = '#EEF3F8'; x.beginPath(); x.arc(cx, cy, R0, 0, Math.PI * 2); x.stroke();
      if (T.rate != null) { x.strokeStyle = ac; x.lineCap = 'round'; x.beginPath(); x.arc(cx, cy, R0, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * T.rate / 100); x.stroke(); x.lineCap = 'butt'; }
      txt(T.rate == null ? '—' : pct(T.rate), cx, cy - 10, 72, 700);
      txt('نسبة الحضور', cx, cy + 58, 30, 500, '#4a5488');
      // البطاقات
      var tiles = [['P', T.n.P], ['A', T.n.A], ['E', T.n.E], ['R', T.n.R], ['L', T.n.L], ['T', T.total]];
      var tw = 300, th = 150, gap = 30, x0 = (W - (tw * 3 + gap * 2)) / 2, y0 = 780;
      tiles.forEach(function (t, i) {
        var col = i % 3, row = Math.floor(i / 3), X = W - x0 - (col + 1) * tw - col * gap, Y = y0 + row * (th + gap);
        var c = t[0] === 'T' ? '#283370' : K[t[0]][1], lab = t[0] === 'T' ? 'إجمالي الطلاب' : K[t[0]][0];
        rr(X, Y, tw, th, 26, '#FFFFFF', '#D9E2EE');
        x.fillStyle = c; rr(X + tw - 22, Y + 30, 8, th - 60, 4, c);
        txt(AR(t[1] || 0), X + tw / 2, Y + 62, 66, 700, t[0] === 'P' || t[0] === 'A' ? c : '#283370');
        txt(lab, X + tw / 2, Y + 118, 28, 500, '#4a5488');
      });
      // سطر الفصول
      var yL = y0 + 2 * th + gap + 50;
      rr(90, yL - 40, W - 180, 80, 40, '#EEF3F8');
      txt('الفصول المحضّرة: ' + AR(T.done) + ' من ' + AR(T.classes) + (T.n.N ? '   ·   لم يُحضَّر: ' + AR(T.n.N) + ' طالبًا' : '   ·   اكتمل التحضير ✓'), W / 2, yL, 32, 700);
      if (opt.by) txt('أعدّه: ' + opt.by, W / 2, yL + 78, 26, 500, '#4a5488');
      // التذييل: ألوان فقط
      ['#DE4A52', '#FDB515', '#0AA4AD', '#283370'].forEach(function (c, i) { x.fillStyle = c; x.fillRect(W - (i + 1) * W / 4, H - 22, W / 4, 22); });
      return cv;
    });
  }
  function saveCanvas(cv, name) {
    return new Promise(function (ok) {
      cv.toBlob(function (b) {
        var file; try { file = new File([b], name + '.png', { type: 'image/png' }); } catch (e) {}
        if (file && navigator.canShare && navigator.canShare({ files: [file] }) && /Android|iPhone|iPad/i.test(navigator.userAgent)) {
          navigator.share({ files: [file], title: name }).then(ok, function () { dl(); });
        } else dl();
        function dl() { var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name + '.png'; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); ok(); }, 800); }
      }, 'image/png');
    });
  }
  function dailyPng(D, opt, name) { return dailyImage(D, opt).then(function (cv) { return saveCanvas(cv, name); }); }

  /* ===== تقرير وليّ الأمر PDF: رسم الصفحات على Canvas (نص عربي سليم) ثم بناء ملف PDF بلا مكتبات ===== */
  function kidPages(k, C) {
    C = C || {}; var ac = C.accent || '#0AA4AD', n = k.counts || {};
    var W = 1240, H = 1754, M = 70, F = 'RuqiaroundImg, Ruqiaround, sans-serif', NAVY = '#283370', SOFT = '#4a5488', MIST = '#EEF3F8', LINE = '#D9E2EE';
    return Promise.all([ensureFonts(), loadImg(IMG.gheras), loadImg(IMG.ghars)]).then(function (im) {
      var pages = [], cv, x, y;
      var font = function (sz, w) { x.font = (w || 500) + ' ' + sz + 'px ' + F; };
      var T = function (s, X, Y, sz, w, col, al) { font(sz, w); x.fillStyle = col || NAVY; x.textAlign = al || 'right'; x.fillText(String(s), X, Y); };
      var rr = function (X, Y, w, h, r, fill, stroke, lw) { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); if (fill) { x.fillStyle = fill; x.fill(); } if (stroke) { x.strokeStyle = stroke; x.lineWidth = lw || 2; x.stroke(); } };
      var wrap = function (s, maxW, sz, w) { font(sz, w); var out = [], line = ''; String(s).split(/\s+/).forEach(function (wd) { var t = line ? line + ' ' + wd : wd; if (x.measureText(t).width > maxW && line) { out.push(line); line = wd; } else line = t; }); if (line) out.push(line); return out; };
      var stripe = function (Y, h, cols) { cols.forEach(function (c, i) { x.fillStyle = c; x.fillRect(W - (i + 1) * W / cols.length, Y, W / cols.length + 1, h); }); };
      var newPage = function (first) {
        cv = document.createElement('canvas'); cv.width = W; cv.height = H; x = cv.getContext('2d'); x.direction = 'rtl'; x.textBaseline = 'middle';
        x.fillStyle = '#FFFFFF'; x.fillRect(0, 0, W, H); pages.push(cv);
        stripe(H - 20, 20, ['#DE4A52', '#FDB515', '#0AA4AD', NAVY]);
        if (!first) { stripe(0, 14, [NAVY, '#0AA4AD', '#FDB515', '#DE4A52']); y = 60; }
      };
      var need = function (h) { if (y + h > H - 70) { newPage(false); return true; } return false; };
      var section = function (title, after) { need(90 + (after == null ? 160 : after)); x.fillStyle = ac; rr(W - M - 8, y + 6, 8, 34, 4, ac); T(title, W - M - 22, y + 24, 34, 700); y += 64; };
      // ---- الصفحة الأولى: الكليشة والعنوان
      newPage(true);
      if (im[1]) { var gh = 96, gw = im[1].width * gh / im[1].height; x.drawImage(im[1], W - M - gw, 42, gw, gh); }
      if (im[2]) { var hh = 104, hw = im[2].width * hh / im[2].height; x.drawImage(im[2], M, 38, hw, hh); }
      stripe(172, 12, ['#0AA4AD', '#FDB515', '#DE4A52']);
      x.fillStyle = NAVY; x.fillRect(0, 184, W, 170); x.fillStyle = ac; x.fillRect(0, 354, W, 8);
      T(C.title || 'تقرير الحضور والغياب', W - M, 250, 54, 700, '#FFFFFF');
      T(C.subtitle || '', W - M, 310, 28, 500, '#FFFFFF');
      T('تاريخ الإصدار', M, 250, 24, 500, '#FFFFFF', 'left'); T(today(), M, 296, 26, 700, '#FFFFFF', 'left');
      y = 400;
      // ---- بيانات الطالب
      var boxes = [['اسم الطالب', k.name, 0.5], ['المعلم', k.teacher || '—', 0.25], ['القاعة · المرحلة', [room(k.room), lvl(k.level)].filter(Boolean).join(' · ') || '—', 0.25]];
      var bx = W - M, gap = 18, avail = W - 2 * M - gap * 2;
      boxes.forEach(function (b) { var bw = avail * b[2]; rr(bx - bw, y, bw, 120, 20, MIST); T(b[0], bx - 22, y + 36, 22, 500, SOFT); var v = b[1]; font(32, 700); while (x.measureText(v).width > bw - 44 && v.length > 4) v = v.slice(0, -2); T(v + (v !== b[1] ? '…' : ''), bx - 22, y + 82, 32, 700); bx -= bw + gap; });
      y += 150;
      if (C.showNote !== false && C.intro) { wrap(C.intro, W - 2 * M, 26).forEach(function (l) { T(l, W - M, y + 14, 26, 500, SOFT); y += 42; }); y += 16; }
      // ---- الملخص
      var good = C.good == null ? 90 : C.good, mid = C.mid == null ? 75 : C.mid, v = k.rate;
      var vd = v == null ? ['لا توجد أيام مسجّلة بعد', MIST, NAVY] : v >= good ? ['ممتاز.. ما شاء الله على الانتظام، استمروا على هذا الحرص', '#E2F5F6', '#087A80'] : v >= mid ? ['جيد.. نرجو الحرص على الحضور ليكتمل أثر البرنامج', '#FFF4DC', '#7A5300'] : ['الحضور يحتاج متابعة.. نرجو التواصل مع إدارة البرنامج', '#FCE7E8', '#A8323A'];
      if (C.showSummary !== false) {
        section('ملخص الحضور'); need(420);
        var cx = M + 170, cy = y + 170, R0 = 130;
        x.lineWidth = 40; x.strokeStyle = MIST; x.beginPath(); x.arc(cx, cy, R0, 0, Math.PI * 2); x.stroke();
        if (v != null) { x.strokeStyle = ac; x.lineCap = 'round'; x.beginPath(); x.arc(cx, cy, R0, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0.001, v / 100)); x.stroke(); x.lineCap = 'butt'; }
        T(pct(v), cx, cy - 12, 58, 700, NAVY, 'center'); T('نسبة الحضور', cx, cy + 46, 24, 500, SOFT, 'center');
        var tiles = [['P', n.P], ['A', n.A], ['E', n.E], ['R', n.R], ['L', n.L], ['T', k.total]], tx0 = W - M, tw = (W - 2 * M - 400 - 2 * 16) / 3, th = 112;
        tiles.forEach(function (t, i) {
          var c = i % 3, r = Math.floor(i / 3), X = tx0 - (c + 1) * tw - c * 16, Y = y + r * (th + 16), col = t[0] === 'T' ? NAVY : K[t[0]][1];
          rr(X, Y, tw, th, 18, '#FFFFFF', LINE, 2); rr(X + tw - 18, Y + 22, 7, th - 44, 3, col);
          T(AR(t[1] || 0), X + tw - 36, Y + 42, 42, 700, t[0] === 'P' || t[0] === 'A' ? col : NAVY);
          T(t[0] === 'T' ? 'إجمالي الأيام المحسوبة' : K[t[0]][0], X + tw - 36, Y + 86, 22, 500, SOFT);
        });
        var vy = y + 2 * (th + 16) + 4; rr(tx0 - (3 * tw + 32), vy, 3 * tw + 32, 64, 16, vd[1]); T(vd[0], tx0 - 24, vy + 32, 24, 700, vd[2]);
        y += 360;
        var note = 'يُحسب التقرير من أول يوم سُجّل فيه الطالب في البرنامج' + (k.since ? ' (' + AR(k.since) + ')' : '') + '، ولا تُحسب الأيام التي لم يُحضَّر فيها الفصل. نسبة الحضور = (حاضر + متأخر + عن بعد) ÷ أيام الدراسة' + (n.N ? '، وهناك ' + AR(n.N) + ' يوم لم يُسجَّل فيه حضوره' : '') + '.';
        wrap(note, W - 2 * M, 21).forEach(function (l) { T(l, W - M, y, 21, 500, SOFT); y += 34; }); y += 24;
      }
      // ---- جدول عام
      var table = function (cols, rows, rowH) {
        rowH = rowH || 52; var X0 = W - M, TW = W - 2 * M;
        var head = function () { rr(M, y, TW, rowH, 10, MIST); var cx = X0; cols.forEach(function (c) { T(c[0], cx - 16, y + rowH / 2, 22, 700, NAVY); cx -= c[1] * TW; }); y += rowH; };
        need(rowH * 2); head();
        rows.forEach(function (row) {
          if (need(rowH)) head();
          var cx = X0; cols.forEach(function (c, i) { var cw = c[1] * TW, cell = row[i]; if (typeof cell === 'function') cell(cx - cw, y, cw, rowH); else T(cell, cx - 16, y + rowH / 2, 22, i === 0 ? 700 : 500, NAVY); cx -= cw; });
          x.fillStyle = '#E6ECF3'; x.fillRect(M, y + rowH - 1, TW, 1); y += rowH;
        });
        y += 30;
      };
      var chip = function (k2) { return function (X, Y, w, h) { font(20, 700); var lab = K[k2][0], tw2 = x.measureText(lab).width + 30; rr(X + w - 16 - tw2, Y + h / 2 - 17, tw2, 34, 17, K[k2][1]); T(lab, X + w - 16 - tw2 / 2, Y + h / 2, 20, 700, k2 === 'N' || k2 === 'L' ? NAVY : '#FFFFFF', 'center'); }; };
      if (C.showWeeks !== false && k.weeks && k.weeks.length) {
        section('الحضور حسب الأسابيع');
        table([['الأسبوع', 0.22], ['حاضر', 0.09], ['غائب', 0.09], ['بعذر', 0.09], ['عن بعد', 0.1], ['متأخر', 0.09], ['النسبة', 0.32]], k.weeks.map(function (w) {
          var t = w.P + w.A + w.E + w.R + w.L || 1;
          return [w.label || '—', AR(w.P), AR(w.A), AR(w.E), AR(w.R), AR(w.L), function (X, Y, cw, h) { var bw = cw - 40, bx2 = X + cw - 20; rr(X + 20, Y + h / 2 - 9, bw, 18, 9, MIST); ['P', 'L', 'R', 'E', 'A'].forEach(function (q) { if (!w[q]) return; var sw = bw * w[q] / t; bx2 -= sw; x.fillStyle = K[q][1]; x.fillRect(bx2, Y + h / 2 - 9, sw, 18); }); }];
        }));
      }
      if (C.showAbsences !== false) {
        section('أيام الغياب');
        var ab = (k.days || []).filter(function (d) { return d.k === 'A' || d.k === 'E'; });
        if (ab.length) table([['اليوم', 0.22], ['التاريخ', 0.26], ['الأسبوع', 0.28], ['الحالة', 0.24]], ab.map(function (d) { return [d.day, AR(d.label), d.week, chip(d.k)]; }));
        else { T('لا يوجد غياب ولله الحمد.', W - M, y + 10, 24, 500, SOFT); y += 60; }
      }
      if (C.showDays !== false && k.days && k.days.length) {
        section('سجل الحضور اليومي');
        // جدولان متجاوران
        var half = Math.ceil(k.days.length / 2), L1 = k.days.slice(0, half), L2 = k.days.slice(half), rowH = 48, TW2 = (W - 2 * M - 30) / 2;
        var cols = [['اليوم', 0.3], ['التاريخ', 0.36], ['الحالة', 0.34]];
        var drawCol = function (X0, list, i0, cnt) {
          var yy = y; rr(X0 - TW2, yy, TW2, rowH, 10, MIST); var cx = X0; cols.forEach(function (c) { T(c[0], cx - 14, yy + rowH / 2, 21, 700); cx -= c[1] * TW2; }); yy += rowH;
          list.slice(i0, i0 + cnt).forEach(function (d) { var cx2 = X0; T(d.day, cx2 - 14, yy + rowH / 2, 21, 700); cx2 -= cols[0][1] * TW2; T(AR(d.label), cx2 - 14, yy + rowH / 2, 21, 500); cx2 -= cols[1][1] * TW2; chip(d.k)(cx2 - cols[2][1] * TW2, yy, cols[2][1] * TW2, rowH); x.fillStyle = '#E6ECF3'; x.fillRect(X0 - TW2, yy + rowH - 1, TW2, 1); yy += rowH; });
        };
        var i0 = 0;
        while (i0 < half) {
          need(rowH * 3);
          var fit = Math.max(1, Math.floor((H - 70 - y) / rowH) - 1), cnt = Math.min(fit, half - i0);
          drawCol(W - M, L1, i0, cnt); drawCol(W - M - TW2 - 30, L2, i0, cnt);
          y += rowH * (cnt + 1) + 10; i0 += cnt;
          if (i0 < half) newPage(false);
        }
        y += 20;
      }
      if (C.footer) { need(60); T(C.footer, W / 2, y + 20, 28, 700, ac, 'center'); }
      return pages;
    });
  }
  function u8(str) { var b = new Uint8Array(str.length); for (var i = 0; i < str.length; i++) b[i] = str.charCodeAt(i) & 255; return b; }
  function jpegBytes(cv) { var d = atob(cv.toDataURL('image/jpeg', 0.9).split(',')[1]); return u8(d); }
  function buildPdf(pages) {
    var PW = 595.28, PH = 841.89, parts = [], off = 0, xref = [], add = function (b) { if (typeof b === 'string') b = u8(b); parts.push(b); off += b.length; };
    var n = pages.length, kids = [];
    for (var i = 0; i < n; i++) kids.push((3 + i * 3) + ' 0 R');
    add('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
    xref[1] = off; add('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
    xref[2] = off; add('2 0 obj\n<< /Type /Pages /Kids [' + kids.join(' ') + '] /Count ' + n + ' >>\nendobj\n');
    pages.forEach(function (cv, i) {
      var po = 3 + i * 3, co = po + 1, io = po + 2, img = jpegBytes(cv), cs = 'q ' + PW + ' 0 0 ' + PH + ' 0 0 cm /Im0 Do Q';
      xref[po] = off; add(po + ' 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + PW + ' ' + PH + '] /Resources << /XObject << /Im0 ' + io + ' 0 R >> >> /Contents ' + co + ' 0 R >>\nendobj\n');
      xref[co] = off; add(co + ' 0 obj\n<< /Length ' + cs.length + ' >>\nstream\n' + cs + '\nendstream\nendobj\n');
      xref[io] = off; add(io + ' 0 obj\n<< /Type /XObject /Subtype /Image /Width ' + cv.width + ' /Height ' + cv.height + ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + img.length + ' >>\nstream\n'); add(img); add('\nendstream\nendobj\n');
    });
    var total = 3 + n * 3, xs = off, t = 'xref\n0 ' + total + '\n0000000000 65535 f \n';
    for (var j = 1; j < total; j++) t += ('0000000000' + xref[j]).slice(-10) + ' 00000 n \n';
    add(t + 'trailer\n<< /Size ' + total + ' /Root 1 0 R >>\nstartxref\n' + xs + '\n%%EOF');
    return new Blob(parts, { type: 'application/pdf' });
  }
  function saveBlob(b, fname) {
    return new Promise(function (ok) {
      var file; try { file = new File([b], fname, { type: b.type }); } catch (e) {}
      var dl = function () { var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = fname; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); ok(); }, 1000); };
      if (file && navigator.canShare && /Android|iPhone|iPad/i.test(navigator.userAgent) && navigator.canShare({ files: [file] })) navigator.share({ files: [file], title: fname }).then(ok, dl); else dl();
    });
  }
  function kidPdf(k, C, name) { return kidPages(k, C).then(function (pg) { return saveBlob(buildPdf(pg), name + '.pdf'); }); }
  window.GharsRep = { kidPages: kidPages, kidPdf: kidPdf, buildPdf: buildPdf, dailyImage: dailyImage, dailyPng: dailyPng, css: injectCSS, kidHTML: kidHTML, dailyHTML: dailyHTML, pdf: pdf, AR: AR, K: K };
})();
