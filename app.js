/* استوديو جمال — صفحة الاستوديو */
(function () {
  'use strict';
  var C = window.CATALOG, S = window.STUDIO;
  var state = { t: 'run', th: 'desert', d: 1, n: '', g: '', k: '' };
  var ctrl = null, lastCfg = null, lastUrl = '', endMode = 'fail';

  function $(id) { return document.getElementById(id); }
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return '0123456789'[d]; }); }

  var toastT = 0;
  function toast(msg) {
    var t = $('toast');
    t.querySelector('span').textContent = msg;
    t.classList.add('on');
    clearTimeout(toastT);
    toastT = setTimeout(function () { t.classList.remove('on'); }, 2200);
  }

  /* ---------- رسم الكروت ---------- */
  function typeCard(key) {
    var T = C.TYPES[key];
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'tcard'; b.dataset.k = key;
    b.setAttribute('aria-pressed', key === state.t ? 'true' : 'false');
    b.innerHTML = '<span class="ico">' + C.icon(key) + '</span>' +
      '<span class="tx"><b></b><small></small></span>';
    b.querySelector('b').textContent = T.name;
    b.querySelector('small').textContent = T.line;
    b.addEventListener('click', function () { state.t = key; paint(); });
    return b;
  }
  function themeCard(key) {
    var T = C.THEMES[key];
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'thcard'; b.dataset.k = key;
    b.setAttribute('aria-pressed', key === state.th ? 'true' : 'false');
    var sw = document.createElement('div');
    sw.className = 'sw';
    sw.style.background = 'linear-gradient(180deg,' + T.sky[0] + ',' + T.sky[1] + ')';
    sw.innerHTML = '<b style="background:' + T.accent + '"></b><i style="background:' + T.ground + '"></i>';
    var sp = document.createElement('span'); sp.textContent = T.short;
    b.appendChild(sw); b.appendChild(sp);
    b.addEventListener('click', function () { state.th = key; paint(); });
    return b;
  }
  function ideaRow(it) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'idea';
    var tag = document.createElement('span'); tag.className = 'tag'; tag.textContent = C.TYPES[it.t].name;
    var tx = document.createElement('span'); tx.textContent = it.line;
    var ar_ = document.createElement('span'); ar_.className = 'arrow'; ar_.textContent = '←';
    b.appendChild(tag); b.appendChild(tx); b.appendChild(ar_);
    b.addEventListener('click', function () {
      state.t = it.t; state.th = it.th; state.d = it.d; state.n = it.n; state.g = '';
      $('gName').value = it.n; $('gGoal').value = '';
      paint();
      $('studio').scrollIntoView({ behavior: 'smooth', block: 'start' });
      toast('الاستوديو جاهز · دوس «اصنع اللعبة»');
    });
    return b;
  }
  function gameCard(o, isMine) {
    var T = C.THEMES[o.th];
    var a = document.createElement('a');
    a.className = 'gcard';
    a.href = S.gameUrl(o, 'play.html');
    var art = document.createElement('div');
    art.className = 'art';
    art.style.background = 'linear-gradient(180deg,' + T.sky[0] + ',' + T.sky[1] + ')';
    art.innerHTML = '<b>' + C.icon(o.t) + '</b><i style="background:' + T.ground + '"></i>';
    var body = document.createElement('div'); body.className = 'body';
    var t = document.createElement('b'); t.textContent = o.n;
    var p = document.createElement('p'); p.textContent = o.g || C.TYPES[o.t].line;
    var pl = document.createElement('span'); pl.className = 'play'; pl.textContent = '▶ العب';
    body.appendChild(t); body.appendChild(p); body.appendChild(pl);
    a.appendChild(art); a.appendChild(body);
    return a;
  }

  function paint() {
    var box = $('types'); box.innerHTML = '';
    C.TYPE_ORDER.forEach(function (k) { box.appendChild(typeCard(k)); });
    var tb = $('themes'); tb.innerHTML = '';
    C.THEME_ORDER.forEach(function (k) { tb.appendChild(themeCard(k)); });
    var db = $('diffs'); db.innerHTML = '';
    C.DIFFS.forEach(function (d) {
      var b = document.createElement('button');
      b.type = 'button'; b.textContent = d.name;
      b.setAttribute('aria-pressed', d.key === state.d ? 'true' : 'false');
      b.addEventListener('click', function () { state.d = d.key; paint(); });
      db.appendChild(b);
    });
  }

  /* ---------- اللعب ---------- */
  function absUrl(cfg) {
    return new URL('g/#c=' + S.encode(cfg), location.href).href;
  }
  function openGame(cfg) {
    lastCfg = cfg;
    lastUrl = absUrl(cfg);
    $('ovName').textContent = cfg.n || ('لعبة ' + C.TYPES[cfg.t].name);
    $('ovGoal').textContent = 'الهدف: ' + C.goalText(cfg.t, cfg.lv || 1, cfg.th) + ' · ' + C.THEMES[cfg.th].name;
    $('endcard').classList.remove('on');
    $('ov').classList.add('on');
    document.body.style.overflow = 'hidden';
    if (ctrl) ctrl.stop();
    ctrl = S.play($('cv'), cfg, {
      onWin: function (r) { showWin(cfg, r); },
      onEnd: function (r) { showEnd(cfg, r); }
    });
    ctrl.start();
    var sb = $('sharebar');
    sb.classList.add('on');
    $('shareUrl').value = lastUrl;
    var og = $('openGame'); if (og) og.href = lastUrl;
  }
  function closeGame() {
    if (ctrl) { ctrl.stop(); ctrl = null; }
    $('ov').classList.remove('on');
    document.body.style.overflow = '';
  }
  function showWin(cfg, r) {
    endMode = 'win';
    $('endTitle').textContent = 'خلصت الهدف';
    $('endScore').textContent = r.label;
    var next = 'الجولة ' + (r.lv + 1) + ' أصعب شوية';
    $('endLine').textContent = (r.isNew && r.score > 0 ? 'نتيجة جديدة! · ' : '') + next;
    $('againBtn').textContent = 'الجولة الجاية';
    $('endcard').classList.add('on');
  }
  function showEnd(cfg, r) {
    endMode = 'fail';
    $('againBtn').textContent = 'العب تاني';
    var T = C.TYPES[cfg.t];
    $('endTitle').textContent = 'خلصت الجولة';
    $('endScore').textContent = r.label;
    var line = 'أحسن نتيجة عندك: ' + r.best;
    if (r.isNew && r.score > 0) line = 'نتيجة جديدة! أحسن من قبل';
    if (cfg.t === 'memory') line = 'أحسن نتيجة: ' + r.best + ' نقطة';
    $('endLine').textContent = r.score > 0 ? line : T.how;
    $('endcard').classList.add('on');
  }

  function copyText(txt, okMsg) {
    function done() { toast(okMsg); }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(done, fallback);
    } else fallback();
    function fallback() {
      var i = document.createElement('textarea');
      i.value = txt; i.style.position = 'fixed'; i.style.opacity = '0';
      document.body.appendChild(i); i.select();
      try { document.execCommand('copy'); done(); } catch (e) { toast('انسخ اللينك من الصندوق'); }
      document.body.removeChild(i);
    }
  }

  function saveMine(cfg) {
    var key = 'sg:mine', list = [];
    try { list = JSON.parse(localStorage.getItem(key) || '[]') || []; } catch (e) { list = []; }
    var code = S.encode(cfg);
    if (!list.some(function (o) { return S.encode(o) === code; })) {
      list.unshift({ t: cfg.t, th: cfg.th, d: cfg.d, n: cfg.n, g: cfg.g, ts: Date.now() });
      try { localStorage.setItem(key, JSON.stringify(list.slice(0, 60))); } catch (e) {}
      toast('اتحفظت في الأركيد');
    } else toast('اللعبة دي محفوظة عندك أصلاً');
  }

  /* ---------- راوتر الوصف ---------- */
  var dEl = $('dDesc'), rEl = $('dRead');
  if (dEl && rEl && window.DESC) {
    var readDesc = function () {
      var txt = dEl.value.trim();
      if (!txt) { rEl.hidden = true; return; }
      var r = DESC.parse(txt);
      state.t = r.t; state.th = r.th; state.k = r.k || '';
      var nEl = $('gName');
      if (nEl && !nEl.dataset.touched && r.title) nEl.value = r.title;
      var gEl = $('gGoal');
      if (gEl && !gEl.dataset.touched) gEl.value = C.goalText(r.t, 1, r.th);
      rEl.hidden = false;
      rEl.textContent = r.say;
      rEl.className = 'dread' + (r.ok ? '' : ' miss');
      paint();
    };
    dEl.addEventListener('input', readDesc);
    ['gName', 'gGoal'].forEach(function (id) {
      var el = $(id);
      if (el) el.addEventListener('input', function () { el.dataset.touched = '1'; });
    });
  }

  /* ---------- ربط ---------- */
  $('makeBtn').addEventListener('click', function () {
    var n = $('gName').value.trim(), gline = $('gGoal').value.trim();
    state.n = n || ('لعبة ' + C.TYPES[state.t].name);
    state.g = gline || C.TYPES[state.t].line;
    openGame({ t: state.t, th: state.th, d: state.d, lv: 1, n: state.n, g: state.g, k: state.k || '' });
  });
  $('ovClose').addEventListener('click', closeGame);
  $('ovPause').addEventListener('click', function () {
    if (!ctrl) return;
    var p = ctrl.isPaused();
    ctrl.pause(!p);
    this.textContent = p ? '⏸' : '▶';
  });
  $('againBtn').addEventListener('click', function () {
    if (!lastCfg) return;
    var lv = lastCfg.lv || 1;
    if (endMode === 'win') lv += 1;
    openGame({ t: lastCfg.t, th: lastCfg.th, d: lastCfg.d, n: lastCfg.n, g: lastCfg.g, lv: lv });
  });
  $('endCopy').addEventListener('click', function () { copyText(lastUrl, 'اللينك اتنسخ'); });
  $('endSave').addEventListener('click', function () { if (lastCfg) saveMine(lastCfg); });
  $('copyBtn').addEventListener('click', function () {
    if (!lastUrl) return;
    copyText(lastUrl, 'اللينك اتنسخ');
  });

  /* ---------- أول رسم ---------- */
  if (window.SFX) SFX.bind();
  paint();
  var il = $('ideaList');
  C.IDEAS.forEach(function (it) { il.appendChild(ideaRow(it)); });
  var fc = $('featuredCards');
  C.ARCADE.slice(0, 4).forEach(function (o) { fc.appendChild(S.poster(o)); });
})();
