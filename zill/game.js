/* ظِل الستارة — لعبة تكتيك أيزومترك (كود خالص، بدون مكتبات) */
(function () {
  'use strict';

  var cv = document.getElementById('cv');
  var ctx = cv.getContext('2d');
  var stage = document.getElementById('stage');
  var subEl = document.getElementById('sub');
  var toastEl = document.getElementById('toast');
  var endcard = document.getElementById('endcard');
  var endTitle = document.getElementById('endTitle');
  var endLine = document.getElementById('endLine');
  var endBtn = document.getElementById('endBtn');
  var btnShadow = document.getElementById('btnShadow');

  var W = 360, H = 480, dpr = 1;
  var dprCap = 2;  /* سقف كثافة البكسل: بينزل لوحده على الأجهزة البطيئة */
  var TW = 44, TH = 22;
  var N = 6;
  var ox = 0, oy = 0;
  var wallH = 30;
  var LR = 1.6;
  var GR = 2.9;
  var SR = 3.0;

  var LEVELS = [
    {
      name: 'الحوش الأول',
      walls: [[2,1],[2,2],[4,3]],
      hero: [0,4], gang: [],
      mark: [5,1],
      lamp: [0,0],
      guards: [{ x: 5, y: 0, dir: [-1, 0], path: [[5,0],[5,4],[1,4],[1,0]] }],
      tip: 'دوس على خانة جانب البطل'
    },
    {
      name: 'السطح',
      walls: [[2,1],[2,2],[2,3],[4,4]],
      hero: [0,5], gang: [],
      mark: [5,0],
      lamp: [5,5],
      guards: [{ x: 3, y: 5, dir: [-1, 0], path: [[3,5],[3,0],[0,0],[0,4]] }],
      tip: 'خد بالك من النور — أي وحدة في الضوء بتتكشف'
    },
    {
      name: 'المخزن',
      walls: [[1,1],[1,2],[3,2],[4,2],[4,4],[2,4]],
      hero: [0,5], gang: [],
      mark: [5,0],
      lamp: [0,0],
      guards: [
        { x: 3, y: 0, dir: [0, 1], path: [[3,0],[3,5]] },
        { x: 5, y: 3, dir: [-1, 0], path: [[5,3],[0,3]] }
      ],
      tip: 'الظلّي بينقّل البطل لأي خانة في الضلمة'
    }
  ];

  var L = null, lv = 0;
  var units = [], guards = [], turn = 1, over = false, won = false;
  var sel = null, shadowMode = false, shadowTiles = [], shadowUsed = false;
  var baked = null, cones = null, lightC = null, fog1 = null, fog2 = null, vign = null;
  var t0 = 0;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function key(x, y) { return x + ',' + y; }
  function inGrid(x, y) { return x >= 0 && y >= 0 && x < N && y < N; }
  function wallAt(x, y) { return !!L.wallMap[key(x, y)]; }

  function toScreen(x, y) {
    return { x: ox + (x - y) * TW / 2, y: oy + (x + y) * TH / 2 };
  }
  function toTile(px, py) {
    var a = (px - ox) / (TW / 2), b = (py - oy) / (TH / 2);
    return { x: Math.round((a + b) / 2), y: Math.round((b - a) / 2) };
  }

  function resize() {
    var r = stage.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, dprCap);
    W = Math.max(280, Math.round(r.width));
    H = Math.max(320, Math.round(r.height));
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    TW = Math.round(Math.min(W / N * 0.94, 72));
    TH = Math.round(TW * 0.72);
    ox = W / 2;
    oy = Math.round(H / 2 - (N - 1) * TH / 2 + TH * 0.15);
    if (L) { bake(); buildLight(); buildFog(); buildVignette(); buildCones(); }
  }
  /* مراقب سرعة الفريم: لو الجهاز بطيء ننزّل دقة الكانفس خطوة عشان اللعب يفضل سلس */
  (function () {
    var last = 0, sum = 0, n = 0;
    function tick(ts) {
      if (last) { var d = (ts - last) / 1000; if (d > 0 && d < 0.5) { sum += d; n++; } }
      last = ts;
      if (n >= 24) {
        var avg = sum / n; sum = 0; n = 0;
        if (avg > 0.033 && dprCap > 1) { dprCap = dprCap > 1.5 ? 1.5 : 1; try { resize(); } catch (e) {} last = 0; }
      }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  })();


  function loadLevel(i) {
    lv = i;
    L = LEVELS[i];
    L.wallMap = {};
    for (var w = 0; w < L.walls.length; w++) L.wallMap[key(L.walls[w][0], L.walls[w][1])] = 1;
    units = [{ id: 'hero', x: L.hero[0], y: L.hero[1], hero: true, alive: true }];
    for (var g = 0; g < L.gang.length; g++) {
      units.push({ id: 'g' + g, x: L.gang[g][0], y: L.gang[g][1], hero: false, alive: true });
    }
    guards = L.guards.map(function (q, k) {
      return { x: q.x, y: q.y, dir: q.dir.slice(), path: q.path.map(function (p) { return p.slice(); }), pi: 0, id: k };
    });
    turn = 1; over = false; won = false;
    shadowMode = false; shadowUsed = false; shadowTiles = [];
    sel = units[0];
    subEl.textContent = L.name + ' · دور ' + turn;
    btnShadow.disabled = false;
    endcard.classList.remove('on');
    toast(L.tip || '', 2600);
    bake(); buildLight(); buildFog(); buildVignette(); buildCones();
  }

  function bake() {
    baked = document.createElement('canvas');
    baked.width = Math.round(W * dpr); baked.height = Math.round(H * dpr);
    var b = baked.getContext('2d');
    b.setTransform(dpr, 0, 0, dpr, 0, 0);

    var bgG = b.createLinearGradient(0, 0, 0, H);
    bgG.addColorStop(0, '#0a0810'); bgG.addColorStop(0.55, '#120e18'); bgG.addColorStop(1, '#08060c');
    b.fillStyle = bgG; b.fillRect(0, 0, W, H);

    /* الستارة: قماشة بثنيات وقضيب نحاس */
    var curtH = Math.round(H * 0.30);
    var cg = b.createLinearGradient(0, 0, 0, curtH);
    cg.addColorStop(0, '#241226'); cg.addColorStop(0.55, '#1a0f1e'); cg.addColorStop(1, 'rgba(14,9,16,0)');
    b.fillStyle = cg; b.fillRect(0, 0, W, curtH);
    for (var fi = 0; fi < 9; fi++) {
      var fx = (fi + 0.5) * (W / 9);
      var fw = W / 9 * 0.55;
      var fg2 = b.createLinearGradient(fx - fw, 0, fx + fw, 0);
      fg2.addColorStop(0, 'rgba(0,0,0,0)');
      fg2.addColorStop(0.5, 'rgba(120,60,110,.16)');
      fg2.addColorStop(1, 'rgba(0,0,0,0)');
      b.fillStyle = fg2;
      b.fillRect(fx - fw, 0, fw * 2, curtH);
    }
    b.strokeStyle = 'rgba(200,160,120,.35)'; b.lineWidth = 3;
    b.beginPath(); b.moveTo(0, 8); b.lineTo(W, 8); b.stroke();
    b.fillStyle = 'rgba(200,160,120,.45)';
    b.beginPath(); b.arc(W * 0.06, 8, 4, 0, 7); b.fill();
    b.beginPath(); b.arc(W * 0.94, 8, 4, 0, 7); b.fill();

    var lampS = toScreen(L.lamp[0], L.lamp[1]);
    var y, x, p, d, lit, base;

    for (y = 0; y < N; y++) {
      for (x = 0; x < N; x++) {
        p = toScreen(x, y);
        d = Math.hypot(x - L.lamp[0], y - L.lamp[1]);
        lit = clamp(1 - d / 7, 0, 1);
        base = 26 + Math.round(lit * 46);
        b.beginPath();
        b.moveTo(p.x, p.y - TH / 2); b.lineTo(p.x + TW / 2, p.y);
        b.lineTo(p.x, p.y + TH / 2); b.lineTo(p.x - TW / 2, p.y);
        b.closePath();
        b.fillStyle = 'rgb(' + (base + 8) + ',' + (base + 2) + ',' + (base - 4) + ')';
        b.fill();
        b.strokeStyle = 'rgba(0,0,0,.28)'; b.lineWidth = 1; b.stroke();
        b.fillStyle = 'rgba(0,0,0,.16)';
        var hh = (x * 7 + y * 13) % 5;
        for (var s = 0; s < 2 + (hh % 2); s++) {
          var sx2 = p.x + ((x * 17 + y * 29 + s * 11) % 15) - 7;
          var sy2 = p.y + ((x * 13 + y * 19 + s * 7) % 9) - 4;
          b.fillRect(sx2, sy2, 2, 1);
        }
        b.strokeStyle = 'rgba(255,240,200,' + (0.03 + lit * 0.05) + ')';
        b.beginPath(); b.moveTo(p.x - TW / 4, p.y); b.lineTo(p.x + TW / 4, p.y); b.stroke();
      }
    }

    b.save();
    b.globalAlpha = 0.26; b.fillStyle = '#000';
    for (var wi = 0; wi < L.walls.length; wi++) {
      var c0 = toScreen(L.walls[wi][0], L.walls[wi][1]);
      var dirx = c0.x - lampS.x, diry = c0.y - lampS.y;
      var dl = Math.hypot(dirx, diry) || 1;
      var len = clamp(120 / dl, 0.35, 1.5);
      b.beginPath();
      b.moveTo(c0.x - TW / 2, c0.y);
      b.lineTo(c0.x + TW / 2, c0.y);
      b.lineTo(c0.x + TW / 2 + dirx * 0.42 * len, c0.y + diry * 0.42 * len + wallH * 0.45);
      b.lineTo(c0.x - TW / 2 + dirx * 0.42 * len, c0.y + diry * 0.42 * len + wallH * 0.45);
      b.closePath(); b.fill();
    }
    b.restore();

    var objs = L.walls.map(function (q) { return { x: q[0], y: q[1] }; });
    objs.sort(function (a, c) { return (a.x + a.y) - (c.x + c.y); });
    for (var oi = 0; oi < objs.length; oi++) {
      var o = objs[oi], pc = toScreen(o.x, o.y), top = pc.y - wallH;
      b.beginPath();
      b.moveTo(pc.x + TW / 2, pc.y); b.lineTo(pc.x, pc.y + TH / 2);
      b.lineTo(pc.x, pc.y + TH / 2 - wallH); b.lineTo(pc.x + TW / 2, pc.y - wallH);
      b.closePath(); b.fillStyle = '#231a24'; b.fill();
      b.beginPath();
      b.moveTo(pc.x - TW / 2, pc.y); b.lineTo(pc.x, pc.y + TH / 2);
      b.lineTo(pc.x, pc.y + TH / 2 - wallH); b.lineTo(pc.x - TW / 2, pc.y - wallH);
      b.closePath(); b.fillStyle = '#2f2430'; b.fill();
      b.beginPath();
      b.moveTo(pc.x, top - TH / 2); b.lineTo(pc.x + TW / 2, top);
      b.lineTo(pc.x, top + TH / 2); b.lineTo(pc.x - TW / 2, top);
      b.closePath(); b.fillStyle = '#3a2c3c'; b.fill();
      b.strokeStyle = 'rgba(0,0,0,.35)'; b.lineWidth = 1; b.stroke();
    }

    var mp = toScreen(L.mark[0], L.mark[1]);
    var mg = b.createRadialGradient(mp.x, mp.y, 2, mp.x, mp.y, TW);
    mg.addColorStop(0, 'rgba(255,214,120,.55)'); mg.addColorStop(1, 'rgba(255,214,120,0)');
    b.fillStyle = mg; b.beginPath(); b.arc(mp.x, mp.y, TW, 0, 7); b.fill();
    b.strokeStyle = 'rgba(255,226,160,.85)'; b.lineWidth = 2;
    b.beginPath();
    b.moveTo(mp.x, mp.y - TH / 2); b.lineTo(mp.x + TW / 2, mp.y);
    b.lineTo(mp.x, mp.y + TH / 2); b.lineTo(mp.x - TW / 2, mp.y);
    b.closePath(); b.stroke();
    b.fillStyle = 'rgba(255,226,160,.9)';
    b.beginPath(); b.arc(mp.x, mp.y - 6, 4, 0, 7); b.fill();

    /* حافة قدامية: سور حجر بيأطّر الكادر */
    var ledgeY = H - Math.round(H * 0.085);
    var lg2 = b.createLinearGradient(0, ledgeY, 0, H);
    lg2.addColorStop(0, '#181220'); lg2.addColorStop(1, '#08060c');
    b.fillStyle = lg2; b.fillRect(0, ledgeY, W, H - ledgeY);
    b.fillStyle = 'rgba(255,220,170,.12)';
    b.fillRect(0, ledgeY, W, 1.5);
    b.fillStyle = '#100c16';
    for (var bx = 6; bx < W; bx += 32) b.fillRect(bx, ledgeY - 15, 6, 16);
    b.fillStyle = 'rgba(255,220,170,.07)';
    for (bx = 6; bx < W; bx += 32) b.fillRect(bx, ledgeY - 15, 6, 1.5);

    var lp = toScreen(L.lamp[0], L.lamp[1]);
    b.strokeStyle = '#4a3a2a'; b.lineWidth = 3;
    b.beginPath(); b.moveTo(lp.x, lp.y); b.lineTo(lp.x, lp.y - 26); b.stroke();
    b.fillStyle = '#ffd98a';
    b.beginPath(); b.arc(lp.x, lp.y - 30, 5, 0, 7); b.fill();
  }

  function buildLight() {
    lightC = document.createElement('canvas');
    lightC.width = Math.round(W * dpr); lightC.height = Math.round(H * dpr);
    var g = lightC.getContext('2d');
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    var lp = toScreen(L.lamp[0], L.lamp[1]);
    var rg = g.createRadialGradient(lp.x, lp.y - 18, 6, lp.x, lp.y - 18, TW * 3.6);
    rg.addColorStop(0, 'rgba(255,226,160,.34)');
    rg.addColorStop(0.35, 'rgba(255,206,130,.16)');
    rg.addColorStop(1, 'rgba(255,200,120,0)');
    g.fillStyle = rg;
    g.beginPath(); g.arc(lp.x, lp.y - 18, TW * 3.6, 0, 7); g.fill();
  }

  function buildFog() {
    function blob(w, h, n, a) {
      var c = document.createElement('canvas');
      c.width = w; c.height = h;
      var g = c.getContext('2d');
      for (var i = 0; i < n; i++) {
        var x = Math.random() * w, y = Math.random() * h;
        var r = 40 + Math.random() * 90;
        var rg = g.createRadialGradient(x, y, 1, x, y, r);
        rg.addColorStop(0, 'rgba(180,180,205,' + a + ')');
        rg.addColorStop(1, 'rgba(180,180,205,0)');
        g.fillStyle = rg;
        g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
      }
      return c;
    }
    fog1 = blob(W + 120, H, 9, 0.10);
    fog2 = blob(W + 160, H, 7, 0.08);
  }

  function buildVignette() {
    vign = document.createElement('canvas');
    vign.width = Math.round(W * dpr); vign.height = Math.round(H * dpr);
    var g = vign.getContext('2d');
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    var rg = g.createRadialGradient(W / 2, H * 0.52, Math.min(W, H) * 0.30, W / 2, H * 0.52, Math.max(W, H) * 0.78);
    rg.addColorStop(0, 'rgba(0,0,0,0)');
    rg.addColorStop(1, 'rgba(0,0,0,.62)');
    g.fillStyle = rg; g.fillRect(0, 0, W, H);
  }

  function rayHit(sx, sy, dx, dy, maxR) {
    var step = 0.14, t = 0;
    while (t < maxR) {
      t += step;
      var tx = Math.round(sx + dx * t), ty = Math.round(sy + dy * t);
      if (!inGrid(tx, ty) || wallAt(tx, ty)) return t;
    }
    return maxR;
  }

  function buildCones() {
    cones = document.createElement('canvas');
    cones.width = Math.round(W * dpr); cones.height = Math.round(H * dpr);
    var g = cones.getContext('2d');
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    for (var i = 0; i < guards.length; i++) {
      var q = guards[i];
      var base = Math.atan2(q.dir[1], q.dir[0]);
      var half = 0.56, R = GR;
      var c0 = toScreen(q.x, q.y);
      g.beginPath();
      g.moveTo(c0.x, c0.y);
      for (var a = -half; a <= half + 0.001; a += half / 6) {
        var ang = base + a;
        var dx = Math.cos(ang), dy = Math.sin(ang);
        var hit = rayHit(q.x, q.y, dx, dy, R);
        var p = toScreen(q.x + dx * hit, q.y + dy * hit);
        g.lineTo(p.x, p.y);
      }
      g.closePath();
      var lg = g.createRadialGradient(c0.x, c0.y, 4, c0.x, c0.y, TW * R * 0.7);
      lg.addColorStop(0, 'rgba(255,214,150,.30)');
      lg.addColorStop(0.6, 'rgba(255,206,140,.16)');
      lg.addColorStop(1, 'rgba(255,200,120,.03)');
      g.fillStyle = lg; g.fill();
      g.strokeStyle = 'rgba(255,222,170,.22)'; g.lineWidth = 1; g.stroke();
    }
  }

  function unitAt(x, y) {
    for (var i = 0; i < units.length; i++) {
      if (units[i].alive && units[i].x === x && units[i].y === y) return units[i];
    }
    return null;
  }

  function litAt(x, y) {
    var d = Math.hypot(x - L.lamp[0], y - L.lamp[1]);
    if (d < LR) return true;
    for (var i = 0; i < guards.length; i++) {
      var q = guards[i];
      var vx = x - q.x, vy = y - q.y;
      var dist = Math.hypot(vx, vy);
      if (dist > GR || dist < 0.01) continue;
      var ang = Math.atan2(vy, vx), base = Math.atan2(q.dir[1], q.dir[0]);
      var df = Math.abs(((ang - base + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
      if (df > 0.56) continue;
      if (rayHit(q.x, q.y, vx / dist, vy / dist, GR) >= dist - 0.2) return true;
    }
    return false;
  }

  function spotted() {
    for (var i = 0; i < units.length; i++) {
      if (units[i].alive && litAt(units[i].x, units[i].y)) return units[i];
    }
    return null;
  }

  function guardsTurn() {
    if (turn % 2 === 0) return;   /* الحراس بيمشوا مرة كل دورين */
    for (var i = 0; i < guards.length; i++) {
      var q = guards[i];
      var target = null, bestD = 99;
      for (var j = 0; j < units.length; j++) {
        var u = units[j];
        if (!u.alive) continue;
        var d = Math.hypot(u.x - q.x, u.y - q.y);
        if (d < 2.6 && d < bestD && litAt(u.x, u.y)) { bestD = d; target = u; }
      }
      if (target) {
        var dx = target.x - q.x, dy = target.y - q.y;
        var sx = dx === 0 ? 0 : (dx > 0 ? 1 : -1);
        var sy = dy === 0 ? 0 : (dy > 0 ? 1 : -1);
        if (Math.abs(dx) >= Math.abs(dy)) { q.dir = [sx || 1, 0]; sy = 0; } else { q.dir = [0, sy || 1]; sx = 0; }
        var nx = q.x + sx, ny = q.y + sy;
        if (inGrid(nx, ny) && !wallAt(nx, ny) && !unitAt(nx, ny)) { q.x = nx; q.y = ny; }
      } else {
        var p = q.path[q.pi];
        if (q.x === p[0] && q.y === p[1]) { q.pi = (q.pi + 1) % q.path.length; p = q.path[q.pi]; }
        var sdx = p[0] - q.x === 0 ? 0 : (p[0] > q.x ? 1 : -1);
        var sdy = p[1] - q.y === 0 ? 0 : (p[1] > q.y ? 1 : -1);
        if (sdx !== 0) q.dir = [sdx, 0]; else if (sdy !== 0) q.dir = [0, sdy];
        var mx = q.x + sdx, my = q.y + sdy;
        if (inGrid(mx, my) && !wallAt(mx, my) && !unitAt(mx, my)) { q.x = mx; q.y = my; }
        else { q.pi = (q.pi + 1) % q.path.length; }
      }
    }
  }

  function afterTurn() {
    turn++;
    subEl.textContent = L.name + ' · دور ' + turn;
    var sp = spotted();
    if (sp) { finish(false); return; }
    var h = units[0];
    if (h.alive && h.x === L.mark[0] && h.y === L.mark[1]) { finish(true); return; }
    shadowUsed = false;
    btnShadow.disabled = !(sel && sel.hero);
    buildCones();
  }

  function finish(win) {
    over = true; won = win;
    endcard.classList.add('on');
    endTitle.textContent = win ? 'وصلت' : 'اتكشفت';
    endLine.textContent = win
      ? (lv < LEVELS.length - 1 ? 'الستارة اتفتحت شق تاني. جاهز للدور الجاي؟' : 'خلصت المخزن. الستارة بقت في إيدك.')
      : 'الضوء وقع عليك. جرّب تاني من غير ما تعدي قدام الفانوس.';
    endBtn.textContent = win ? (lv < LEVELS.length - 1 ? 'الدور الجاي' : 'من الأول') : 'جرّب تاني';
  }

  function moveUnit(u, x, y) {
    if (!inGrid(x, y) || wallAt(x, y) || unitAt(x, y)) return false;
    u.x = x; u.y = y;
    return true;
  }

  function shadowCandidates() {
    var h = units[0], out = [];
    for (var y = 0; y < N; y++) {
      for (var x = 0; x < N; x++) {
        if (wallAt(x, y) || unitAt(x, y)) continue;
        var d = Math.hypot(x - h.x, y - h.y);
        if (d > SR || d < 0.5) continue;
        if (litAt(x, y)) continue;
        out.push([x, y]);
      }
    }
    return out;
  }

  function drawUnit(u, time) {
    var p = toScreen(u.x, u.y);
    var lp = toScreen(L.lamp[0], L.lamp[1]);
    var dx = p.x - lp.x, dy = p.y - lp.y, dl = Math.hypot(dx, dy) || 1;
    var shLen = clamp(60 / dl, 0.5, 1.6);
    ctx.save();
    ctx.globalAlpha = 0.34; ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.moveTo(p.x - 7, p.y);
    ctx.lineTo(p.x + 7, p.y);
    ctx.lineTo(p.x + 7 + dx * 0.5 * shLen, p.y + dy * 0.5 * shLen + 4);
    ctx.lineTo(p.x - 7 + dx * 0.5 * shLen, p.y + dy * 0.5 * shLen + 4);
    ctx.closePath(); ctx.fill();
    ctx.restore();

    ctx.fillStyle = 'rgba(0,0,0,.35)';
    ctx.beginPath(); ctx.ellipse(p.x, p.y, 8, 3.6, 0, 0, 7); ctx.fill();

    var bob = u.hero ? Math.sin(time * 0.003 + u.x) * 1.2 : 0;
    var bodyY = p.y - 16 + bob;
    ctx.fillStyle = u.hero ? '#1a1424' : '#241c2c';
    ctx.beginPath();
    ctx.moveTo(p.x - 6, p.y);
    ctx.lineTo(p.x - 5, bodyY + 4);
    ctx.quadraticCurveTo(p.x, bodyY - 2, p.x + 5, bodyY + 4);
    ctx.lineTo(p.x + 6, p.y);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = u.hero ? '#2a2038' : '#31263a';
    ctx.beginPath(); ctx.arc(p.x, bodyY, 5.4, 0, 7); ctx.fill();
    ctx.fillStyle = u.hero ? '#8f7bff' : '#c9b48f';
    ctx.fillRect(p.x - 3, bodyY - 1, 2, 2);
    ctx.fillRect(p.x + 1, bodyY - 1, 2, 2);

    if (u.hero) {
      var hg = ctx.createRadialGradient(p.x, p.y - 8, 1, p.x, p.y - 8, 26);
      hg.addColorStop(0, 'rgba(130,105,255,.20)'); hg.addColorStop(1, 'rgba(130,105,255,0)');
      ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(p.x, p.y - 8, 26, 0, 7); ctx.fill();
    }
    if (sel === u) {
      ctx.strokeStyle = 'rgba(190,170,255,.9)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.ellipse(p.x, p.y + 1, 11, 5, 0, 0, 7); ctx.stroke();
    }
  }

  function drawGuard(q) {
    var p = toScreen(q.x, q.y);
    ctx.fillStyle = 'rgba(0,0,0,.35)';
    ctx.beginPath(); ctx.ellipse(p.x, p.y, 8, 3.6, 0, 0, 7); ctx.fill();
    var bodyY = p.y - 17;
    ctx.fillStyle = '#3b2b26';
    ctx.beginPath();
    ctx.moveTo(p.x - 6, p.y); ctx.lineTo(p.x - 5, bodyY + 4);
    ctx.quadraticCurveTo(p.x, bodyY - 2, p.x + 5, bodyY + 4);
    ctx.lineTo(p.x + 6, p.y); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#4a3630';
    ctx.beginPath(); ctx.arc(p.x, bodyY, 5.4, 0, 7); ctx.fill();
    var ang = Math.atan2(q.dir[1], q.dir[0]);
    var fx2 = p.x + Math.cos(ang) * 9;
    var fy2 = p.y - 12 + Math.sin(ang) * 4;
    ctx.fillStyle = '#ffd98a';
    ctx.beginPath(); ctx.arc(fx2, fy2, 3, 0, 7); ctx.fill();
    var fg = ctx.createRadialGradient(fx2, fy2, 1, fx2, fy2, 16);
    fg.addColorStop(0, 'rgba(255,214,140,.30)'); fg.addColorStop(1, 'rgba(255,214,140,0)');
    ctx.fillStyle = fg; ctx.beginPath(); ctx.arc(fx2, fy2, 16, 0, 7); ctx.fill();
  }

  function frame(time) {
    if (!t0) t0 = time;
    if (!baked) { requestAnimationFrame(frame); return; }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.drawImage(baked, 0, 0, W, H);

    var f1 = ((time * 0.008) % (W + 120)) - 120;
    var f2 = ((-time * 0.005) % (W + 160)) - 160;
    ctx.globalAlpha = 0.55; ctx.drawImage(fog1, f1, 0, W + 120, H);
    ctx.drawImage(fog1, f1 + W + 120, 0, W + 120, H);
    ctx.globalAlpha = 0.45; ctx.drawImage(fog2, f2, 0, W + 160, H);
    ctx.drawImage(fog2, f2 + W + 160, 0, W + 160, H);
    ctx.globalAlpha = 1;

    if (lightC) ctx.drawImage(lightC, 0, 0, W, H);
    if (cones) ctx.drawImage(cones, 0, 0, W, H);

    if (shadowMode) {
      for (var i = 0; i < shadowTiles.length; i++) {
        var tp = toScreen(shadowTiles[i][0], shadowTiles[i][1]);
        ctx.beginPath();
        ctx.moveTo(tp.x, tp.y - TH / 2); ctx.lineTo(tp.x + TW / 2, tp.y);
        ctx.lineTo(tp.x, tp.y + TH / 2); ctx.lineTo(tp.x - TW / 2, tp.y);
        ctx.closePath();
        ctx.fillStyle = 'rgba(140,110,255,.22)'; ctx.fill();
        ctx.strokeStyle = 'rgba(180,160,255,.55)'; ctx.lineWidth = 1; ctx.stroke();
      }
    }

    var all = [], u, q;
    for (u = 0; u < units.length; u++) if (units[u].alive) all.push({ k: 'u', o: units[u], d: units[u].x + units[u].y });
    for (q = 0; q < guards.length; q++) all.push({ k: 'q', o: guards[q], d: guards[q].x + guards[q].y });
    all.sort(function (a, b) { return a.d - b.d; });
    for (var z = 0; z < all.length; z++) {
      if (all[z].k === 'u') drawUnit(all[z].o, time); else drawGuard(all[z].o);
    }

    if (vign) ctx.drawImage(vign, 0, 0, W, H);
    requestAnimationFrame(frame);
  }

  function onTap(e) {
    var r = cv.getBoundingClientRect();
    var t = toTile(e.clientX - r.left, e.clientY - r.top);
    handleTile(t.x, t.y);
  }

  function handleTile(tx, ty) {
    if (over) return;
    var t = { x: tx, y: ty };
    if (!inGrid(t.x, t.y)) return;

    if (shadowMode) {
      for (var i = 0; i < shadowTiles.length; i++) {
        if (shadowTiles[i][0] === t.x && shadowTiles[i][1] === t.y) {
          var h = units[0];
          h.x = t.x; h.y = t.y;
          shadowMode = false; shadowUsed = true; shadowTiles = [];
          toast('انتقلت في الظل', 1200);
          guardsTurn(); afterTurn();
          return;
        }
      }
      shadowMode = false; shadowTiles = [];
      toast('الخانة دي مش في الضلمة', 1300);
      return;
    }

    var u = unitAt(t.x, t.y);
    if (u) {
      if (sel === u) {
        /* دوسة تانية على نفس الوحدة = استنى دور */
        toast('استنيت دور', 900);
        guardsTurn(); afterTurn();
        return;
      }
      sel = u;
      btnShadow.disabled = !(sel && sel.hero && !shadowUsed);
      return;
    }
    if (!sel) { toast('دوس على البطل الأول', 1100); return; }
    if (Math.abs(t.x - sel.x) + Math.abs(t.y - sel.y) !== 1) { toast('خطوة واحدة في الدور', 1200); return; }
    if (!moveUnit(sel, t.x, t.y)) { toast('مش ينفع أقف هنا', 1000); return; }
    guardsTurn(); afterTurn();
  }

  function toast(msg, ms) {
    if (!msg) return;
    toastEl.textContent = msg;
    toastEl.classList.add('on');
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { toastEl.classList.remove('on'); }, ms || 1800);
  }

  btnShadow.addEventListener('click', function () {
    if (over || shadowUsed || !units[0].alive) return;
    shadowTiles = shadowCandidates();
    if (!shadowTiles.length) { toast('مفيش ظل قريب', 1200); return; }
    shadowMode = true;
    toast('دوس على خانة في الضلمة', 1600);
  });

  endBtn.addEventListener('click', function () {
    if (won) {
      if (lv < LEVELS.length - 1) loadLevel(lv + 1);
      else loadLevel(0);
    } else {
      loadLevel(lv);
    }
  });

  document.getElementById('again').addEventListener('click', function () { loadLevel(lv); });
  document.getElementById('back').addEventListener('click', function () {
    if (history.length > 1) history.back(); else location.href = '../arcade.html';
  });

  cv.addEventListener('pointerdown', function (e) { e.preventDefault(); onTap(e); }, { passive: false });

  window.addEventListener('resize', function () { resize(); });

  loadLevel(0);
  resize();
  requestAnimationFrame(frame);

  if (/[?&]dbg=1/.test(location.search)) {
    window.__zillTry = function (lvI, tries) {
      var wins = 0, bestTurn = 999, save = lv, tt;
      for (tt = 0; tt < tries; tt++) {
        loadLevel(lvI);
        for (var t = 0; t < 60; t++) {
          if (over) { if (won) { wins++; if (turn < bestTurn) bestTurn = turn; } break; }
          var h = units[0];
          var cand = [], opts = [[1, 0], [-1, 0], [0, 1], [0, -1]], k;
          for (k = 0; k < opts.length; k++) {
            var nx = h.x + opts[k][0], ny = h.y + opts[k][1];
            if (!inGrid(nx, ny) || wallAt(nx, ny) || unitAt(nx, ny)) continue;
            if (litAt(nx, ny)) continue;
            cand.push([nx, ny]);
          }
          if (cand.length && Math.random() > 0.18) {
            var pick2 = cand[Math.floor(Math.random() * cand.length)];
            moveUnit(h, pick2[0], pick2[1]);
          } else if (!cand.length || Math.random() > 0.5) {
            var sc = shadowCandidates();
            if (!sc.length) break;
            var sp2 = sc[Math.floor(Math.random() * sc.length)];
            h.x = sp2[0]; h.y = sp2[1];
          }
          guardsTurn(); afterTurn();
        }
      }
      loadLevel(save);
      return { lv: lvI + 1, wins: wins, bestTurn: wins ? bestTurn : 0 };
    };

    window.__zillSolve = function () {
      var res = [], save = lv;
      for (var i = 0; i < LEVELS.length; i++) {
        loadLevel(i);
        var out = 'TIMEOUT', t;
        for (t = 0; t < 80; t++) {
          if (over) { out = won ? 'WIN' : 'LOSE@' + turn; break; }
          var h = units[0], best = null, bestD = 1e9;
          var opts = [[1, 0], [-1, 0], [0, 1], [0, -1]];
          for (var k = 0; k < opts.length; k++) {
            var nx = h.x + opts[k][0], ny = h.y + opts[k][1];
            if (!inGrid(nx, ny) || wallAt(nx, ny) || unitAt(nx, ny)) continue;
            if (litAt(nx, ny)) continue;
            var d = Math.hypot(nx - L.mark[0], ny - L.mark[1]);
            if (d < bestD) { bestD = d; best = [nx, ny]; }
          }
          if (!best) { out = 'STUCK@' + turn; break; }
          moveUnit(h, best[0], best[1]);
          guardsTurn(); afterTurn();
        }
        res.push(LEVELS[i].name + ':' + out);
      }
      loadLevel(save);
      return res;
    };

    window.__zill = function () {
      return { lv: lv, turn: turn, over: over, won: won, mark: L.mark, lamp: L.lamp, tap: handleTile,
        units: units.map(function (u) { return { x: u.x, y: u.y, hero: u.hero }; }),
        guards: guards.map(function (q) { return { x: q.x, y: q.y, dir: q.dir }; }),
        lit: litAt(units[0].x, units[0].y) };
    };
  }
})();
