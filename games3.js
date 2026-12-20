/* استوديو جمال — «مغامرة طريق»: ممر بيروح بعيد، حاجات بتلمّها بإيدك، حراس في سكتك */
(function (g) {
  'use strict';
  var G = g.GAMES = g.GAMES || {};

  function h1(i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }

  G.road = {
    create: function (env) {
      var st = env.st, th = env.th, mul = env.mul;
      var w = env.W, h = env.H, s = env.S;
      var cv = document.getElementById('cv');
      var heroY = 0.74;
      var u = 0, vu = 0;
      var items = [], foes = [], parts = [], motes = [];
      var hp = 3, inv = 0, atk = 0, atkCd = 0, dash = 0, dashCd = 0, dir = 1;
      var dist = 0, spd = 0, tI = 0.8, tF = 1.9, shake = 0, hint = 3.2, hurt = 0, ph = 0;
      var ptrs = {}, B = {}, pressed = { l: 0, r: 0 };

      /* حصى وشقوق وذرّات — أرقام ثابتة كل مرة */
      var peb = [], cracks = [], rocks = [], palms = [], dunes = [];
      (function seed() {
        var i;
        for (i = 0; i < 64; i++) peb.push({ u: (h1(i) * 2 - 1) * 0.96, o: h1(i + 90), r: 0.9 + h1(i + 40) * 2.6, t: h1(i + 7) });
        for (i = 0; i < 5; i++) cracks.push({ u: (h1(i + 300) * 2 - 1) * 0.8, o: h1(i + 310), len: 22 + h1(i + 320) * 46, tilt: (h1(i + 330) - 0.5) * 2 });
        for (i = 0; i < 9; i++) rocks.push({ u: (h1(i + 500) * 2 - 1) * 0.2, o: h1(i + 510), r: 8 + h1(i + 520) * 16, side: i % 2 ? 1 : -1, lay: i < 4 ? 0.55 : 1.15 });
        for (i = 0; i < 6; i++) palms.push({ o: h1(i + 700), side: i % 2 ? 1 : -1, k: 0.62 + h1(i + 710) * 0.6, off: 26 + h1(i + 720) * 54 });
        for (i = 0; i < 8; i++) dunes.push({ o: h1(i + 800), side: i % 2 ? 1 : -1, r: 60 + h1(i + 810) * 70 });
        for (i = 0; i < 30; i++) motes.push({ x: h1(i + 900), y: h1(i + 910), vx: 0.02 + h1(i + 920) * 0.05, vy: 0.03 + h1(i + 930) * 0.06, r: 0.6 + h1(i + 940) * 1.5, a: 0.10 + h1(i + 950) * 0.22 });
      })();

      function halfW(y) { return (0.17 + 0.47 * (y / h)) * w; }
      function xAt(uu, y) { return w / 2 + uu * halfW(y); }
      function scaleAt(y) { return 0.34 + 0.66 * (y / h); }
      function wob(y) { return (h1(Math.floor((y + dist * 0.9) / 64)) - 0.5) * 0.055 * halfW(y); }

      function layout() {
        w = env.W; h = env.H; s = env.S;
        var pad = 14 * s, bs = Math.max(46, 62 * s);
        B.l = { x: pad, y: h - bs - pad, w: bs, h: bs };
        B.r = { x: pad + bs + 10 * s, y: h - bs - pad, w: bs, h: bs };
        B.hit = { x: w - bs - pad, y: h - bs - pad - 26 * s, w: bs, h: bs };
        B.roll = { x: w - bs - pad, y: h - bs - pad - bs * 2 - 36 * s, w: bs, h: bs };
      }
      layout();
      spd = 128 * s * mul;

      function inB(b, p) { return p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h; }
      function spawnItem() { items.push({ u: env.rnd(-0.78, 0.78), y: 0.06 * h, spin: env.rnd(0, 6) }); }
      function spawnFoe() { foes.push({ u: env.rnd(-0.72, 0.72), y: 0.04 * h, sway: env.rnd(0, 6), dead: 0 }); }
      function burst(px, py, col, n) {
        for (var i = 0; i < n; i++) parts.push({ x: px, y: py, vx: env.rnd(-90, 90) * s, vy: env.rnd(-150, -20) * s, life: env.rnd(0.25, 0.6), r: env.rnd(1.6, 3.4) * s, col: col });
      }

      function lp(e) { var r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * w, y: (e.clientY - r.top) / r.height * h }; }
      function down(e) {
        var p = lp(e); ptrs[e.pointerId] = p;
        if (inB(B.hit, p)) { if (atkCd <= 0) { atk = 0.2; atkCd = 0.34; if (env.sfx) env.sfx.hit(); } return; }
        if (inB(B.roll, p)) { if (dashCd <= 0) { dash = 0.32; dashCd = 0.85; if (env.sfx) env.sfx.jump(); } return; }
        if (inB(B.l, p)) { pressed.l = 1; return; }
        if (inB(B.r, p)) { pressed.r = 1; return; }
      }
      function move(e) { if (ptrs[e.pointerId]) ptrs[e.pointerId] = lp(e); }
      function up(e) { var p = ptrs[e.pointerId]; delete ptrs[e.pointerId]; if (p) { if (inB(B.l, p)) pressed.l = 0; if (inB(B.r, p)) pressed.r = 0; } pressed.l = 0; pressed.r = 0; }
      cv.addEventListener('pointerdown', down);
      cv.addEventListener('pointermove', move);
      cv.addEventListener('pointerup', up);
      cv.addEventListener('pointercancel', up);

      /* ---------- البطل: بني آدم، مش بيضة ---------- */
      function drawHero(ctx, px, py, hs, fdir, walk, atkP) {
        ctx.save(); ctx.translate(px, py);
        ctx.fillStyle = 'rgba(0,0,0,.20)';
        ctx.beginPath(); ctx.ellipse(0, 0, hs * 0.44, hs * 0.14, 0, 0, 7); ctx.fill();
        var sw = Math.sin(walk) * hs * 0.16;
        ctx.strokeStyle = th.ink; ctx.lineWidth = Math.max(2, hs * 0.13); ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-hs * 0.09, -hs * 0.30); ctx.lineTo(-hs * 0.09 + sw, -hs * 0.02); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(hs * 0.09, -hs * 0.30); ctx.lineTo(hs * 0.09 - sw, -hs * 0.02); ctx.stroke();
        /* جلابية */
        ctx.fillStyle = th.hero;
        ctx.beginPath();
        ctx.moveTo(-hs * 0.24, -hs * 0.26);
        ctx.quadraticCurveTo(-hs * 0.30, -hs * 0.62, -hs * 0.17, -hs * 0.70);
        ctx.lineTo(hs * 0.17, -hs * 0.70);
        ctx.quadraticCurveTo(hs * 0.30, -hs * 0.62, hs * 0.24, -hs * 0.26);
        ctx.closePath(); ctx.fill();
        /* شال */
        ctx.fillStyle = th.accent;
        ctx.beginPath();
        ctx.moveTo(-hs * 0.20, -hs * 0.68);
        ctx.lineTo(hs * 0.20, -hs * 0.68);
        ctx.lineTo(hs * 0.10, -hs * 0.46);
        ctx.lineTo(-hs * 0.10, -hs * 0.46);
        ctx.closePath(); ctx.fill();
        /* ذراع */
        var armA = atkP > 0 ? -1.1 : (0.35 + Math.sin(walk + 1) * 0.35);
        ctx.strokeStyle = th.hero; ctx.lineWidth = Math.max(2, hs * 0.11);
        ctx.beginPath(); ctx.moveTo(hs * 0.14 * fdir, -hs * 0.60);
        ctx.lineTo(hs * 0.14 * fdir + Math.sin(armA) * hs * 0.34 * fdir, -hs * 0.60 + Math.cos(armA) * hs * 0.34);
        ctx.stroke();
        /* راس وشعر */
        ctx.fillStyle = '#e7c49b';
        ctx.beginPath(); ctx.arc(0, -hs * 0.82, hs * 0.155, 0, 7); ctx.fill();
        ctx.fillStyle = th.ink;
        ctx.beginPath(); ctx.arc(0, -hs * 0.86, hs * 0.165, Math.PI * 1.05, Math.PI * 1.95); ctx.fill();
        ctx.beginPath(); ctx.ellipse(-hs * 0.05 * fdir, -hs * 0.99, hs * 0.13, hs * 0.07, -0.3 * fdir, 0, 7); ctx.fill();
        ctx.fillStyle = '#2a2118';
        ctx.beginPath(); ctx.arc(hs * 0.06 * fdir, -hs * 0.83, hs * 0.022, 0, 7); ctx.fill();
        ctx.restore();
      }

      return {
        resize: function () { layout(); },
        step: function (dt) {
          var i, o;
          var acc = 0;
          if (pressed.l) acc -= 1; if (pressed.r) acc += 1;
          if (dash > 0) { acc = 0; vu = dir * 3.4; dash -= dt; } else vu = acc * 2.5;
          if (dashCd > 0) dashCd -= dt;
          if (acc !== 0) dir = acc > 0 ? 1 : -1;
          u += vu * dt * 1.15;
          if (u < -0.92) u = -0.92; if (u > 0.92) u = 0.92;
          if (atk > 0) atk -= dt;
          if (atkCd > 0) atkCd -= dt;
          if (inv > 0) inv -= dt;
          if (shake > 0) shake -= dt;
          if (hurt > 0) hurt -= dt;
          if (hint > 0) hint -= dt;
          ph += dt * (4 + Math.abs(vu) * 4 + spd / (70 * s));

          dist += spd * dt;
          spd = (128 + Math.min(dist / (s * 260), 46)) * s * mul;

          tI -= dt; if (tI <= 0) { spawnItem(); tI = Math.max(0.55, env.rnd(0.85, 1.5) - 0.05 * st.lv); }
          tF -= dt; if (tF <= 0) { spawnFoe(); tF = Math.max(0.7, env.rnd(1.5, 2.4) - 0.1 * st.lv); }

          var hy = heroY * h, hu = u;
          for (i = items.length - 1; i >= 0; i--) {
            o = items[i]; o.y += spd * dt; o.spin += dt * 3;
            if (o.y > h + 40) { items.splice(i, 1); continue; }
            if (Math.abs(o.y - hy) < 24 * s * scaleAt(o.y) && Math.abs(o.u - hu) < 0.17) {
              items.splice(i, 1); st.score += 1;
              if (env.sfx) env.sfx.coin();
              burst(xAt(o.u, o.y), o.y, th.accent, 9);
            }
          }
          for (i = foes.length - 1; i >= 0; i--) {
            o = foes[i]; o.y += spd * 0.92 * dt; o.sway += dt * 2;
            if (o.dead > 0) { o.dead -= dt; if (o.dead <= 0) foes.splice(i, 1); continue; }
            if (o.y > h + 50) { foes.splice(i, 1); continue; }
            var near = Math.abs(o.y - hy) < 30 * s * scaleAt(o.y) && Math.abs(o.u - hu) < 0.2;
            if (near && atk > 0) { o.dead = 0.22; if (env.sfx) env.sfx.coin(); burst(xAt(o.u, o.y), o.y - 10 * s, th.danger, 12); continue; }
            if (near && inv <= 0 && dash <= 0) {
              hp -= 1; inv = 1.3; shake = 0.3; hurt = 0.35;
              if (env.sfx) env.sfx.hit();
              burst(xAt(o.u, o.y), o.y - 10 * s, '#fff', 10);
              if (hp <= 0) { env.end(); return; }
            }
          }
          for (i = parts.length - 1; i >= 0; i--) {
            var p = parts[i];
            p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 420 * s * dt; p.life -= dt;
            if (p.life <= 0) parts.splice(i, 1);
          }
          for (i = 0; i < motes.length; i++) {
            var m = motes[i];
            m.x += m.vx * dt; m.y -= m.vy * dt;
            if (m.y < -0.02) { m.y = 1.02; m.x = h1(i + dist) ; }
            if (m.x > 1.02) m.x = -0.02;
          }
        },

        draw: function (ctx) {
          var sx = shake > 0 ? (Math.random() - 0.5) * 7 * s * (shake / 0.3) : 0;
          var sy = shake > 0 ? (Math.random() - 0.5) * 5 * s * (shake / 0.3) : 0;
          ctx.save(); ctx.translate(sx, sy);
          var i, side;

          /* شمس قوية بتوهّج */
          var sunX = w * 0.79, sunY = h * 0.14, sunR = 30 * s;
          var g1 = ctx.createRadialGradient(sunX, sunY, sunR * 0.2, sunX, sunY, sunR * 6.2);
          g1.addColorStop(0, 'rgba(255,246,214,.95)');
          g1.addColorStop(0.22, 'rgba(255,214,140,.42)');
          g1.addColorStop(1, 'rgba(255,190,110,0)');
          ctx.fillStyle = g1; ctx.fillRect(0, 0, w, h * 0.75);
          ctx.fillStyle = '#fff8e0';
          ctx.beginPath(); ctx.arc(sunX, sunY, sunR, 0, 7); ctx.fill();
          ctx.fillStyle = 'rgba(255,238,190,.55)';
          ctx.beginPath(); ctx.arc(sunX, sunY, sunR * 1.5, 0, 7); ctx.fill();

          /* كثبان بعيدة (أبطأ حاجة) */
          for (i = 0; i < dunes.length; i++) {
            var d = dunes[i], dy = ((d.o * (h + 240)) + dist * 0.18) % (h + 240) - 120;
            var dx = w / 2 + d.side * (halfW(dy) + 40 * s + d.r * 0.3 * s);
            ctx.fillStyle = 'rgba(120,84,52,.20)';
            ctx.beginPath(); ctx.ellipse(dx, dy, d.r * scaleAt(dy) * s, d.r * 0.42 * scaleAt(dy) * s, 0, 0, 7); ctx.fill();
          }

          /* نخل بعيد */
          for (i = 0; i < palms.length; i++) {
            var pm = palms[i], py2 = ((pm.o * (h + 260)) + dist * 0.42) % (h + 260) - 130;
            var psc = scaleAt(py2) * pm.k * s;
            var pxx = w / 2 + pm.side * (halfW(py2) + pm.off * psc);
            ctx.strokeStyle = 'rgba(70,48,30,.55)'; ctx.lineWidth = Math.max(1.2, 2.6 * psc);
            ctx.beginPath(); ctx.moveTo(pxx, py2); ctx.quadraticCurveTo(pxx + pm.side * 3 * psc, py2 - 26 * psc, pxx + pm.side * 5 * psc, py2 - 46 * psc); ctx.stroke();
            ctx.fillStyle = 'rgba(58,74,40,.62)';
            for (var f = 0; f < 5; f++) {
              var fa = -Math.PI / 2 + (f - 2) * 0.5;
              ctx.beginPath();
              ctx.moveTo(pxx + pm.side * 5 * psc, py2 - 46 * psc);
              ctx.quadraticCurveTo(pxx + pm.side * 5 * psc + Math.cos(fa) * 16 * psc, py2 - 46 * psc + Math.sin(fa) * 12 * psc,
                pxx + pm.side * 5 * psc + Math.cos(fa) * 24 * psc, py2 - 46 * psc + Math.sin(fa) * 18 * psc);
              ctx.lineWidth = Math.max(1, 2.4 * psc); ctx.strokeStyle = 'rgba(58,74,40,.62)'; ctx.stroke();
            }
          }

          /* الممر بحواف غير منتظمة */
          ctx.beginPath();
          ctx.moveTo(w / 2 - halfW(0) - wob(0), -10);
          for (var y = 0; y <= h + 12; y += 14) ctx.lineTo(w / 2 - halfW(y) - wob(y), y);
          for (var y2 = h + 12; y2 >= -10; y2 -= 14) ctx.lineTo(w / 2 + halfW(y2) + wob(y2), y2);
          ctx.closePath();
          ctx.fillStyle = th.ground; ctx.fill();
          ctx.save(); ctx.clip();

          /* تراب الممر: حصى */
          for (i = 0; i < peb.length; i++) {
            var pb = peb[i];
            var py3 = ((pb.o * (h + 80)) + dist * 0.95) % (h + 80) - 40;
            var psc2 = scaleAt(py3) * s;
            var px3 = xAt(pb.u * 0.95, py3);
            ctx.fillStyle = pb.t > 0.55 ? 'rgba(255,255,255,.16)' : 'rgba(60,38,18,.20)';
            ctx.beginPath(); ctx.ellipse(px3, py3, pb.r * psc2, pb.r * 0.62 * psc2, 0, 0, 7); ctx.fill();
          }
          /* شقوق */
          ctx.strokeStyle = 'rgba(70,45,22,.22)'; ctx.lineWidth = Math.max(1, 1.6 * s);
          for (i = 0; i < cracks.length; i++) {
            var ck = cracks[i];
            var cy = ((ck.o * (h + 120)) + dist * 0.95) % (h + 120) - 60;
            var cx0 = xAt(ck.u, cy);
            ctx.beginPath(); ctx.moveTo(cx0, cy);
            ctx.lineTo(cx0 + ck.tilt * 7 * s, cy + ck.len * 0.45 * s);
            ctx.lineTo(cx0 - ck.tilt * 5 * s, cy + ck.len * 0.8 * s);
            ctx.stroke();
          }
          /* ظل على الجناب جوه الممر */
          var shl = ctx.createLinearGradient(w / 2 - halfW(h), 0, w / 2 - halfW(h) + 60 * s, 0);
          shl.addColorStop(0, 'rgba(60,36,14,.30)'); shl.addColorStop(1, 'rgba(60,36,14,0)');
          ctx.fillStyle = shl; ctx.fillRect(0, 0, w, h);
          var shr = ctx.createLinearGradient(w / 2 + halfW(h), 0, w / 2 + halfW(h) - 60 * s, 0);
          shr.addColorStop(0, 'rgba(60,36,14,.30)'); shr.addColorStop(1, 'rgba(60,36,14,0)');
          ctx.fillStyle = shr; ctx.fillRect(0, 0, w, h);
          ctx.restore();

          /* صخور الجناب: طبقتين بسرعات مختلفة */
          for (i = 0; i < rocks.length; i++) {
            var rk = rocks[i];
            var ry = ((rk.o * (h + 200)) + dist * rk.lay) % (h + 200) - 100;
            var rsc = scaleAt(ry) * s;
            var rxx = w / 2 + rk.side * (halfW(ry) + (10 + rk.r * 0.7) * rsc);
            ctx.fillStyle = 'rgba(0,0,0,.16)';
            ctx.beginPath(); ctx.ellipse(rxx, ry + 3 * rsc, rk.r * 1.15 * rsc, rk.r * 0.42 * rsc, 0, 0, 7); ctx.fill();
            ctx.fillStyle = i < 4 ? 'rgba(150,110,70,.55)' : th.groundDark;
            ctx.beginPath();
            ctx.moveTo(rxx - rk.r * rsc, ry);
            ctx.lineTo(rxx - rk.r * 0.6 * rsc, ry - rk.r * 0.85 * rsc);
            ctx.lineTo(rxx + rk.r * 0.2 * rsc, ry - rk.r * 1.05 * rsc);
            ctx.lineTo(rxx + rk.r * 0.9 * rsc, ry - rk.r * 0.5 * rsc);
            ctx.lineTo(rxx + rk.r * rsc, ry);
            ctx.closePath(); ctx.fill();
            ctx.fillStyle = 'rgba(255,255,255,.14)';
            ctx.beginPath(); ctx.moveTo(rxx - rk.r * 0.55 * rsc, ry - rk.r * 0.8 * rsc);
            ctx.lineTo(rxx + rk.r * 0.18 * rsc, ry - rk.r * 1.0 * rsc);
            ctx.lineTo(rxx + rk.r * 0.5 * rsc, ry - rk.r * 0.55 * rsc); ctx.closePath(); ctx.fill();
          }

          /* الحاجات */
          for (i = 0; i < items.length; i++) {
            var it = items[i], ix = xAt(it.u, it.y), isc = scaleAt(it.y);
            ctx.save(); ctx.translate(ix, it.y - 8 * isc * s);
            var ig = ctx.createRadialGradient(0, 0, 1, 0, 0, 15 * isc * s);
            ig.addColorStop(0, 'rgba(255,240,180,.55)'); ig.addColorStop(1, 'rgba(255,220,120,0)');
            ctx.fillStyle = ig; ctx.beginPath(); ctx.arc(0, 0, 15 * isc * s, 0, 7); ctx.fill();
            env.drawStar(ctx, 0, 0, 9 * isc * s, th.accent, it.spin);
            ctx.restore();
          }

          /* الحراس */
          for (var j = 0; j < foes.length; j++) {
            var fo = foes[j], fx = xAt(fo.u + Math.sin(fo.sway) * 0.02, fo.y), fsc = scaleAt(fo.y) * s;
            ctx.save(); ctx.translate(fx, fo.y);
            ctx.fillStyle = 'rgba(0,0,0,.22)';
            ctx.beginPath(); ctx.ellipse(0, 2 * fsc, 11 * fsc, 4 * fsc, 0, 0, 7); ctx.fill();
            ctx.fillStyle = fo.dead > 0 ? 'rgba(255,255,255,.7)' : th.danger;
            ctx.beginPath();
            ctx.moveTo(-9 * fsc, 0); ctx.lineTo(-7 * fsc, -24 * fsc);
            ctx.lineTo(7 * fsc, -24 * fsc); ctx.lineTo(9 * fsc, 0);
            ctx.closePath(); ctx.fill();
            ctx.beginPath(); ctx.arc(0, -29 * fsc, 7.5 * fsc, 0, 7); ctx.fill();
            ctx.fillStyle = '#fff';
            ctx.fillRect(-5 * fsc, -32 * fsc, 3.2 * fsc, 2.4 * fsc);
            ctx.fillRect(1.8 * fsc, -32 * fsc, 3.2 * fsc, 2.4 * fsc);
            ctx.restore();
          }

          /* البطل */
          var hx = xAt(u, heroY * h), hy = heroY * h, hs = 40 * s;
          if (inv > 0 && ((inv * 12) | 0) % 2 === 0) ctx.globalAlpha = 0.45;
          drawHero(ctx, hx, hy, hs, dir, ph, atk);
          ctx.globalAlpha = 1;
          if (atk > 0) {
            ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 3 * s;
            ctx.beginPath(); ctx.arc(hx + dir * 10 * s, hy - hs * 0.6, 26 * s, -Math.PI * 0.9, -Math.PI * 0.1); ctx.stroke();
          }
          if (dash > 0) {
            ctx.fillStyle = 'rgba(255,255,255,.35)';
            for (var d2 = 1; d2 <= 3; d2++) { ctx.beginPath(); ctx.arc(hx - dir * d2 * 12 * s, hy - hs * 0.5, (8 - d2 * 1.6) * s, 0, 7); ctx.fill(); }
          }

          for (var k = 0; k < parts.length; k++) {
            var pp = parts[k];
            ctx.globalAlpha = Math.max(0, pp.life * 2);
            ctx.fillStyle = pp.col;
            ctx.beginPath(); ctx.arc(pp.x, pp.y, pp.r, 0, 7); ctx.fill();
          }
          ctx.globalAlpha = 1;

          /* ذرّات تراب في الجو */
          for (i = 0; i < motes.length; i++) {
            var mo = motes[i];
            ctx.fillStyle = 'rgba(255,236,200,' + mo.a + ')';
            ctx.beginPath(); ctx.arc(mo.x * w, mo.y * h, mo.r * s, 0, 7); ctx.fill();
          }

          /* قلوب */
          for (var hh = 0; hh < 3; hh++) {
            ctx.fillStyle = hh < hp ? '#e0533c' : 'rgba(255,255,255,.22)';
            var bx = 16 * s + hh * 20 * s, by = 60 * s;
            ctx.beginPath();
            ctx.moveTo(bx, by + 6 * s);
            ctx.bezierCurveTo(bx - 9 * s, by - 2 * s, bx - 2 * s, by - 9 * s, bx, by - 3 * s);
            ctx.bezierCurveTo(bx + 2 * s, by - 9 * s, bx + 9 * s, by - 2 * s, bx, by + 6 * s);
            ctx.fill();
          }

          /* أزرار التاتش */
          var btns = [['l', B.l, '◀'], ['r', B.r, '▶'], ['hit', B.hit, 'ضرب'], ['roll', B.roll, '↻']];
          for (var b = 0; b < btns.length; b++) {
            var key = btns[b][0], box = btns[b][1], gl = btns[b][2];
            var act = (key === 'hit' && atk > 0) || (key === 'roll' && dash > 0) || (key === 'l' && pressed.l) || (key === 'r' && pressed.r);
            ctx.fillStyle = act ? 'rgba(255,255,255,.42)' : 'rgba(20,14,9,.34)';
            env.rr(ctx, box.x, box.y, box.w, box.h, box.w * 0.32); ctx.fill();
            ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = Math.max(1, 2 * s); ctx.stroke();
            ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.font = '700 ' + Math.round((key === 'hit' ? 17 : 24) * s) + 'px "Noto Kufi Arabic",Tahoma,Arial';
            ctx.fillText(gl, box.x + box.w / 2, box.y + box.h / 2 + 1);
          }
          ctx.font = '700 ' + Math.round(10 * s) + 'px "Noto Kufi Arabic",Tahoma,Arial';
          ctx.fillStyle = 'rgba(255,255,255,.9)';
          ctx.fillText('رول', B.roll.x + B.roll.w / 2, B.roll.y + B.roll.h - 9 * s);

          if (hint > 0) {
            ctx.globalAlpha = Math.min(1, hint);
            ctx.fillStyle = 'rgba(20,14,9,.55)';
            env.rr(ctx, w / 2 - 108 * s, h * 0.4, 216 * s, 34 * s, 17 * s); ctx.fill();
            ctx.fillStyle = '#fff'; ctx.font = '700 ' + Math.round(12 * s) + 'px "Noto Kufi Arabic",Tahoma,Arial';
            ctx.fillText('امشي بالأسهم · اضرب اللي في سكتك', w / 2, h * 0.4 + 17 * s);
            ctx.globalAlpha = 1;
          }
          if (hurt > 0) { ctx.fillStyle = 'rgba(224,83,60,' + (hurt * 0.5) + ')'; ctx.fillRect(0, 0, w, h); }
          ctx.restore();
        },
        scoreLabel: function (v) { return String(Math.floor(v)); }
      };
    }
  };
})(typeof window !== 'undefined' ? window : this);
