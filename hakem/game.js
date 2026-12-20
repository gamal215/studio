/* الحاكم الميت — لعبة تكتيك أيزومترك (كود خالص، بدون مكتبات) */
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
  var btnMeasure = document.getElementById('btnMeasure');
  var btnBuild = document.getElementById('btnBuild');

  var W = 360, H = 480, dpr = 1;
  var dprCap = 2;  /* سقف كثافة البكسل: بينزل لوحده على الأجهزة البطيئة */
  var TW = 56, TH = 40;
  var N = 6;
  var ox = 0, oy = 0;
  var wallH = 30;
  var GR = 2.9;    /* مدى فانوس النبّاش */
  var MR = 1.9;    /* مدى القياس حول الحاكم */

  var LEVELS = [
    {
      name: 'المقبرة الأولى',
      walls: [[2,1],[3,1],[1,4],[2,4]],
      king: [0,5], sarco: [5,0],
      need: 3,
      robbers: [{ x: 5, y: 5, dir: [-1, 0], path: [[5,5],[5,2],[2,2],[0,2]] }],
      tip: 'دوس «قيس» وبعدين دوس على خانة جانبك'
    },
    {
      name: 'الممر',
      walls: [[1,1],[1,2],[3,3],[4,3],[2,5],[3,5]],
      king: [0,0], sarco: [5,5],
      need: 4,
      robbers: [
        { x: 5, y: 1, dir: [0, 1], path: [[5,1],[5,4],[2,4]] },
        { x: 2, y: 0, dir: [1, 0], path: [[2,0],[4,0],[4,2]] }
      ],
      tip: 'الجنود بتسدّ طريق النبّاشين'
    },
    {
      name: 'قاعة الدفن',
      walls: [[1,1],[1,2],[1,3],[4,1],[4,2],[3,4],[2,4]],
      king: [0,5], sarco: [5,0],
      need: 5,
      robbers: [
        { x: 2, y: 0, dir: [0, 1], path: [[2,0],[2,2],[5,2],[5,4]] },
        { x: 3, y: 5, dir: [0, -1], path: [[3,5],[3,3]] }
      ],
      tip: 'خلّص القياسات كلها قبل ما توصل التابوت'
    }
  ];

  var L = null, lv = 0;
  var king = null, soldiers = [], robbers = [], measured = {};
  var turn = 1, over = false, won = false;
  var measureMode = false, buildMode = false, raised = 0;
  var baked = null, cones = null, vign = null, fog1 = null, fog2 = null;
  var actx = null, muted = false, parts = [], shake = 0;
  var torches = [];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function key(x, y) { return x + ',' + y; }
  function inGrid(x, y) { return x >= 0 && y >= 0 && x < N && y < N; }
  function wallAt(x, y) { return !!L.wallMap[key(x, y)]; }
  function isSarco(x, y) { return L.sarco[0] === x && L.sarco[1] === y; }
  function measuredAt(x, y) { return !!measured[key(x, y)]; }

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
    TW = Math.round(Math.min(W / N * 0.96, H * 0.185));
    TH = Math.round(TW * 0.72);
    ox = W / 2;
    oy = Math.round(H / 2 - (N - 1) * TH / 2 + TH * 0.15);
    if (L) { bake(); buildCones(); buildVignette(); buildFog(); }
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
    king = { x: L.king[0], y: L.king[1] };
    soldiers = [];
    measured = {};
    raised = 0;
    robbers = L.robbers.map(function (q) {
      return { x: q.x, y: q.y, dir: q.dir.slice(), path: q.path.map(function (p) { return p.slice(); }), pi: 0 };
    });
    torches = [[0, 0], [5, 5]].filter(function (t) { return !wallAt(t[0], t[1]); });
    turn = 1; over = false; won = false; measureMode = false; buildMode = false;
    subEl.textContent = L.name + ' · دور ' + turn;
    endcard.classList.remove('on');
    toast(L.tip || '', 2400);
    bake(); buildCones(); buildVignette(); buildFog();
  }

  function measureCount() {
    var n = 0, k;
    for (k in measured) if (measured.hasOwnProperty(k)) n++;
    return n;
  }


  /* ---------- صوت واهتزاز ---------- */
  function audio() {
    if (muted) return null;
    if (!actx) {
      try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { actx = null; }
    }
    if (actx && actx.state === 'suspended') { try { actx.resume(); } catch (e) {} }
    return actx;
  }
  function tone(freq, dur, type, vol, slide) {
    var a = audio(); if (!a) return;
    var o = a.createOscillator(), g = a.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, a.currentTime);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, slide), a.currentTime + dur);
    g.gain.setValueAtTime(0.0001, a.currentTime);
    g.gain.exponentialRampToValueAtTime(vol || 0.16, a.currentTime + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + dur);
    o.connect(g); g.connect(a.destination);
    o.start(); o.stop(a.currentTime + dur + 0.02);
  }
  function noise(dur, vol, freq) {
    var a = audio(); if (!a) return;
    var n = Math.floor(a.sampleRate * dur), buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0);
    for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    var src = a.createBufferSource(); src.buffer = buf;
    var f = a.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = freq || 900;
    var g = a.createGain(); g.gain.value = vol || 0.12;
    src.connect(f); f.connect(g); g.connect(a.destination); src.start();
  }
  function sfx(kind) {
    if (muted) return;
    if (kind === 'measure') { tone(196, 0.16, 'sine', 0.13, 150); noise(0.09, 0.05, 700); }
    else if (kind === 'build') { tone(120, 0.22, 'triangle', 0.17, 78); noise(0.13, 0.09, 520); }
    else if (kind === 'step') { noise(0.07, 0.05, 420); }
    else if (kind === 'hit') { noise(0.20, 0.16, 320); tone(92, 0.24, 'sawtooth', 0.13, 58); }
    else if (kind === 'win') { tone(392, 0.20, 'sine', 0.14); setTimeout(function () { tone(523, 0.24, 'sine', 0.14); }, 130); setTimeout(function () { tone(659, 0.34, 'sine', 0.14); }, 270); }
    else if (kind === 'lose') { tone(160, 0.5, 'sawtooth', 0.13, 60); }
    else if (kind === 'tap') { tone(300, 0.05, 'square', 0.05, 260); }
  }
  function buzz(p) {
    if (muted) return;
    if (navigator.vibrate) { try { navigator.vibrate(p); } catch (e) {} }
  }
  function puff(x, y, n, col, spd) {
    for (var i = 0; i < n; i++) {
      var a = Math.random() * 6.283;
      var v = (spd || 1) * (0.4 + Math.random());
      parts.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 0.5, life: 22 + Math.random() * 14, max: 36, c: col || '216,190,150', r: 1.2 + Math.random() * 1.8 });
    }
  }

  /* ---------- bake ---------- */
  function bake() {
    baked = document.createElement('canvas');
    baked.width = Math.round(W * dpr); baked.height = Math.round(H * dpr);
    var b = baked.getContext('2d');
    b.setTransform(dpr, 0, 0, dpr, 0, 0);

    var bg = b.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#07060a'); bg.addColorStop(0.45, '#0d0b11'); bg.addColorStop(1, '#050409');
    b.fillStyle = bg; b.fillRect(0, 0, W, H);

    var bTop = oy - TH * 0.5;
    var bBot = oy + (N - 1) * TH + TH * 0.5;
    var wallBottom = bTop + TH * 2.1;

    /* ===== حيطة الحجر ورا اللوح ===== */
    var wg = b.createLinearGradient(0, 0, 0, wallBottom);
    wg.addColorStop(0, '#0a0809'); wg.addColorStop(0.42, '#1a1310'); wg.addColorStop(1, '#261b13');
    b.fillStyle = wg; b.fillRect(0, 0, W, wallBottom);

    var bh = Math.max(12, Math.round(H * 0.040)), bw = Math.round(bh * 2.2), rowi = 0;
    for (var yy = -bh; yy < wallBottom; yy += bh) {
      var off = (rowi % 2) ? -bw / 2 : 0;
      for (var xx = off; xx < W + bw; xx += bw) {
        var v = Math.sin(xx * 0.11 + rowi * 1.9) + Math.sin(rowi * 0.7 + xx * 0.037);
        var c = 27 + Math.round(v * 3.6);
        b.fillStyle = 'rgb(' + (c + 9) + ',' + (c + 2) + ',' + (c - 5) + ')';
        b.fillRect(xx + 1, yy + 1, bw - 2, bh - 2);
        b.fillStyle = 'rgba(255,212,160,.06)';
        b.fillRect(xx + 1, yy + 1, bw - 2, 1);
        b.fillStyle = 'rgba(0,0,0,.20)';
        b.fillRect(xx + 1, yy + bh - 2.6, bw - 2, 1.6);
      }
      rowi++;
    }
    var tg = b.createLinearGradient(0, 0, 0, wallBottom);
    tg.addColorStop(0, 'rgba(0,0,0,.80)'); tg.addColorStop(0.5, 'rgba(0,0,0,.22)'); tg.addColorStop(1, 'rgba(0,0,0,.50)');
    b.fillStyle = tg; b.fillRect(0, 0, W, wallBottom);

    /* أرضية المقبرة من تحت الحيطة لتحت */
    var fg = b.createLinearGradient(0, wallBottom, 0, H);
    fg.addColorStop(0, '#221a15'); fg.addColorStop(0.22, '#1a1411'); fg.addColorStop(1, '#080609');
    b.fillStyle = fg; b.fillRect(0, wallBottom, W, H - wallBottom);
    var ws = b.createLinearGradient(0, wallBottom, 0, wallBottom + Math.max(24, H * 0.07));
    ws.addColorStop(0, 'rgba(0,0,0,.55)'); ws.addColorStop(1, 'rgba(0,0,0,0)');
    b.fillStyle = ws; b.fillRect(0, wallBottom, W, Math.max(24, H * 0.07));

    /* ===== أقواس المقبرة ===== */
    function arch(cx, cy, aw, ah, lit) {
      var r = aw / 2;
      b.beginPath();
      b.moveTo(cx - r, cy); b.lineTo(cx - r, cy - ah + r);
      b.arc(cx, cy - ah + r, r, Math.PI, 0);
      b.lineTo(cx + r, cy); b.closePath();
      b.fillStyle = '#06050a'; b.fill();
      b.strokeStyle = 'rgba(216,170,106,.26)'; b.lineWidth = 2.2; b.stroke();
      b.beginPath();
      b.moveTo(cx - r * 0.76, cy); b.lineTo(cx - r * 0.76, cy - ah + r * 1.22);
      b.arc(cx, cy - ah + r * 1.22, r * 0.76, Math.PI, 0);
      b.lineTo(cx + r * 0.76, cy);
      b.strokeStyle = 'rgba(120,88,56,.32)'; b.lineWidth = 1.3; b.stroke();
      if (lit) {
        var ag = b.createRadialGradient(cx, cy - ah * 0.42, 2, cx, cy - ah * 0.42, aw * 0.85);
        ag.addColorStop(0, 'rgba(255,168,78,.34)'); ag.addColorStop(1, 'rgba(255,168,78,0)');
        b.fillStyle = ag; b.beginPath(); b.arc(cx, cy - ah * 0.42, aw * 0.85, 0, 7); b.fill();
        b.fillStyle = 'rgba(255,190,110,.85)';
        b.beginPath(); b.arc(cx, cy - ah * 0.22, 2.6, 0, 7); b.fill();
      }
    }
    var archH = Math.max(H * 0.22, Math.min(H * 0.34, wallBottom * 0.78));
    arch(W * 0.16, wallBottom + 4, W * 0.22, archH, false);
    arch(W * 0.84, wallBottom + 4, W * 0.22, archH, true);

    /* ===== مشاعل الحيطة ===== */
    function wallTorch(tx, ty, sc) {
      var gg = b.createRadialGradient(tx, ty, 2, tx, ty, 46 * sc);
      gg.addColorStop(0, 'rgba(255,168,74,.42)'); gg.addColorStop(0.5, 'rgba(255,140,50,.14)');
      gg.addColorStop(1, 'rgba(255,140,50,0)');
      b.fillStyle = gg; b.beginPath(); b.arc(tx, ty, 46 * sc, 0, 7); b.fill();
      b.fillStyle = '#241a12';
      b.fillRect(tx - 2 * sc, ty, 4 * sc, 14 * sc);
      b.fillStyle = '#ffcf8a';
      b.beginPath();
      b.moveTo(tx, ty - 11 * sc);
      b.quadraticCurveTo(tx + 5 * sc, ty - 2 * sc, tx, ty + 1 * sc);
      b.quadraticCurveTo(tx - 5 * sc, ty - 2 * sc, tx, ty - 11 * sc);
      b.fill();
      b.fillStyle = 'rgba(255,255,230,.9)';
      b.beginPath(); b.arc(tx, ty - 3 * sc, 1.7 * sc, 0, 7); b.fill();
    }
    var tsc = Math.max(0.7, Math.min(1.5, W / 360));
    wallTorch(W * 0.085, wallBottom - bh * 1.4, tsc);
    wallTorch(W * 0.915, wallBottom - bh * 1.4, tsc);

    /* ===== البلاط ===== */
    var y, x, p;
    for (y = 0; y < N; y++) {
      for (x = 0; x < N; x++) {
        p = toScreen(x, y);
        var near = 0;
        for (var ti = 0; ti < torches.length; ti++) {
          var dd = Math.hypot(x - torches[ti][0], y - torches[ti][1]);
          near = Math.max(near, clamp(1 - dd / 4.2, 0, 1));
        }
        var base = 30 + Math.round(near * 44);
        b.beginPath();
        b.moveTo(p.x, p.y - TH / 2); b.lineTo(p.x + TW / 2, p.y);
        b.lineTo(p.x, p.y + TH / 2); b.lineTo(p.x - TW / 2, p.y);
        b.closePath();
        b.fillStyle = 'rgb(' + (base + 12) + ',' + (base + 4) + ',' + (base - 6) + ')';
        b.fill();
        b.strokeStyle = 'rgba(0,0,0,.34)'; b.lineWidth = 1; b.stroke();

        var seed = (x * 37 + y * 91 + 13) % 100;
        var q;
        /* تراب ونقط */
        b.fillStyle = 'rgba(0,0,0,.22)';
        for (q = 0; q < 4; q++) {
          var ax = (((x * 13 + y * 29 + q * 47) % 100) / 100 - 0.5) * TW * 0.62;
          var ay = (((x * 53 + y * 17 + q * 71) % 100) / 100 - 0.5) * TH * 0.62;
          b.beginPath(); b.arc(p.x + ax, p.y + ay, 0.8 + (q % 2) * 0.8, 0, 7); b.fill();
        }
        /* شروخ */
        if (seed < 52) {
          b.strokeStyle = 'rgba(0,0,0,.45)'; b.lineWidth = 0.9;
          b.beginPath();
          b.moveTo(p.x - TW * 0.31, p.y - TH * 0.09);
          b.lineTo(p.x - TW * 0.07, p.y + TH * 0.03);
          b.lineTo(p.x + TW * 0.09, p.y - TH * 0.15);
          b.lineTo(p.x + TW * 0.31, p.y + TH * 0.05);
          b.stroke();
          if (seed < 20) {
            b.beginPath(); b.moveTo(p.x - TW * 0.07, p.y + TH * 0.03);
            b.lineTo(p.x - TW * 0.03, p.y + TH * 0.27); b.stroke();
          }
        }
        /* نقوش */
        b.strokeStyle = 'rgba(46,32,18,.34)'; b.lineWidth = 1;
        if (seed >= 52 && seed < 70) {
          b.beginPath(); b.moveTo(p.x - TW * 0.16, p.y - TH * 0.10); b.lineTo(p.x + TW * 0.16, p.y - TH * 0.10); b.stroke();
          b.beginPath(); b.moveTo(p.x, p.y - TH * 0.22); b.lineTo(p.x, p.y + TH * 0.14); b.stroke();
        } else if (seed >= 70 && seed < 80) {
          b.beginPath(); b.arc(p.x, p.y - TH * 0.04, TW * 0.11, 0, 7); b.stroke();
        }
        if (!wallAt(x, y)) {
          /* عظام */
          if (seed >= 80 && seed < 88) {
            b.strokeStyle = 'rgba(226,214,192,.42)'; b.lineWidth = 1.5;
            b.beginPath(); b.moveTo(p.x - TW * 0.20, p.y + TH * 0.06);
            b.quadraticCurveTo(p.x - TW * 0.06, p.y - TH * 0.16, p.x + TW * 0.08, p.y + TH * 0.02); b.stroke();
            b.beginPath(); b.moveTo(p.x + TW * 0.02, p.y - TH * 0.02);
            b.lineTo(p.x + TW * 0.18, p.y + TH * 0.10); b.stroke();
            b.beginPath(); b.arc(p.x - TW * 0.21, p.y + TH * 0.07, 1.6, 0, 7); b.stroke();
            b.beginPath(); b.arc(p.x + TW * 0.19, p.y + TH * 0.11, 1.6, 0, 7); b.stroke();
          }
          /* شمعة صغيرة */
          if (seed >= 88) {
            var cx2 = p.x + TW * 0.10, cy2 = p.y - TH * 0.02;
            var cg = b.createRadialGradient(cx2, cy2 - 5, 1, cx2, cy2 - 5, 17);
            cg.addColorStop(0, 'rgba(255,176,86,.34)'); cg.addColorStop(1, 'rgba(255,176,86,0)');
            b.fillStyle = cg; b.beginPath(); b.arc(cx2, cy2 - 5, 17, 0, 7); b.fill();
            b.fillStyle = '#cdbfa4'; b.fillRect(cx2 - 1.4, cy2 - 5, 2.8, 5);
            b.fillStyle = '#ffd79a';
            b.beginPath(); b.ellipse(cx2, cy2 - 7, 1.5, 2.6, 0, 0, 7); b.fill();
          }
        }
      }
    }

    /* ظلال الحيطة */
    b.save(); b.globalAlpha = 0.30; b.fillStyle = '#000';
    for (var wi = 0; wi < L.walls.length; wi++) {
      var c0 = toScreen(L.walls[wi][0], L.walls[wi][1]);
      b.beginPath();
      b.moveTo(c0.x - TW / 2, c0.y); b.lineTo(c0.x + TW / 2, c0.y);
      b.lineTo(c0.x + TW / 2 + 22, c0.y + 30); b.lineTo(c0.x - TW / 2 + 22, c0.y + 30);
      b.closePath(); b.fill();
    }
    b.restore();

    /* الحيطة */
    var objs = L.walls.map(function (q2) { return { x: q2[0], y: q2[1] }; });
    objs.sort(function (a, c) { return (a.x + a.y) - (c.x + c.y); });
    for (var oi = 0; oi < objs.length; oi++) {
      var o = objs[oi], pc = toScreen(o.x, o.y), top = pc.y - wallH;
      b.beginPath();
      b.moveTo(pc.x + TW / 2, pc.y); b.lineTo(pc.x, pc.y + TH / 2);
      b.lineTo(pc.x, pc.y + TH / 2 - wallH); b.lineTo(pc.x + TW / 2, pc.y - wallH);
      b.closePath(); b.fillStyle = '#241c14'; b.fill();
      b.beginPath();
      b.moveTo(pc.x - TW / 2, pc.y); b.lineTo(pc.x, pc.y + TH / 2);
      b.lineTo(pc.x, pc.y + TH / 2 - wallH); b.lineTo(pc.x - TW / 2, pc.y - wallH);
      b.closePath(); b.fillStyle = '#332617'; b.fill();
      b.beginPath();
      b.moveTo(pc.x, top - TH / 2); b.lineTo(pc.x + TW / 2, top);
      b.lineTo(pc.x, top + TH / 2); b.lineTo(pc.x - TW / 2, top);
      b.closePath(); b.fillStyle = '#4a3722'; b.fill();
      b.strokeStyle = 'rgba(0,0,0,.35)'; b.lineWidth = 1; b.stroke();
    }

    /* التابوت */
    var sp = toScreen(L.sarco[0], L.sarco[1]);
    b.fillStyle = 'rgba(0,0,0,.45)';
    b.beginPath(); b.ellipse(sp.x, sp.y + 2, TW * 0.42, TH * 0.30, 0, 0, 7); b.fill();
    b.beginPath();
    b.moveTo(sp.x, sp.y - TH * 0.62); b.lineTo(sp.x + TW * 0.30, sp.y - TH * 0.16);
    b.lineTo(sp.x, sp.y + TH * 0.28); b.lineTo(sp.x - TW * 0.30, sp.y - TH * 0.16);
    b.closePath();
    b.fillStyle = '#6b5330'; b.fill();
    b.strokeStyle = 'rgba(230,190,110,.55)'; b.lineWidth = 1.6; b.stroke();
    b.fillStyle = 'rgba(240,200,110,.85)';
    b.beginPath(); b.arc(sp.x, sp.y - TH * 0.20, 4.4, 0, 7); b.fill();
    b.fillStyle = 'rgba(30,20,10,.85)';
    b.fillRect(sp.x - 3, sp.y - TH * 0.22, 1.8, 1.8);
    b.fillRect(sp.x + 1.2, sp.y - TH * 0.22, 1.8, 1.8);
    var sg = b.createRadialGradient(sp.x, sp.y - TH * 0.18, 2, sp.x, sp.y - TH * 0.18, TW * 0.8);
    sg.addColorStop(0, 'rgba(255,210,130,.30)'); sg.addColorStop(1, 'rgba(255,210,130,0)');
    b.fillStyle = sg; b.beginPath(); b.arc(sp.x, sp.y - TH * 0.18, TW * 0.8, 0, 7); b.fill();

    /* المشاعل على اللوح */
    for (var ti2 = 0; ti2 < torches.length; ti2++) {
      var tp = toScreen(torches[ti2][0], torches[ti2][1]);
      b.strokeStyle = '#3a2a18'; b.lineWidth = 3;
      b.beginPath(); b.moveTo(tp.x - 10, tp.y); b.lineTo(tp.x - 10, tp.y - 26); b.stroke();
      b.fillStyle = '#ffb457';
      b.beginPath(); b.arc(tp.x - 10, tp.y - 30, 4.5, 0, 7); b.fill();
    }

    /* ===== الأرض قدام اللوح (تحت) ===== */
    var fy = bBot + TH * 0.35;
    /* بلاط الأرض القدامية */
    var fh = Math.max(10, Math.round(H * 0.032)), fw = Math.round(fh * 2.6), frow = 0;
    for (var fy2 = fy; fy2 < H + fh; fy2 += fh) {
      var foff = (frow % 2) ? -fw / 2 : 0;
      for (var fx2 = foff; fx2 < W + fw; fx2 += fw) {
        var fv = Math.sin(fx2 * 0.09 + frow * 2.1) + Math.sin(frow * 1.1 + fx2 * 0.04);
        var fc = 22 + Math.round(fv * 2.6);
        b.fillStyle = 'rgb(' + (fc + 7) + ',' + (fc + 1) + ',' + (fc - 4) + ')';
        b.fillRect(fx2 + 1, fy2 + 1, fw - 2, fh - 2);
      }
      frow++;
    }
    var fsh = b.createLinearGradient(0, fy, 0, H);
    fsh.addColorStop(0, 'rgba(0,0,0,.55)'); fsh.addColorStop(0.35, 'rgba(0,0,0,.15)'); fsh.addColorStop(1, 'rgba(0,0,0,.62)');
    b.fillStyle = fsh; b.fillRect(0, fy, W, H - fy);
    /* حتت مكسّرة وشمع على الأرض */
    var rub = [[0.12, 0.42, 1], [0.30, 0.72, 0.7], [0.55, 0.30, 0.9], [0.72, 0.66, 1.1], [0.88, 0.38, 0.8], [0.20, 0.86, 0.6], [0.64, 0.90, 0.75]];
    for (var ri = 0; ri < rub.length; ri++) {
      var rx = W * rub[ri][0], ry = fy + (H - fy) * rub[ri][1], rs = rub[ri][2] * Math.max(0.7, W / 360) * 3.2;
      b.fillStyle = '#2a211a';
      b.beginPath();
      b.moveTo(rx - rs, ry + rs * 0.5); b.lineTo(rx - rs * 0.5, ry - rs * 0.6);
      b.lineTo(rx + rs * 0.7, ry - rs * 0.3); b.lineTo(rx + rs, ry + rs * 0.5);
      b.closePath(); b.fill();
      b.fillStyle = 'rgba(255,205,150,.07)';
      b.fillRect(rx - rs * 0.5, ry - rs * 0.6, rs * 1.2, 1.2);
    }
    var cand = [[0.24, 0.20], [0.78, 0.24]];
    for (var ci = 0; ci < cand.length; ci++) {
      var kx = W * cand[ci][0], ky = fy + (H - fy) * cand[ci][1];
      var kg = b.createRadialGradient(kx, ky - 10, 2, kx, ky - 10, 52);
      kg.addColorStop(0, 'rgba(255,172,84,.30)'); kg.addColorStop(1, 'rgba(255,172,84,0)');
      b.fillStyle = kg; b.beginPath(); b.arc(kx, ky - 10, 52, 0, 7); b.fill();
      b.fillStyle = '#d8c9ab'; b.fillRect(kx - 2.6, ky - 12, 5.2, 13);
      b.fillStyle = 'rgba(0,0,0,.35)'; b.fillRect(kx - 2.6, ky + 1, 5.2, 2);
      b.fillStyle = '#ffd79a';
      b.beginPath(); b.ellipse(kx, ky - 15, 2.4, 4.4, 0, 0, 7); b.fill();
      b.fillStyle = 'rgba(255,255,235,.9)';
      b.beginPath(); b.arc(kx, ky - 13, 1.3, 0, 7); b.fill();
    }

    /* أعمدة مكسّرة على الأرض */
    var cols = [[0.10, 0.84, 1.15], [0.90, 0.80, 0.95]];
    for (var ki = 0; ki < cols.length; ki++) {
      var kx2 = W * cols[ki][0], ky2 = fy + (H - fy) * cols[ki][1], ks = cols[ki][2] * Math.max(0.8, W / 360);
      var ch = 40 * ks, cw2 = 19 * ks;
      var cgr = b.createLinearGradient(kx2 - cw2, 0, kx2 + cw2, 0);
      cgr.addColorStop(0, '#100c0b'); cgr.addColorStop(0.45, '#2c231b'); cgr.addColorStop(1, '#0d0a09');
      b.fillStyle = cgr;
      b.beginPath();
      b.moveTo(kx2 - cw2, ky2 + ch * 0.12);
      b.lineTo(kx2 - cw2, ky2 - ch);
      b.lineTo(kx2 + cw2, ky2 - ch);
      b.lineTo(kx2 + cw2, ky2 + ch * 0.12);
      b.ellipse(kx2, ky2 + ch * 0.12, cw2, cw2 * 0.42, 0, 0, Math.PI);
      b.closePath(); b.fill();
      b.fillStyle = '#3a2e23';
      b.beginPath(); b.ellipse(kx2, ky2 - ch, cw2, cw2 * 0.42, 0, 0, 7); b.fill();
      b.strokeStyle = 'rgba(255,200,140,.10)'; b.lineWidth = 1;
      for (var li = 1; li < 4; li++) {
        b.beginPath(); b.moveTo(kx2 - cw2, ky2 - ch + li * ch * 0.26);
        b.lineTo(kx2 + cw2, ky2 - ch + li * ch * 0.26); b.stroke();
      }
    }
    /* حصى صغير */
    b.fillStyle = 'rgba(0,0,0,.45)';
    for (var pi = 0; pi < 26; pi++) {
      var px2 = (Math.sin(pi * 12.9898) * 43758.5453 % 1 + 1) % 1 * W;
      var py2 = fy + ((Math.sin(pi * 78.233) * 12543.123 % 1 + 1) % 1) * (H - fy);
      b.beginPath(); b.ellipse(px2, py2, 2 + (pi % 3), 1.2 + (pi % 2) * 0.6, 0, 0, 7); b.fill();
    }

    /* حافة قدامية */
    var ledgeY = H - Math.round(H * 0.055);
    var lg2 = b.createLinearGradient(0, ledgeY, 0, H);
    lg2.addColorStop(0, '#171018'); lg2.addColorStop(1, '#07050a');
    b.fillStyle = lg2; b.fillRect(0, ledgeY, W, H - ledgeY);
    b.fillStyle = 'rgba(255,205,140,.12)'; b.fillRect(0, ledgeY, W, 1.5);
  }

  function buildVignette() {
    vign = document.createElement('canvas');
    vign.width = Math.round(W * dpr); vign.height = Math.round(H * dpr);
    var g = vign.getContext('2d');
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    var rg = g.createRadialGradient(W / 2, H * 0.5, Math.min(W, H) * 0.28, W / 2, H * 0.5, Math.max(W, H) * 0.76);
    rg.addColorStop(0, 'rgba(0,0,0,0)'); rg.addColorStop(1, 'rgba(0,0,0,.66)');
    g.fillStyle = rg; g.fillRect(0, 0, W, H);
  }

  function buildFog() {
    function blob(w, h, n, a) {
      var c = document.createElement('canvas');
      c.width = w; c.height = h;
      var g = c.getContext('2d');
      for (var i = 0; i < n; i++) {
        var x = Math.random() * w, y = Math.random() * h;
        var r = 45 + Math.random() * 95;
        var rg = g.createRadialGradient(x, y, 1, x, y, r);
        rg.addColorStop(0, 'rgba(190,170,150,' + a + ')');
        rg.addColorStop(1, 'rgba(190,170,150,0)');
        g.fillStyle = rg; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
      }
      return c;
    }
    fog1 = blob(W + 120, H, 8, 0.09);
    fog2 = blob(W + 160, H, 6, 0.07);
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
    for (var i = 0; i < robbers.length; i++) {
      var q = robbers[i];
      var base = Math.atan2(q.dir[1], q.dir[0]);
      var half = 0.56;
      var c0 = toScreen(q.x, q.y);
      g.beginPath();
      g.moveTo(c0.x, c0.y);
      for (var a = -half; a <= half + 0.001; a += half / 6) {
        var ang = base + a;
        var dx = Math.cos(ang), dy = Math.sin(ang);
        var hit = rayHit(q.x, q.y, dx, dy, GR);
        var p = toScreen(q.x + dx * hit, q.y + dy * hit);
        g.lineTo(p.x, p.y);
      }
      g.closePath();
      var lg = g.createRadialGradient(c0.x, c0.y, 4, c0.x, c0.y, TW * GR * 0.7);
      lg.addColorStop(0, 'rgba(255,200,120,.30)');
      lg.addColorStop(0.6, 'rgba(255,190,110,.15)');
      lg.addColorStop(1, 'rgba(255,190,110,.03)');
      g.fillStyle = lg; g.fill();
      g.strokeStyle = 'rgba(255,210,150,.20)'; g.lineWidth = 1; g.stroke();
    }
  }

  function soldierAt(x, y) {
    for (var i = 0; i < soldiers.length; i++) if (soldiers[i].x === x && soldiers[i].y === y) return soldiers[i];
    return null;
  }
  function robberAt(x, y) {
    for (var i = 0; i < robbers.length; i++) if (robbers[i].x === x && robbers[i].y === y) return robbers[i];
    return null;
  }

  function seen(x, y) {
    for (var i = 0; i < robbers.length; i++) {
      var q = robbers[i];
      var vx = x - q.x, vy = y - q.y;
      var dist = Math.hypot(vx, vy);
      if (dist > GR || dist < 0.01) continue;
      var ang = Math.atan2(vy, vx), base = Math.atan2(q.dir[1], q.dir[0]);
      var df = Math.abs(((ang - base + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
      if (df > 0.56) continue;
      if (rayHit(q.x, q.y, vx / dist, vy / dist, GR) >= dist - 0.2) return q;
    }
    return null;
  }

  function robbersTurn() {
    if (turn % 2 === 0) return;
    for (var i = 0; i < robbers.length; i++) {
      var q = robbers[i];
      var tx = L.sarco[0], ty = L.sarco[1];
      if (seen(king.x, king.y)) { tx = king.x; ty = king.y; }
      var dx = tx - q.x, dy = ty - q.y;
      var sx = dx === 0 ? 0 : (dx > 0 ? 1 : -1);
      var sy = dy === 0 ? 0 : (dy > 0 ? 1 : -1);
      if (Math.abs(dx) >= Math.abs(dy)) sy = 0; else sx = 0;
      if (sx !== 0) q.dir = [sx, 0]; else if (sy !== 0) q.dir = [0, sy];
      var nx = q.x + sx, ny = q.y + sy;
      var s = soldierAt(nx, ny);
      if (s) { /* الجندي بيدافع ويموت */
        var dp = toScreen(nx, ny);
        puff(dp.x, dp.y - 4, 18, '210,90,70', 1.7);
        soldiers.splice(soldiers.indexOf(s), 1);
        sfx('hit'); buzz([22, 34, 22]); shake = 7;
        toast('جندي وقع في الطريق', 1100);
        continue;
      }
      if (inGrid(nx, ny) && !wallAt(nx, ny)) { q.x = nx; q.y = ny; }
      if (q.x === king.x && q.y === king.y) { finish(false, 'النبّاش وصلك'); return; }
    }
  }

  function afterTurn() {
    turn++;
    subEl.textContent = L.name + ' · دور ' + turn;
    if (seen(king.x, king.y)) { finish(false, 'الفانوس وقع عليك'); return; }
    if (measureCount() >= L.need && isSarco(king.x, king.y)) { finish(true); return; }
    measureMode = false; buildMode = false;
    buildCones();
  }

  function finish(win, why) {
    over = true; won = win;
    if (win) { sfx('win'); buzz([30, 50, 30, 50, 90]); }
    else { sfx('lose'); buzz(140); shake = 11; }
    endcard.classList.add('on');
    endTitle.textContent = win ? 'الطقس كمل' : 'النبّاشين دخلوا';
    endLine.textContent = win
      ? (lv < LEVELS.length - 1 ? 'المقبرة اتقاست وجيشك بقى أكبر. الدور الجاي؟' : 'خلصت قاعة الدفن. الحاكم بقى ليه جيش.')
      : (why || 'خد بالك من فوانيس النبّاشين.');
    endBtn.textContent = win ? (lv < LEVELS.length - 1 ? 'المقبرة الجاية' : 'من الأول') : 'جرّب تاني';
  }

  function handleTile(tx, ty) {
    if (over) return;
    if (!inGrid(tx, ty)) return;

    if (measureMode) {
      var d = Math.abs(tx - king.x) + Math.abs(ty - king.y);
      if (d !== 1) { toast('القياس على خانة جانبك', 1200); measureMode = false; return; }
      if (wallAt(tx, ty) || isSarco(tx, ty) || measuredAt(tx, ty)) { toast('الخانة دي مش تتقاس', 1200); measureMode = false; return; }
      measured[key(tx, ty)] = 1;
      measureMode = false;
      var mp = toScreen(tx, ty);
      puff(mp.x, mp.y, 10, '235,205,150', 1.1);
      sfx('measure'); buzz(12);
      toast('اتقاست · ' + measureCount() + ' من ' + L.need, 1200);
      robbersTurn(); afterTurn();
      return;
    }

    /* رفع جندي — بوضع «ابني» بس، عشان الحاكم يقدر يمشي على خاناته المقاسة */
    if (buildMode) {
      buildMode = false;
      if (!measuredAt(tx, ty)) { toast('ابني على خانة مقاسة', 1300); return; }
      if (soldierAt(tx, ty) || (tx === king.x && ty === king.y)) { toast('الخانة مشغولة', 1100); return; }
      soldiers.push({ x: tx, y: ty });
      var bp = toScreen(tx, ty);
      puff(bp.x, bp.y - 6, 16, '226,196,150', 1.5);
      sfx('build'); buzz(20);
      toast('جندي قام', 1000);
      robbersTurn(); afterTurn();
      return;
    }

    /* حركة الحاكم */
    var dd = Math.abs(tx - king.x) + Math.abs(ty - king.y);
    if (dd !== 1) { toast('خطوة واحدة في الدور', 1100); return; }
    if (wallAt(tx, ty) || soldierAt(tx, ty)) { toast('مش ينفع أقف هنا', 1000); return; }
    var kp0 = toScreen(king.x, king.y);
    puff(kp0.x, kp0.y, 5, '180,160,200', 0.7);
    sfx('step'); buzz(8);
    king.x = tx; king.y = ty;
    robbersTurn(); afterTurn();
  }

  function onTap(e) {
    var r = cv.getBoundingClientRect();
    var t = toTile(e.clientX - r.left, e.clientY - r.top);
    handleTile(t.x, t.y);
  }

  function toast(msg, ms) {
    if (!msg) return;
    toastEl.textContent = msg;
    toastEl.classList.add('on');
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { toastEl.classList.remove('on'); }, ms || 1600);
  }

  /* ---------- الرسم ---------- */
  function drawKing(time) {
    var p = toScreen(king.x, king.y);
    ctx.fillStyle = 'rgba(0,0,0,.42)';
    ctx.beginPath(); ctx.ellipse(p.x, p.y, 9, 4, 0, 0, 7); ctx.fill();
    var bob = Math.sin(time * 0.0026) * 1.3;
    var by = p.y - 18 + bob;
    /* عباءة */
    ctx.fillStyle = '#191325';
    ctx.beginPath();
    ctx.moveTo(p.x - 7, p.y); ctx.lineTo(p.x - 6, by + 4);
    ctx.quadraticCurveTo(p.x, by - 2, p.x + 6, by + 4);
    ctx.lineTo(p.x + 7, p.y); ctx.closePath(); ctx.fill();
    /* راس */
    ctx.fillStyle = '#2a2140';
    ctx.beginPath(); ctx.arc(p.x, by, 5.6, 0, 7); ctx.fill();
    /* تاج */
    ctx.fillStyle = 'rgba(240,196,110,.92)';
    ctx.beginPath();
    ctx.moveTo(p.x - 6, by - 4); ctx.lineTo(p.x - 3, by - 9);
    ctx.lineTo(p.x, by - 5); ctx.lineTo(p.x + 3, by - 9);
    ctx.lineTo(p.x + 6, by - 4); ctx.closePath(); ctx.fill();
    /* عيون */
    ctx.fillStyle = '#9d7bff';
    ctx.fillRect(p.x - 3.2, by - 1, 2.2, 2.2);
    ctx.fillRect(p.x + 1, by - 1, 2.2, 2.2);
    var hg = ctx.createRadialGradient(p.x, p.y - 8, 1, p.x, p.y - 8, 28);
    hg.addColorStop(0, 'rgba(150,120,255,.18)'); hg.addColorStop(1, 'rgba(150,120,255,0)');
    ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(p.x, p.y - 8, 28, 0, 7); ctx.fill();
  }

  function drawSoldier(s) {
    var p = toScreen(s.x, s.y);
    ctx.fillStyle = 'rgba(0,0,0,.36)';
    ctx.beginPath(); ctx.ellipse(p.x, p.y, 7, 3.2, 0, 0, 7); ctx.fill();
    var by = p.y - 14;
    ctx.fillStyle = '#3a3020';
    ctx.beginPath();
    ctx.moveTo(p.x - 5, p.y); ctx.lineTo(p.x - 4, by + 3);
    ctx.lineTo(p.x + 4, by + 3); ctx.lineTo(p.x + 5, p.y);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#4a3d28';
    ctx.beginPath(); ctx.arc(p.x, by, 4.4, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(200,160,90,.85)';
    ctx.fillRect(p.x - 2.5, by - 1, 1.8, 1.8);
    ctx.fillRect(p.x + 0.8, by - 1, 1.8, 1.8);
  }

  function drawRobber(q) {
    var p = toScreen(q.x, q.y);
    ctx.fillStyle = 'rgba(0,0,0,.36)';
    ctx.beginPath(); ctx.ellipse(p.x, p.y, 8, 3.6, 0, 0, 7); ctx.fill();
    var by = p.y - 17;
    ctx.fillStyle = '#4a3524';
    ctx.beginPath();
    ctx.moveTo(p.x - 6, p.y); ctx.lineTo(p.x - 5, by + 4);
    ctx.quadraticCurveTo(p.x, by - 2, p.x + 5, by + 4);
    ctx.lineTo(p.x + 6, p.y); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#5b422c';
    ctx.beginPath(); ctx.arc(p.x, by, 5.2, 0, 7); ctx.fill();
    var ang = Math.atan2(q.dir[1], q.dir[0]);
    var fx = p.x + Math.cos(ang) * 9, fy = p.y - 12 + Math.sin(ang) * 4;
    ctx.fillStyle = '#ffcf87';
    ctx.beginPath(); ctx.arc(fx, fy, 3, 0, 7); ctx.fill();
    var fg = ctx.createRadialGradient(fx, fy, 1, fx, fy, 18);
    fg.addColorStop(0, 'rgba(255,200,130,.34)'); fg.addColorStop(1, 'rgba(255,200,130,0)');
    ctx.fillStyle = fg; ctx.beginPath(); ctx.arc(fx, fy, 18, 0, 7); ctx.fill();
  }

  function frame(time) {
    if (!baked) { requestAnimationFrame(frame); return; }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#08070c'; ctx.fillRect(0, 0, W, H);
    if (shake > 0.2) {
      ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
      shake *= 0.86;
    } else { shake = 0; }
    ctx.drawImage(baked, 0, 0, W, H);

    var f1 = ((time * 0.007) % (W + 120)) - 120;
    var f2 = ((-time * 0.0045) % (W + 160)) - 160;
    ctx.globalAlpha = 0.5; ctx.drawImage(fog1, f1, 0, W + 120, H);
    ctx.drawImage(fog1, f1 + W + 120, 0, W + 120, H);
    ctx.globalAlpha = 0.4; ctx.drawImage(fog2, f2, 0, W + 160, H);
    ctx.drawImage(fog2, f2 + W + 160, 0, W + 160, H);
    ctx.globalAlpha = 1;

    /* توهج المشاعل */
    for (var ti = 0; ti < torches.length; ti++) {
      var tp = toScreen(torches[ti][0], torches[ti][1]);
      var fl = 0.22 + Math.sin(time * 0.006 + ti) * 0.06;
      var rg = ctx.createRadialGradient(tp.x - 10, tp.y - 30, 3, tp.x - 10, tp.y - 30, TW * 1.7);
      rg.addColorStop(0, 'rgba(255,190,110,' + fl + ')');
      rg.addColorStop(1, 'rgba(255,170,90,0)');
      ctx.fillStyle = rg;
      ctx.beginPath(); ctx.arc(tp.x - 10, tp.y - 30, TW * 1.7, 0, 7); ctx.fill();
    }

    if (cones) ctx.drawImage(cones, 0, 0, W, H);

    /* الخانات المقاسة */
    for (var k in measured) {
      if (!measured.hasOwnProperty(k)) continue;
      var xy = k.split(','), mp = toScreen(+xy[0], +xy[1]);
      ctx.beginPath();
      ctx.moveTo(mp.x, mp.y - TH / 2); ctx.lineTo(mp.x + TW / 2, mp.y);
      ctx.lineTo(mp.x, mp.y + TH / 2); ctx.lineTo(mp.x - TW / 2, mp.y);
      ctx.closePath();
      ctx.fillStyle = 'rgba(220,170,90,.13)'; ctx.fill();
      ctx.strokeStyle = 'rgba(240,200,120,.55)'; ctx.lineWidth = 1.2; ctx.stroke();
    }

    /* خانة القياس المتاحة */
    if (measureMode) {
      var nb = [[1, 0], [-1, 0], [0, 1], [0, -1]];
      for (var ni = 0; ni < nb.length; ni++) {
        var nx2 = king.x + nb[ni][0], ny2 = king.y + nb[ni][1];
        if (!inGrid(nx2, ny2) || wallAt(nx2, ny2) || measuredAt(nx2, ny2) || isSarco(nx2, ny2)) continue;
        var np = toScreen(nx2, ny2);
        ctx.beginPath();
        ctx.moveTo(np.x, np.y - TH / 2); ctx.lineTo(np.x + TW / 2, np.y);
        ctx.lineTo(np.x, np.y + TH / 2); ctx.lineTo(np.x - TW / 2, np.y);
        ctx.closePath();
        ctx.fillStyle = 'rgba(240,190,110,.20)'; ctx.fill();
        ctx.strokeStyle = 'rgba(255,220,150,.75)'; ctx.lineWidth = 1.4; ctx.stroke();
      }
    }

    var all = [];
    for (var si = 0; si < soldiers.length; si++) all.push({ k: 's', o: soldiers[si], d: soldiers[si].x + soldiers[si].y });
    for (var ri = 0; ri < robbers.length; ri++) all.push({ k: 'r', o: robbers[ri], d: robbers[ri].x + robbers[ri].y });
    all.push({ k: 'k', o: king, d: king.x + king.y });
    all.sort(function (a, b) { return a.d - b.d; });
    for (var z = 0; z < all.length; z++) {
      if (all[z].k === 'k') drawKing(time);
      else if (all[z].k === 's') drawSoldier(all[z].o);
      else drawRobber(all[z].o);
    }

    /* شظايا وتراب */
    if (parts.length) {
      for (var pi2 = parts.length - 1; pi2 >= 0; pi2--) {
        var q2 = parts[pi2];
        q2.x += q2.vx; q2.y += q2.vy; q2.vy += 0.16; q2.vx *= 0.985; q2.life--;
        if (q2.life <= 0) { parts.splice(pi2, 1); continue; }
        ctx.globalAlpha = Math.max(0, q2.life / q2.max);
        ctx.fillStyle = 'rgba(' + q2.c + ',.85)';
        ctx.beginPath(); ctx.arc(q2.x, q2.y, q2.r, 0, 7); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    if (vign) ctx.drawImage(vign, 0, 0, W, H);
    requestAnimationFrame(frame);
  }

  window.__hakemState = function () {
    var r = cv.getBoundingClientRect();
    return { king: [king.x, king.y], tw: TW, th: TH, ox: ox, oy: oy, top: r.top, left: r.left, turn: turn, over: over, parts: parts.length };
  };

  var sndEl = document.getElementById('snd');
  if (sndEl) sndEl.addEventListener('click', function () {
    muted = !muted;
    sndEl.textContent = muted ? '\uD83D\uDD07' : '\uD83D\uDD0A';
    sndEl.setAttribute('aria-label', muted ? 'تشغيل الصوت' : 'كتم الصوت');
    if (!muted) { sfx('tap'); buzz(10); }
  });

  btnMeasure.addEventListener('click', function () {
    if (over) return;
    measureMode = !measureMode;
    buildMode = false;
    if (measureMode) toast('دوس على خانة جانبك تقيسها', 1500);
  });

  btnBuild.addEventListener('click', function () {
    if (over) return;
    buildMode = !buildMode;
    measureMode = false;
    if (buildMode) toast('دوس على خانة مقاسة ترفع جندي', 1500);
  });

  endBtn.addEventListener('click', function () {
    if (won) { loadLevel(lv < LEVELS.length - 1 ? lv + 1 : 0); }
    else { loadLevel(lv); }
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
    window.__hakem = function () {
      return { lv: lv, turn: turn, over: over, won: won, need: L.need, got: measureCount(),
        king: { x: king.x, y: king.y }, sarco: L.sarco,
        soldiers: soldiers.map(function (s) { return { x: s.x, y: s.y }; }),
        robbers: robbers.map(function (q) { return { x: q.x, y: q.y, dir: q.dir }; }),
        tap: handleTile, measure: function () { measureMode = true; }, build: function () { buildMode = true; } };
    };
    window.__hakemTrace = function (lvI) {
      loadLevel(lvI);
      var log = [];
      for (var s = 0; s < 20; s++) {
        log.push({ t: turn, k: [king.x, king.y], got: measureCount(), over: over, won: won,
          rob: robbers.map(function (q) { return [q.x, q.y, q.dir.join('')]; }) });
        if (over) break;
        var opts = [[1, 0], [-1, 0], [0, 1], [0, -1]], i, nx, ny, mt = null;
        if (measureCount() < L.need) {
          for (i = 0; i < opts.length; i++) {
            nx = king.x + opts[i][0]; ny = king.y + opts[i][1];
            if (!inGrid(nx, ny) || wallAt(nx, ny) || measuredAt(nx, ny) || isSarco(nx, ny)) continue;
            if (seen(nx, ny)) continue;
            mt = [nx, ny]; break;
          }
          if (mt) { measureMode = true; handleTile(mt[0], mt[1]); continue; }
          log.push('no measure target'); break;
        }
        break;
      }
      return log;
    };

    window.__hakemTry = function (lvI, tries) {
      function step(x, y, tx, ty, avoidSeen) {
        var prev = {}, qq = [[x, y]], seenQ = {};
        seenQ[key(x, y)] = 1;
        while (qq.length) {
          var cur = qq.shift();
          if (cur[0] === tx && cur[1] === ty) {
            var path = [], c = cur;
            while (c) { path.push(c); c = prev[key(c[0], c[1])]; }
            path.reverse();
            return path.length > 1 ? path[1] : null;
          }
          var nb = [[1, 0], [-1, 0], [0, 1], [0, -1]];
          for (var i = 0; i < nb.length; i++) {
            var nx = cur[0] + nb[i][0], ny = cur[1] + nb[i][1];
            if (!inGrid(nx, ny) || wallAt(nx, ny) || soldierAt(nx, ny) || seenQ[key(nx, ny)]) continue;
            if (avoidSeen && !(nx === tx && ny === ty) && seen(nx, ny)) continue;
            seenQ[key(nx, ny)] = 1;
            prev[key(nx, ny)] = cur;
            qq.push([nx, ny]);
          }
        }
        return null;
      }

      var wins = 0, best = 999, save = lv, tt, s, i, nx, ny, opts = [[1, 0], [-1, 0], [0, 1], [0, -1]];
      for (tt = 0; tt < tries; tt++) {
        loadLevel(lvI);
        for (s = 0; s < 90; s++) {
          if (over) { if (won) { wins++; if (turn < best) best = turn; } break; }
          if (measureCount() < L.need) {
            var mt = null;
            for (i = 0; i < opts.length; i++) {
              nx = king.x + opts[i][0]; ny = king.y + opts[i][1];
              if (!inGrid(nx, ny) || wallAt(nx, ny) || measuredAt(nx, ny) || isSarco(nx, ny)) continue;
              if (seen(nx, ny)) continue;
              mt = [nx, ny]; break;
            }
            if (mt) { measureMode = true; handleTile(mt[0], mt[1]); continue; }
          }
          var sstep = step(king.x, king.y, L.sarco[0], L.sarco[1], true);
          if (!sstep) sstep = step(king.x, king.y, L.sarco[0], L.sarco[1], false);
          if (!sstep) {
            for (i = 0; i < opts.length; i++) {
              nx = king.x + opts[i][0]; ny = king.y + opts[i][1];
              if (!inGrid(nx, ny) || wallAt(nx, ny) || soldierAt(nx, ny) || seen(nx, ny)) continue;
              sstep = [nx, ny]; break;
            }
          }
          if (!sstep) break;
          handleTile(sstep[0], sstep[1]);
        }
      }
      var last = { turn: turn, got: measureCount(), over: over, won: won, king: [king.x, king.y],
        rob: robbers.map(function (q) { return [q.x, q.y]; }) };
      loadLevel(save);
      return { lv: lvI + 1, wins: wins, best: wins ? best : 0, last: last };
    };
  }
})();
