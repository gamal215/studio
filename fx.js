/* استوديو جمال — طبقات الخلفية، الجزيئات، والظلال (كلها بالكود) */
(function (g) {
  'use strict';

  /* مستطيل مدوّر: يضيف المسار بس، اللي بينده يعمل beginPath/fill */
  function rrect(x, ax, ay, aw, ah, ar) {
    ar = Math.min(ar, aw / 2, ah / 2);
    x.moveTo(ax + ar, ay);
    x.arcTo(ax + aw, ay, ax + aw, ay + ah, ar);
    x.arcTo(ax + aw, ay + ah, ax, ay + ah, ar);
    x.arcTo(ax, ay + ah, ax, ay, ar);
    x.arcTo(ax, ay, ax + aw, ay, ar);
    x.closePath();
  }

  function cv(W, H, dpr) {
    var c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(W * dpr));
    c.height = Math.max(1, Math.round(H * dpr));
    var x = c.getContext('2d');
    x.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { c: c, x: x };
  }
  function hill(x, W, H, base, amp, cycles, color, alpha, phase) {
    x.globalAlpha = alpha; x.fillStyle = color;
    x.beginPath(); x.moveTo(-2, H);
    for (var px = -2; px <= W + 2; px += 4) {
      x.lineTo(px, base + Math.sin((px / W) * Math.PI * 2 * (cycles || 2) + (phase || 0)) * amp);
    }
    x.lineTo(W + 2, H); x.closePath(); x.fill();
    x.globalAlpha = 1;
  }

  /* ثلاث طبقات لكل طابع، بتتحرك بسرعات مختلفة */
  function makeLayers(th, W, H, dpr) {
    var L = [], i, k, x, p;

    /* ---- طبقة بعيدة ---- */
    var far = cv(W, H, dpr); x = far.x;
    if (th.pattern === 'stars') {
      for (i = 0; i < 60; i++) {
        p = { x: Math.random() * W, y: Math.random() * H * 0.7 };
        x.globalAlpha = 0.25 + Math.random() * 0.7;
        x.fillStyle = '#fff';
        x.beginPath(); x.arc(p.x, p.y, Math.random() * 1.4 + 0.5, 0, 7); x.fill();
      }
      x.globalAlpha = 1;
      x.fillStyle = th.accent;
      x.beginPath(); x.arc(W * 0.8, H * 0.13, Math.min(W, H) * 0.06, 0, 7); x.fill();
      x.globalAlpha = 0.35; x.fillStyle = th.accent;
      x.beginPath(); x.arc(W * 0.8, H * 0.13, Math.min(W, H) * 0.1, 0, 7); x.fill();
      x.globalAlpha = 1;
    } else if (th.pattern === 'dunes') {
      /* السحاب الأول (تحت الشمس) — مستطيلات مدوّرة متفاوتة، وبعيدة عن قرص الشمس */
      var CL = [[0.10, 0.12, 0.115], [0.40, 0.215, 0.082], [0.205, 0.335, 0.072], [0.545, 0.30, 0.058], [0.055, 0.445, 0.05]];
      x.fillStyle = '#fff';
      for (i = 0; i < CL.length; i++) {
        var ccx = W * CL[i][0], ccy = H * CL[i][1], cw2 = W * CL[i][2];
        if (Math.abs(ccx - W * 0.76) < W * 0.23 && Math.abs(ccy - H * 0.16) < H * 0.14) continue;
        x.globalAlpha = 0.30;
        x.beginPath();
        rrect(x, ccx - cw2, ccy, cw2 * 2, cw2 * 0.36, cw2 * 0.17);
        rrect(x, ccx - cw2 * 0.55, ccy - cw2 * 0.22, cw2 * 1.15, cw2 * 0.3, cw2 * 0.14);
        x.fill();
      }
      x.globalAlpha = 1;
      x.fillStyle = th.accent; x.globalAlpha = 0.5;
      x.beginPath(); x.arc(W * 0.76, H * 0.16, Math.min(W, H) * 0.1, 0, 7); x.fill();
      x.globalAlpha = 0.16;
      x.beginPath(); x.arc(W * 0.76, H * 0.16, Math.min(W, H) * 0.19, 0, 7); x.fill();
      x.globalAlpha = 1;
      x.globalAlpha = 0.5; x.strokeStyle = th.groundDark; x.lineWidth = 1.6;
      for (i = 0; i < 4; i++) {
        var bx2 = W * (0.14 + i * 0.13), by2 = H * (0.105 + (i % 3) * 0.055);
        x.beginPath();
        x.moveTo(bx2 - 6, by2); x.quadraticCurveTo(bx2 - 3, by2 - 4, bx2, by2);
        x.quadraticCurveTo(bx2 + 3, by2 - 4, bx2 + 6, by2);
        x.stroke();
      }
      x.globalAlpha = 1;
      hill(x, W, H, H * 0.56, H * 0.035, 2, th.groundDark, 0.22, 1);
    } else if (th.pattern === 'palms') {
      x.fillStyle = '#ffffff'; x.globalAlpha = 0.55;
      x.beginPath(); x.arc(W * 0.22, H * 0.14, Math.min(W, H) * 0.05, 0, 7); x.fill();
      x.globalAlpha = 1;
      hill(x, W, H, H * 0.6, H * 0.03, 1, th.groundDark, 0.2, 2);
    } else if (th.pattern === 'grid') {
      x.strokeStyle = 'rgba(26,26,26,.07)'; x.lineWidth = 1;
      for (i = 18; i < H; i += 24) { x.beginPath(); x.moveTo(0, i); x.lineTo(W, i); x.stroke(); }
      x.strokeStyle = 'rgba(196,69,42,.18)'; x.lineWidth = 1.5;
      x.beginPath(); x.moveTo(W * 0.1, 0); x.lineTo(W * 0.1, H); x.stroke();
    } else if (th.pattern === 'waves') {
      for (i = 0; i < 3; i++) {
        x.strokeStyle = 'rgba(255,255,255,.45)'; x.lineWidth = 2;
        x.beginPath();
        for (k = 0; k <= W; k += 8) {
          var wy = H * (0.22 + i * 0.1) + Math.sin(k / 52 + i) * 8;
          k ? x.lineTo(k, wy) : x.moveTo(k, wy);
        }
        x.stroke();
      }
    } else {
      for (i = 0; i < 22; i++) {
        x.globalAlpha = 0.5; x.fillStyle = '#fff';
        x.beginPath();
        x.ellipse(Math.random() * W, Math.random() * H * 0.8, 3, 1.8, Math.random() * 3, 0, 7);
        x.fill();
      }
      x.globalAlpha = 1;
    }
    L.push(far.c);

    /* ---- طبقة متوسطة ---- */
    var mid = cv(W, H, dpr); x = mid.x;
    if (th.pattern === 'night') {
      x.fillStyle = th.groundDark;
      for (i = 0; i < 9; i++) {
        var bw = 18 + Math.random() * 26, bh = H * (0.08 + Math.random() * 0.12);
        var bx = (i / 9) * W + Math.random() * 10;
        x.fillRect(bx, H * 0.78 - bh, bw, bh);
        x.fillStyle = 'rgba(255,233,59,.5)';
        for (k = 0; k < 4; k++) if (Math.random() < 0.7) x.fillRect(bx + 3 + (k % 2) * 8, H * 0.78 - bh + 5 + Math.floor(k / 2) * 9, 3, 4);
        x.fillStyle = th.groundDark;
      }
    } else if (th.pattern === 'palms') {
      for (i = 0; i < 6; i++) {
        var px2 = (i + 0.5) * (W / 6), ph = H * (0.1 + Math.random() * 0.05), by = H * 0.82;
        x.strokeStyle = th.groundDark; x.globalAlpha = 0.75; x.lineWidth = 2.5;
        x.beginPath(); x.moveTo(px2, by); x.quadraticCurveTo(px2 + 4, by - ph * 0.6, px2 + 2, by - ph); x.stroke();
        x.fillStyle = th.groundDark;
        for (k = -2; k <= 2; k++) {
          x.beginPath(); x.ellipse(px2 + 2, by - ph, 13, 3.6, k * 0.55, 0, 7); x.fill();
        }
      }
      x.globalAlpha = 1;
    } else if (th.pattern === 'dunes') {
      hill(x, W, H, H * 0.7, H * 0.05, 2, th.groundDark, 0.3, 3);
    } else if (th.pattern === 'grid') {
      for (i = 0; i < 5; i++) {
        x.globalAlpha = 0.07; x.fillStyle = '#1a1a1a';
        x.beginPath();
        x.ellipse(Math.random() * W, Math.random() * H * 0.7, 14 + Math.random() * 22, 10 + Math.random() * 14, Math.random(), 0, 7);
        x.fill();
      }
      x.globalAlpha = 1;
    } else if (th.pattern === 'waves') {
      hill(x, W, H, H * 0.74, H * 0.04, 3, th.groundDark, 0.28, 1);
    } else {
      for (i = 0; i < 5; i++) {
        x.globalAlpha = 0.12; x.fillStyle = th.danger;
        x.beginPath();
        x.ellipse(Math.random() * W, Math.random() * H * 0.75, 18, 8, 0, 0, 7);
        x.fill();
      }
      x.globalAlpha = 1;
    }
    L.push(mid.c);

    /* ---- طبقة قريبة ---- */
    var near = cv(W, H, dpr); x = near.x;
    if (th.pattern === 'dunes' || th.pattern === 'paper') {
      x.fillStyle = 'rgba(0,0,0,.05)';
      for (i = 0; i < 26; i++) {
        x.beginPath(); x.ellipse(Math.random() * W, H * (0.8 + Math.random() * 0.18), 2 + Math.random() * 4, 1 + Math.random(), 0, 0, 7); x.fill();
      }
    } else if (th.pattern === 'oasis') {
      x.strokeStyle = th.groundDark; x.globalAlpha = 0.5; x.lineWidth = 1.5;
      for (i = 0; i < 40; i++) {
        var gx = Math.random() * W, gy2 = H * (0.83 + Math.random() * 0.15);
        x.beginPath(); x.moveTo(gx, gy2); x.lineTo(gx + 1.5, gy2 - 5 - Math.random() * 4); x.stroke();
      }
      x.globalAlpha = 1;
    } else if (th.pattern === 'sea' || th.pattern === 'sakura') {
      x.fillStyle = 'rgba(255,255,255,.5)';
      for (i = 0; i < 18; i++) {
        x.beginPath(); x.arc(Math.random() * W, H * (0.8 + Math.random() * 0.2), 1 + Math.random() * 2, 0, 7); x.fill();
      }
    } else {
      x.fillStyle = 'rgba(255,255,255,.18)';
      for (i = 0; i < 22; i++) x.fillRect(Math.random() * W, H * (0.8 + Math.random() * 0.2), 2, 2);
    }
    L.push(near.c);
    return L;
  }

  /* ---- جزيئات ---- */
  var P = [];
  function burst(x, y, color, n, opt) {
    opt = opt || {};
    n = n || 8;
    for (var i = 0; i < n; i++) {
      var a = opt.angle != null ? opt.angle + (Math.random() - 0.5) * (opt.spread || 1.6) : Math.random() * 6.28;
      var sp = (opt.speed || 90) * (0.4 + Math.random());
      P.push({
        x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - (opt.lift || 0),
        life: opt.life || 0.5, t: 0, r: opt.r || (1.6 + Math.random() * 2.4),
        color: color, grav: opt.grav == null ? 220 : opt.grav
      });
    }
    if (P.length > 240) P.splice(0, P.length - 240);
  }
  function update(dt) {
    for (var i = P.length - 1; i >= 0; i--) {
      var p = P[i];
      p.t += dt;
      if (p.t >= p.life) { P.splice(i, 1); continue; }
      p.vy += p.grav * dt;
      p.x += p.vx * dt; p.y += p.vy * dt;
    }
  }
  function drawP(ctx) {
    for (var i = 0; i < P.length; i++) {
      var p = P[i], k = 1 - p.t / p.life;
      ctx.globalAlpha = Math.max(0, k * 0.9);
      ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (0.5 + k * 0.7), 0, 7); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  function clear() { P.length = 0; }


  /* ---- مشهد بعمق: سما + قرص نور + 3 طبقات ظلال + أرض بملمس ---- */
  var CURTH = '';
  function setTheme(k) { CURTH = k || ''; }

  /* مشهد أوضة: حيطة وشراع شباك وشباك نور وبرواز */
  function roomScene(ctx, th, w, h, o) {
    var s = o.s || 1, hz = Math.min(o.horizon == null ? h * 0.55 : o.horizon, h * 0.55);
    var g = ctx.createLinearGradient(0, 0, 0, hz);
    g.addColorStop(0, th.sky[0]); g.addColorStop(1, th.sky[1]);
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    /* ورق حيطة مخطّط */
    ctx.strokeStyle = 'rgba(120,86,52,.10)'; ctx.lineWidth = Math.max(1, 2 * s);
    for (var x = 0; x < w; x += 26 * s) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, hz); ctx.stroke(); }
    /* شباك بنور */
    var wx = w * 0.62, wy = hz * 0.20, ww = w * 0.30, wh = hz * 0.34;
    var wg = ctx.createLinearGradient(wx, wy, wx, wy + wh);
    wg.addColorStop(0, 'rgba(255,241,198,.95)'); wg.addColorStop(1, 'rgba(255,206,120,.85)');
    ctx.fillStyle = wg; ctx.fillRect(wx, wy, ww, wh);
    var bg2 = ctx.createLinearGradient(0, wy, 0, hz);
    bg2.addColorStop(0, 'rgba(255,238,186,.46)');
    bg2.addColorStop(0.55, 'rgba(255,238,186,.20)');
    bg2.addColorStop(1, 'rgba(255,238,186,0)');
    ctx.fillStyle = bg2;
    ctx.beginPath();
    ctx.moveTo(wx, wy); ctx.lineTo(wx + ww, wy);
    ctx.lineTo(wx + ww + w * 0.30, hz); ctx.lineTo(wx - w * 0.34, hz);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = th.groundDark; ctx.lineWidth = Math.max(2, 4 * s);
    ctx.strokeRect(wx, wy, ww, wh);
    ctx.fillStyle = 'rgba(217,119,63,.55)';
    ctx.fillRect(wx - 5 * s, wy - 4 * s, 7 * s, wh + 8 * s);
    ctx.fillRect(wx + ww - 2 * s, wy - 4 * s, 7 * s, wh + 8 * s);
    ctx.beginPath(); ctx.moveTo(wx + ww / 2, wy); ctx.lineTo(wx + ww / 2, wy + wh);
    ctx.moveTo(wx, wy + wh / 2); ctx.lineTo(wx + ww, wy + wh / 2); ctx.stroke();
    /* برواز على الحيطة */
    ctx.fillStyle = th.accent;
    ctx.fillRect(w * 0.16, hz * 0.22, w * 0.16, hz * 0.16);
    var px0 = w * 0.18, py0 = hz * 0.25, pw0 = w * 0.12, ph0 = hz * 0.10;
    var ig = ctx.createLinearGradient(px0, py0, px0, py0 + ph0);
    ig.addColorStop(0, '#f7d9a0'); ig.addColorStop(1, '#e0b273');
    ctx.fillStyle = ig; ctx.fillRect(px0, py0, pw0, ph0);
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath(); ctx.arc(px0 + pw0 * 0.72, py0 + ph0 * 0.30, ph0 * 0.13, 0, 7); ctx.fill();
    ctx.fillStyle = '#8f6a44';
    ctx.beginPath();
    ctx.moveTo(px0, py0 + ph0);
    ctx.lineTo(px0 + pw0 * 0.30, py0 + ph0 * 0.46);
    ctx.lineTo(px0 + pw0 * 0.62, py0 + ph0);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#6f5236';
    ctx.beginPath();
    ctx.moveTo(px0 + pw0 * 0.42, py0 + ph0);
    ctx.lineTo(px0 + pw0 * 0.72, py0 + ph0 * 0.58);
    ctx.lineTo(px0 + pw0, py0 + ph0);
    ctx.closePath(); ctx.fill();
    /* أرضية وشراع */
    var fg = ctx.createLinearGradient(0, hz, 0, h);
    fg.addColorStop(0, th.ground); fg.addColorStop(1, th.groundDark);
    ctx.fillStyle = fg; ctx.fillRect(0, hz, w, h - hz);
    ctx.fillStyle = 'rgba(255,255,255,.16)';
    for (var yy = hz + 10 * s; yy < h; yy += 22 * s) ctx.fillRect(0, yy, w, Math.max(1, 1.6 * s));
    ctx.fillStyle = th.groundDark;
    ctx.fillRect(0, hz - 6 * s, w, 6 * s);

    /* سجادة */
    var ry = hz + (h - hz) * 0.44, rw = w * 0.28, rh = (h - hz) * 0.15;
    ctx.save();
    ctx.fillStyle = 'rgba(163,90,52,.55)';
    ctx.beginPath(); ctx.ellipse(w * 0.46, ry, rw, rh, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(255,238,200,.55)'; ctx.lineWidth = Math.max(1.5, 3 * s);
    ctx.beginPath(); ctx.ellipse(w * 0.46, ry, rw * 0.78, rh * 0.74, 0, 0, 7); ctx.stroke();
    ctx.fillStyle = 'rgba(255,238,200,.35)';
    ctx.beginPath(); ctx.ellipse(w * 0.46, ry, rw * 0.34, rh * 0.32, 0, 0, 7); ctx.fill();
    ctx.restore();

    /* كرسي خشب على الشمال */
    var cxx = w * 0.13, cyy = hz;
    ctx.fillStyle = '#6B4423';
    ctx.fillRect(cxx, cyy - 46 * s, 6 * s, 46 * s);
    ctx.fillRect(cxx + 40 * s, cyy - 46 * s, 6 * s, 46 * s);
    ctx.fillRect(cxx, cyy - 50 * s, 46 * s, 7 * s);
    ctx.fillStyle = '#8A5A32';
    ctx.fillRect(cxx - 2 * s, cyy - 24 * s, 50 * s, 7 * s);
    ctx.fillRect(cxx + 4 * s, cyy - 44 * s, 38 * s, 22 * s);

    /* رف بكتب فوق الكرسي */
    var sxx = w * 0.06, syy = hz * 0.62;
    ctx.fillStyle = '#6B4423';
    ctx.fillRect(sxx, syy, w * 0.22, 5 * s);
    var cols2 = ['#A33A2A', '#2E6B5E', '#C89B3C', '#5B4B8A'];
    for (var bi = 0; bi < 4; bi++) {
      ctx.fillStyle = cols2[bi];
      ctx.fillRect(sxx + 4 * s + bi * 15 * s, syy - (26 + (bi % 2) * 6) * s, 11 * s, (26 + (bi % 2) * 6) * s);
    }
  }

  /* مشهد ماية: سما + ماية بموج وشمس */
  function waterScene(ctx, th, w, h, o) {
    var s = o.s || 1, hz = o.horizon == null ? h * 0.60 : o.horizon;
    var g = ctx.createLinearGradient(0, 0, 0, hz);
    g.addColorStop(0, th.sky[0]); g.addColorStop(1, th.sky[1]);
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, hz);
    var dx = w * 0.76, dy = hz * 0.34, dr = Math.min(w, h) * 0.06;
    var rg = ctx.createRadialGradient(dx, dy, dr * 0.3, dx, dy, dr * 4);
    rg.addColorStop(0, 'rgba(255,246,205,.75)'); rg.addColorStop(1, 'rgba(255,246,205,0)');
    ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(dx, dy, dr * 4, 0, 7); ctx.fill();
    var sd = ctx.createRadialGradient(dx, dy, dr * 0.15, dx, dy, dr);
    sd.addColorStop(0, 'rgba(255,252,235,.98)');
    sd.addColorStop(0.7, 'rgba(255,246,205,.88)');
    sd.addColorStop(1, 'rgba(255,246,205,0)');
    ctx.fillStyle = sd; ctx.beginPath(); ctx.arc(dx, dy, dr, 0, 7); ctx.fill();
    var wg = ctx.createLinearGradient(0, hz, 0, h);
    wg.addColorStop(0, '#7FB2C9'); wg.addColorStop(1, '#3E6F8C');
    ctx.fillStyle = wg; ctx.fillRect(0, hz, w, h - hz);
    ctx.strokeStyle = 'rgba(255,255,255,.28)'; ctx.lineWidth = Math.max(1, 2 * s);
    for (var i = 0; i < 9; i++) {
      var yy = hz + (h - hz) * (i / 9) + 6 * s;
      ctx.beginPath();
      for (var x = 0; x <= w; x += 18 * s) {
        var wy = yy + Math.sin((x / (34 * s)) + i * 1.3 + (o.t || 0) * 0.6) * (2 + i * 0.5) * s;
        x ? ctx.lineTo(x, wy) : ctx.moveTo(x, wy);
      }
      ctx.stroke();
    }
    /* لمعة الشمس على الماية */
    ctx.fillStyle = 'rgba(255,246,205,.45)';
    for (var k = 0; k < 7; k++) {
      var lw = (10 + k * 5) * s;
      ctx.fillRect(dx - lw / 2, hz + 8 * s + k * 13 * s, lw, Math.max(1.4, 2.4 * s));
    }
  }

  function scene(ctx, th, w, h, o) {
    o = o || {};
    if (CURTH === 'house') { roomScene(ctx, th, w, h, o); return; }
    if (CURTH === 'sea') { waterScene(ctx, th, w, h, o); return; }
    o = o || {};
    var s = o.s || 1;
    var hz = o.horizon == null ? h * 0.82 : o.horizon;
    var t = o.t || 0, sp = o.sp == null ? 26 : o.sp;
    var kind = o.kind || 'dunes';
    var i, k;

    var g = ctx.createLinearGradient(0, 0, 0, hz);
    g.addColorStop(0, th.sky[0]); g.addColorStop(1, th.sky[1]);
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, hz);

    var dx = o.lightX == null ? w * 0.78 : o.lightX;
    var dy = o.lightY == null ? hz * 0.2 : o.lightY;
    var dr = Math.min(w, h) * (o.lightR || 0.055);
    var rg = ctx.createRadialGradient(dx, dy, dr * 0.3, dx, dy, dr * 3);
    rg.addColorStop(0, o.lightCol || 'rgba(255,246,205,.7)');
    rg.addColorStop(1, 'rgba(255,246,205,0)');
    ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(dx, dy, dr * 3, 0, 7); ctx.fill();
    var dg = ctx.createRadialGradient(dx, dy, dr * 0.15, dx, dy, dr);
    dg.addColorStop(0, o.discCol || 'rgba(255,249,222,.95)');
    dg.addColorStop(0.72, o.discCol || 'rgba(255,249,222,.85)');
    dg.addColorStop(1, 'rgba(255,246,205,0)');
    ctx.fillStyle = dg;
    ctx.beginPath(); ctx.arc(dx, dy, dr, 0, 7); ctx.fill();

    if (o.clouds) {
      ctx.fillStyle = o.cloudCol || 'rgba(255,255,255,.22)';
      for (i = 0; i < o.clouds; i++) {
        var spanC = w + 180 * s;
        var cx3 = ((w * (0.15 + i * 0.31) - t * sp * (0.12 + i * 0.05)) % spanC + spanC) % spanC - 90 * s;
        var cy3 = hz * (0.16 + (i % 3) * 0.13);
        ctx.beginPath(); ctx.ellipse(cx3, cy3, 44 * s, 8 * s, 0, 0, 7); ctx.fill();
        ctx.beginPath(); ctx.ellipse(cx3 + 16 * s, cy3 - 5 * s, 25 * s, 6.5 * s, 0, 0, 7); ctx.fill();
        ctx.beginPath(); ctx.ellipse(cx3 - 20 * s, cy3 + 3 * s, 20 * s, 5.5 * s, 0, 0, 7); ctx.fill();
      }
    }

    if (kind === 'city') {
      var cg = ctx.createLinearGradient(0, hz - hz * 0.42, 0, hz);
      cg.addColorStop(0, 'rgba(255,196,110,0)');
      cg.addColorStop(1, 'rgba(255,186,96,.30)');
      ctx.fillStyle = cg; ctx.fillRect(0, hz - hz * 0.42, w, hz * 0.42);
    }

    var layers = [
      { a: 0.09, sp: 0.22, hh: 0.15 },
      { a: 0.15, sp: 0.45, hh: 0.22 },
      { a: 0.22, sp: 0.75, hh: 0.30 }
    ];
    for (i = 0; i < layers.length; i++) {
      var L = layers[i], span = w + 200 * s, off = (t * sp * L.sp) % span;
      /* النخل محتاج تباين أعلى من المدينة عشان يبان على سما فاتحة */
      var aa = Math.min(0.9, L.a * (o.alpha || (kind === 'palms' ? 2.4 : kind === 'city' ? 2.6 : 1)));
      ctx.globalAlpha = aa; ctx.fillStyle = th.groundDark;
      if (kind === 'city') {
        /* مدينة حقيقية: بيوت بسقوف ونوافذ مولّعة، مش مستطيلات باهتة */
        var bw = (w / 4.2);
        var bodyInk = i === layers.length - 1 ? 'rgba(10,9,16,.96)' : 'rgba(18,15,26,.72)';
        for (k = 0; k < 10; k++) {
          var bx = ((k * bw * 1.15 - off) % span + span) % span - bw;
          var bh = hz * L.hh * (0.6 + ((k * 41) % 97) / 120);
          var bwid = bw * 0.78;
          ctx.fillStyle = bodyInk;
          ctx.fillRect(bx, hz - bh, bwid, bh);
          ctx.beginPath();
          ctx.moveTo(bx - bwid * 0.09, hz - bh);
          ctx.lineTo(bx + bwid * 0.5, hz - bh - bwid * 0.34);
          ctx.lineTo(bx + bwid * 1.09, hz - bh);
          ctx.closePath(); ctx.fill();
          if (i === layers.length - 1) {
            var cols = Math.max(2, Math.floor(bwid / (11 * s)));
            var rows = Math.max(1, Math.floor(bh / (15 * s)));
            for (var wx = 0; wx < cols; wx++) {
              for (var wy = 0; wy < rows; wy++) {
                if (((wx * 7 + wy * 13 + k * 5) % 5) < 2) continue;
                var lx = bx + bwid * (0.16 + 0.72 * (cols === 1 ? 0.5 : wx / (cols - 1)));
                var ly = hz - bh + bh * (0.2 + 0.62 * (rows === 1 ? 0.4 : wy / (rows - 1)));
                ctx.fillStyle = 'rgba(255,206,110,.85)';
                ctx.fillRect(lx - 1.6 * s, ly - 2 * s, 3.2 * s, 4 * s);
              }
            }
          }
        }
      } else if (kind === 'palms') {
        for (k = 0; k < 7; k++) {
          var pxx = ((k * (span / 6) - off) % span + span) % span - 60 * s;
          var hh2 = hz * L.hh * (1.25 + ((k * 29) % 40) / 100);
          var lean = ((k % 3) - 1) * 0.09;
          var tx2 = pxx + hh2 * lean;
          ctx.save();
          ctx.strokeStyle = th.groundDark; ctx.lineWidth = Math.max(1.3, 2.6 * s);
          ctx.beginPath(); ctx.moveTo(pxx, hz);
          ctx.quadraticCurveTo(pxx + hh2 * lean * 0.5, hz - hh2 * 0.55, tx2, hz - hh2);
          ctx.stroke();
          for (var q = -2; q <= 2; q++) {
            ctx.beginPath();
            ctx.ellipse(tx2 + q * 8 * s, hz - hh2 + Math.abs(q) * 3.6 * s,
              17 * s, 4.6 * s, q * 0.46, 0, 7);
            ctx.fill();
          }
          ctx.restore();
        }
      } else {
        ctx.beginPath();
        ctx.moveTo(-4, hz);
        for (k = 0; k <= w + 8; k += 12) {
          var yy = hz - hz * L.hh * (0.55 + 0.45 * Math.sin((k + off * 1.6) / (86 * s) + i * 1.7));
          ctx.lineTo(k, yy);
        }
        ctx.lineTo(w + 4, hz); ctx.closePath(); ctx.fill();
      }
    }
    ctx.globalAlpha = 1;

    var gg = ctx.createLinearGradient(0, hz, 0, h);
    gg.addColorStop(0, th.ground); gg.addColorStop(1, th.groundDark);
    ctx.fillStyle = gg; ctx.fillRect(0, hz, w, h - hz);
    if (kind === 'city') {
      ctx.fillStyle = 'rgba(255,214,130,.10)'; ctx.fillRect(0, hz, w, (h - hz) * 0.34);
      ctx.fillStyle = 'rgba(255,206,110,.28)'; ctx.fillRect(0, hz - 1.5 * s, w, 3 * s);
    }
    ctx.fillStyle = th.groundDark; ctx.fillRect(0, hz, w, 2.5 * s);
    ctx.fillStyle = 'rgba(255,255,255,.16)'; ctx.fillRect(0, hz + 2.5 * s, w, 1.3 * s);
    var step = 24 * s, tk = (t * sp * s) % step;
    ctx.fillStyle = 'rgba(0,0,0,.10)';
    for (k = tk - step; k < w + step; k += step) ctx.fillRect(k, hz + 9 * s, 10 * s, 2 * s);
    return hz;
  }

  /* ---- شريط نص مقروء فوق أي حاجة ---- */
  function textPill(ctx, text, cx, y, S, th, size) {
    size = size || 13;
    ctx.save();
    ctx.font = '700 ' + Math.round(size * S) + 'px "Noto Kufi Arabic",Tahoma,Arial';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    var w = ctx.measureText(text).width + 20 * S, h = 26 * S;
    ctx.fillStyle = 'rgba(0,0,0,.42)';
    var x = cx - w / 2, yy = y - h / 2, r = h / 2;
    ctx.beginPath();
    ctx.moveTo(x + r, yy);
    ctx.arcTo(x + w, yy, x + w, yy + h, r);
    ctx.arcTo(x + w, yy + h, x, yy + h, r);
    ctx.arcTo(x, yy + h, x, yy, r);
    ctx.arcTo(x, yy, x + w, yy, r);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.fillText(text, cx, y + 1);
    ctx.restore();
  }

  /* ---- ظل تحت الشخصية ---- */
  function shadow(ctx, x, y, rw, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha == null ? 0.22 : alpha;
    ctx.fillStyle = '#000';
    ctx.beginPath(); ctx.ellipse(x, y, rw, rw * 0.32, 0, 0, 7); ctx.fill();
    ctx.restore();
  }

  g.FX = {
    makeLayers: makeLayers, scene: scene, setTheme: setTheme,
    drawLayers: function (ctx, L, W, H, offX, offY) {
      var sp = [0.18, 0.42, 0.75];
      for (var i = 0; i < L.length; i++) {
        var ox = -((offX * sp[i]) % W);
        var oy = -((offY * sp[i]) % H);
        ctx.drawImage(L[i], ox, oy, W, H);
        if (ox !== 0) ctx.drawImage(L[i], ox + W, oy, W, H);
        if (oy !== 0) ctx.drawImage(L[i], ox, oy + H, W, H);
      }
    },
    burst: burst, update: update, draw: drawP, clear: clear, shadow: shadow, textPill: textPill
  };
})(typeof window !== 'undefined' ? window : this);
