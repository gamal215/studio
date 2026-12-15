/* استوديو جمال — قلب المحرك: شاشة، لمس، رسم، نتيجة */
(function (g) {
  'use strict';
  var C = g.CATALOG;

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
    return b64e(JSON.stringify({ v: 1, t: cfg.t, th: cfg.th, d: cfg.d | 0, n: cfg.n || '', g: cfg.g || '' }));
  }
  function decode(str) {
    try {
      var o = JSON.parse(b64d(str));
      if (!o || !o.t || !C.TYPES[o.t]) return null;
      return { t: o.t, th: C.THEMES[o.th] ? o.th : 'desert', d: o.d | 0, lv: Math.max(1, o.lv | 0 || 1), n: o.n || '', g: o.g || '' };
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

  /* ---------- خلفيات ---------- */
  function makeBg(th, W, H, dpr) {
    var cv = document.createElement('canvas');
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    var x = cv.getContext('2d');
    x.setTransform(dpr, 0, 0, dpr, 0, 0);
    var gr = x.createLinearGradient(0, 0, 0, H);
    gr.addColorStop(0, th.sky[0]); gr.addColorStop(1, th.sky[1]);
    x.fillStyle = gr; x.fillRect(0, 0, W, H);
    var i, p;
    if (th.pattern === 'stars') {
      for (i = 0; i < 70; i++) {
        p = { x: Math.random() * W, y: Math.random() * H * 0.75 };
        x.globalAlpha = rnd(0.25, 0.95);
        x.fillStyle = '#fff';
        x.beginPath(); x.arc(p.x, p.y, rnd(0.6, 1.7), 0, 7); x.fill();
      }
      x.globalAlpha = 1;
      x.fillStyle = th.accent;
      x.beginPath(); x.arc(W * 0.82, H * 0.14, Math.min(W, H) * 0.055, 0, 7); x.fill();
      x.fillStyle = th.sky[1];
      x.beginPath(); x.arc(W * 0.845, H * 0.128, Math.min(W, H) * 0.048, 0, 7); x.fill();
    } else if (th.pattern === 'dunes') {
      x.fillStyle = th.ground; x.globalAlpha = 0.34;
      for (i = 0; i < 3; i++) {
        var base = H * (0.52 + i * 0.11), amp = H * (0.045 - i * 0.008);
        x.beginPath(); x.moveTo(0, H);
        for (var px = 0; px <= W; px += 8) {
          x.lineTo(px, base + Math.sin(px / (90 + i * 40) + i) * amp);
        }
        x.lineTo(W, H); x.closePath(); x.fill();
      }
      x.globalAlpha = 1;
    } else if (th.pattern === 'palms') {
      x.fillStyle = th.groundDark; x.globalAlpha = 0.5;
      for (i = 0; i < 5; i++) {
        var bx = W * (0.08 + i * 0.21), by = H * 0.86, hh = H * 0.13;
        x.fillRect(bx - 1.5, by - hh, 3, hh);
        for (var f = -2; f <= 2; f++) {
          x.beginPath(); x.ellipse(bx, by - hh, 16, 5, f * 0.5, 0, 7); x.fill();
        }
      }
      x.globalAlpha = 1;
    } else if (th.pattern === 'grid') {
      x.strokeStyle = 'rgba(26,26,26,.09)'; x.lineWidth = 1;
      for (i = 24; i < H; i += 26) { x.beginPath(); x.moveTo(0, i); x.lineTo(W, i); x.stroke(); }
    } else if (th.pattern === 'waves') {
      x.strokeStyle = 'rgba(255,255,255,.35)'; x.lineWidth = 2;
      for (i = 0; i < 4; i++) {
        x.beginPath();
        for (var wx = 0; wx <= W; wx += 8) {
          var wy = H * (0.3 + i * 0.13) + Math.sin(wx / 46 + i) * 7;
          wx ? x.lineTo(wx, wy) : x.moveTo(wx, wy);
        }
        x.stroke();
      }
    } else if (th.pattern === 'petals') {
      x.fillStyle = 'rgba(255,255,255,.55)';
      for (i = 0; i < 26; i++) {
        x.beginPath();
        x.ellipse(Math.random() * W, Math.random() * H * 0.85, rnd(2, 4), rnd(1, 2.4), Math.random() * 3, 0, 7);
        x.fill();
      }
    }
    return cv;
  }

  /* ---------- الشخصية ---------- */
  function drawHero(x, ctx, px, py, s, th, opts) {
    opts = opts || {};
    var ink = opts.ink || th.hero, accent = opts.accent || th.accent;
    var w = s, h = s * 1.15;
    ctx.save();
    ctx.translate(px + w / 2, py + h / 2);
    if (opts.rot) ctx.rotate(opts.rot);
    ctx.fillStyle = ink;
    rr(ctx, -w / 2, -h / 2 + h * 0.26, w, h * 0.74, w * 0.32); ctx.fill();
    ctx.beginPath(); ctx.arc(0, -h * 0.16, w * 0.42, 0, 7); ctx.fill();
    ctx.fillStyle = accent;
    rr(ctx, -w * 0.34, -h * 0.02, w * 0.68, h * 0.1, 3); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(-w * 0.15, -h * 0.2, w * 0.1, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(w * 0.15, -h * 0.2, w * 0.1, 0, 7); ctx.fill();
    ctx.fillStyle = ink;
    ctx.beginPath(); ctx.arc(-w * 0.15 + (opts.look || 0), -h * 0.2, w * 0.045, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(w * 0.15 + (opts.look || 0), -h * 0.2, w * 0.045, 0, 7); ctx.fill();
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
    var th = C.THEMES[cfg.th] || C.THEMES.desert;
    var lv = Math.max(1, cfg.lv | 0 || 1);
    var mul = (C.DIFFS[cfg.d] || C.DIFFS[1]).mul * (1 + 0.12 * (lv - 1));
    var ctx = canvas.getContext('2d');
    var W = 320, H = 480, dpr = 1, bg = null, S = 1;
    var st = { t: 0, score: 0, over: false, running: false, paused: false, won: false, lv: lv,
      goal: (C.GOALS[cfg.t] || C.GOALS.run).step === 0 && cfg.t === 'memory' ? 0 : C.goalOf(cfg.t, lv) };
    var P = { x: 0.5, y: 0.5, down: false, just: false, downAt: 0, held: 0, moved: false };
    var raf = 0, last = 0, acc = 0, step = 1 / 60;
    var api = null, G = null;

    function resize() {
      var r = canvas.getBoundingClientRect();
      dpr = Math.min(g.devicePixelRatio || 1, 2);
      W = Math.max(240, Math.round(r.width));
      H = Math.max(300, Math.round(r.height));
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      S = Math.min(W, H) / 400;
      bg = makeBg(th, W, H, dpr);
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
      if (st.paused || st.over) { draw(); return; }
      acc += dt;
      var guard = 0;
      while (acc >= step && guard++ < 6) {
        acc -= step; st.t += step; P.held = P.down ? st.t - P.downAt : 0;
        G.step(step);
        if (!st.over && G.goalCheck !== false && st.goal > 0 && st.score >= st.goal) { win(); }
        P.just = false;
      }
      draw();
    }

    function hud() {
      var GL = C.GOALS[cfg.t] || C.GOALS.run;
      var now = G.scoreLabel ? G.scoreLabel(st.score) : String(Math.floor(st.score));
      var label = (st.goal > 0 ? now + ' / ' + st.goal + ' ' + GL.unit : now);
      ctx.save();
      ctx.font = '700 ' + Math.round(15 * S) + 'px ' + '"Noto Kufi Arabic","Cairo",Tahoma,Arial,sans-serif';
      ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
      var w = ctx.measureText(label).width + 22 * S;
      ctx.fillStyle = 'rgba(0,0,0,.28)';
      rr(ctx, W - w - 12 * S, 10 * S, w, 30 * S, 15 * S); ctx.fill();
      ctx.fillStyle = th.ink;
      ctx.fillText(label, W - 23 * S, 26 * S);
      if (st.lv > 1) {
        var lt = 'جولة ' + st.lv;
        ctx.font = '700 ' + Math.round(11 * S) + 'px "Noto Kufi Arabic",Tahoma,Arial';
        var lw = ctx.measureText(lt).width + 14 * S;
        ctx.fillStyle = 'rgba(0,0,0,.22)';
        rr(ctx, W - lw - 12 * S, 44 * S, lw, 20 * S, 10 * S); ctx.fill();
        ctx.fillStyle = th.ink;
        ctx.textAlign = 'center';
        ctx.fillText(lt, W - 12 * S - lw / 2, 55 * S);
        ctx.textAlign = 'right';
        ctx.font = '700 ' + Math.round(15 * S) + 'px "Noto Kufi Arabic",Cairo,Tahoma,Arial,sans-serif';
      }
      if (G.hud) G.hud(ctx, W, H, S, th);
      ctx.restore();
    }

    function draw() {
      ctx.clearRect(0, 0, W, H);
      if (bg) ctx.drawImage(bg, 0, 0, W, H);
      G.draw(ctx, W, H, S, th);
      hud();
      if (st.paused && !st.over) {
        ctx.fillStyle = 'rgba(20,14,9,.55)'; ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.font = '700 ' + Math.round(18 * S) + 'px "Noto Kufi Arabic",Tahoma,Arial';
        ctx.fillText('متوقف — دوس تكمّل', W / 2, H / 2);
      }
    }

    function win() {
      if (st.over) return;
      st.over = true; st.won = true;
      var score = Math.floor(st.score);
      var isNew = setBest(cfg, score);
      if (g.SFX) g.SFX.win();
      if (hooks.onWin) hooks.onWin({ score: score, best: Math.max(score, getBest(cfg)), isNew: isNew, lv: st.lv, goal: st.goal, label: G.scoreLabel ? G.scoreLabel(score) : String(score) });
    }
    function end() {
      if (st.over) return;
      st.over = true;
      if (g.SFX) g.SFX.fail();
      var score = Math.floor(st.score);
      var isNew = setBest(cfg, score);
      if (hooks.onEnd) hooks.onEnd({ score: score, best: Math.max(score, getBest(cfg)), isNew: isNew, label: G.scoreLabel ? G.scoreLabel(score) : String(score) });
    }

    function start() {
      var T = (g.GAMES || {})[cfg.t];
      if (!T) { if (hooks.onError) hooks.onError('نوع اللعبة غير معروف'); return; }
      resize();
      G = T.create({ W: W, H: H, S: S, th: th, mul: mul, st: st, sfx: g.SFX, lv: lv, P: P, end: end, rnd: rnd, clamp: clamp, lerp: lerp, hit: hit, rr: rr, drawHero: drawHero, drawStar: drawStar, pick: pick, cfg: cfg });
      canvas.addEventListener('pointerdown', onDown);
      canvas.addEventListener('pointermove', onMove);
      canvas.addEventListener('pointerup', onUp);
      canvas.addEventListener('pointercancel', onUp);
      st.running = true; st.over = false; st.paused = false; st.t = 0; st.score = 0; last = 0; acc = 0;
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

  g.STUDIO = {
    play: play, encode: encode, decode: decode, getBest: getBest,
    gameUrl: function (cfg, base) {
      return (base || 'play.html') + '#c=' + encode(cfg);
    }
  };
})(typeof window !== 'undefined' ? window : this);
