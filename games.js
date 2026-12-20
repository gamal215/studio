/* استوديو جمال — أنواع اللعب: جري، مقلوب، جمع، تفادي */
(function (g) {
  'use strict';
  var G = g.GAMES = g.GAMES || {};

  /* ============ 1) جري وقفز ============ */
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
          if (spawn <= 0) { spawnOne(); spawn = Math.max(0.55, env.rnd(0.7, 1.15) * (340 * s / speed)); }
          var me = SEA
            ? { x: px + pw * 0.34, y: py, w: pw * 0.62, h: ph + h * 0.16 }
            : { x: px, y: py, w: pw, h: ph };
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
          if (env.fx && env.fx.scene) env.fx.scene(ctx, th, w, h, { horizon: gy, t: dist / (26 * s), s: s, kind: 'dunes', sp: 26, clouds: 3 });
          var off = dist % (44 * s);
          ctx.fillStyle = 'rgba(255,255,255,.30)';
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

  /* ============ 2) اقلب الجاذبية ============ */
  G.flip = {
    create: function (env) {
      var st = env.st, P = env.P, th = env.th, mul = env.mul;
      var w = env.W, h = env.H, s = env.S;
      var DBG = (typeof location !== 'undefined' && /[?&]dbg=1/.test(location.search));
      var fy, cy, pw, ph, px, py, vy = 0, dir = 1, obs = [], far = [], stars = [],
          dist = 0, spawn = 1.1, speed = 0, run = 0, flipT = 0, sq = 0, nextSide = -1, farT = 0, hits = 0,
          gradC = null, gradF = null, skyG = null, haze = null;

      /* نجوم على ٣ طبقات بعمق مختلف */
      function seedStars() {
        stars = [];
        var lay = [
          { n: Math.max(10, Math.round(w / 22)), sp: 0.10, r: 0.7, a: 0.30 },
          { n: Math.max(6, Math.round(w / 34)), sp: 0.26, r: 1.1, a: 0.55 },
          { n: Math.max(4, Math.round(w / 60)), sp: 0.52, r: 1.8, a: 0.95 }
        ];
        for (var L = 0; L < lay.length; L++) {
          var l = lay[L];
          for (var i = 0; i < l.n; i++) {
            stars.push({ x: env.rnd(0, w), y: env.rnd(cy - 26 * s, fy - 6 * s),
              r: l.r * s, sp: l.sp, a: l.a, tw: env.rnd(0, 6.28) });
          }
        }
      }

      function resize(nw, nh, ns) {
        w = nw; h = nh; s = ns;
        fy = h * 0.80; cy = h * 0.24;
        pw = Math.min(32 * s, w * 0.12); ph = pw * 1.15;
        px = w * 0.66;
        py = fy - ph; vy = 0;
        gradC = null; gradF = null; skyG = null; haze = null;
        seedStars();
      }
      resize(w, h, s);

      if (DBG) {
        g.__flip = function () {
          var near = null;
          for (var i = 0; i < obs.length; i++) {
            var dx = px - (obs[i].x + obs[i].w);
            if (dx > -obs[i].w && (near === null || dx < near.dx)) near = { dx: Math.round(dx), up: obs[i].up };
          }
          var allIn = obs.length > 0;
          for (var j = 0; j < obs.length; j++) if (obs[j].x < 22 || obs[j].x + obs[j].w > w - 22) allIn = false;
          return { obs: obs.length, far: far.length, stars: stars.length, score: Math.round(st.score),
            dir: dir, speed: Math.round(speed), gap: Math.round(spawn * 100) / 100, near: near, hits: hits, allIn: allIn };
        };
      }

      /* عائق جديد + فجوة العائق اللي بعده */
      function pushObs() {
        var side = nextSide >= 0 ? nextSide : (Math.random() < 0.5 ? 1 : 0);
        var ow = env.rnd(30, 58) * s, oh = env.rnd(40, 96) * s;
        obs.push({ x: -ow - 6 * s, w: ow, h: oh, y: side ? fy - oh : cy, up: !side });
        var p = Math.min(run / 55, 1);
        var nx = Math.random() < 0.5 ? 1 : 0;
        var t = env.rnd(0.95 - 0.34 * p, 1.34 - 0.44 * p);
        if (nx !== side) t = Math.max(t, 0.82 - 0.12 * p);
        else t = Math.max(0.5, t * 0.72);
        nextSide = nx;
        spawn = t;
      }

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

          var i, j;
          for (i = 0; i < stars.length; i++) {
            var sr = stars[i];
            sr.x += speed * sr.sp * dt;
            if (sr.x > w + 3) { sr.x -= w + 6; sr.y = env.rnd(cy - 26 * s, fy - 6 * s); }
          }

          farT -= dt;
          if (farT <= 0) {
            var fw = env.rnd(18, 34) * s, fh = env.rnd(26, 84) * s, fs = Math.random() < 0.5;
            far.push({ x: -fw - 6 * s, w: fw, h: fh, y: fs ? fy - fh : cy });
            farT = env.rnd(0.42, 0.78);
          }
          for (j = far.length - 1; j >= 0; j--) {
            var fo = far[j];
            fo.x += speed * 0.42 * dt;
            if (fo.x > w + 20) far.splice(j, 1);
          }

          vy += 3400 * s * dt * dir;
          py += vy * dt;
          sq -= sq * Math.min(1, dt * 9);
          if (dir > 0 && py > fy - ph) { py = fy - ph; vy = 0; }
          if (dir < 0 && py < cy) { py = cy; vy = 0; }

          spawn -= dt;
          if (spawn <= 0) pushObs();

          var me = { x: px, y: py, w: pw, h: ph };
          for (var k = obs.length - 1; k >= 0; k--) {
            var o = obs[k];
            o.x += speed * dt;
            if (o.x > w + 20) { obs.splice(k, 1); continue; }
            if (env.hit(me, o, 5 * s)) {
              if (DBG) { hits++; obs.splice(k, 1); continue; }
              if (env.sfx) env.sfx.hit(); env.end(); return;
            }
          }
        },
        draw: function (ctx) {
          if (env.scroll) env.scroll(dist * 0.35, 0);
          var i, j;

          /* سما اللعبة فوق الخلفية المشتركة */
          if (!skyG) {
            skyG = ctx.createLinearGradient(0, 0, 0, h);
            skyG.addColorStop(0, th.sky[0]); skyG.addColorStop(1, th.sky[1]);
          }
          ctx.fillStyle = skyG; ctx.fillRect(0, 0, w, h);

          /* القمر */
          var mx = w * 0.17, my = cy * 0.5, mr = Math.min(w, h) * 0.05;
          var halo = ctx.createRadialGradient(mx, my, mr * 0.9, mx, my, mr * 3.1);
          halo.addColorStop(0, 'rgba(255,255,255,.10)');
          halo.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.fillStyle = halo;
          ctx.beginPath(); ctx.arc(mx, my, mr * 3.1, 0, 7); ctx.fill();
          ctx.fillStyle = th.accent;
          ctx.beginPath(); ctx.arc(mx, my, mr, 0, 7); ctx.fill();
          ctx.fillStyle = 'rgba(0,0,0,.12)';
          ctx.beginPath(); ctx.arc(mx + mr * 0.42, my - mr * 0.34, mr * 0.62, 0, 7); ctx.fill();

          /* النجوم — بعيد باهت، قريب واضح */
          ctx.fillStyle = '#fff';
          for (i = 0; i < stars.length; i++) {
            var sr = stars[i];
            ctx.globalAlpha = sr.sp > 0.4 ? sr.a * (0.7 + 0.3 * Math.sin(run * 3 + sr.tw)) : sr.a;
            if (sr.r < 1.15 * s) ctx.fillRect(sr.x, sr.y, sr.r * 1.7, sr.r * 1.7);
            else { ctx.beginPath(); ctx.arc(sr.x, sr.y, sr.r, 0, 7); ctx.fill(); }
          }
          ctx.globalAlpha = 1;

          /* خطوط سرعة في الفراغ */
          ctx.fillStyle = 'rgba(255,255,255,.10)';
          for (i = 0; i < 5; i++) {
            var yy = cy + (fy - cy) * (0.18 + i * 0.16);
            var xx = ((dist * 1.9 + i * 151 * s) % (w + 140 * s)) - 70 * s;
            ctx.fillRect(xx, yy, 52 * s, 1.6 * s);
          }

          /* عوائق بعيدة باهتة — ديكور مش بتصطدم */
          ctx.fillStyle = 'rgba(0,0,0,.26)';
          for (j = 0; j < far.length; j++) {
            var fo = far[j];
            env.rr(ctx, fo.x, fo.y, fo.w, fo.h, 3 * s); ctx.fill();
          }

          /* هواء قريب من الأرض */
          if (!haze) {
            haze = ctx.createLinearGradient(0, fy - 52 * s, 0, fy);
            haze.addColorStop(0, 'rgba(255,255,255,0)');
            haze.addColorStop(1, 'rgba(255,255,255,.055)');
          }
          ctx.fillStyle = haze; ctx.fillRect(0, fy - 52 * s, w, 52 * s);

          /* السقف عتبة بملمس، والأرض كتلة */
          var lh = 16 * s;
          if (!gradC) {
            gradC = ctx.createLinearGradient(0, cy - lh, 0, cy);
            gradC.addColorStop(0, th.groundDark); gradC.addColorStop(1, th.ground);
            gradF = ctx.createLinearGradient(0, fy, 0, h);
            gradF.addColorStop(0, th.ground); gradF.addColorStop(1, th.groundDark);
          }
          ctx.fillStyle = gradC; ctx.fillRect(0, cy - lh, w, lh);
          ctx.fillStyle = gradF; ctx.fillRect(0, fy, w, h - fy);
          var tk = 26 * s, off = dist % tk;
          ctx.fillStyle = 'rgba(0,0,0,.16)';
          for (var m = off - tk; m < w + tk; m += tk) {
            ctx.fillRect(m, cy - lh + 3 * s, 2.4 * s, lh - 6 * s);
            ctx.fillRect(m, fy + 3 * s, 2.4 * s, Math.min(12 * s, h - fy - 4 * s));
          }
          ctx.fillStyle = th.groundDark;
          ctx.fillRect(0, cy - 3 * s, w, 3 * s);
          ctx.fillRect(0, fy, w, 3 * s);
          ctx.fillStyle = 'rgba(255,255,255,.16)';
          ctx.fillRect(0, cy - lh, w, 1.6 * s);
          ctx.fillRect(0, fy - 1.6 * s, w, 1.6 * s);

          /* العوائق */
          for (var n = 0; n < obs.length; n++) {
            var o = obs[n];
            ctx.fillStyle = th.danger;
            env.rr(ctx, o.x, o.y, o.w, o.h, 5 * s); ctx.fill();
            ctx.strokeStyle = 'rgba(0,0,0,.28)'; ctx.lineWidth = 1.5 * s;
            env.rr(ctx, o.x, o.y, o.w, o.h, 5 * s); ctx.stroke();
            ctx.fillStyle = 'rgba(255,255,255,.30)';
            env.rr(ctx, o.x + 3 * s, o.y + (o.up ? o.h - 9 * s : 3 * s), o.w * 0.45, 4 * s, 2 * s); ctx.fill();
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

  /* ============ 3) جمع عملات ============ */
  G.collect = {
    create: function (env) {
      var st = env.st, P = env.P, th = env.th, mul = env.mul;
      var w = env.W, h = env.H, s = env.S;
      var SEA = !!(env.cfg && env.cfg.th === 'sea');
      var WY = 0;
      var pw, ph, px, py, items = [], spawn = 0.4, hearts = 3, flash = 0, timeLeft = 75, got = 0;

      function resize(nw, nh, ns) {
        w = nw; h = nh; s = ns;
        pw = Math.min(92 * s, w * 0.32); ph = pw * 1.15;
        WY = SEA ? h * 0.52 : h * 0.88;
        py = SEA ? (WY - ph - 7 * s) : h * 0.80;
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
            var isSpark = st.t > 2.2 && Math.random() < 0.20;
            var r = SEA ? env.rnd(pw * 0.11, pw * 0.16) : env.rnd(20, 27) * s;
            var vv = (150 + Math.min(st.t, 60) * 3.2) * s * mul * (isSpark ? 1.12 : 1);
            if (SEA && isSpark) {
              var far = (px + pw / 2 < w / 2)
                ? env.rnd(w * 0.60, w - r * 1.8)
                : env.rnd(r * 1.8, w * 0.40);
              items.push({ x: far, y: WY - r * 0.35, r: r * 0.8, v: 0, vx: (Math.random() < 0.5 ? -1 : 1) * env.rnd(22, 40) * s, rise: false, bob: env.rnd(0, 6), spark: true, rot: 0 });
            } else {
              items.push(SEA
                ? { x: env.rnd(r + 6, w - r - 6), y: WY + 0.10 * h, r: r, v: -vv * 0.52, rise: true, spark: false, rot: 0 }
                : { x: env.rnd(r + 6, w - r - 6), y: -r * 2, r: r, v: vv, rise: false, spark: isSpark, rot: 0 });
            }
            spawn = env.rnd(0.26, 0.46) / mul;
          }
          var me = { x: px, y: py, w: pw, h: ph };
          for (var i = items.length - 1; i >= 0; i--) {
            var it = items[i];
            it.y += it.v * dt; it.rot += dt * 2;
            if (it.vx) {
              it.x += it.vx * dt; it.bob += dt * 2.4;
              it.y = WY - it.r * 0.35 + Math.sin(it.bob) * 4 * s;
              var lim = it.r * 1.5 + 2;
              if (it.x < lim) { it.x = lim; it.vx = Math.abs(it.vx); }
              if (it.x > w - lim) { it.x = w - lim; it.vx = -Math.abs(it.vx); }
            }
            if (it.rise && SEA && it.y <= WY + it.r * 1.3) { it.rise = false; it.v = Math.abs(it.v) * 0.62; }
            if (it.rise && !SEA && it.y <= h * 0.40) { it.rise = false; it.v = Math.abs(it.v) * 0.62; }
            if (it.y - it.r > h + 10) { items.splice(i, 1); continue; }
            if (it.y + it.r < -40) { items.splice(i, 1); continue; }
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
          if (env.fx && env.fx.scene) env.fx.scene(ctx, th, w, h, { horizon: WY, t: st.t, s: s, kind: SEA ? 'waves' : 'city', sp: 34, clouds: 2,
            lightX: w * 0.2, lightY: h * 0.13, lightCol: 'rgba(255,235,150,.35)', discCol: 'rgba(255,244,190,.85)' });
          /* ظل كل حاجة على الأرض — عمق */
          for (var sh = 0; sh < items.length; sh++) {
            var its = items[sh];
            var nn = env.clamp((its.y + its.r) / WY, 0, 1);
            ctx.globalAlpha = 0.05 + 0.16 * nn;
            ctx.fillStyle = '#000';
            ctx.beginPath();
            ctx.ellipse(its.x, WY + 2 * s, its.r * (1.15 - 0.3 * nn), its.r * 0.26, 0, 0, 7);
            ctx.fill();
          }
          ctx.globalAlpha = 1;
          for (var i = 0; i < items.length; i++) {
            var it = items[i];
            if (!it.spark) {
              var gl = ctx.createRadialGradient(it.x, it.y, it.r * 0.2, it.x, it.y, it.r * 2.6);
              gl.addColorStop(0, 'rgba(255,225,110,.35)');
              gl.addColorStop(1, 'rgba(255,225,110,0)');
              ctx.fillStyle = gl;
              ctx.beginPath(); ctx.arc(it.x, it.y, it.r * 2.6, 0, 7); ctx.fill();
            }
            if (it.spark && SEA) {
              ctx.save(); ctx.translate(it.x, it.y); ctx.rotate(it.rot * 0.5);
              ctx.fillStyle = '#7A2E22';
              for (var sp3 = 0; sp3 < 10; sp3++) {
                var a3 = (Math.PI * 2 / 10) * sp3;
                ctx.beginPath();
                ctx.moveTo(Math.cos(a3) * it.r * 0.7, Math.sin(a3) * it.r * 0.7);
                ctx.lineTo(Math.cos(a3 + 0.18) * it.r * 1.35, Math.sin(a3 + 0.18) * it.r * 1.35);
                ctx.lineTo(Math.cos(a3 + 0.36) * it.r * 0.7, Math.sin(a3 + 0.36) * it.r * 0.7);
                ctx.closePath(); ctx.fill();
              }
              ctx.fillStyle = '#A33A2A';
              ctx.beginPath(); ctx.arc(0, 0, it.r * 0.82, 0, 7); ctx.fill();
              ctx.fillStyle = '#fff';
              ctx.beginPath(); ctx.arc(-it.r * 0.2, -it.r * 0.1, it.r * 0.14, 0, 7); ctx.fill();
              ctx.beginPath(); ctx.arc(it.r * 0.2, -it.r * 0.1, it.r * 0.14, 0, 7); ctx.fill();
              ctx.restore();
            } else if (it.spark) {
              ctx.fillStyle = th.danger;
              env.drawStar(ctx, it.x, it.y, it.r, th.danger, it.rot);
            } else if (SEA) {
              /* سمكة بتطلع من الماية وتغرق تاني */
              var dirF = it.rise ? -1 : 1;
              ctx.save(); ctx.translate(it.x, it.y); ctx.scale(dirF, 1);
              ctx.fillStyle = '#F2A03D';
              ctx.beginPath(); ctx.ellipse(0, 0, it.r * 1.15, it.r * 0.72, 0, 0, 7); ctx.fill();
              ctx.beginPath();
              ctx.moveTo(-it.r * 1.05, 0);
              ctx.lineTo(-it.r * 1.75, -it.r * 0.6);
              ctx.lineTo(-it.r * 1.75, it.r * 0.6);
              ctx.closePath(); ctx.fill();
              ctx.fillStyle = 'rgba(255,255,255,.75)';
              ctx.beginPath(); ctx.arc(it.r * 0.45, -it.r * 0.18, it.r * 0.16, 0, 7); ctx.fill();
              ctx.fillStyle = '#22323b';
              ctx.beginPath(); ctx.arc(it.r * 0.47, -it.r * 0.18, it.r * 0.08, 0, 7); ctx.fill();
              ctx.strokeStyle = 'rgba(40,25,10,.30)'; ctx.lineWidth = 1.4 * s;
              ctx.beginPath(); ctx.ellipse(0, 0, it.r * 1.15, it.r * 0.72, 0, 0, 7); ctx.stroke();
              ctx.restore();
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
          if (SEA) {
            var dh = h - WY;
            ctx.globalAlpha = 0.55;
            for (var al = 0; al < 5; al++) {
              var ax = w * (0.08 + al * 0.21), ah = dh * (0.30 + (al % 3) * 0.16);
              ctx.strokeStyle = '#3F6B4E'; ctx.lineWidth = Math.max(2, 4 * s);
              ctx.beginPath();
              ctx.moveTo(ax, h);
              ctx.quadraticCurveTo(ax + Math.sin(st.t * 1.1 + al) * 12 * s, h - ah * 0.55, ax + Math.sin(st.t * 1.1 + al) * 18 * s, h - ah);
              ctx.stroke();
            }
            ctx.globalAlpha = 1;
            ctx.fillStyle = 'rgba(30,60,74,.45)';
            for (var rk2 = 0; rk2 < 4; rk2++) {
              var rx2 = w * (0.12 + rk2 * 0.26), rr2 = (10 + rk2 * 4) * s;
              ctx.beginPath(); ctx.ellipse(rx2, h - rr2 * 0.4, rr2, rr2 * 0.55, 0, 0, 7); ctx.fill();
            }
            ctx.fillStyle = 'rgba(20,40,52,.30)';
            for (var sh2 = 0; sh2 < 3; sh2++) {
              var sx2 = ((st.t * (22 + sh2 * 9) + sh2 * w * 0.4) % (w + 120 * s)) - 60 * s;
              var sy2 = WY + dh * (0.28 + sh2 * 0.18);
              ctx.beginPath(); ctx.ellipse(sx2, sy2, 13 * s, 5 * s, 0, 0, 7); ctx.fill();
              ctx.beginPath();
              ctx.moveTo(sx2 - 12 * s, sy2); ctx.lineTo(sx2 - 22 * s, sy2 - 5 * s); ctx.lineTo(sx2 - 22 * s, sy2 + 5 * s);
              ctx.closePath(); ctx.fill();
            }
          }
          if (flash > 0) { ctx.fillStyle = 'rgba(200,60,40,' + (flash * 0.9) + ')'; ctx.fillRect(0, 0, w, h); }
          if (SEA) {
            var bx = px + pw / 2, by = WY;
            ctx.fillStyle = 'rgba(255,255,255,.22)';
            ctx.beginPath(); ctx.ellipse(bx, by + 4 * s, pw * 0.95, 4 * s, 0, 0, 7); ctx.fill();
            ctx.fillStyle = '#6B4023';
            ctx.beginPath();
            ctx.moveTo(bx - pw * 1.22, by - 20 * s);
            ctx.lineTo(bx + pw * 1.22, by - 20 * s);
            ctx.lineTo(bx + pw * 0.78, by + 16 * s);
            ctx.lineTo(bx - pw * 0.78, by + 16 * s);
            ctx.closePath(); ctx.fill();
            ctx.fillStyle = '#8A5730';
            ctx.beginPath();
            ctx.moveTo(bx - pw * 1.22, by - 20 * s);
            ctx.lineTo(bx + pw * 1.22, by - 20 * s);
            ctx.lineTo(bx + pw * 1.10, by - 10 * s);
            ctx.lineTo(bx - pw * 1.10, by - 10 * s);
            ctx.closePath(); ctx.fill();
            ctx.fillStyle = '#A97044';
            ctx.fillRect(bx - pw * 1.10, by - 10 * s, pw * 2.20, 4 * s);
          } else {
            ctx.save();
            ctx.globalAlpha = 0.42; ctx.fillStyle = '#000';
            ctx.beginPath(); ctx.ellipse(px + pw / 2, WY + 2 * s, pw * 0.62, pw * 0.19, 0, 0, 7); ctx.fill();
            ctx.restore();
          }
          env.drawHero(0, ctx, px, py, pw, th, { kind: (env.cfg && env.cfg.k) || (SEA ? 'fisherman' : ''), ground: WY, t: st.t });
        },
        hud: function (ctx, W, H, S) {
          var i;
          for (i = 0; i < 3; i++) {
            ctx.globalAlpha = i < hearts ? 1 : 0.25;
            ctx.fillStyle = th.danger;
            ctx.beginPath(); ctx.arc(16 * S + i * 18 * S, 25 * S, 6 * S, 0, 7); ctx.fill();
          }
          ctx.globalAlpha = 1;
          if (env.fx && env.fx.textPill) env.fx.textPill(ctx, 'الوقت ' + Math.ceil(timeLeft), W / 2, 25 * S, S, th, 13);
        },
        scoreLabel: function (v) { return Math.floor(v) + (SEA ? ' سمكة' : ' عملة'); }
      };
    }
  };

  /* ============ 4) تفادي ============ */
  /* ============ 5) تفادي المطر ============ */
  G.dodge = {
    create: function (env) {
      var st = env.st, P = env.P, th = env.th, mul = env.mul;
      var w = env.W, h = env.H, s = env.S;
      var pw, ph, px, py, obs = [], spawn = 0.6, gy = 0;
      var palms = [], skyG = null, sandG = null, sunG = null;
      var lv = Math.max(1, env.lv | 0 || 1);
      var stageT = 2.6;
      var STAGES = ['', 'مطر عادي', 'الريح بتحرّك الحجر', 'مطر توأم', 'صخر بيتدحرج', 'عاصفة كاملة'];
      if (typeof location !== 'undefined' && /[?&]dbg=1/.test(location.search)) {
        g.__dg = function () {
          return { px: px, pw: pw, gy: gy, lv: lv,
            t: st.t,
            obs: obs.map(function (o) { return { x: o.x, y: o.y, r: o.r, v: o.v, bx: o.bx,
              sa: o.swayA || 0, sf: o.swayF || 0, sp2: o.swayP || 0 }; }) };
        };
      }

      function palm(x, gy2, hgt, a, sc) {
        return { x: x, y: gy2, h: hgt, a: a, sc: sc, lean: env.rnd(-0.16, 0.16) };
      }

      /* نخيل على ٣ أعماق: بعيد باهت، قريب واضح */
      function seed() {
        palms = [];
        var lay = [
          { n: 5, a: 0.13, sc: 0.62, hgt: 0.20 },
          { n: 4, a: 0.22, sc: 0.90, hgt: 0.27 },
          { n: 3, a: 0.34, sc: 1.25, hgt: 0.34 }
        ];
        for (var L = 0; L < lay.length; L++) {
          for (var i = 0; i < lay[L].n; i++) {
            palms.push(palm((i + 0.35 + Math.random() * 0.3) * (w / lay[L].n), gy, h * lay[L].hgt,
              lay[L].a, lay[L].sc));
          }
        }
      }

      function resize(nw, nh, ns) {
        w = nw; h = nh; s = ns;
        pw = Math.min(32 * s, w * 0.13); ph = pw * 1.15;
        gy = h * 0.88;
        py = gy - ph;
        px = px == null ? w / 2 - pw / 2 : Math.min(px, w - pw);
        skyG = null; sandG = null; sunG = null;
        seed();
      }
      resize(w, h, s);

      function drawPalm(ctx, p, sp, scroll) {
        var x = ((p.x - scroll * sp) % (w + 120 * s) + w + 120 * s) % (w + 120 * s) - 60 * s;
        var top = p.y - p.h, tx = x + p.h * p.lean;
        ctx.globalAlpha = p.a;
        ctx.strokeStyle = th.groundDark; ctx.lineWidth = Math.max(1.4, 3 * s * p.sc);
        ctx.beginPath();
        ctx.moveTo(x, p.y);
        ctx.quadraticCurveTo(x + p.h * p.lean * 0.4, p.y - p.h * 0.6, tx, top);
        ctx.stroke();
        ctx.fillStyle = th.groundDark;
        for (var k = -2; k <= 2; k++) {
          ctx.beginPath();
          ctx.ellipse(tx + k * 7.5 * s * p.sc, top + Math.abs(k) * 3.4 * s * p.sc,
            16 * s * p.sc, 4.4 * s * p.sc, k * 0.46, 0, 7);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }

      return {
        resize: resize,
        step: function (dt) {
          st.score = st.t;
          var target = P.x * w - pw / 2;
          px = env.lerp(px, env.clamp(target, 2, w - pw - 2), Math.min(1, dt * 15));

          if (stageT > 0) stageT -= dt;
          spawn -= dt;
          if (spawn <= 0) {
            var lvMul = 1 + 0.08 * (lv - 1);
            /* سقف لعدد الحجارة على الشاشة — عشان الممر يفضل موجود */
            var capOn = 6 + Math.min(lv, 2);
            if (obs.length >= capOn) { spawn = 0.2; } else {
            var drop = function (x0, rr2, slow) {
              var o = {
                x: x0, y: -rr2 * 2, r: rr2, bx: x0,
                v: (165 + Math.min(st.t, 80) * 7) * s * mul * lvMul * (slow || 1),
                rot: Math.random() * 6, spin: env.rnd(-2, 2)
              };
              if (lv >= 2 && Math.random() < 0.45) {
                o.swayA = env.rnd(16, 34) * s; o.swayF = env.rnd(1.1, 2.1); o.swayP = Math.random() * 6;
              }
              obs.push(o);
            };
            var r = env.rnd(12, 30) * s;
            if (lv >= 4 && Math.random() < 0.18) {
              drop(env.rnd(0.2 * w, 0.8 * w), env.rnd(34, 46) * s, 0.62);
            } else if (lv >= 3 && Math.random() < 0.34) {
              var x1 = env.rnd(r + 6, Math.max(r + 8, w * 0.36));
              drop(x1, r);
              drop(Math.min(w - r - 6, x1 + w * 0.5), env.rnd(12, 28) * s);
            } else {
              drop(env.rnd(r + 4, w - r - 4), r);
            }
            spawn = Math.max(0.16, env.rnd(0.36, 0.72) / mul - st.t * 0.003);
            }
          }

          var me = { x: px + 3 * s, y: py + 3 * s, w: pw - 6 * s, h: ph - 6 * s };
          for (var i = obs.length - 1; i >= 0; i--) {
            var o = obs[i];
            o.y += o.v * dt; o.rot += o.spin * dt;
            if (o.swayA) o.x = env.clamp(o.bx + Math.sin((st.t + o.swayP) * o.swayF) * o.swayA, o.r + 2, w - o.r - 2);
            if (o.y - o.r > gy) {
              if (env.fx) env.fx.burst(o.x, gy, th.groundDark, 5, { speed: 60, life: 0.35, r: 1.8 * s, grav: -60 });
              obs.splice(i, 1); continue;
            }
            if (env.hit(me, { x: o.x - o.r * 0.85, y: o.y - o.r * 0.85, w: o.r * 1.7, h: o.r * 1.7 })) {
              if (env.sfx) env.sfx.hit();
              if (env.fx) env.fx.burst(o.x, o.y, th.danger, 14, { speed: 170, life: 0.5, r: 2.6 * s });
              env.end(); return;
            }
          }
        },
        draw: function (ctx) {
          if (env.scroll) env.scroll(st.t * 30, 0);
          var i, k;

          if (!skyG) {
            skyG = ctx.createLinearGradient(0, 0, 0, gy);
            skyG.addColorStop(0, th.sky[0]); skyG.addColorStop(1, th.sky[1]);
            sandG = ctx.createLinearGradient(0, gy, 0, h);
            sandG.addColorStop(0, th.ground); sandG.addColorStop(1, th.groundDark);
          }
          ctx.fillStyle = skyG; ctx.fillRect(0, 0, w, gy);

          if (!env.nohud && stageT > 0) {
            var sAlpha = Math.min(1, stageT / 0.6);
            ctx.globalAlpha = sAlpha;
            var sTxt = 'المرحلة ' + lv + ' · ' + (STAGES[Math.min(lv, STAGES.length - 1)] || STAGES[STAGES.length - 1]);
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.font = '700 ' + Math.round(13 * s) + 'px "Noto Kufi Arabic",Tahoma,Arial';
            var sw = ctx.measureText(sTxt).width + 28 * s;
            ctx.fillStyle = 'rgba(12,10,18,.62)';
            env.rr(ctx, w / 2 - sw / 2, gy * 0.10, sw, 30 * s, 15 * s); ctx.fill();
            ctx.fillStyle = 'rgba(255,255,255,.96)';
            ctx.fillText(sTxt, w / 2, gy * 0.10 + 15 * s);
            ctx.globalAlpha = 1;
          }

          /* شمس وهوايا عالية */
          var sx = w * 0.76, sy2 = gy * 0.16, sr2 = Math.min(w, h) * 0.085;
          if (!sunG) {
            sunG = ctx.createRadialGradient(sx, sy2, sr2 * 0.4, sx, sy2, sr2 * 2.6);
            sunG.addColorStop(0, 'rgba(255,240,190,.85)');
            sunG.addColorStop(1, 'rgba(255,240,190,0)');
          }
          ctx.fillStyle = sunG;
          ctx.beginPath(); ctx.arc(sx, sy2, sr2 * 2.6, 0, 7); ctx.fill();
          ctx.fillStyle = 'rgba(255,246,214,.92)';
          ctx.beginPath(); ctx.arc(sx, sy2, sr2, 0, 7); ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,.20)';
          for (i = 0; i < 3; i++) {
            var cx2 = ((w * (0.2 + i * 0.33) - st.t * (6 + i * 3)) % (w + 160 * s) + w + 160 * s) % (w + 160 * s) - 80 * s;
            var cy2 = gy * (0.30 + i * 0.16);
            ctx.beginPath();
            ctx.ellipse(cx2, cy2, 46 * s, 9 * s, 0, 0, 7); ctx.fill();
            ctx.beginPath();
            ctx.ellipse(cx2 + 18 * s, cy2 - 5 * s, 26 * s, 7 * s, 0, 0, 7); ctx.fill();
          }

          /* النخيل: طبقات بعيدة باهتة وقريبة واضحة */
          for (i = 0; i < palms.length; i++) {
            var p = palms[i];
            drawPalm(ctx, p, 8 + i * 0.9, st.t);
          }

          /* الأرض */
          ctx.fillStyle = sandG; ctx.fillRect(0, gy, w, h - gy);
          ctx.fillStyle = th.groundDark;
          ctx.fillRect(0, gy, w, 2.5 * s);
          ctx.fillStyle = 'rgba(255,255,255,.16)';
          ctx.fillRect(0, gy + 2.5 * s, w, 1.4 * s);
          var step = 22 * s, off = (st.t * 40 * s) % step;
          ctx.fillStyle = 'rgba(0,0,0,.10)';
          for (k = off - step; k < w + step; k += step) ctx.fillRect(k, gy + 8 * s, 9 * s, 2 * s);

          /* ظل كل حجر على الأرض — بيكبر ويغمق كل ما ينزل */
          for (i = 0; i < obs.length; i++) {
            var o = obs[i];
            var near = env.clamp((o.y + o.r) / gy, 0, 1);
            ctx.globalAlpha = 0.04 + 0.13 * near;
            ctx.fillStyle = '#000';
            ctx.beginPath();
            ctx.ellipse(o.x, gy + 2 * s, o.r * (1.25 - 0.35 * near), o.r * 0.24, 0, 0, 7);
            ctx.fill();
          }
          ctx.globalAlpha = 1;


          /* الحجارة: حجم ووجه مضيء وذيل حركة */
          for (i = 0; i < obs.length; i++) {
            var r2 = obs[i];
            ctx.globalAlpha = 0.07;
            ctx.fillStyle = th.groundDark;
            ctx.beginPath(); ctx.ellipse(r2.x, r2.y - r2.r * 1.25, r2.r * 0.34, r2.r * 0.95, 0, 0, 7); ctx.fill();
            ctx.globalAlpha = 0.04;
            ctx.beginPath(); ctx.ellipse(r2.x, r2.y - r2.r * 2.2, r2.r * 0.2, r2.r * 0.85, 0, 0, 7); ctx.fill();
            ctx.globalAlpha = 1;
            ctx.save(); ctx.translate(r2.x, r2.y); ctx.rotate(r2.rot);
            ctx.fillStyle = th.danger;
            ctx.beginPath();
            for (k = 0; k < 6; k++) {
              var a = (Math.PI / 3) * k;
              k ? ctx.lineTo(Math.cos(a) * r2.r, Math.sin(a) * r2.r) : ctx.moveTo(Math.cos(a) * r2.r, Math.sin(a) * r2.r);
            }
            ctx.closePath(); ctx.fill();
            ctx.fillStyle = 'rgba(255,255,255,.26)';
            ctx.beginPath();
            for (k = 0; k < 4; k++) {
              var a2 = -Math.PI * 0.85 + (Math.PI / 6) * k;
              k ? ctx.lineTo(Math.cos(a2) * r2.r * 0.8, Math.sin(a2) * r2.r * 0.8) : ctx.moveTo(Math.cos(a2) * r2.r * 0.8, Math.sin(a2) * r2.r * 0.8);
            }
            ctx.closePath(); ctx.fill();
            ctx.strokeStyle = 'rgba(0,0,0,.22)'; ctx.lineWidth = 1.4 * s;
            ctx.beginPath();
            for (k = 0; k < 6; k++) {
              var a3 = (Math.PI / 3) * k;
              k ? ctx.lineTo(Math.cos(a3) * r2.r, Math.sin(a3) * r2.r) : ctx.moveTo(Math.cos(a3) * r2.r, Math.sin(a3) * r2.r);
            }
            ctx.closePath(); ctx.stroke();
            ctx.restore();
          }

          env.drawHero(0, ctx, px, py, pw, th, { ground: gy });
        },
        scoreLabel: function (v) { return v.toFixed(1) + ' ث'; }
      };
    }
  };
})(typeof window !== 'undefined' ? window : this);
