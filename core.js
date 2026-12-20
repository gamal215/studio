/* استوديو جمال — قلب المحرك: شاشة، لمس، رسم، نتيجة */
(function (g) {
  'use strict';
  var C = g.CATALOG;
  var KIND = '';

  /* ---------- أدوات ---------- */
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function pick(a) { return a[(Math.random() * a.length) | 0]; }
  function hit(a, b, pad) {
    pad = pad || 0;
    return a.x + pad < b.x + b.w && a.x + a.w - pad > b.x &&
           a.y + pad < b.y + b.h && a.y + a.h - pad > b.y;
  }
  function rr(ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  /* ---------- ترميز اللعبة في اللينك ---------- */
  function b64e(s) {
    return btoa(unescape(encodeURIComponent(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function b64d(s) {
    s = s.replace(/-/g, '+').replace(/_/g, '/');
    while (s.length % 4) s += '=';
    return decodeURIComponent(escape(atob(s)));
  }
  function encode(cfg) {
    var o = { v: 1, t: cfg.t, th: cfg.th, d: cfg.d | 0, n: cfg.n || '', g: cfg.g || '' };
    if ((cfg.lv | 0) > 1) o.lv = cfg.lv | 0;
    if (cfg.tr) o.tr = 1;
    if (cfg.k) o.k = cfg.k;
    return b64e(JSON.stringify(o));
  }
  function decode(str) {
    try {
      var o = JSON.parse(b64d(str));
      if (!o || !o.t || !C.TYPES[o.t]) return null;
      return { t: o.t, th: C.THEMES[o.th] ? o.th : 'desert', d: o.d | 0, lv: Math.max(1, o.lv | 0 || 1), n: o.n || '', g: o.g || '', tr: o.tr ? 1 : 0, k: o.k || '' };
    } catch (e) { return null; }
  }
  function bestKey(cfg) { return 'sg:best:' + cfg.t + ':' + cfg.th + ':' + (cfg.d | 0); }
  function getBest(cfg) { try { return parseInt(localStorage.getItem(bestKey(cfg)) || '0', 10) || 0; } catch (e) { return 0; } }
  function setBest(cfg, v) {
    var k = bestKey(cfg);
    try {
      var old = parseInt(localStorage.getItem(k) || '0', 10) || 0;
      if (v > old) { localStorage.setItem(k, String(v)); return true; }
    } catch (e) {}
    return false;
  }

  /* ---------- لوحة النتائج: أفضل نتيجة لكل نوع على الجهاز ---------- */
  function lbKey(t) { return 'sg:lb:' + t; }
  function lbList(t) {
    try {
      var a = JSON.parse(localStorage.getItem(lbKey(t)) || '[]');
      return a && a.length ? a : [];
    } catch (e) { return []; }
  }
  function recordRun(cfg, score, lv) {
    if (!(score > 0)) return;
    var list = lbList(cfg.t);
    list.push({ s: score, th: cfg.th, d: cfg.d | 0, lv: lv || 1, ts: Date.now() });
    list.sort(function (a, b) { return b.s - a.s; });
    list = list.slice(0, 5);
    try { localStorage.setItem(lbKey(cfg.t), JSON.stringify(list)); } catch (e) {}
    try {
      var k = 'sg:lv:' + cfg.t;
      var top = parseInt(localStorage.getItem(k) || '0', 10) || 0;
      if ((lv || 1) > top) localStorage.setItem(k, String(lv || 1));
    } catch (e) {}
  }
  function typeBest(t) { var l = lbList(t); return l.length ? l[0] : null; }
  function typeTopLv(t) {
    try { return parseInt(localStorage.getItem('sg:lv:' + t) || '0', 10) || 0; } catch (e) { return 0; }
  }

  /* ---------- خلفيات ---------- */
  function makeBg(th, W, H, dpr) {
    var cv = document.createElement('canvas');
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    var x = cv.getContext('2d');
    x.setTransform(dpr, 0, 0, dpr, 0, 0);
    var gr = x.createLinearGradient(0, 0, 0, H);
    gr.addColorStop(0, th.sky[0]); gr.addColorStop(1, th.sky[1]);
    x.fillStyle = gr; x.fillRect(0, 0, W, H);
    var glow = x.createRadialGradient(W * 0.78, H * 0.16, 2, W * 0.78, H * 0.16, H * 0.5);
    glow.addColorStop(0, 'rgba(255,255,255,.22)');
    glow.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = glow; x.fillRect(0, 0, W, H);
    return cv;
  }

  /* ---------- الشخصية ---------- */
  function drawHero(x, ctx, px, py, s, th, opts) {
    opts = opts || {};
    var ink = opts.ink || th.hero, accent = opts.accent || th.accent;
    var w = s, h = s * 1.15;
    if (opts.ground != null) {
      var lift = Math.max(0, Math.min(2.2, (opts.ground - (py + h)) / (s * 3)));
      var sr = w * (0.46 - lift * 0.16);
      if (g.FX && sr > 0.6) g.FX.shadow(ctx, px + w / 2, opts.ground + s * 0.06, sr, Math.max(0.04, 0.26 - lift * 0.1));
    }
    ctx.save();
    ctx.translate(px + w / 2, py + h);
    if (opts.rot) ctx.rotate(opts.rot);
    ctx.scale(opts.sx == null ? 1 : opts.sx, opts.sy == null ? 1 : opts.sy);
    ctx.translate(0, -h / 2);
    /* أطراف: رجلين ودراعين — أي شخصية بقت ليها جسم */
    var ph3 = (opts.t || (g.st ? g.st.t : 0) || 0) * 7.5;
    var la = Math.sin(ph3) * w * 0.05, lb = -la;
    ctx.fillStyle = ink;
    rr(ctx, -w * 0.34, h * 0.34, w * 0.24, h * 0.30 + la, w * 0.11); ctx.fill();
    rr(ctx, w * 0.10, h * 0.34, w * 0.24, h * 0.30 + lb, w * 0.11); ctx.fill();
    rr(ctx, -w * 0.62, -h * 0.06, w * 0.19, h * 0.28 - la, w * 0.09); ctx.fill();
    rr(ctx, w * 0.43, -h * 0.06, w * 0.19, h * 0.28 - lb, w * 0.09); ctx.fill();
    ctx.fillStyle = ink;
    rr(ctx, -w / 2, -h / 2 + h * 0.26, w, h * 0.64, w * 0.32); ctx.fill();
    ctx.beginPath(); ctx.arc(0, -h * 0.16, w * 0.42, 0, 7); ctx.fill();
    ctx.fillStyle = accent;
    rr(ctx, -w * 0.34, -h * 0.02, w * 0.68, h * 0.1, 3); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(-w * 0.15, -h * 0.2, w * 0.1, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(w * 0.15, -h * 0.2, w * 0.1, 0, 7); ctx.fill();
    ctx.fillStyle = ink;
    ctx.beginPath(); ctx.arc(-w * 0.15 + (opts.look || 0), -h * 0.2, w * 0.045, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(w * 0.15 + (opts.look || 0), -h * 0.2, w * 0.045, 0, 7); ctx.fill();

    /* شكل اللاعب حسب الوصف */
    var K = opts.kind || KIND;
    if (K === 'cat') {
      ctx.fillStyle = ink;
      ctx.beginPath(); ctx.moveTo(-w * 0.34, -h * 0.30); ctx.lineTo(-w * 0.20, -h * 0.62); ctx.lineTo(-w * 0.06, -h * 0.32); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(w * 0.34, -h * 0.30); ctx.lineTo(w * 0.20, -h * 0.62); ctx.lineTo(w * 0.06, -h * 0.32); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = ink; ctx.lineWidth = Math.max(1, w * 0.05);
      ctx.beginPath(); ctx.moveTo(-w * 0.1, -h * 0.14); ctx.lineTo(-w * 0.46, -h * 0.18); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-w * 0.1, -h * 0.10); ctx.lineTo(-w * 0.46, -h * 0.06); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(w * 0.1, -h * 0.14); ctx.lineTo(w * 0.46, -h * 0.18); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(w * 0.1, -h * 0.10); ctx.lineTo(w * 0.46, -h * 0.06); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(w * 0.30, h * 0.20); ctx.quadraticCurveTo(w * 0.72, h * 0.05, w * 0.60, -h * 0.22); ctx.stroke();
    } else if (K === 'bird') {
      ctx.fillStyle = accent;
      ctx.beginPath(); ctx.ellipse(-w * 0.34, -h * 0.02, w * 0.26, h * 0.13, -0.5, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.ellipse(w * 0.34, -h * 0.02, w * 0.26, h * 0.13, 0.5, 0, 7); ctx.fill();
      ctx.fillStyle = '#E8A33D';
      ctx.beginPath(); ctx.moveTo(w * 0.10, -h * 0.20); ctx.lineTo(w * 0.34, -h * 0.16); ctx.lineTo(w * 0.10, -h * 0.10); ctx.closePath(); ctx.fill();
    } else if (K === 'fisherman') {
      /* قبعة قش */
      ctx.fillStyle = '#E3C169';
      ctx.beginPath(); ctx.ellipse(0, -h * 0.38, w * 0.56, h * 0.075, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#EFD489';
      ctx.beginPath(); ctx.ellipse(0, -h * 0.46, w * 0.30, h * 0.10, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = '#B08A3C'; ctx.lineWidth = Math.max(1, w * 0.03);
      ctx.beginPath(); ctx.ellipse(0, -h * 0.38, w * 0.56, h * 0.075, 0, 0, 7); ctx.stroke();
      /* السنارة والخط */
      ctx.strokeStyle = '#6B4A2A'; ctx.lineWidth = Math.max(1.4, w * 0.05);
      ctx.beginPath(); ctx.moveTo(w * 0.28, -h * 0.10); ctx.lineTo(w * 0.72, -h * 0.78); ctx.stroke();
      /* دراع ماسكة السنارة */
      ctx.strokeStyle = ink; ctx.lineWidth = Math.max(1.6, w * 0.13); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(w * 0.30, -h * 0.02); ctx.lineTo(w * 0.44, -h * 0.14); ctx.stroke();
      if (opts.ground != null) {
        var gyy = opts.ground - py - h * 0.5;
        ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = Math.max(1, w * 0.025);
        ctx.beginPath();
        ctx.moveTo(w * 0.72, -h * 0.78);
        ctx.quadraticCurveTo(w * 0.80, -h * 0.10, w * 0.62, gyy - h * 0.02);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = Math.max(1.4, w * 0.035);
        ctx.beginPath(); ctx.arc(w * 0.62, gyy - h * 0.02, w * 0.07, 0.2, 4.2); ctx.stroke();
      }
    } else if (K === 'robot') {
      ctx.fillStyle = ink;
      ctx.fillRect(-w * 0.34, -h * 0.34, w * 0.68, h * 0.10);
      ctx.beginPath(); ctx.arc(0, -h * 0.56, w * 0.06, 0, 7); ctx.fill();
      ctx.fillStyle = accent;
      ctx.fillRect(-w * 0.12, -h * 0.24, w * 0.24, h * 0.04);
    }
    ctx.restore();
  }

  function drawStar(ctx, cx, cy, r, color, rot) {
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot || 0);
    ctx.fillStyle = color; ctx.beginPath();
    for (var i = 0; i < 10; i++) {
      var rad = i % 2 ? r * 0.45 : r, a = (Math.PI / 5) * i - Math.PI / 2;
      i ? ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad) : ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
    }
    ctx.closePath(); ctx.fill(); ctx.restore();
  }

  /* ---------- المحرك ---------- */
  function play(canvas, cfg, hooks) {
    hooks = hooks || {};
    var NOHUD = (typeof location !== 'undefined' && /[?&]nohud=1/.test(location.search));
    var th = C.THEMES[cfg.th] || C.THEMES.desert;
    KIND = cfg.k || '';
    if (g.FX && g.FX.setTheme) g.FX.setTheme(cfg.th);
    var lv = Math.max(1, cfg.lv | 0 || 1);
    var mul = (C.DIFFS[cfg.d] || C.DIFFS[1]).mul * (1 + 0.12 * (lv - 1));
    var ctx = canvas.getContext('2d');
    var W = 320, H = 480, dpr = 1, bg = null, S = 1, layers = null, scrollX = 0, scrollY = 0;
    /* سقف كثافة البكسل: بينزل لوحده لو الجهاز بطيء (موبايل ضعيف) */
    var dprCap = 2, ftSum = 0, ftN = 0;
    var st = { t: 0, score: 0, over: false, running: false, paused: false, won: false, lv: lv,
      goal: cfg.t === 'memory' ? 0 : C.goalOf(cfg.t, lv) };
    var P = { x: 0.5, y: 0.5, down: false, just: false, downAt: 0, held: 0, moved: false };
    var raf = 0, last = 0, acc = 0, step = 1 / 60;
    var api = null, G = null;

    function resize() {
      var r = canvas.getBoundingClientRect();
      dpr = Math.min(g.devicePixelRatio || 1, dprCap);
      W = Math.max(240, Math.round(r.width));
      H = Math.max(300, Math.round(r.height));
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      S = Math.min(W, H) / 400;
      bg = makeBg(th, W, H, dpr);
      if (g.FX) layers = g.FX.makeLayers(th, W, H, dpr);
      if (G && G.resize) G.resize(W, H, S);
    }

    function pos(e) {
      var r = canvas.getBoundingClientRect();
      return {
        x: clamp((e.clientX - r.left) / r.width, 0, 1),
        y: clamp((e.clientY - r.top) / r.height, 0, 1)
      };
    }
    function onDown(e) {
      if (st.over || st.paused) return;
      var p = pos(e);
      P.x = p.x; P.y = p.y; P.down = true; P.just = true; P.downAt = st.t; P.held = 0;
      canvas.setPointerCapture && e.pointerId != null && canvas.setPointerCapture(e.pointerId);
      if (e.cancelable) e.preventDefault();
      if (G && G.onDown) G.onDown();
    }
    function onMove(e) {
      var p = pos(e);
      P.x = p.x; P.y = p.y;
      if (e.cancelable) e.preventDefault();
    }
    function onUp(e) {
      P.down = false; P.just = false;
      if (G && G.onUp) G.onUp();
    }

    function frame(ts) {
      if (!st.running) return;
      raf = requestAnimationFrame(frame);
      if (!last) last = ts;
      var dt = Math.min((ts - last) / 1000, 0.1);
      last = ts;
      /* لو متوسط الفريم أبطأ من ~33ms ننزّل الدقة خطوة */
      if (dt > 0) { ftSum += dt; ftN++; }
      if (ftN >= 24) {
        var avgFt = ftSum / ftN; ftSum = 0; ftN = 0;
        if (avgFt > 0.033 && dprCap > 1) {
          dprCap = dprCap > 1.5 ? 1.5 : 1;
          resize();
        }
      }
      if (st.paused || st.over) { draw(); return; }
      acc += dt;
      var guard = 0;
      while (acc >= step && guard++ < 6) {
        acc -= step; st.t += step; P.held = P.down ? st.t - P.downAt : 0;
        G.step(step);
        if (g.FX) g.FX.update(step);
        if (!st.over && G.goalCheck !== false && st.goal > 0 && st.score >= st.goal) { win(); }
        P.just = false;
      }
      draw();
    }

    function hud() {
      var GL = C.goalMeta ? C.goalMeta(cfg.t, cfg.th) : (C.GOALS[cfg.t] || C.GOALS.run);
      var now = G.scoreLabel ? G.scoreLabel(st.score) : String(Math.floor(st.score));
      var nowBare = now.replace(new RegExp('\\s*' + GL.unit + '$'), '');
      var label = (st.goal > 0 ? nowBare + ' من ' + st.goal + ' ' + GL.unit : now);
      ctx.save();
      ctx.font = '700 ' + Math.round(14 * S) + 'px ' + '"Noto Kufi Arabic","Cairo",Tahoma,Arial,sans-serif';
      ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
      var w = ctx.measureText(label).width + 24 * S;
      ctx.fillStyle = 'rgba(0,0,0,.34)';
      rr(ctx, W - w - 12 * S, 9 * S, w, 34 * S, 17 * S); ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.fillText(label, W - 24 * S, 27 * S);
      /* رقم الجولة بقى في شريط المراحل فوق الكانفس — مش هنا (منع التكرار) */
      if (G.hud) G.hud(ctx, W, H, S, th);
      ctx.restore();
    }

    function draw() {
      ctx.clearRect(0, 0, W, H);
      if (bg) ctx.drawImage(bg, 0, 0, W, H);
      if (layers && g.FX) g.FX.drawLayers(ctx, layers, W, H, scrollX, scrollY);
      G.draw(ctx, W, H, S, th);
      if (g.FX) g.FX.draw(ctx);
      if (!NOHUD) hud();
      if (cfg.tr) {
        var ttx = 'تدريب';
        var bx = Math.max(16, 18 * S);
        ctx.save();
        ctx.font = '700 ' + Math.round(12 * S) + 'px "Noto Kufi Arabic",Tahoma,Arial';
        var tw = ctx.measureText(ttx).width + 22 * S;
        ctx.fillStyle = 'rgba(176,74,18,.96)';
        rr(ctx, bx, 14 * S, tw, 24 * S, 12 * S); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(ttx, bx + tw / 2, 14 * S + 12.5 * S);
        ctx.restore();
      }
      if (st.paused && !st.over) {
        ctx.fillStyle = 'rgba(20,14,9,.55)'; ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.font = '700 ' + Math.round(18 * S) + 'px "Noto Kufi Arabic",Tahoma,Arial';
        ctx.fillText('متوقف · دوس تكمّل', W / 2, H / 2);
      }
    }

    function win() {
      if (st.over) return;
      st.over = true; st.won = true;
      var score = Math.floor(st.score);
      var isNew = cfg.tr ? false : setBest(cfg, score);
      if (!cfg.tr) recordRun(cfg, score, st.lv + 1);
      if (g.SFX) g.SFX.win();
      if (hooks.onWin) hooks.onWin({ score: score, best: Math.max(score, getBest(cfg)), isNew: isNew, lv: st.lv, goal: st.goal, label: G.scoreLabel ? G.scoreLabel(score) : String(score) });
    }
    function end() {
      if (st.over) return;
      st.over = true;
      if (g.SFX) g.SFX.fail();
      var score = Math.floor(st.score);
      var isNew = cfg.tr ? false : setBest(cfg, score);
      if (hooks.onEnd) hooks.onEnd({ score: score, best: Math.max(score, getBest(cfg)), isNew: isNew, label: G.scoreLabel ? G.scoreLabel(score) : String(score) });
    }

    function start() {
      var T = (g.GAMES || {})[cfg.t];
      if (!T) { if (hooks.onError) hooks.onError('نوع اللعبة غير معروف'); return; }
      resize();
      G = T.create({ W: W, H: H, S: S, th: th, mul: mul, st: st, sfx: g.SFX, lv: lv, nohud: NOHUD,
        goal: C.goalOf(cfg.t, lv), fx: g.FX,
        scroll: function (x, y) { scrollX = x || 0; scrollY = y || 0; }, P: P, end: end, rnd: rnd, clamp: clamp, lerp: lerp, hit: hit, rr: rr, drawHero: drawHero, drawStar: drawStar, pick: pick, cfg: cfg });
      canvas.addEventListener('pointerdown', onDown);
      canvas.addEventListener('pointermove', onMove);
      canvas.addEventListener('pointerup', onUp);
      canvas.addEventListener('pointercancel', onUp);
      st.running = true; st.over = false; st.paused = false; st.t = 0; st.score = 0; last = 0; acc = 0;
      scrollX = 0; scrollY = 0;
      if (g.FX) g.FX.clear();
      raf = requestAnimationFrame(frame);
      if (g.SFX) { g.SFX.init(); g.SFX.music(true); }
      if (hooks.onStart) hooks.onStart();
    }

    api = {
      start: start,
      stop: function () {
        st.running = false;
        if (g.SFX) g.SFX.music(false);
        cancelAnimationFrame(raf);
        canvas.removeEventListener('pointerdown', onDown);
        canvas.removeEventListener('pointermove', onMove);
        canvas.removeEventListener('pointerup', onUp);
        canvas.removeEventListener('pointercancel', onUp);
      },
      pause: function (v) {
        st.paused = v !== false; last = 0;
        if (g.SFX) g.SFX.music(!st.paused && !st.over);
      },
      isPaused: function () { return st.paused; },
      isOver: function () { return st.over; },
      end: end
    };
    g.addEventListener('resize', function () { if (st.running) resize(); });
    return api;
  }


  /* ---------- كارت الأركيد: كادر حقيقي من اللعب ---------- */
  function poster(o) {
    var TY = C.TYPES[o.t], T = C.THEMES[o.th] || C.THEMES.desert;
    var el = document.createElement('article');
    el.className = 'gcard poster';

    var a = document.createElement('a');
    a.className = 'shot';
    a.href = 'play.html#c=' + encode(o);
    a.setAttribute('aria-label', o.n + ' · العب');

    var fb = document.createElement('span');
    fb.className = 'fallback';
    fb.style.background = 'linear-gradient(180deg,' + T.sky[0] + ',' + T.sky[1] + ')';
    fb.innerHTML = '<b>' + C.icon(o.t) + '</b>';
    a.appendChild(fb);

    var img = document.createElement('img');
    img.alt = '';
    img.loading = 'eager'; img.decoding = 'async';
    img.width = 360; img.height = 640;
    img.src = (g.FRAMES && g.FRAMES[o.t]) ? g.FRAMES[o.t] : ('arc-' + o.t + '.jpg');
    img.addEventListener('error', function () { img.className = 'miss'; });
    a.appendChild(img);

    var veil = document.createElement('span'); veil.className = 'veil'; a.appendChild(veil);
    var go = document.createElement('span'); go.className = 'go'; go.textContent = '▶ العب'; a.appendChild(go);

    var meta = document.createElement('span'); meta.className = 'meta';
    var nb = document.createElement('b'); nb.textContent = o.n;
    var pp = document.createElement('p'); pp.textContent = o.g || TY.line;
    meta.appendChild(nb); meta.appendChild(pp);
    a.appendChild(meta);
    el.appendChild(a);

    var cp = document.createElement('button');
    cp.type = 'button'; cp.className = 'cp'; cp.textContent = 'لينك';
    cp.setAttribute('aria-label', 'انسخ لينك ' + o.n);
    cp.addEventListener('click', function (e) {
      e.preventDefault();
      var url = new URL(a.href, location.href).href;
      function done() { cp.textContent = 'اتنسخ ✓'; setTimeout(function () { cp.textContent = 'لينك'; }, 1600); }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(done, function () {});
      else done();
    });
    el.appendChild(cp);
    return el;
  }

  g.STUDIO = {
    play: play, encode: encode, decode: decode, getBest: getBest, poster: poster,
    lbList: lbList, typeBest: typeBest, typeTopLv: typeTopLv,
    gameUrl: function (cfg, base) {
      return (base || 'play.html') + '#c=' + encode(cfg);
    }
  };
})(typeof window !== 'undefined' ? window : this);
