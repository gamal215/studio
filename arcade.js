/* استوديو جمال — صفحة الأركيد */
(function () {
  'use strict';
  var C = window.CATALOG, S = window.STUDIO;
  function $(id) { return document.getElementById(id); }

  var toastT = 0;
  function toast(msg) {
    var t = $('toast');
    t.querySelector('span').textContent = msg;
    t.classList.add('on');
    clearTimeout(toastT);
    toastT = setTimeout(function () { t.classList.remove('on'); }, 2000);
  }
  function copyText(txt, ok) {
    function done() { toast(ok); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done, fb);
    else fb();
    function fb() {
      var i = document.createElement('textarea');
      i.value = txt; i.style.position = 'fixed'; i.style.opacity = '0';
      document.body.appendChild(i); i.select();
      try { document.execCommand('copy'); done(); } catch (e) {}
      document.body.removeChild(i);
    }
  }

  function card(o) {
    var T = C.THEMES[o.th], TY = C.TYPES[o.t];
    var el = document.createElement('article');
    el.className = 'gcard';

    var art = document.createElement('div');
    art.className = 'art';
    art.style.background = 'linear-gradient(180deg,' + T.sky[0] + ',' + T.sky[1] + ')';
    art.innerHTML = '<b>' + C.icon(o.t) + '</b><i style="background:' + T.ground + '"></i>';

    var body = document.createElement('div');
    body.className = 'body';
    var t = document.createElement('b'); t.textContent = o.n;
    var tag = document.createElement('div');
    tag.className = 'tiny'; tag.style.color = '#8a7358'; tag.style.marginBottom = '3px';
    tag.textContent = TY.name + ' · ' + T.name;
    var p = document.createElement('p'); p.textContent = o.g || TY.line;
    var best = S.getBest({ t: o.t, th: o.th, d: o.d | 0 });
    if (best > 0) {
      var bch = document.createElement('div');
      bch.className = 'tiny'; bch.style.cssText = 'margin-top:6px;color:#3f8f5a;font-weight:700';
      bch.textContent = 'أحسن نتيجة عندك: ' + best;
      body.appendChild(bch);
    }

    var row = document.createElement('div');
    row.style.cssText = 'display:flex;gap:6px;align-items:center;margin-top:9px';
    var a = document.createElement('a');
    a.className = 'play'; a.href = S.gameUrl(o, 'play.html'); a.textContent = '▶ العب';
    a.style.cssText = 'display:inline-flex;align-items:center;gap:5px;background:#3a2a1c;color:#fbeed3;border-radius:10px;padding:6px 11px;font-size:12px;font-weight:700';
    var cp = document.createElement('button');
    cp.type = 'button'; cp.textContent = 'لينك';
    cp.style.cssText = 'background:#fff;border:1px solid rgba(60,40,22,.16);border-radius:10px;padding:6px 10px;font-size:12px;color:#6b5a4a';
    cp.addEventListener('click', function () {
      copyText(new URL(S.gameUrl(o, 'play.html'), location.href).href, 'اللينك اتنسخ');
    });
    row.appendChild(a); row.appendChild(cp);

    body.appendChild(tag); body.appendChild(t); body.appendChild(p); body.appendChild(row);
    el.appendChild(art); el.appendChild(body);
    return el;
  }

  if (window.SFX) SFX.bind();
  var box = $('arcadeCards');
  C.ARCADE.forEach(function (o) {
    var p = S.poster(o);
    var top = S.typeTopLv(o.t);
    if (top > 1) {
      var wrap = document.createElement('div');
      wrap.className = 'cwrap';
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'contbtn';
      var m = document.createElement('span'); m.textContent = 'كمّل ' + o.n + ' من الجولة ' + top;
      var sm = document.createElement('small'); sm.textContent = 'تدريب · النتيجة مش بتتسجل';
      b.appendChild(m); b.appendChild(sm);
      b.addEventListener('click', function () {
        var cfg = { t: o.t, th: o.th, d: o.d, lv: top, n: o.n, g: o.g, tr: 1 };
        location.href = 'play.html#c=' + S.encode(cfg);
      });
      wrap.appendChild(p); wrap.appendChild(b);
      box.appendChild(wrap);
    } else box.appendChild(p);
  });

  var mine = [];
  try { mine = JSON.parse(localStorage.getItem('sg:mine') || '[]') || []; } catch (e) { mine = []; }
  var mb = $('mineCards');
  if (!mine.length) { $('mineEmpty').hidden = false; }
  else {
    mine.forEach(function (o) {
      if (!C.TYPES[o.t]) return;
      mb.appendChild(mineCard(o));
    });
  }

  /* ---------- أرقامي: أفضل نتيجة لكل نوع ---------- */
  (function numbers() {
    var box = $('numBox'), empty = $('numEmpty');
    if (!box) return;
    var rows = [];
    C.TYPE_ORDER.forEach(function (t) {
      var b = S.typeBest(t);
      if (!b) return;
      rows.push({ t: t, best: b.s, lv: S.typeTopLv(t), list: S.lbList(t) });
    });
    if (!rows.length) { if (empty) empty.hidden = false; return; }
    rows.sort(function (a, b) { return b.best - a.best; });
    var wrap = document.createElement('div');
    wrap.className = 'numcard';
    rows.forEach(function (r) {
      var TY = C.TYPES[r.t] || { name: r.t };
      var line = document.createElement('div');
      line.className = 'nline';
      var row = document.createElement('div');
      row.className = 'numrow';
      var ic = document.createElement('span'); ic.className = 'nic'; ic.innerHTML = C.icon(r.t);
      var nm = document.createElement('div'); nm.className = 'nname';
      var b = document.createElement('b'); b.textContent = TY.name;
      var sm = document.createElement('small');
      sm.textContent = r.lv > 1 ? 'وصلت للجولة ' + r.lv : 'جولة واحدة';
      nm.appendChild(b); nm.appendChild(sm);
      var sc = document.createElement('span'); sc.className = 'nsc'; sc.textContent = String(r.best);
      row.appendChild(ic); row.appendChild(nm); row.appendChild(sc);
      var t5 = document.createElement('div'); t5.className = 'n5';
      var ss = r.list.map(function (x) { return String(x.s); });
      var head = ss.length === 1 ? 'نتيجة واحدة' : (ss.length === 2 ? 'نتيجتين' : ss.length + ' نتائج');
      t5.textContent = head + ': ' + ss.join(' · ');
      var nx = document.createElement('div'); nx.className = 'nnext';
      nx.textContent = 'الجولة الجاية: ' + C.goalText(r.t, r.lv);
      line.appendChild(row); line.appendChild(t5); line.appendChild(nx);
      wrap.appendChild(line);
    });
    box.appendChild(wrap);
  })();

  function mineCard(o) {
    var cfg = { t: o.t, th: o.th, d: o.d | 0, lv: 1, n: o.n || '', g: o.g || '' };
    var code = S.encode(cfg);
    var url = new URL('g/#c=' + code, location.href).href;
    var el = S.poster({ t: cfg.t, th: cfg.th, d: cfg.d, n: cfg.n || 'لعبة', g: cfg.g });
    var extra = el.querySelector('.cp');
    if (extra) extra.remove();
    el.setAttribute('href', url);
    el.setAttribute('target', '_blank');
    el.setAttribute('rel', 'noopener');
    var meta = document.createElement('div');
    meta.className = 'mmeta';
    var th = C.THEMES[cfg.th] || C.THEMES.desert;
    var when = '';
    if (o.ts) { try { when = new Intl.DateTimeFormat('ar-EG-u-nu-latn', { day: 'numeric', month: 'short' }).format(new Date(o.ts)); } catch (e) {} }
    var lbl = document.createElement('span');
    lbl.innerHTML = '<i class="dot2" style="background:' + th.ground + '"></i>' + th.short + (when ? ' · ' + when : '');
    var cp = document.createElement('button');
    cp.type = 'button'; cp.className = 'cp2'; cp.textContent = 'لينك';
    cp.addEventListener('click', function (ev) {
      ev.preventDefault(); ev.stopPropagation();
      var t = document.createElement('textarea'); t.value = url; document.body.appendChild(t); t.select();
      try { document.execCommand('copy'); } catch (e) {}
      document.body.removeChild(t);
      cp.textContent = 'اتنسخ'; setTimeout(function () { cp.textContent = 'لينك'; }, 1400);
    });
    meta.appendChild(lbl); meta.appendChild(cp);
    el.appendChild(meta);
    return el;
  }

})();
