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
    makeLayers: makeLayers,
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
