/* استوديو جمال — أنواع اللعب: جري، مقلوب، جمع، تفادي */
(function (g) {
  'use strict';
  var G = g.GAMES = g.GAMES || {};

  /* ============ ١) جري وقفز ============ */
  G.run = {
    create: function (env) {
      var st = env.st, P = env.P, th = env.th, mul = env.mul;
      var w = env.W, h = env.H, s = env.S;
      var gy, pw, ph, px, py, vy = 0, onG = true, coy = 0, obs = [], coins = [], speed = 0, dist = 0, spawn = 1.8, run = 0, bonus = 0, sq = 0, trail = 0;

      function resize(nw, nh, ns) {
        w = nw; h = nh; s = ns;
        gy = h * 0.84;
        pw = Math.min(40 * s, w * 0.15); ph = pw * 1.15;
        px = w * 0.64;
        py = gy - ph; onG = true; vy = 0;
      }
      resize(w, h, s);
      speed = 250 * s * mul;

      function spawnOne() {
        var ow = env.rnd(16, 34) * s, oh = env.rnd(26, 58) * s;
        obs.push({ x: -ow - 6, y: gy - oh, w: ow, h: oh, tall: oh > 44 * s });
        if (Math.random() < 0.6) {
          var n = 3, base = -ow - 40 * s;
          for (var k = 0; k < n; k++) {
            coins.push({ x: base - k * 26 * s, y: gy - 52 * s - Math.sin(k / (n - 1) * Math.PI) * 46 * s, r: 9 * s });
          }
        }
      }

      return {
        resize: resize,
        onDown: function () {
          if (onG || coy > 0) { vy = -790 * s; onG = false; coy = 0; sq = 0.18; if (env.sfx) env.sfx.jump(); }
        },
        onUp: function () { if (vy < -260 * s) vy *= 0.55; },
        step: function (dt) {
          st.t += 0;
          run += dt;
          speed = (250 + Math.min(run, 70) * 5.5) * s * mul;
          dist += speed * dt;
          st.score = dist / (22 * s) + bonus;

          if (!onG) {
            vy += 2500 * s * dt;
            py += vy * dt;
            if (py >= gy - ph) {
              py = gy - ph; vy = 0; onG = true; sq = -0.2;
              if (env.fx) env.fx.burst(px + pw / 2, gy - 2, th.groundDark, 7, { angle: -Math.PI / 2, spread: 2.6, speed: 70, grav: 120, life: 0.45, r: 2.2 * s });
            }
          } else { coy = 0.09; }
          if (!onG && coy > 0) coy -= dt;
          if (P.down && vy < -260 * s) vy *= 0.985;

          sq -= sq * Math.min(1, dt * 9);
          trail += dt;
          if (trail > 0.09 && env.fx) { trail = 0; env.fx.burst(px + pw * 0.15, gy - 4 * s, th.ground, 1, { angle: Math.PI, spread: 0.9, speed: 30, grav: -10, life: 0.35, r: 1.8 * s }); }
          spawn -= dt;
          if (spawn <= 0) { spawnOne(); spawn = Math.max(0.62, env.rnd(0.8, 1.3) * (340 * s / speed)); }
          var me = { x: px, y: py, w: pw, h: ph };
          for (var i = obs.length - 1; i >= 0; i--) {
            var o = obs[i];
            o.x += speed * dt;
            if (o.x > w + 20) { obs.splice(i, 1); continue; }
            if (env.hit(me, o, 5 * s)) { if (env.sfx) env.sfx.hit(); env.end(); return; }
          }
          for (var c2 = coins.length - 1; c2 >= 0; c2--) {
            var cn = coins[c2];
            cn.x += speed * dt;
            if (cn.x > w + 20) { coins.splice(c2, 1); continue; }
            if (env.hit(me, { x: cn.x - cn.r, y: cn.y - cn.r, w: cn.r * 2, h: cn.r * 2 })) {
              coins.splice(c2, 1); bonus += 2; if (env.sfx) env.sfx.coin();
            }
          }
        },
        draw: function (ctx) {
          if (env.scroll) env.scroll(dist * 0.35, 0);
          ctx.fillStyle = th.ground; ctx.fillRect(0, gy, w, h - gy);
          var grd = ctx.createLinearGradient(0, gy, 0, h);
          grd.addColorStop(0, 'rgba(0,0,0,.10)'); grd.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = grd; ctx.fillRect(0, gy, w, h - gy);
          ctx.fillStyle = th.groundDark; ctx.fillRect(0, gy, w, 3 * s);
          var off = dist % (44 * s);
          ctx.fillStyle = 'rgba(255,255,255,.35)';
          for (var d = -44 * s + off; d < w; d += 44 * s) ctx.fillRect(d, gy + 12 * s, 18 * s, 2.5 * s);
          for (var i = 0; i < obs.length; i++) {
            var o = obs[i];
            ctx.fillStyle = th.groundDark;
            env.rr(ctx, o.x, o.y, o.w, o.h, 5 * s); ctx.fill();
            ctx.fillStyle = 'rgba(255,255,255,.18)';
            env.rr(ctx, o.x + 3 * s, o.y + 3 * s, o.w * 0.4, o.h * 0.3, 3 * s); ctx.fill();
          }
          for (var ci = 0; ci < coins.length; ci++) {
            var c3 = coins[ci];
            var spin = Math.abs(Math.cos(st.t * 4 + c3.x * 0.02));
            ctx.save(); ctx.translate(c3.x, c3.y); ctx.scale(0.35 + 0.65 * spin, 1);
            ctx.fillStyle = th.accent;
            ctx.beginPath(); ctx.arc(0, 0, c3.r, 0, 7); ctx.fill();
            ctx.strokeStyle = 'rgba(40,25,10,.45)'; ctx.lineWidth = 1.6 * s; ctx.stroke();
            ctx.restore();
            ctx.fillStyle = 'rgba(255,255,255,.6)';
            ctx.beginPath(); ctx.arc(c3.x - c3.r * 0.3, c3.y - c3.r * 0.3, c3.r * 0.3, 0, 7); ctx.fill();
          }
          env.drawHero(0, ctx, px, py, pw, th, { rot: onG ? 0 : Math.min(vy / (2400 * s), 0.25), sx: 1 - sq, sy: 1 + sq, ground: gy });
        },
        scoreLabel: function (v) { return Math.floor(v) + ' م'; }
      };
    }
  };

  /* ============ ٢) اقلب الجاذبية ============ */
  G.flip = {
    create: function (env) {
      var st = env.st, P = env.P, th = env.th, mul = env.mul;
      var w = env.W, h = env.H, s = env.S;
      var fy, cy, pw, ph, px, py, vy = 0, dir = 1, obs = [], dist = 0, spawn = 1.8, speed = 0, run = 0, flipT = 0, sq = 0;

      function resize(nw, nh, ns) {
        w = nw; h = nh; s = ns;
        fy = h * 0.86; cy = h * 0.1;
        pw = Math.min(32 * s, w * 0.12); ph = pw * 1.15;
        px = w * 0.66;
        py = fy - ph; vy = 0;
      }
      resize(w, h, s);

      return {
        resize: resize,
        onDown: function () {
          dir = -dir; vy = 0; flipT = 0.18; sq = 0.2; if (env.sfx) env.sfx.jump();
          if (env.fx) env.fx.burst(px + pw / 2, dir > 0 ? cy : fy, th.accent, 6, { speed: 70, grav: 0, life: 0.4, r: 2 * s });
        },
        step: function (dt) {
          run += dt; flipT = Math.max(0, flipT - dt);
          speed = (250 + Math.min(run, 70) * 5) * s * mul;
          dist += speed * dt;
          st.score = dist / (24 * s);

          vy += 2200 * s * dt * dir;
          py += vy * dt;
          sq -= sq * Math.min(1, dt * 9);
          if (dir > 0 && py > fy - ph) { py = fy - ph; vy = 0; }
          if (dir < 0 && py < cy) { py = cy; vy = 0; }

          spawn -= dt;
          if (spawn <= 0) {
            var fromFloor = Math.random() < 0.5;
            var ow = env.rnd(22, 40) * s, oh = env.rnd(30, 64) * s;
            obs.push({ x: -ow - 6, w: ow, h: oh, y: fromFloor ? fy - oh : cy, up: !fromFloor });
            spawn = Math.max(0.62, env.rnd(0.85, 1.35) * (330 * s / speed));
          }
          var me = { x: px, y: py, w: pw, h: ph };
          for (var i = obs.length - 1; i >= 0; i--) {
            var o = obs[i];
            o.x += speed * dt;
            if (o.x > w + 20) { obs.splice(i, 1); continue; }
            if (env.hit(me, o, 5 * s)) { if (env.sfx) env.sfx.hit(); env.end(); return; }
          }
          for (var c2 = coins.length - 1; c2 >= 0; c2--) {
            var cn = coins[c2];
            cn.x += speed * dt;
            if (cn.x > w + 20) { coins.splice(c2, 1); continue; }
            if (env.hit(me, { x: cn.x - cn.r, y: cn.y - cn.r, w: cn.r * 2, h: cn.r * 2 })) {
              coins.splice(c2, 1); bonus += 2; if (env.sfx) env.sfx.coin();
            }
          }
        },
        draw: function (ctx) {
          if (env.scroll) env.scroll(dist * 0.35, 0);
          ctx.fillStyle = th.ground; ctx.fillRect(0, fy, w, h - fy);
          var grd2 = ctx.createLinearGradient(0, fy, 0, h);
          grd2.addColorStop(0, 'rgba(0,0,0,.10)'); grd2.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = grd2; ctx.fillRect(0, fy, w, h - fy);
          ctx.fillStyle = th.groundDark; ctx.fillRect(0, cy - 3 * s, w, 3 * s);
          ctx.fillStyle = th.groundDark; ctx.fillRect(0, fy, w, 3 * s);
          for (var i = 0; i < obs.length; i++) {
            var o = obs[i];
            ctx.fillStyle = th.danger;
            env.rr(ctx, o.x, o.y, o.w, o.h, 5 * s); ctx.fill();
            ctx.fillStyle = 'rgba(255,255,255,.22)';
            env.rr(ctx, o.x + 3 * s, o.y + (o.up ? o.h - 8 * s : 3 * s), o.w * 0.45, 4 * s, 2 * s); ctx.fill();
          }
          ctx.globalAlpha = 0.35;
          ctx.strokeStyle = th.accent; ctx.lineWidth = 1.5 * s;
          ctx.beginPath(); ctx.moveTo(px + pw / 2, py + ph / 2); ctx.lineTo(px + pw / 2, dir > 0 ? fy : cy); ctx.stroke();
          ctx.globalAlpha = 1;
          env.drawHero(0, ctx, px, py, pw, th, { rot: dir > 0 ? 0 : Math.PI, look: 0, sx: 1 - sq, sy: 1 + sq, ground: dir > 0 ? fy : cy });
        },
        scoreLabel: function (v) { return Math.floor(v) + ' م'; }
      };
    }
  };

  /* ============ ٣) جمع عملات ============ */
  G.collect = {
    create: function (env) {
      var st = env.st, P = env.P, th = env.th, mul = env.mul;
      var w = env.W, h = env.H, s = env.S;
      var pw, ph, px, py, items = [], spawn = 0.4, hearts = 3, flash = 0, timeLeft = 75, got = 0;

      function resize(nw, nh, ns) {
        w = nw; h = nh; s = ns;
        pw = Math.min(34 * s, w * 0.14); ph = pw * 1.15;
        py = h * 0.8;
        px = px == null ? w / 2 - pw / 2 : Math.min(px, w - pw);
      }
      resize(w, h, s);

      return {
        resize: resize,
        step: function (dt) {
          timeLeft -= dt; st.score = got;
          if (timeLeft <= 0) { env.end(); return; }
          var target = P.x * w - pw / 2;
          px = env.lerp(px, env.clamp(target, 2, w - pw - 2), Math.min(1, dt * 14));
          spawn -= dt;
          if (spawn <= 0) {
            var isSpark = Math.random() < 0.34;
            var r = env.rnd(12, 17) * s;
            items.push({
              x: env.rnd(r + 6, w - r - 6), y: -r * 2, r: r,
              v: (150 + Math.min(st.t, 60) * 3.2) * s * mul * (isSpark ? 1.12 : 1),
              spark: isSpark, rot: 0
            });
            spawn = env.rnd(0.34, 0.62) / mul;
          }
          var me = { x: px, y: py, w: pw, h: ph };
          for (var i = items.length - 1; i >= 0; i--) {
            var it = items[i];
            it.y += it.v * dt; it.rot += dt * 2;
            if (it.y - it.r > h + 10) { items.splice(i, 1); continue; }
            var box = { x: it.x - it.r, y: it.y - it.r, w: it.r * 2, h: it.r * 2 };
            if (env.hit(me, box, 2)) {
              items.splice(i, 1);
              if (it.spark) {
                hearts--; flash = 0.35; if (env.sfx) env.sfx.hit();
                if (env.fx) env.fx.burst(it.x, it.y, th.danger, 10, { speed: 130, life: 0.45, r: 2.4 * s });
                if (hearts <= 0) { env.end(); return; }
              } else {
                got++; if (env.sfx) env.sfx.coin();
                if (env.fx) env.fx.burst(it.x, it.y, th.accent, 7, { speed: 90, grav: 60, life: 0.4, r: 2 * s });
              }
            }
          }
          if (flash > 0) flash -= dt;
        },
        draw: function (ctx) {
          if (env.scroll) env.scroll(st.t * 16, 0);
          ctx.fillStyle = 'rgba(0,0,0,.10)'; ctx.fillRect(0, h * 0.88, w, h * 0.12);
          for (var i = 0; i < items.length; i++) {
            var it = items[i];
            if (it.spark) {
              ctx.fillStyle = th.danger;
              env.drawStar(ctx, it.x, it.y, it.r, th.danger, it.rot);
            } else {
              var sp2 = Math.abs(Math.cos(it.rot));
              ctx.save(); ctx.translate(it.x, it.y); ctx.scale(0.3 + 0.7 * sp2, 1);
              ctx.fillStyle = th.accent;
              ctx.beginPath(); ctx.arc(0, 0, it.r, 0, 7); ctx.fill();
              ctx.strokeStyle = 'rgba(40,25,10,.45)'; ctx.lineWidth = 1.6 * s; ctx.stroke();
              ctx.fillStyle = 'rgba(255,255,255,.55)';
              ctx.beginPath(); ctx.arc(-it.r * 0.3, -it.r * 0.3, it.r * 0.3, 0, 7); ctx.fill();
              ctx.restore();
            }
          }
          if (flash > 0) { ctx.fillStyle = 'rgba(200,60,40,' + (flash * 0.9) + ')'; ctx.fillRect(0, 0, w, h); }
          env.drawHero(0, ctx, px, py, pw, th, { ground: h * 0.88 });
        },
        hud: function (ctx, W, H, S) {
          var i;
          for (i = 0; i < 3; i++) {
            ctx.globalAlpha = i < hearts ? 1 : 0.25;
            ctx.fillStyle = th.danger;
            ctx.beginPath(); ctx.arc(16 * S + i * 18 * S, 25 * S, 6 * S, 0, 7); ctx.fill();
          }
          ctx.globalAlpha = 1;
          ctx.font = '700 ' + Math.round(13 * S) + 'px "Noto Kufi Arabic",Tahoma,Arial';
          ctx.fillStyle = th.ink; ctx.textAlign = 'center';
          ctx.fillText('الوقت ' + Math.ceil(timeLeft), W / 2, 26 * S);
        },
        scoreLabel: function (v) { return Math.floor(v) + ' عملة'; }
      };
    }
  };

  /* ============ ٤) تفادي ============ */
  G.dodge = {
    create: function (env) {
      var st = env.st, P = env.P, th = env.th, mul = env.mul;
      var w = env.W, h = env.H, s = env.S;
      var pw, ph, px, py, obs = [], spawn = 0.6, shake = 0;

      function resize(nw, nh, ns) {
        w = nw; h = nh; s = ns;
        pw = Math.min(32 * s, w * 0.13); ph = pw * 1.15;
        py = h * 0.8;
        px = px == null ? w / 2 - pw / 2 : Math.min(px, w - pw);
      }
      resize(w, h, s);

      return {
        resize: resize,
        step: function (dt) {
          st.score = st.t;
          var target = P.x * w - pw / 2;
          px = env.lerp(px, env.clamp(target, 2, w - pw - 2), Math.min(1, dt * 15));
          spawn -= dt;
          if (spawn <= 0) {
            var r = env.rnd(13, 26) * s;
            obs.push({
              x: env.rnd(r + 4, w - r - 4), y: -r * 2, r: r,
              v: (165 + Math.min(st.t, 80) * 7) * s * mul, rot: Math.random() * 6, spin: env.rnd(-2, 2)
            });
            spawn = Math.max(0.2, env.rnd(0.42, 0.8) / mul - st.t * 0.004);
          }
          var me = { x: px + 3 * s, y: py + 3 * s, w: pw - 6 * s, h: ph - 6 * s };
          for (var i = obs.length - 1; i >= 0; i--) {
            var o = obs[i];
            o.y += o.v * dt; o.rot += o.spin * dt;
            if (o.y - o.r > h + 10) { obs.splice(i, 1); continue; }
            if (env.hit(me, { x: o.x - o.r * 0.85, y: o.y - o.r * 0.85, w: o.r * 1.7, h: o.r * 1.7 })) {
              if (env.sfx) env.sfx.hit();
              if (env.fx) env.fx.burst(o.x, o.y, th.danger, 14, { speed: 170, life: 0.5, r: 2.6 * s });
              env.end(); return;
            }
          }
        },
        draw: function (ctx) {
          if (env.scroll) env.scroll(st.t * 12, 0);
          ctx.fillStyle = 'rgba(0,0,0,.08)'; ctx.fillRect(0, h * 0.9, w, h * 0.1);
          for (var i = 0; i < obs.length; i++) {
            var o = obs[i];
            ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(o.rot);
            ctx.fillStyle = th.danger;
            ctx.beginPath();
            for (var k = 0; k < 6; k++) {
              var a = (Math.PI / 3) * k;
              k ? ctx.lineTo(Math.cos(a) * o.r, Math.sin(a) * o.r) : ctx.moveTo(Math.cos(a) * o.r, Math.sin(a) * o.r);
            }
            ctx.closePath(); ctx.fill();
            ctx.restore();
          }
          env.drawHero(0, ctx, px, py, pw, th, { ground: h * 0.9 });
        },
        scoreLabel: function (v) { return v.toFixed(1) + ' ث'; }
      };
    }
  };
})(typeof window !== 'undefined' ? window : this);
