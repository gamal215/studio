/* استوديو جمال — صفحة اللعب المستقلة (لينك المشاركة) */
(function () {
  'use strict';
  var C = window.CATALOG, S = window.STUDIO;
  var ctrl = null, cfg = null, url = location.href, endMode = 'fail';

  function $(id) { return document.getElementById(id); }
  var toastT = 0;
  function toast(msg) {
    var t = $('toast');
    t.querySelector('span').textContent = msg;
    t.classList.add('on');
    clearTimeout(toastT);
    toastT = setTimeout(function () { t.classList.remove('on'); }, 2200);
  }
  function copyText(txt, ok) {
    function done() { toast(ok); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done, fb);
    else fb();
    function fb() {
      var i = document.createElement('textarea');
      i.value = txt; i.style.position = 'fixed'; i.style.opacity = '0';
      document.body.appendChild(i); i.select();
      try { document.execCommand('copy'); done(); } catch (e) { toast('انسخ اللينك من شريط العنوان'); }
      document.body.removeChild(i);
    }
  }
  function saveMine(c) {
    var key = 'sg:mine', list = [];
    try { list = JSON.parse(localStorage.getItem(key) || '[]') || []; } catch (e) { list = []; }
    var code = S.encode(c);
    if (!list.some(function (o) { return S.encode(o) === code; })) {
      list.unshift({ t: c.t, th: c.th, d: c.d, n: c.n, g: c.g, ts: Date.now() });
      try { localStorage.setItem(key, JSON.stringify(list.slice(0, 60))); } catch (e) {}
      toast('اتحفظت في الأركيد');
    } else toast('محفوظة عندك أصلاً');
  }

  function paintLv() {
    var bar = $('lvBar'), pips = $('lvPips'), txt = $('lvTxt');
    if (!bar || !pips || !txt || !cfg) return;
    var lv = cfg.lv || 1;
    var best = Math.max(lv, S.typeTopLv(cfg.t));
    var n = Math.min(8, best);
    pips.innerHTML = '';
    for (var i = 0; i < n; i++) {
      var d = document.createElement('i');
      d.className = 'pip' + ((i + 1) < lv ? ' done' : ((i + 1) === lv ? ' now' : ''));
      pips.appendChild(d);
    }
    if (best > 8) {
      var m = document.createElement('i'); m.className = 'pip more'; m.textContent = '+';
      pips.appendChild(m);
    }
    txt.textContent = 'جولة ' + lv + (best > lv ? ' · أعلى ' + best : '');
    bar.hidden = false;
  }

  function run() {
    if (ctrl) { ctrl.stop(); ctrl = null; }
    $('endcard').classList.remove('on');
    ctrl = S.play($('cv'), cfg, {
      onWin: function (r) {
        endMode = 'win';
        $('endTitle').textContent = 'خلصت الهدف';
        $('endScore').textContent = r.label;
        $('endLine').textContent = cfg.tr
          ? 'تدريب · الجولة ' + (r.lv + 1) + ' جاهزة، والنتيجة مش بتتسجل'
          : ((r.isNew && r.score > 0 ? 'أحسن نتيجة جديدة! · ' : '') + 'الجولة ' + (r.lv + 1) + ' أصعب شوية');
        $('againBtn').textContent = 'الجولة الجاية';
        $('endcard').classList.add('on');
      },
      onEnd: function (r) {
        endMode = 'fail';
        $('againBtn').textContent = 'العب تاني';
        $('endTitle').textContent = cfg.t === 'memory' ? 'خلصت كل الأزواج' : 'خلصت الجولة';
        $('endScore').textContent = r.label;
        var line = 'أحسن نتيجة عندك: ' + r.best;
        if (r.isNew && r.score > 0) line = 'نتيجة جديدة! أحسن من قبل';
        if (cfg.tr) line = 'تدريب · النتيجة مش بتتسجل في أرقامي';
        $('endLine').textContent = r.score > 0 ? line : C.TYPES[cfg.t].how;
        $('endcard').classList.add('on');
      }
    });
    ctrl.start();
  }

  function boot() {
    var hash = location.hash.replace(/^#/, '');
    var m = /(?:^|&)c=([^&]+)/.exec(hash);
    cfg = m ? S.decode(m[1]) : null;
    if (!cfg) {
      $('emptyCard').hidden = false;
      $('emptyCard').classList.add('on');
      $('ovName').textContent = 'استوديو جمال';
      $('ovGoal').textContent = '';
      return;
    }
    var isOriginal = (C.ARCADE || []).some(function (o) { return o.t === cfg.t && o.th === cfg.th && o.n === cfg.n; });
    if (isOriginal) { var es = $('endSave'); if (es) es.style.display = 'none'; }
    document.title = (cfg.n || 'لعبة') + ' — استوديو جمال';
    $('ovName').textContent = cfg.n || ('لعبة ' + C.TYPES[cfg.t].name);
    $('ovGoal').textContent = 'الهدف: ' + C.goalText(cfg.t, cfg.lv || 1, cfg.th) + ' · ' + C.THEMES[cfg.th].name;
    paintLv();
    run();
  }

  $('againBtn').addEventListener('click', function () {
    if (!cfg) return;
    var lv = cfg.lv || 1;
    if (endMode === 'win') lv += 1;
    cfg.lv = lv;
    try { history.replaceState(null, '', '#c=' + S.encode(cfg)); } catch (e) {}
    $('ovGoal').textContent = 'الهدف: ' + C.goalText(cfg.t, lv, cfg.th) + ' · ' + C.THEMES[cfg.th].name;
    paintLv();
    run();
  });
    window.addEventListener('hashchange', function () { location.reload(); });
$('endCopy').addEventListener('click', function () { copyText(location.href, 'اللينك اتنسخ'); });
  $('endSave').addEventListener('click', function () { if (cfg) saveMine(cfg); });
  $('ovPause').addEventListener('click', function () {
    if (!ctrl) return;
    var p = ctrl.isPaused();
    ctrl.pause(!p);
    this.textContent = p ? '⏸' : '▶';
  });
  document.addEventListener('visibilitychange', function () {
    if (document.hidden && ctrl && !ctrl.isOver()) { ctrl.pause(true); $('ovPause').textContent = '▶'; }
  });

  if (window.SFX) SFX.bind();
  boot();
})();
