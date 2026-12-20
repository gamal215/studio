/* استوديو جمال — أنواع اللعب: مطاردة، ذاكرة، برج */
(function (g) {
  'use strict';
  var G = g.GAMES = g.GAMES || {};

  /* ============ 5) مطاردة ============ */
  G.chase = {
    create: function (env) {
      var st = env.st, P = env.P, th = env.th, mul = env.mul;
      var w = env.W, h = env.H, s = env.S;
      var pw, ph, px, py, tgt, got = 0, timeLeft = 45, speedBase = 130, pulse = 0;
      var lv = Math.max(1, env.lv | 0 || 1);
      var decoy = null, dashT = 1.1, dashOn = 0, stageT = 2.6, badPulse = 0;
      var STAGES = ['', 'مطاردة عادية', 'غزالة بتراوغ', 'هروب متقطع', 'غزالة مزيفة', 'مطاردة نارية'];
      if (typeof location !== 'undefined' && /[?&]dbg=1/.test(location.search)) {
        g.__cg = function () {
          return { px: px, py: py, pw: pw, ph: ph, lv: lv, t: st.t,
            tx: tgt ? tgt.x : -1, ty: tgt ? tgt.y : -1,
            dx2: decoy ? decoy.x : -1, dy2: decoy ? decoy.y : -1 };
        };
      }

      function resize(nw, nh, ns) {
        w = nw; h = nh; s = ns;
        pw = Math.min(58 * s, w * 0.21); ph = pw * 1.15;
        px = px == null ? w / 2 - pw / 2 : Math.min(px, w - pw);
        py = Math.min(py == null ? h * 0.6 : py, h - ph);
      }
      var HOUSE = !!(env.cfg && env.cfg.th === 'house');
      function band() {
        return HOUSE
          ? { top: h * 0.72, bot: h * 0.89, ftop: h * 0.76, fbot: h * 0.94 }
          : { top: h * 0.28, bot: h * 0.84, ftop: 0, fbot: h - ph };
      }
      function place() {
        var m = 34 * s, b = band();
        tgt = { x: env.rnd(m, w - m), y: env.rnd(b.top + (b.bot - b.top) * 0.15, b.bot - 10 * s), vx: 0, vy: 0, flap: 0 };
        if (lv >= 4) decoy = { x: w - tgt.x, y: env.rnd(b.top + (b.bot - b.top) * 0.3, b.bot - 12 * s), vx: 0, vy: 0, flap: 0 };
      }
      resize(w, h, s); place();

      return {
        resize: resize,
        step: function (dt) {
          timeLeft -= dt; st.score = got;
          if (timeLeft <= 0) { env.end(); return; }
          var tx = P.x * w - pw / 2, ty = P.y * h - ph / 2;
          px = env.lerp(px, env.clamp(tx, 0, w - pw), Math.min(1, dt * 12));
          var bb = band();
          py = env.lerp(py, env.clamp(ty, bb.ftop - ph, bb.fbot - ph), Math.min(1, dt * 12));

          var cx = px + pw / 2, cy = py + ph / 2;
          var dx = tgt.x - cx, dy = tgt.y - cy, d = Math.sqrt(dx * dx + dy * dy) || 1;
          var sp = speedBase * s * mul * (1 + got * 0.14) * (1 + 0.07 * (lv - 1));
          if (lv >= 3) {
            dashT -= dt;
            if (dashT <= 0) { dashT = env.rnd(1.0, 1.8); dashOn = 0.24; }
            if (dashOn > 0) { dashOn -= dt; sp *= 2.05; }
          }
          tgt.vx = env.lerp(tgt.vx, (dx / d) * sp, Math.min(1, dt * 3.2));
          tgt.vy = env.lerp(tgt.vy, (dy / d) * sp, Math.min(1, dt * 3.2));
          tgt.x += tgt.vx * dt; tgt.y += tgt.vy * dt;
          tgt.flap += dt * 9;
          var mx = 32 * s, my = bb.top;
          if (tgt.x < mx) { tgt.x = mx; tgt.vx = Math.abs(tgt.vx); }
          if (tgt.x > w - 46 * s) { tgt.x = w - 46 * s; tgt.vx = -Math.abs(tgt.vx); }
          if (tgt.y < my) { tgt.y = my; tgt.vy = Math.abs(tgt.vy); }
          if (tgt.y > bb.bot) { tgt.y = bb.bot; tgt.vy = -Math.abs(tgt.vy); }

          if (d < pw * 0.55 + 15 * s) {
            got++; pulse = 0.25; if (env.sfx) env.sfx.catch();
            if (env.fx) env.fx.burst(tgt.x, tgt.y, th.accent, 9, { speed: 120, grav: 40, life: 0.5, r: 2.2 * s });
            tgt.x = cx - dx / d * (w * 0.6); tgt.y = cy - dy / d * (h * 0.5);
            tgt.x = env.clamp(tgt.x, 30 * s, w - 30 * s);
            tgt.y = env.clamp(tgt.y, bb.top, bb.bot);
            tgt.vx = 0; tgt.vy = 0;
          }
          if (pulse > 0) pulse -= dt;
          if (badPulse > 0) badPulse -= dt;
          if (stageT > 0) stageT -= dt;

          /* الغزالة المزيفة: بتلف بعيد، ولو لمستها بتخسر 3 ثواني */
          if (decoy) {
            var ex = decoy.x - cx, ey = decoy.y - cy, ed = Math.sqrt(ex * ex + ey * ey) || 1;
            var esp = speedBase * s * mul * 0.82;
            decoy.vx = env.lerp(decoy.vx, (ex / ed) * esp, Math.min(1, dt * 2.4));
            decoy.vy = env.lerp(decoy.vy, (ey / ed) * esp, Math.min(1, dt * 2.4));
            decoy.x += decoy.vx * dt; decoy.y += decoy.vy * dt;
            decoy.flap += dt * 8;
            var dmx = 30 * s, dmy = 56 * s;
            if (decoy.x < dmx) { decoy.x = dmx; decoy.vx = Math.abs(decoy.vx); }
            if (decoy.x > w - 40 * s) { decoy.x = w - 40 * s; decoy.vx = -Math.abs(decoy.vx); }
            if (decoy.y < (HOUSE ? bb.top : dmy)) { decoy.y = HOUSE ? bb.top : dmy; decoy.vy = Math.abs(decoy.vy); }
            if (decoy.y > bb.bot) { decoy.y = bb.bot; decoy.vy = -Math.abs(decoy.vy); }
            if (ed < pw * 0.55 + 15 * s) {
              timeLeft -= 3; badPulse = 0.4;
              if (env.sfx) env.sfx.hit();
              decoy.x = env.clamp(cx + (cx > w / 2 ? -w * 0.5 : w * 0.5), 30 * s, w - 30 * s);
              decoy.y = env.clamp(bb.top + Math.random() * (bb.bot - bb.top), bb.top, bb.bot);
              decoy.vx = 0; decoy.vy = 0;
            }
          }
        },
        draw: function (ctx) {
          if (env.scroll) env.scroll(st.t * 10, 0);
          if (env.fx && env.fx.scene) env.fx.scene(ctx, th, w, h, { horizon: h * 0.70, t: st.t, s: s, kind: 'palms', sp: 30, clouds: 3 });
          /* حبوب لقاح طايرة — عمق وحركة */
          for (var q = 0; q < 7; q++) {
            var qx = ((w * (0.1 + q * 0.14) + Math.sin(st.t * 0.8 + q) * 22 * s - st.t * (6 + q * 2)) % (w + 40 * s) + w + 40 * s) % (w + 40 * s) - 20 * s;
            var qy = h * (0.2 + ((q * 17) % 60) / 100) + Math.sin(st.t * 1.3 + q * 2) * 12 * s;
            ctx.globalAlpha = 0.16 + (q % 3) * 0.05;
            ctx.fillStyle = th.accent;
            ctx.beginPath(); ctx.arc(qx, qy, (1.6 + (q % 3) * 0.7) * s, 0, 7); ctx.fill();
          }
          ctx.globalAlpha = 1;
          if (pulse > 0) {
            ctx.strokeStyle = 'rgba(255,255,255,' + pulse * 1.6 + ')';
            ctx.lineWidth = 3 * s;
            ctx.beginPath(); ctx.arc(px + pw / 2, py + ph / 2, 40 * s * (0.4 + pulse), 0, 7); ctx.stroke();
          }
          var f = Math.sin(tgt.flap) * 7 * s;
          if (env.fx) env.fx.shadow(ctx, tgt.x, tgt.y + 20 * s, 21 * s, 0.16);
          ctx.fillStyle = th.accent;
          ctx.strokeStyle = 'rgba(40,25,10,.5)'; ctx.lineWidth = 1.8 * s;
          /* ديل بيتلوى */
          ctx.strokeStyle = th.accent; ctx.lineWidth = 3.4 * s; ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(tgt.x + 22 * s, tgt.y + 3 * s);
          ctx.quadraticCurveTo(tgt.x + 40 * s, tgt.y + 12 * s + f * 0.5, tgt.x + 34 * s, tgt.y - 8 * s + f * 0.4);
          ctx.stroke();
          ctx.fillStyle = th.accent;
          ctx.strokeStyle = 'rgba(40,25,10,.5)'; ctx.lineWidth = 1.8 * s;
          ctx.beginPath(); ctx.ellipse(tgt.x, tgt.y, 24 * s, 17 * s, 0, 0, 7); ctx.fill(); ctx.stroke();
          /* ودان */
          ctx.beginPath(); ctx.arc(tgt.x - 12 * s, tgt.y - 17 * s, 8 * s, 0, 7); ctx.fill(); ctx.stroke();
          ctx.beginPath(); ctx.arc(tgt.x + 12 * s, tgt.y - 17 * s, 8 * s, 0, 7); ctx.fill(); ctx.stroke();
          ctx.fillStyle = 'rgba(255,255,255,.45)';
          ctx.beginPath(); ctx.arc(tgt.x - 12 * s, tgt.y - 17 * s, 4 * s, 0, 7); ctx.fill();
          ctx.beginPath(); ctx.arc(tgt.x + 12 * s, tgt.y - 17 * s, 4 * s, 0, 7); ctx.fill();
          ctx.fillStyle = th.ink;
          ctx.beginPath(); ctx.arc(tgt.x + 9 * s, tgt.y - 5 * s, 2.8 * s, 0, 7); ctx.fill();
          if (decoy) {
            var df = Math.sin(decoy.flap) * 6 * s;
            if (env.fx) env.fx.shadow(ctx, decoy.x, decoy.y + 12 * s, 12 * s, 0.14);
            ctx.fillStyle = 'rgba(70,64,52,.85)';
            ctx.strokeStyle = 'rgba(30,24,12,.45)'; ctx.lineWidth = 1.6 * s;
            ctx.beginPath(); ctx.ellipse(decoy.x, decoy.y, 13 * s, 9.5 * s, 0, 0, 7); ctx.fill(); ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(decoy.x - 2 * s, decoy.y); ctx.lineTo(decoy.x - 17 * s, decoy.y - 8 * s - df); ctx.lineTo(decoy.x - 12 * s, decoy.y + 3.5 * s);
            ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(decoy.x + 2 * s, decoy.y); ctx.lineTo(decoy.x + 17 * s, decoy.y - 8 * s + df); ctx.lineTo(decoy.x + 12 * s, decoy.y + 3.5 * s);
            ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.fillStyle = 'rgba(255,255,255,.75)';
            ctx.beginPath(); ctx.arc(decoy.x + 5 * s, decoy.y - 2.5 * s, 1.6 * s, 0, 7); ctx.fill();
          }
          env.drawHero(0, ctx, px, py, pw, th, { kind: (env.cfg && env.cfg.k) || 'cat', look: px + pw / 2 < tgt.x ? 1.2 : -1.2 });

          if (!env.nohud && stageT > 0) {
            ctx.globalAlpha = Math.min(1, stageT / 0.6);
            var sTxt = 'المرحلة ' + lv + ' · ' + (STAGES[Math.min(lv, STAGES.length - 1)] || STAGES[STAGES.length - 1]);
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.font = '700 ' + Math.round(13 * s) + 'px "Noto Kufi Arabic",Tahoma,Arial';
            var sw2 = ctx.measureText(sTxt).width + 28 * s;
            ctx.fillStyle = 'rgba(12,10,18,.60)';
            env.rr(ctx, w / 2 - sw2 / 2, h * 0.09, sw2, 30 * s, 15 * s); ctx.fill();
            ctx.fillStyle = 'rgba(255,255,255,.96)';
            ctx.fillText(sTxt, w / 2, h * 0.09 + 15 * s);
            ctx.globalAlpha = 1;
          }
          if (badPulse > 0) {
            ctx.fillStyle = 'rgba(210,60,40,' + (badPulse * 0.5) + ')';
            ctx.fillRect(0, 0, w, h);
          }
        },
        hud: function (ctx, W, H, S) {
          if (env.fx && env.fx.textPill) env.fx.textPill(ctx, 'الوقت ' + Math.ceil(timeLeft), W / 2, 25 * S, S, th, 13);
        },
        scoreLabel: function (v) { return Math.floor(v) + ' هدف'; }
      };
    }
  };

  /* ============ 6) ذاكرة ============ */
  G.memory = {
    create: function (env) {
      var st = env.st, P = env.P, th = env.th;
      var w = env.W, h = env.H, s = env.S;
      var COLS = 3, ROWS = 4, cards = [], first = -1, second = -1, lock = 0, moves = 0, found = 0, started = false, elapsed = 0;
      var deskG = null;
      var limit = env.goal || 20, done = false;

      function layout() {
        var m = 18 * s, gap = 8 * s;
        var top = h * 0.16, avail = h * 0.72;
        var cw = (w - m * 2 - gap * (COLS - 1)) / COLS;
        var ch = Math.min((avail - gap * (ROWS - 1)) / ROWS, cw * 1.25);
        var oy = top + (avail - (ch * ROWS + gap * (ROWS - 1))) / 2;
        for (var i = 0; i < cards.length; i++) {
          var r = Math.floor(i / COLS), c = i % COLS;
          cards[i].x = m + c * (cw + gap);
          cards[i].y = oy + r * (ch + gap);
          cards[i].w = cw; cards[i].h = ch;
        }
      }
      function build() {
        var deck = [], i;
        for (i = 0; i < 6; i++) { deck.push(i); deck.push(i); }
        for (i = deck.length - 1; i > 0; i--) {
          var j = (Math.random() * (i + 1)) | 0, t = deck[i]; deck[i] = deck[j]; deck[j] = t;
        }
        cards = deck.map(function (gid) { return { gid: gid, open: false, done: false, x: 0, y: 0, w: 10, h: 10, f: 0 }; });
      }
      build(); layout();

      function glyph(ctx, id, cx, cy, r, col) {
        ctx.save(); ctx.translate(cx, cy); ctx.fillStyle = col;
        if (id === 0) {
          env.drawStar(ctx, 0, 0, r, col, 0);
        } else if (id === 1) {
          ctx.beginPath(); ctx.arc(0, 0, r, 0.5, 5.6); ctx.arc(r * 0.35, 0, r * 0.78, 5.6, 0.5, true); ctx.fill();
        } else if (id === 2) {
          ctx.beginPath(); ctx.ellipse(0, 0, r * 0.5, r, 0, 0, 7); ctx.fill();
          ctx.beginPath(); ctx.moveTo(0, r); ctx.lineTo(0, r * 1.25); ctx.lineWidth = r * 0.18;
          ctx.strokeStyle = col; ctx.stroke();
        } else if (id === 3) {
          ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.55, 0, 0, 7); ctx.fill();
          ctx.beginPath(); ctx.moveTo(r, 0); ctx.lineTo(r * 1.45, -r * 0.4); ctx.lineTo(r * 1.45, r * 0.4);
          ctx.closePath(); ctx.fill();
        } else if (id === 4) {
          env.rr(ctx, -r * 0.6, -r * 0.7, r * 1.2, r * 1.4, r * 0.25); ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,.6)';
          env.rr(ctx, -r * 0.25, -r * 0.4, r * 0.5, r * 0.8, r * 0.2); ctx.fill();
        } else {
          ctx.beginPath();
          ctx.moveTo(0, r * 0.9);
          ctx.bezierCurveTo(-r * 1.5, -r * 0.2, -r * 0.5, -r * 1.1, 0, -r * 0.45);
          ctx.bezierCurveTo(r * 0.5, -r * 1.1, r * 1.5, -r * 0.2, 0, r * 0.9);
          ctx.fill();
        }
        ctx.restore();
      }

      return {
        goalCheck: false,
        resize: function (nw, nh, ns) { w = nw; h = nh; s = ns; layout(); },
        onDown: function () {
          if (lock > 0) return;
          if (!started) started = true;
          var mx = P.x * w, my = P.y * h;
          for (var i = 0; i < cards.length; i++) {
            var c = cards[i];
            if (c.done || c.open) continue;
            if (mx >= c.x && mx <= c.x + c.w && my >= c.y && my <= c.y + c.h) {
              c.open = true;
              if (first < 0) first = i;
              else if (second < 0) {
                second = i; moves++;
                if (moves > limit && found < 6) { lock = 0.001; }
                if (cards[first].gid === cards[second].gid) {
                  cards[first].done = cards[second].done = true;
                  found++; first = second = -1;
                  st.score = Math.max(0, 200 - moves * 8 - Math.floor(elapsed) * 2);
                  if (env.sfx) env.sfx.coin();
                  if (found === 6) {
                    done = true;
                    st.score = Math.max(1, 200 - moves * 8 - Math.floor(elapsed) * 2);
                    if (moves <= limit) env.win(); else env.end();
                  }
                } else lock = 0.7;
              }
              return;
            }
          }
        },
        step: function (dt) {
          if (started) elapsed += dt;
          for (var ci = 0; ci < cards.length; ci++) {
            var cc = cards[ci], tgtA = (cc.open || cc.done) ? 1 : 0;
            cc.f += (tgtA - cc.f) * Math.min(1, dt * 14);
          }
          if (!done && moves > limit) { env.end(); return; }
          if (lock > 0) {
            lock -= dt;
            if (lock <= 0) {
              if (first >= 0) cards[first].open = false;
              if (second >= 0) cards[second].open = false;
              first = second = -1;
            }
          }
        },
        draw: function (ctx) {
          if (env.scroll) env.scroll(elapsed * 6, 0);
          var i, k;

          /* مكتب وورقة: عمق حقيقي تحت الكروت */
          if (!deskG) {
            deskG = ctx.createLinearGradient(0, 0, 0, h);
            deskG.addColorStop(0, th.sky[0]); deskG.addColorStop(1, th.sky[1]);
          }
          ctx.fillStyle = deskG; ctx.fillRect(0, 0, w, h);

          var pm = 6 * s, pt = h * 0.10, pb = h * 0.06;
          var px0 = pm, py0 = pt, pw0 = w - pm * 2, ph0 = h - pt - pb;
          ctx.save();
          ctx.fillStyle = 'rgba(0,0,0,.10)';
          env.rr(ctx, px0 + 3 * s, py0 + 5 * s, pw0, ph0, 6 * s); ctx.fill();
          ctx.fillStyle = '#fffdf6';
          env.rr(ctx, px0, py0, pw0, ph0, 6 * s); ctx.fill();
          ctx.strokeStyle = 'rgba(0,0,0,.10)'; ctx.lineWidth = 1.4 * s;
          env.rr(ctx, px0, py0, pw0, ph0, 6 * s); ctx.stroke();

          /* سطور الكراسة وهامش */
          ctx.save();
          env.rr(ctx, px0, py0, pw0, ph0, 6 * s); ctx.clip();
          ctx.fillStyle = 'rgba(46,92,138,.10)';
          for (k = py0 + 16 * s; k < py0 + ph0; k += 21 * s) ctx.fillRect(px0, k, pw0, 1 * s);
          ctx.fillStyle = 'rgba(228,87,46,.22)';
          ctx.fillRect(px0 + pw0 - 20 * s, py0, 1.2 * s, ph0);
          /* خربشة صغيرة في الركن */
          ctx.strokeStyle = 'rgba(26,26,26,.16)'; ctx.lineWidth = 1.4 * s;
          ctx.beginPath();
          ctx.moveTo(px0 + 14 * s, py0 + ph0 - 26 * s);
          ctx.quadraticCurveTo(px0 + 22 * s, py0 + ph0 - 34 * s, px0 + 30 * s, py0 + ph0 - 26 * s);
          ctx.quadraticCurveTo(px0 + 38 * s, py0 + ph0 - 34 * s, px0 + 46 * s, py0 + ph0 - 26 * s);
          ctx.stroke();
          ctx.fillStyle = 'rgba(26,26,26,.10)';
          env.drawStar(ctx, px0 + pw0 - 34 * s, py0 + 22 * s, 7 * s, 'rgba(26,26,26,.10)', 0);
          ctx.restore();
          ctx.restore();

          for (i = 0; i < cards.length; i++) {
            var c = cards[i], show = c.f > 0.5;
            var kx = Math.max(0.06, Math.abs(Math.cos(c.f * Math.PI)));
            ctx.save();
            ctx.translate(c.x + c.w / 2, c.y + c.h / 2);
            ctx.scale(kx, 1);
            ctx.translate(-c.w / 2, -c.h / 2);
            ctx.fillStyle = show ? '#fffdf6' : th.accent;
            env.rr(ctx, 0, 0, c.w, c.h, 10 * s); ctx.fill();
            ctx.strokeStyle = 'rgba(0,0,0,.14)'; ctx.lineWidth = 1.5 * s; ctx.stroke();
            if (show) {
              glyph(ctx, c.gid, c.w / 2, c.h / 2, Math.min(c.w, c.h) * 0.26, th.danger);
              if (c.done) {
                ctx.fillStyle = 'rgba(63,143,90,.16)';
                env.rr(ctx, 0, 0, c.w, c.h, 10 * s); ctx.fill();
              }
            } else {
              var cr = Math.min(c.w, c.h);
              ctx.strokeStyle = 'rgba(255,255,255,.30)'; ctx.lineWidth = 1.6 * s;
              env.rr(ctx, 5 * s, 5 * s, c.w - 10 * s, c.h - 10 * s, 7 * s); ctx.stroke();
              ctx.fillStyle = 'rgba(255,255,255,.34)';
              for (var q = 0; q < 4; q++) {
                var qa = Math.PI / 2 * q + Math.PI / 4;
                ctx.beginPath();
                ctx.ellipse(c.w / 2 + Math.cos(qa) * cr * 0.09, c.h / 2 + Math.sin(qa) * cr * 0.09,
                  cr * 0.075, cr * 0.045, qa, 0, 7);
                ctx.fill();
              }
              ctx.fillStyle = 'rgba(0,0,0,.14)';
              ctx.beginPath(); ctx.arc(c.w / 2, c.h / 2, cr * 0.045, 0, 7); ctx.fill();
            }
            ctx.restore();
          }
        },
        hud: function (ctx, W, H, S) {
          if (env.fx && env.fx.textPill) env.fx.textPill(ctx, 'أزواج ' + found + ' من 6 · حركات ' + moves + ' من ' + limit, W / 2, 25 * S, S, th, 12);
        },
        scoreLabel: function (v) { return Math.floor(v) + ' نقطة'; }
      };
    }
  };

  /* ============ 7) تسلّق برج ============ */
  G.tower = {
    create: function (env) {
      var st = env.st, P = env.P, th = env.th, mul = env.mul;
      var w = env.W, h = env.H, s = env.S;
      var pw, ph, px, py, vy = 0, plats = [], camY = 0, nextY = 0, jump = 700, top = 0, wallG = null;
      var lv = Math.max(1, env.lv | 0 || 1), stageT = 2.6;
      var STAGES = ['', 'طلوع هادي', 'منصات بتتحرك', 'منصات بتنهار', 'منصات ضيقة', 'برج مجنون'];
      if (typeof location !== 'undefined' && /[?&]dbg=1/.test(location.search)) {
        g.__tg = function () {
          return { px: px, py: py, pw: pw, ph: ph, vy: vy, lv: lv, h: h,
            plats: plats.map(function (q) { return { x: q.x, y: q.y, w: q.w, mv: !!q.mv, frag: !!q.frag }; }) };
        };
      }

      function resize(nw, nh, ns) {
        w = nw; h = nh; s = ns;
        pw = Math.min(30 * s, w * 0.12); ph = pw * 1.15;
        px = w / 2 - pw / 2;
        if (py == null) py = h * 0.7;
      }
      function plat(x, y, ww, safe) {
        var p = { x: x, y: y, w: (ww || env.rnd(52, 78) * s), h: 9 * s, hit: false };
        if (lv >= 4) p.w *= 0.68;
        if (!safe) {
          var r = Math.random();
          if (lv >= 2 && r < 0.40) {
            p.mv = { x0: x, a: env.rnd(16, 34) * s, f: env.rnd(0.6, 1.3), ph: Math.random() * 6 };
          } else if (lv >= 3 && r > 0.60) {
            p.frag = true;
          }
        }
        return p;
      }
      function seed() {
        plats = [plat(w / 2 - 40 * s, h * 0.86, 80 * s, true)];
        nextY = h * 0.86;
        while (nextY > -h) {
          nextY -= env.rnd(62, 92) * s;
          plats.push(plat(env.rnd(10 * s, w - 78 * s), nextY));
        }
        py = h * 0.86 - ph - 1;
      }
      resize(w, h, s); seed();

      return {
        resize: function (nw, nh, ns) {
          var k = ns / s; w = nw; h = nh; s = ns;
          pw = Math.min(30 * s, w * 0.12); ph = pw * 1.15;
          for (var i = 0; i < plats.length; i++) { plats[i].x *= k; plats[i].y *= k; }
          py *= k;
        },
        step: function (dt) {
          if (stageT > 0) stageT -= dt;
          var pi, pp, dead = false;
          for (pi = 0; pi < plats.length; pi++) {
            pp = plats[pi];
            if (pp.mv) pp.x = env.clamp(pp.mv.x0 + Math.sin(st.t * pp.mv.f + pp.mv.ph) * pp.mv.a, 6 * s, w - pp.w - 6 * s);
            if (pp.ft != null) { pp.ft -= dt; if (pp.ft <= 0) { pp.dead = true; dead = true; } }
          }
          if (dead) {
            var keep = [];
            for (pi = 0; pi < plats.length; pi++) if (!plats[pi].dead) keep.push(plats[pi]);
            plats = keep;
          }

          var target = P.x * w - pw / 2;
          px = env.lerp(px, target, Math.min(1, dt * 10));
          if (px < -pw) px = w; if (px > w) px = -pw;

          vy += 1900 * s * dt;
          py += vy * dt;

          if (vy > 0) {
            for (var i = 0; i < plats.length; i++) {
              var p = plats[i];
              if (px + pw * 0.75 > p.x && px + pw * 0.25 < p.x + p.w) {
                if (py + ph >= p.y && py + ph - vy * dt <= p.y + 4 * s) {
                  py = p.y - ph; vy = -jump * s; if (env.sfx) env.sfx.bounce();
                  if (p.frag && p.ft == null) p.ft = 0.38;
                  if (env.fx) env.fx.burst(px + pw / 2, p.y, th.groundDark, 6, { angle: -Math.PI / 2, spread: 2.4, speed: 65, grav: 140, life: 0.4, r: 2 * s });
                  break;
                }
              }
            }
          }
          if (py < h * 0.42) {
            var d = h * 0.42 - py;
            py = h * 0.42; camY += d;
            for (var j = 0; j < plats.length; j++) plats[j].y += d;
          }
          top = Math.max(top, camY);
          st.score = Math.floor(top / (10 * s));

          for (var q = plats.length - 1; q >= 0; q--) if (plats[q].y > h + 90 * s) plats.splice(q, 1);
          var topY = h;
          for (var r = 0; r < plats.length; r++) if (plats[r].y < topY) topY = plats[r].y;
          while (topY > -h * 0.5 && plats.length < 40) {
            topY -= env.rnd(62, 92) * s;
            plats.push(plat(env.rnd(10 * s, Math.max(12 * s, w - 78 * s)), topY));
          }
          if (py > h + 40 * s) env.end();
        },
        draw: function (ctx) {
          if (env.scroll) env.scroll(0, camY * 0.45);
          var i, k, yy, xx;
          if (!wallG) {
            wallG = ctx.createLinearGradient(0, 0, 0, h);
            wallG.addColorStop(0, th.sky[0]); wallG.addColorStop(0.55, th.sky[1]);
            wallG.addColorStop(1, th.groundDark);
          }
          ctx.fillStyle = wallG; ctx.fillRect(0, 0, w, h);

          /* حيطة طوب بعمقين — بتتحرك أبطأ من اللعب */
          var rowH = 24 * s, bw = 52 * s;
          var base1 = camY * 0.30, off1 = ((base1 % rowH) + rowH) % rowH;
          ctx.strokeStyle = 'rgba(0,0,0,.07)'; ctx.lineWidth = 1.4 * s;
          for (yy = off1 - rowH, k = 0; yy < h + rowH; yy += rowH, k++) {
            ctx.beginPath(); ctx.moveTo(0, yy); ctx.lineTo(w, yy); ctx.stroke();
            var jx = (((k % 2) * bw / 2) - ((base1 * 0.25) % bw) + bw) % bw;
            ctx.fillStyle = 'rgba(0,0,0,.05)';
            for (xx = jx - bw; xx < w + bw; xx += bw) ctx.fillRect(xx, yy, 1.4 * s, rowH);
          }
          var base2 = camY * 0.62, off2 = ((base2 % (rowH * 1.6)) + rowH * 1.6) % (rowH * 1.6);
          ctx.fillStyle = 'rgba(0,0,0,.05)';
          for (yy = off2 - rowH * 1.6; yy < h + rowH * 1.6; yy += rowH * 1.6) {
            for (xx = ((base2 * 0.4) % (bw * 1.5)) - bw * 1.5; xx < w + bw * 1.5; xx += bw * 1.5) {
              ctx.fillRect(xx, yy, bw * 1.5 - 3 * s, 2 * s);
            }
          }

          for (i = 0; i < plats.length; i++) {
            var p = plats[i];
            if (p.y > h + 20 || p.y < -20) continue;
            ctx.fillStyle = 'rgba(0,0,0,.18)';
            env.rr(ctx, p.x + 2 * s, p.y + 3 * s, p.w, p.h, 4 * s); ctx.fill();
            var fade = p.ft != null ? Math.max(0.2, p.ft / 0.38) : 1;
            ctx.globalAlpha = fade;
            ctx.fillStyle = th.ground;
            env.rr(ctx, p.x, p.y, p.w, p.h, 4 * s); ctx.fill();
            ctx.fillStyle = 'rgba(255,255,255,.22)';
            env.rr(ctx, p.x + 2 * s, p.y + 1.5 * s, p.w - 4 * s, 2 * s, 1.5 * s); ctx.fill();
            ctx.fillStyle = th.groundDark;
            env.rr(ctx, p.x, p.y + p.h - 3 * s, p.w, 3 * s, 2 * s); ctx.fill();
            ctx.fillStyle = 'rgba(0,0,0,.10)';
            var jn = Math.max(1, Math.round(p.w / (18 * s)));
            for (k = 1; k < jn; k++) ctx.fillRect(p.x + (p.w / jn) * k, p.y + 2 * s, 1.2 * s, p.h - 5 * s);
            ctx.globalAlpha = 1;
          }

          if (!env.nohud && stageT > 0) {
            ctx.globalAlpha = Math.min(1, stageT / 0.6);
            var sTxt = 'المرحلة ' + lv + ' · ' + (STAGES[Math.min(lv, STAGES.length - 1)] || STAGES[STAGES.length - 1]);
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.font = '700 ' + Math.round(13 * s) + 'px "Noto Kufi Arabic",Tahoma,Arial';
            var sw3 = ctx.measureText(sTxt).width + 28 * s;
            ctx.fillStyle = 'rgba(20,14,8,.60)';
            env.rr(ctx, w / 2 - sw3 / 2, h * 0.08, sw3, 30 * s, 15 * s); ctx.fill();
            ctx.fillStyle = 'rgba(255,255,255,.96)';
            ctx.fillText(sTxt, w / 2, h * 0.08 + 15 * s);
            ctx.globalAlpha = 1;
          }
          env.drawHero(0, ctx, px, py, pw, th, { rot: vy < 0 ? -0.1 : 0.05, sx: vy < 0 ? 0.92 : 1.04, sy: vy < 0 ? 1.08 : 0.96 });
        },
        scoreLabel: function (v) { return Math.floor(v) + ' م'; }
      };
    }
  };

  /* ============ 8) إيقاع ============ */
  function rgba(hex, a) {
    var h = (hex || '#ffffff').replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var n = parseInt(h, 16) || 0;
    return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
  }

  G.beat = {
    create: function (env) {
      var st = env.st, th = env.th, mul = env.mul;
      var w = env.W, h = env.H, s = env.S;
      var pos = 0.5, dir = 1, speed = 0.30 * mul;
      var hits = 0, lives = 3, combo = 0, top = 0;
      var zone = { c: 0.5, w: 0.50 }, zk = 0, flash = 0, bad = 0, beat = 0, rings = [], ended = false;

      function place() {
        var half = zone.w / 2, lo = half + 0.05, hi = 1 - half - 0.05, c = 0.5, n = 0;
        do { c = env.rnd(lo, hi); n++; } while (n < 30 && Math.abs(c - pos) < 0.26);
        zone.c = c;
      }
      place();

      function geom() {
        var m = 16 * s, tw = Math.max(120, w - m * 2);
        var tk = Math.max(24 * s, Math.min(40 * s, w * 0.1));
        var ty = h * 0.62 - tk / 2;
        return { m: m, tw: tw, tk: tk, ty: ty, cy: ty + tk / 2 };
      }

      function drum() {
        var r = Math.min(w * 0.21, h * 0.115);
        return { cx: w / 2, cy: h * 0.3 + Math.sin(beat * 0.5) * 2 * s, r: r };
      }

      if (typeof location !== 'undefined' && /[?&]dbg=1/.test(location.search)) {
        g.__beat = function () {
          return { pos: pos, zone: zone.c, zw: zone.w, hits: hits, lives: lives, speed: speed, over: ended };
        };
      }

      return {
        resize: function (nw, nh, ns) { w = nw; h = nh; s = ns; },

        onDown: function () {
          if (ended) return;
          var G2 = geom(), mx = G2.m + pos * G2.tw;
          if (Math.abs(pos - zone.c) <= zone.w / 2 + 0.015) {
            hits++; combo++; if (combo > top) top = combo;
            st.score = hits;
            flash = 0.3;
            var learn = hits <= 3;
            speed = Math.min(1.6 * mul, speed + (learn ? 0.03 : 0.045));
            zone.w = Math.max(0.15, learn ? Math.max(0.36, zone.w - 0.045) : zone.w * 0.95);
            if (env.sfx) env.sfx.coin();
            rings.push({ x: mx, y: G2.cy, t: 0, life: 0.42 });
            if (env.fx) env.fx.burst(mx, G2.cy, th.accent, 10, { speed: 150, grav: 70, life: 0.5, r: 2.2 * s });
            place();
          } else {
            combo = 0; bad = 0.34;
            if (env.sfx) env.sfx.hit();
            if (hits < 3) {
              /* مرحلة التعلّم: الغلط بيخصم نقطة بس، من غير قلب */
              if (hits > 0) { hits--; st.score = hits; }
            } else {
              lives--;
              if (lives <= 0) { ended = true; st.score = hits; env.end(); return; }
            }
          }
        },

        step: function (dt) {
          pos += dir * speed * dt;
          if (pos >= 1) { pos = 1; dir = -1; }
          else if (pos <= 0) { pos = 0; dir = 1; }
          beat += dt * 3.0;
          if (flash > 0) { flash -= dt; zk = Math.max(0, Math.min(1, flash / 0.3)); }
          else zk += (0 - zk) * Math.min(1, dt * 8);
          if (bad > 0) bad -= dt;
          for (var i = rings.length - 1; i >= 0; i--) {
            rings[i].t += dt;
            if (rings[i].t >= rings[i].life) rings.splice(i, 1);
          }
        },

        draw: function (ctx) {
          var G2 = geom(), x0 = G2.m, tw = G2.tw, tk = G2.tk, ty = G2.ty, cy = G2.cy;
          var mx = x0 + pos * tw;
          var D = drum(), r = D.r;

          /* كواليس الحفلة: ضلمة، كشافات، وجمهور في الآخر */
          var bgG = ctx.createLinearGradient(0, 0, 0, h);
          bgG.addColorStop(0, 'rgba(0,0,0,.50)');
          bgG.addColorStop(0.55, rgba(th.accent, 0.06));
          bgG.addColorStop(1, rgba(th.accent, 0.14));
          ctx.fillStyle = bgG; ctx.fillRect(0, 0, w, h);
          var lamps = [[0.16, -0.12], [0.84, -0.12]];
          for (var li = 0; li < 2; li++) {
            var lx = w * lamps[li][0], lw = w * 0.46;
            var lg = ctx.createLinearGradient(lx, 0, lx + (li ? -1 : 1) * lw * 0.3, h * 0.8);
            lg.addColorStop(0, rgba('#fff6c8', 0.20));
            lg.addColorStop(1, rgba('#fff6c8', 0));
            ctx.fillStyle = lg;
            ctx.beginPath();
            ctx.moveTo(lx, 0);
            ctx.lineTo(lx - (li ? -1 : 1) * lw * 0.12, 0);
            ctx.lineTo(lx + (li ? -1 : 1) * lw * 0.5, h * 0.86);
            ctx.lineTo(lx - (li ? -1 : 1) * lw * 0.5, h * 0.86);
            ctx.closePath(); ctx.fill();
          }
          ctx.fillStyle = 'rgba(0,0,0,.42)';
          for (var ci = 0; ci < 9; ci++) {
            var chx = (ci + 0.5) * (w / 9) + Math.sin(beat * 0.9 + ci) * 3 * s;
            ctx.beginPath();
            ctx.arc(chx, h - 6 * s, (11 + (ci % 3) * 2) * s, Math.PI, 0);
            ctx.fill();
          }
          ctx.fillStyle = 'rgba(0,0,0,.30)';
          ctx.fillRect(0, h - 7 * s, w, 7 * s);

          ctx.save();
          if (bad > 0) {
            var k = bad / 0.34;
            ctx.translate(Math.sin(bad * 95) * 5 * s * k, 0);
          }

          /* ===== الطبلة ===== */
          ctx.save();
          ctx.translate(D.cx, D.cy);
          /* حلقات النبض */
          for (var bi = 0; bi < 3; bi++) {
            var ph = ((beat * 0.14 + bi / 3) % 1);
            ctx.beginPath();
            ctx.arc(0, 0, r * (1.15 + ph * 1.5), 0, 7);
            ctx.strokeStyle = rgba(th.accent, (1 - ph) * 0.22);
            ctx.lineWidth = Math.max(1, 2.2 * s * (1 - ph));
            ctx.stroke();
          }
          /* ظل */
          ctx.beginPath();
          ctx.ellipse(0, r * 0.92, r * 1.05, r * 0.16, 0, 0, 7);
          ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.fill();
          /* جسم الطبلة */
          var dg = ctx.createLinearGradient(0, -r * 0.6, 0, r);
          dg.addColorStop(0, rgba(th.accent, 0.95));
          dg.addColorStop(0.55, rgba(th.accent, 0.72));
          dg.addColorStop(1, 'rgba(0,0,0,.42)');
          ctx.fillStyle = dg;
          env.rr(ctx, -r, -r * 0.42, r * 2, r * 1.32, r * 0.34); ctx.fill();
          /* وش الطبلة */
          var sg = ctx.createRadialGradient(-r * 0.25, -r * 0.5, r * 0.1, 0, -r * 0.3, r * 1.1);
          sg.addColorStop(0, '#fffdf6');
          sg.addColorStop(0.6, rgba(th.ink, 0.94));
          sg.addColorStop(1, rgba(th.ink, 0.72));
          ctx.fillStyle = sg;
          ctx.beginPath(); ctx.ellipse(0, -r * 0.42, r, r * 0.42, 0, 0, 7); ctx.fill();
          /* إطار */
          ctx.strokeStyle = rgba(th.accent, 0.9);
          ctx.lineWidth = Math.max(1.5, 3 * s);
          ctx.beginPath(); ctx.ellipse(0, -r * 0.42, r, r * 0.42, 0, 0, 7); ctx.stroke();
          /* وميض الضربة */
          if (zk > 0.01) {
            ctx.fillStyle = 'rgba(255,255,255,' + (zk * 0.55) + ')';
            ctx.beginPath(); ctx.ellipse(0, -r * 0.42, r, r * 0.42, 0, 0, 7); ctx.fill();
          }
          /* براغي الإطار */
          ctx.fillStyle = rgba(th.accent, 0.85);
          for (var si = 0; si < 8; si++) {
            var a2 = si / 8 * Math.PI * 2;
            ctx.beginPath();
            ctx.arc(Math.cos(a2) * r * 0.9, -r * 0.42 + Math.sin(a2) * r * 0.36, Math.max(1.2, 1.8 * s), 0, 7);
            ctx.fill();
          }
          /* العصايتين */
          var sw = Math.max(0.28, 0.5 + Math.sin(beat * 2) * 0.26);
          var sw2 = Math.max(0.28, 0.5 + Math.sin(beat * 2 + Math.PI) * 0.26);
          [-1, 1].forEach(function (sd, i) {
            var ang = (i === 0 ? sw : sw2) * sd;
            ctx.save();
            ctx.translate(sd * r * 0.72, -r * 0.95);
            ctx.rotate(ang * 0.7);
            ctx.strokeStyle = '#fdf8f0';
            ctx.lineWidth = Math.max(2, 3.4 * s);
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(0, r * 0.95);
            ctx.stroke();
            ctx.fillStyle = rgba(th.accent, 0.95);
            ctx.beginPath(); ctx.arc(0, r * 0.95, Math.max(2, 3 * s), 0, 7); ctx.fill();
            ctx.restore();
          });
          ctx.restore();

          /* ===== الشريط ===== */
          var halo = ctx.createRadialGradient(x0 + tw / 2, cy, 2, x0 + tw / 2, cy, tw * 0.6);
          halo.addColorStop(0, rgba(th.accent, 0.14 + 0.03 * Math.sin(beat)));
          halo.addColorStop(0.55, rgba(th.accent, 0.06));
          halo.addColorStop(1, rgba(th.accent, 0));
          ctx.fillStyle = halo;
          ctx.fillRect(x0 - 20 * s, cy - tw * 0.42, tw + 40 * s, tw * 0.84);

          ctx.fillStyle = 'rgba(0,0,0,.32)';
          env.rr(ctx, x0, ty, tw, tk, tk / 2); ctx.fill();
          ctx.strokeStyle = 'rgba(255,255,255,.16)';
          ctx.lineWidth = Math.max(1, 1.5 * s);
          env.rr(ctx, x0 + 0.75, ty + 0.75, tw - 1.5, tk - 1.5, tk / 2); ctx.stroke();

          ctx.save();
          env.rr(ctx, x0, ty, tw, tk, tk / 2); ctx.clip();
          ctx.fillStyle = 'rgba(255,255,255,.11)';
          for (var i = 1; i < 15; i++) {
            ctx.fillRect(x0 + tw * i / 15 - 0.5, ty + tk * 0.24, 1, tk * 0.52);
          }
          ctx.restore();

          var zw = zone.w * tw, zx = x0 + zone.c * tw - zw / 2;
          var zg = ctx.createLinearGradient(zx, 0, zx + zw, 0);
          zg.addColorStop(0, rgba(th.accent, 0.5));
          zg.addColorStop(0.5, rgba(th.accent, 0.96));
          zg.addColorStop(1, rgba(th.accent, 0.5));
          ctx.fillStyle = zg;
          ctx.shadowColor = rgba(th.accent, 0.85);
          ctx.shadowBlur = (10 + 14 * zk) * s;
          env.rr(ctx, zx, ty, zw, tk, tk / 2); ctx.fill();
          ctx.shadowBlur = 0;

          var mw = Math.max(9 * s, tk * 0.34), mh = tk * 1.9;
          var mg = ctx.createLinearGradient(0, cy - mh / 2, 0, cy + mh / 2);
          mg.addColorStop(0, '#ffffff');
          mg.addColorStop(0.55, '#fdf8f0');
          mg.addColorStop(1, rgba(th.accent, 0.85));
          ctx.fillStyle = mg;
          ctx.shadowColor = 'rgba(0,0,0,.45)';
          ctx.shadowBlur = 10 * s; ctx.shadowOffsetY = 2 * s;
          env.rr(ctx, mx - mw / 2, cy - mh / 2, mw, mh, mw / 2); ctx.fill();
          ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
          ctx.beginPath();
          ctx.moveTo(mx, cy - mh / 2 - 6 * s);
          ctx.lineTo(mx - 5.5 * s, cy - mh / 2 - 13 * s);
          ctx.lineTo(mx + 5.5 * s, cy - mh / 2 - 13 * s);
          ctx.closePath();
          ctx.fillStyle = 'rgba(255,255,255,.92)';
          ctx.fill();

          for (var ri = 0; ri < rings.length; ri++) {
            var rg = rings[ri], kk = rg.t / rg.life;
            ctx.strokeStyle = rgba(th.accent, (1 - kk) * 0.85);
            ctx.lineWidth = Math.max(1, 4 * s * (1 - kk));
            ctx.beginPath(); ctx.arc(rg.x, rg.y, (14 + 64 * kk) * s, 0, 7); ctx.stroke();
          }

          /* القلوب */
          var hs = 12 * s;
          for (var hi = 0; !env.nohud && hi < 3; hi++) {
            ctx.save();
            ctx.translate(18 * s + hi * (hs * 1.7), 20 * s);
            ctx.scale(hs / 10, hs / 10);
            ctx.beginPath();
            ctx.moveTo(0, 7);
            ctx.bezierCurveTo(-11, -1, -5, -9, 0, -3.5);
            ctx.bezierCurveTo(5, -9, 11, -1, 0, 7);
            ctx.closePath();
            ctx.fillStyle = hi < lives ? (hits < 3 ? 'rgba(255,255,255,.5)' : '#ffffff') : 'rgba(255,255,255,.20)';
            ctx.fill();
            ctx.restore();
          }

          /* عدّاد التتابع */
          if (combo >= 2) {
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.font = '700 ' + Math.round(16 * s) + 'px "Noto Kufi Arabic",Tahoma,Arial';
            ctx.fillStyle = 'rgba(0,0,0,.38)';
            env.rr(ctx, x0 + tw / 2 - 27 * s, cy + tk * 1.25, 54 * s, 24 * s, 12 * s); ctx.fill();
            ctx.fillStyle = '#ffffff';
            ctx.fillText('×' + combo, x0 + tw / 2, cy + tk * 1.25 + 12 * s);
          } else if (hits < 3 && !env.nohud) {
            var hint = hits === 0 ? 'دوس لما الشرطة تبقى جوه المنطقة' : 'مرحلة تعلّم · الغلط مش بياخد قلب';
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.font = '700 ' + Math.round(12 * s) + 'px "Noto Kufi Arabic",Tahoma,Arial';
            ctx.fillStyle = 'rgba(0,0,0,.30)';
            env.rr(ctx, x0, cy + tk * 1.25, tw, 26 * s, 13 * s); ctx.fill();
            ctx.fillStyle = 'rgba(255,255,255,.95)';
            ctx.fillText(hint, x0 + tw / 2, cy + tk * 1.25 + 13 * s);
          }

          /* مقياس إيقاع تحت */
          var eqN = 9, eqW = Math.max(6 * s, tw / (eqN * 2.4)), eqGap = (tw - eqN * eqW) / (eqN - 1);
          var eqBase = h * 0.9;
          for (var ei = 0; ei < eqN; ei++) {
            var amp = 0.25 + 0.75 * Math.abs(Math.sin(beat * 1.6 + ei * 0.7));
            var eh = (10 + 44 * amp) * s * (ei % 3 === 1 ? 1.12 : 1);
            var ex = x0 + ei * (eqW + eqGap);
            var eg = ctx.createLinearGradient(0, eqBase - eh, 0, eqBase);
            eg.addColorStop(0, rgba(th.accent, 0.85));
            eg.addColorStop(1, rgba(th.accent, 0.22));
            ctx.fillStyle = eg;
            env.rr(ctx, ex, eqBase - eh, eqW, eh, eqW / 2); ctx.fill();
          }

          ctx.restore();
        },

        hud: function (ctx, W, H, S) {
          if (top >= 3 && env.fx && env.fx.textPill) {
            env.fx.textPill(ctx, 'أحسن تتابع ' + top, W / 2, H - 26 * S, S, th, 11);
          }
        }
      };
    }
  };

  /* ============ 9) نور ============ */
  G.light = {
    create: function (env) {
      var st = env.st, th = env.th, mul = env.mul;
      var w = env.W, h = env.H, s = env.S;
      var seq = [], round = 0, phase = 'show', si = 0, ii = 0;
      var timer = 0.7, lit = [0, 0, 0, 0], pads = [], wrongPad = -1, ended = false;
      var showOn = 0.42 / mul, showOff = 0.17 / mul, pulse = 0;

      function layout() {
        var m = 16 * s, gap = 11 * s;
        var top = h * 0.33, avail = h * 0.46;
        var pw = (w - m * 2 - gap) / 2;
        var ph = Math.min((avail - gap) / 2, pw);
        var ox = (w - (pw * 2 + gap)) / 2;
        var oy = top + (avail - (ph * 2 + gap)) / 2;
        pads = [];
        for (var i = 0; i < 4; i++) {
          var r = Math.floor(i / 2), c = i % 2;
          pads.push({ x: ox + c * (pw + gap), y: oy + r * (ph + gap), w: pw, h: ph });
        }
      }
      layout();
      nextRound();

      function nextRound() {
        round++;
        seq.push((Math.random() * 4) | 0);
        st.score = round - 1;
        phase = 'show'; si = 0; ii = 0; timer = 0.55;
        lit = [0, 0, 0, 0];
      }

      if (typeof location !== 'undefined' && /[?&]dbg=1/.test(location.search)) {
        g.__light = function () {
          return { phase: phase, seq: seq.slice(), ii: ii, round: round, over: ended, lit: lit.slice(),
            pads: pads.map(function (p) { return { cx: p.x + p.w / 2, cy: p.y + p.h / 2 }; }) };
        };
      }

      return {
        resize: function (nw, nh, ns) { w = nw; h = nh; s = ns; layout(); },

        onDown: function () {
          if (ended || phase !== 'input') return;
          var mx = env.P.x * w, my = env.P.y * h, hit = -1;
          for (var i = 0; i < pads.length; i++) {
            var p = pads[i];
            if (mx >= p.x && mx <= p.x + p.w && my >= p.y && my <= p.y + p.h) { hit = i; break; }
          }
          if (hit < 0) return;
          if (hit === seq[ii]) {
            lit[hit] = 0.22; pulse = 0.2;
            if (env.sfx) env.sfx.coin();
            ii++;
            if (ii >= seq.length) {
              st.score = round;
              if (env.fx) env.fx.burst(pads[hit].x + pads[hit].w / 2, pads[hit].y + pads[hit].h / 2, th.accent, 8, { speed: 130, grav: 60, life: 0.45, r: 2 * s });
              if (round >= (env.goal || 5)) { phase = 'done'; return; }
              phase = 'pause'; timer = 0.62;
            }
          } else {
            wrongPad = hit; ended = true;
            if (env.sfx) env.sfx.hit();
            st.score = round - 1;
            env.end();
          }
        },

        step: function (dt) {
          for (var i = 0; i < 4; i++) if (lit[i] > 0) lit[i] -= dt;
          if (pulse > 0) pulse -= dt;
          timer -= dt;
          if (phase === 'show') {
            if (timer <= 0) {
              if (si > 0) lit[seq[si - 1]] = 0;
              if (si < seq.length) {
                lit[seq[si]] = showOn;
                if (env.sfx) env.sfx.jump();
                si++;
                timer = showOn + showOff;
              } else {
                lit = [0, 0, 0, 0];
                phase = 'input'; ii = 0;
              }
            }
          } else if (phase === 'pause') {
            if (timer <= 0) nextRound();
          }
        },

        draw: function (ctx) {
          var i, p;
          if (env.fx && env.fx.scene) env.fx.scene(ctx, th, w, h, { horizon: h * 0.9, t: st.t, s: s, kind: 'city', sp: 22, clouds: 2,
            lightX: w * 0.78, lightY: h * 0.1, lightCol: 'rgba(255,235,150,.30)' });
          /* لمبة كبيرة فوق = مؤشر الدور */
          var cy = h * 0.18, r = Math.min(w * 0.1, h * 0.06);
          ctx.save();
          ctx.translate(w / 2, cy);
          var gl = ctx.createRadialGradient(0, 0, 1, 0, 0, r * 3.2);
          var on = phase === 'input';
          gl.addColorStop(0, rgba(on ? '#ffffff' : th.accent, on ? 0.34 : 0.14));
          gl.addColorStop(1, rgba(th.accent, 0));
          ctx.fillStyle = gl;
          ctx.beginPath(); ctx.arc(0, 0, r * 3.2, 0, 7); ctx.fill();
          ctx.fillStyle = on ? '#fffdf6' : rgba(th.ink, 0.75);
          ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill();
          ctx.fillStyle = rgba(th.accent, 0.9);
          ctx.beginPath(); ctx.arc(0, 0, r * 0.45, 0, 7); ctx.fill();
          ctx.restore();

          if (!env.nohud) {
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.font = '700 ' + Math.round(13 * s) + 'px "Noto Kufi Arabic",Tahoma,Arial';
            ctx.fillStyle = 'rgba(0,0,0,.30)';
            env.rr(ctx, w / 2 - 52 * s, cy + r * 1.5, 104 * s, 24 * s, 12 * s); ctx.fill();
            ctx.fillStyle = 'rgba(255,255,255,.96)';
            ctx.fillText(phase === 'input' ? 'دورك · كرّر ' + seq.length : 'شوف وبص', w / 2, cy + r * 1.5 + 12 * s);
          }

          /* اللمبات */
          for (i = 0; i < pads.length; i++) {
            p = pads[i];
            var k = Math.max(0, Math.min(1, lit[i] / 0.3));
            var ccx = p.x + p.w / 2, ccy = p.y + p.h / 2;
            var rad = Math.min(p.w, p.h);
            ctx.save();
            /* ظل الكارت */
            ctx.shadowColor = 'rgba(0,0,0,.45)';
            ctx.shadowBlur = (10 + 8 * k) * s; ctx.shadowOffsetY = 4 * s;
            var bg = ctx.createLinearGradient(p.x, p.y, p.x, p.y + p.h);
            bg.addColorStop(0, 'rgba(16,13,22,.62)');
            bg.addColorStop(1, 'rgba(8,7,12,.42)');
            ctx.fillStyle = bg;
            env.rr(ctx, p.x, p.y, p.w, p.h, 18 * s); ctx.fill();
            ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
            /* إطار */
            ctx.strokeStyle = rgba(th.accent, 0.30 + 0.55 * k);
            ctx.lineWidth = Math.max(1, (1.5 + 2 * k) * s);
            env.rr(ctx, p.x + 0.5, p.y + 0.5, p.w - 1, p.h - 1, 18 * s); ctx.stroke();
            /* وش داخلي مضيء */
            if (k > 0.01) {
              var fg = ctx.createRadialGradient(ccx, ccy, 2, ccx, ccy, rad * 0.8);
              fg.addColorStop(0, 'rgba(255,255,255,' + (0.92 * k) + ')');
              fg.addColorStop(0.42, rgba(th.accent, 0.85 * k));
              fg.addColorStop(1, rgba(th.accent, 0.18 * k));
              ctx.fillStyle = fg;
              env.rr(ctx, p.x + 1, p.y + 1, p.w - 2, p.h - 2, 17 * s); ctx.fill();
            }
            /* لمعة فوق */
            var hl = ctx.createLinearGradient(p.x, p.y, p.x, p.y + p.h * 0.5);
            hl.addColorStop(0, 'rgba(255,255,255,' + (0.10 + 0.20 * k) + ')');
            hl.addColorStop(1, 'rgba(255,255,255,0)');
            ctx.fillStyle = hl;
            env.rr(ctx, p.x + 2, p.y + 2, p.w - 4, p.h * 0.5, 14 * s); ctx.fill();
            /* نقطة النور */
            ctx.fillStyle = k > 0.01 ? 'rgba(255,255,255,' + (0.55 + 0.45 * k) + ')' : rgba(th.accent, 0.5);
            ctx.beginPath(); ctx.arc(ccx, ccy, rad * 0.10, 0, 7); ctx.fill();
            if (k > 0.01) {
              ctx.strokeStyle = 'rgba(255,255,255,' + (0.35 * k) + ')';
              ctx.lineWidth = Math.max(1, 1.6 * s);
              ctx.beginPath(); ctx.arc(ccx, ccy, rad * (0.20 + 0.16 * (1 - k)), 0, 7); ctx.stroke();
            }
            ctx.restore();
          }
        },

        hud: function (ctx, W, H, S) {
          if (env.fx && env.fx.textPill) {
            env.fx.textPill(ctx, 'أطول ترتيب ' + Math.max(0, round - 1), W / 2, H - 26 * S, S, th, 11);
          }
        }
      };
    }
  };

  /* ============ 10) طريق (تخطيط وألغاز) ============ */
  G.path = {
    create: function (env) {
      var st = env.st, th = env.th, mul = env.mul;
      var w = env.W, h = env.H, s = env.S;
      var N = 3, grid = [], solved = 0, flash = 0, fade = 0, moves = 0;
      var BASE = { cap: 1, straight: 5, elbow: 3, tee: 7 };
      var PATHS = [
        [[0, 1], [1, 1], [2, 1]],
        [[0, 1], [0, 0], [1, 0], [2, 0], [2, 1]],
        [[0, 1], [0, 2], [1, 2], [2, 2], [2, 1]],
        [[0, 1], [1, 1], [1, 0], [2, 0], [2, 1]],
        [[0, 1], [0, 0], [1, 0], [1, 1], [2, 1]],
        [[0, 1], [0, 2], [1, 2], [1, 1], [2, 1]]
      ];

      function rotMask(m, k) {
        var out = 0;
        for (var d = 0; d < 4; d++) if (m & (1 << d)) out |= 1 << ((d + k) % 4);
        return out;
      }
      function bitCount(m) { var c = 0; for (var d = 0; d < 4; d++) if (m & (1 << d)) c++; return c; }

      function build() {
        var path = PATHS[(Math.random() * PATHS.length) | 0];
        var onPath = {};
        for (var i = 0; i < path.length; i++) onPath[path[i][0] + ',' + path[i][1]] = i;
        grid = [];
        for (var x = 0; x < N; x++) {
          for (var y = 0; y < N; y++) {
            var idx = onPath[x + ',' + y];
            var piece = 'elbow', target = 0, isPath = idx != null;
            if (isPath) {
              var nb = [[0, -1, 0], [1, 0, 1], [0, 1, 2], [-1, 0, 3]];
              for (var d = 0; d < 4; d++) {
                var nx = x + nb[d][0], ny = y + nb[d][1];
                if (onPath[nx + ',' + ny] != null) target |= 1 << nb[d][2];
              }
              var bc = bitCount(target);
              piece = bc === 1 ? 'cap' : (bc === 3 ? 'tee' : (target === 5 || target === 10 ? 'straight' : 'elbow'));
            } else {
              piece = Math.random() < 0.45 ? 'straight' : 'elbow';
              target = 0;
            }
            var sol = 0;
            if (isPath) {
              for (var k = 0; k < 4; k++) if (rotMask(BASE[piece], k) === target) { sol = k; break; }
            }
            grid.push({
              x: x, y: y, piece: piece, target: target, isPath: isPath,
              sol: sol, rot: isPath ? (sol + 1 + ((Math.random() * 3) | 0)) % 4 : (Math.random() * 4) | 0
            });
          }
        }
        // تأكد إن فيه حركة واحدة على الأقل مطلوبة
        var anyWrong = false;
        for (var gi = 0; gi < grid.length; gi++) if (grid[gi].isPath && grid[gi].rot !== grid[gi].sol) anyWrong = true;
        if (!anyWrong) grid[0].rot = (grid[0].rot + 1) % 4;
      }
      build();

      function geom() {
        var m = 15 * s, gap = 9 * s;
        var size = Math.min((w - m * 2 - gap * (N - 1)) / N, (h * 0.60 - gap * (N - 1)) / N);
        var ox = (w - (size * N + gap * (N - 1))) / 2;
        var oy = h * 0.30;
        return { m: m, gap: gap, size: size, ox: ox, oy: oy };
      }
      function cellRect(c, G) {
        return { x: G.ox + c.x * (G.size + G.gap), y: G.oy + c.y * (G.size + G.gap), w: G.size, h: G.size };
      }
      function isSolved() {
        for (var i = 0; i < grid.length; i++) {
          var c = grid[i];
          if (c.isPath && rotMask(BASE[c.piece], c.rot) !== c.target) return false;
        }
        return true;
      }

      if (typeof location !== 'undefined' && /[?&]dbg=1/.test(location.search)) {
        g.__path = function () {
          var G = geom();
          return { solved: solved, fade: fade, moves: moves, cells: grid.map(function (c) {
            var r = cellRect(c, G);
            return { cx: r.x + r.w / 2, cy: r.y + r.h / 2, isPath: c.isPath,
              need: c.isPath ? ((c.sol - c.rot) + 4) % 4 : 0 };
          }) };
        };
      }

      return {
        resize: function (nw, nh, ns) { w = nw; h = nh; s = ns; },

        onDown: function () {
          if (fade > 0) return;
          var G = geom(), mx = env.P.x * w, my = env.P.y * h;
          for (var i = 0; i < grid.length; i++) {
            var r = cellRect(grid[i], G);
            if (mx >= r.x && mx <= r.x + r.w && my >= r.y && my <= r.y + r.h) {
              grid[i].rot = (grid[i].rot + 1) % 4;
              moves++;
              if (env.sfx) env.sfx.jump();
              if (isSolved()) {
                solved++; st.score = solved;
                flash = 0.5; fade = 0.85;
                if (env.sfx) env.sfx.catch();
                if (env.fx) env.fx.burst(w / 2, G.oy + G.size, th.accent, 16, { speed: 190, grav: 90, life: 0.6, r: 2.6 * s });
              }
              return;
            }
          }
        },

        step: function (dt) {
          if (flash > 0) flash -= dt;
          if (fade > 0) { fade -= dt; if (fade <= 0) build(); }
        },

        draw: function (ctx) {
          var G = geom(), i, c, r;
          if (env.fx && env.fx.scene) env.fx.scene(ctx, th, w, h, { horizon: h * 0.93, t: st.t, s: s, kind: 'dunes', sp: 18 });
          if (!env.nohud) {
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.font = '700 ' + Math.round(12 * s) + 'px "Noto Kufi Arabic",Tahoma,Arial';
            ctx.fillStyle = 'rgba(0,0,0,.30)';
            env.rr(ctx, w / 2 - 74 * s, h * 0.19, 148 * s, 26 * s, 13 * s); ctx.fill();
            ctx.fillStyle = 'rgba(255,255,255,.95)';
            ctx.fillText('لف القطع ووصّل الخط', w / 2, h * 0.19 + 13 * s);
          }

          for (i = 0; i < grid.length; i++) {
            c = grid[i]; r = cellRect(c, G);
            var okTile = c.isPath && rotMask(BASE[c.piece], c.rot) === c.target;
            ctx.save();
            ctx.shadowColor = 'rgba(0,0,0,.45)';
            ctx.shadowBlur = 8 * s; ctx.shadowOffsetY = 3 * s;
            var bg = ctx.createLinearGradient(r.x, r.y, r.x, r.y + r.h);
            bg.addColorStop(0, 'rgba(18,14,24,.62)');
            bg.addColorStop(1, 'rgba(8,7,12,.40)');
            ctx.fillStyle = bg;
            env.rr(ctx, r.x, r.y, r.w, r.h, 12 * s); ctx.fill();
            ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
            ctx.strokeStyle = c.isPath && okTile ? 'rgba(255,255,255,.55)' : rgba(th.accent, 0.26);
            ctx.lineWidth = Math.max(1, 1.4 * s);
            env.rr(ctx, r.x + 0.5, r.y + 0.5, r.w - 1, r.h - 1, 12 * s); ctx.stroke();

            /* الأنبوب */
            var cx = r.x + r.w / 2, cy = r.y + r.h / 2, m2 = rotMask(BASE[c.piece], c.rot);
            var lw = Math.max(3, r.w * 0.13);
            ctx.save();
            env.rr(ctx, r.x + 1, r.y + 1, r.w - 2, r.h - 2, 11 * s); ctx.clip();
            ctx.lineCap = 'round';
            ctx.strokeStyle = c.isPath ? (okTile ? 'rgba(255,255,255,.95)' : rgba(th.accent, 0.85)) : rgba(th.accent, 0.34);
            ctx.lineWidth = lw;
            if (c.isPath && okTile) { ctx.shadowColor = 'rgba(255,255,255,.55)'; ctx.shadowBlur = 10 * s; }
            for (var d = 0; d < 4; d++) {
              if (!(m2 & (1 << d))) continue;
              var dx = [0, 1, 0, -1][d], dy = [-1, 0, 1, 0][d];
              ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + dx * r.w / 2, cy + dy * r.h / 2); ctx.stroke();
            }
            ctx.shadowBlur = 0;
            ctx.fillStyle = c.isPath ? 'rgba(255,255,255,.85)' : rgba(th.accent, 0.4);
            ctx.beginPath(); ctx.arc(cx, cy, lw * 0.42, 0, 7); ctx.fill();
            ctx.restore();
            ctx.restore();
          }

          /* بداية ونهاية */
          var st0 = grid.filter(function (g0) { return g0.isPath; })[0];
          if (st0) {
            var r0 = cellRect(st0, G);
            ctx.fillStyle = rgba(th.accent, 0.9);
            ctx.beginPath(); ctx.arc(r0.x + 8 * s, r0.y + 8 * s, 3.2 * s, 0, 7); ctx.fill();
          }
          if (flash > 0) {
            ctx.fillStyle = 'rgba(255,255,255,' + (flash * 0.35) + ')';
            ctx.fillRect(0, 0, w, h);
          }
        },

        hud: function (ctx, W, H, S) {
          if (env.fx && env.fx.textPill) env.fx.textPill(ctx, 'حركات ' + moves, W / 2, H - 26 * S, S, th, 11);
        }
      };
    }
  };

  /* ============ 11) برق (سرعة رد الفعل) ============ */
  G.tap = {
    create: function (env) {
      var st = env.st, th = env.th, mul = env.mul;
      var w = env.W, h = env.H, s = env.S;
      var target = null, hits = 0, lives = 3, wait = 0.7, life = 0, lifeMax = 1, ended = false;
      var flash = 0, bad = 0, fastest = 0, rings = [], combo = 0, pops = [];
      function buzz(ms) { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) {} }

      function spawn() {
        var r = Math.min(w, h) * 0.1;
        var mx = r * 1.8, my = r * 1.8;
        target = {
          x: env.rnd(mx, w - mx),
          y: env.rnd(h * 0.22 + my, h * 0.80 - my),
          r: r, born: st.t
        };
        lifeMax = Math.max(0.72, 1.55 / mul);
        life = lifeMax;
      }

      if (typeof location !== 'undefined' && /[?&]dbg=1/.test(location.search)) {
        g.__tapg = function () {
          return { has: !!target, x: target ? target.x : 0, y: target ? target.y : 0,
            r: target ? target.r : 0, hits: hits, lives: lives, ended: ended };
        };
      }

      return {
        resize: function (nw, nh, ns) { w = nw; h = nh; s = ns; },

        onDown: function () {
          if (ended) return;
          var mx = env.P.x * w, my = env.P.y * h;
          if (target) {
            var dx = mx - target.x, dy = my - target.y;
            if (Math.sqrt(dx * dx + dy * dy) <= target.r * 1.45) {
              hits++; st.score = hits;
              var rt = Math.round((st.t - target.born) * 1000);
              if (!fastest || rt < fastest) fastest = rt;
              if (env.sfx) env.sfx.coin();
              buzz(12);
              combo++;
              pops.push({ x: target.x, y: target.y - target.r * 0.4, t: 0, life: 0.62,
                txt: combo >= 2 ? '×' + combo : '+1' });
              if (env.fx) env.fx.burst(target.x, target.y, th.accent, 12, { speed: 170, grav: 60, life: 0.5, r: 2.4 * s });
              rings.push({ x: target.x, y: target.y, t: 0, life: 0.4 });
              target = null; wait = Math.max(0.18, 0.42 / mul);
              return;
            }
          }
          /* دوسة على الفاضي */
          lives--; bad = 0.3; combo = 0;
          buzz(35);
          if (env.sfx) env.sfx.hit();
          if (lives <= 0) { ended = true; st.score = hits; env.end(); }
        },

        step: function (dt) {
          if (flash > 0) flash -= dt;
          if (bad > 0) bad -= dt;
          for (var i = rings.length - 1; i >= 0; i--) {
            rings[i].t += dt;
            if (rings[i].t >= rings[i].life) rings.splice(i, 1);
          }
          for (var pi = pops.length - 1; pi >= 0; pi--) {
            pops[pi].t += dt;
            if (pops[pi].t >= pops[pi].life) pops.splice(pi, 1);
          }
          if (target) {
            life -= dt;
            if (life <= 0) {
              target = null; lives--; bad = 0.3; combo = 0;
              buzz(35);
              if (env.sfx) env.sfx.hit();
              if (lives <= 0) { ended = true; st.score = hits; env.end(); return; }
              wait = 0.5;
            }
          } else {
            wait -= dt;
            if (wait <= 0) spawn();
          }
        },

        draw: function (ctx) {
          if (env.fx && env.fx.scene) env.fx.scene(ctx, th, w, h, { horizon: h * 0.9, t: st.t, s: s, kind: 'city', sp: 40,
            lightX: w * 0.2, lightY: h * 0.12, lightCol: 'rgba(120,220,255,.22)', discCol: 'rgba(190,240,255,.6)' });
          ctx.save();
          if (bad > 0) ctx.translate(Math.sin(bad * 90) * 4 * s, 0);

          /* القلوب */
          var hs = 12 * s;
          for (var hi = 0; !env.nohud && hi < 3; hi++) {
            ctx.save();
            ctx.translate(18 * s + hi * (hs * 1.7), 20 * s);
            ctx.scale(hs / 10, hs / 10);
            ctx.beginPath();
            ctx.moveTo(0, 7);
            ctx.bezierCurveTo(-11, -1, -5, -9, 0, -3.5);
            ctx.bezierCurveTo(5, -9, 11, -1, 0, 7);
            ctx.closePath();
            ctx.fillStyle = hi < lives ? '#ffffff' : 'rgba(255,255,255,.20)';
            ctx.fill();
            ctx.restore();
          }

          for (var pj = 0; pj < pops.length; pj++) {
            var pz = pops[pj], pk = 1 - pz.t / pz.life;
            ctx.globalAlpha = Math.max(0, pk);
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.font = '700 ' + Math.round((20 + (1 - pk) * 8) * s) + 'px "Noto Kufi Arabic",Tahoma,Arial';
            ctx.fillStyle = 'rgba(0,0,0,.35)';
            ctx.fillText(pz.txt, pz.x + 1.5 * s, pz.y - (1 - pk) * 34 * s + 1.5 * s);
            ctx.fillStyle = pz.txt.charAt(0) === '×' ? '#fff3c4' : 'rgba(255,255,255,.95)';
            ctx.fillText(pz.txt, pz.x, pz.y - (1 - pk) * 34 * s);
            ctx.globalAlpha = 1;
          }

          if (target) {
            var k = Math.max(0, Math.min(1, life / lifeMax));
            var g1 = ctx.createRadialGradient(target.x, target.y, 1, target.x, target.y, target.r * 2.6);
            g1.addColorStop(0, 'rgba(255,255,255,.55)');
            g1.addColorStop(0.45, rgba(th.accent, 0.45));
            g1.addColorStop(1, rgba(th.accent, 0));
            ctx.fillStyle = g1;
            ctx.beginPath(); ctx.arc(target.x, target.y, target.r * 2.6, 0, 7); ctx.fill();
            ctx.fillStyle = 'rgba(255,253,246,.96)';
            ctx.beginPath(); ctx.arc(target.x, target.y, target.r * 0.72, 0, 7); ctx.fill();
            ctx.fillStyle = rgba(th.accent, 0.95);
            ctx.beginPath(); ctx.arc(target.x, target.y, target.r * 0.34, 0, 7); ctx.fill();
            /* حلقة الوقت */
            ctx.strokeStyle = rgba(th.accent, 0.95);
            ctx.lineWidth = Math.max(2, 4 * s);
            ctx.beginPath();
            ctx.arc(target.x, target.y, target.r * 1.16, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k);
            ctx.stroke();
          } else if (!env.nohud) {
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.font = '700 ' + Math.round(13 * s) + 'px "Noto Kufi Arabic",Tahoma,Arial';
            ctx.fillStyle = 'rgba(0,0,0,.30)';
            env.rr(ctx, w / 2 - 60 * s, h * 0.46, 120 * s, 26 * s, 13 * s); ctx.fill();
            ctx.fillStyle = 'rgba(255,255,255,.95)';
            ctx.fillText('استنى النور', w / 2, h * 0.46 + 13 * s);
          }

          for (var ri = 0; ri < rings.length; ri++) {
            var rg = rings[ri], kk = rg.t / rg.life;
            ctx.strokeStyle = rgba(th.accent, (1 - kk) * 0.8);
            ctx.lineWidth = Math.max(1, 3.4 * s * (1 - kk));
            ctx.beginPath(); ctx.arc(rg.x, rg.y, (12 + 58 * kk) * s, 0, 7); ctx.stroke();
          }
          ctx.restore();
        },

        hud: function (ctx, W, H, S) {
          if (env.fx && env.fx.textPill) {
            env.fx.textPill(ctx, fastest ? 'أسرع رد ' + fastest + ' مللي' : 'دوس على النور بسرعة', W / 2, H - 26 * S, S, th, 11);
          }
        }
      };
    }
  };

  /* ============ 12) مصنع (استراتيجية بسيطة) ============ */
  G.factory = {
    create: function (env) {
      var st = env.st, th = env.th;
      var w = env.W, h = env.H, s = env.S;
      var made = 0, rate = 0.7, lvl = 0, cost = 12, gear = 0, parts = [], flash = 0, upFlash = 0, poor = 0;
      var btnA = null, btnB = null;

      function geom() {
        var m = 20 * s;
        var bw = (w - m * 2 - 12 * s) / 2, bh = 54 * s;
        return { m: m, bw: bw, bh: bh, by: h * 0.74 };
      }
      function inside(r, x, y) { return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h; }

      if (typeof location !== 'undefined' && /[?&]dbg=1/.test(location.search)) {
        g.__factory = function () {
          var G = geom();
          return { made: made, rate: rate, cost: cost, lvl: lvl,
            a: { x: G.m, y: G.by, w: G.bw, h: G.bh },
            b: { x: G.m + G.bw + 12 * s, y: G.by, w: G.bw, h: G.bh } };
        };
      }

      return {
        resize: function (nw, nh, ns) { w = nw; h = nh; s = ns; },

        onDown: function () {
          var G = geom(), mx = env.P.x * w, my = env.P.y * h;
          var a = { x: G.m, y: G.by, w: G.bw, h: G.bh };
          var b = { x: G.m + G.bw + 12 * s, y: G.by, w: G.bw, h: G.bh };
          if (inside(a, mx, my)) {
            made += 2; flash = 0.2;
            if (env.sfx) env.sfx.coin();
            if (env.fx) env.fx.burst(mx, my, th.accent, 6, { speed: 110, grav: 120, life: 0.4, r: 2 * s });
          } else if (inside(b, mx, my)) {
            if (made >= cost) {
              made -= cost; lvl++; rate += 0.85; cost = Math.round(cost * 1.7);
              upFlash = 0.4;
              if (env.sfx) env.sfx.catch();
              if (env.fx) env.fx.burst(w / 2, h * 0.42, th.accent, 14, { speed: 160, grav: 80, life: 0.55, r: 2.4 * s });
            } else {
              poor = 0.35;
              if (env.sfx) env.sfx.hit();
            }
          }
        },

        step: function (dt) {
          made += rate * dt;
          st.score = Math.floor(made);
          gear += dt * (1.2 + rate * 0.5);
          if (flash > 0) flash -= dt;
          if (upFlash > 0) upFlash -= dt;
          if (poor > 0) poor -= dt;
          if (Math.random() < dt * (0.6 + rate)) parts.push({ x: -10, y: 0, sp: 40 + rate * 22 });
          for (var i = parts.length - 1; i >= 0; i--) {
            parts[i].x += parts[i].sp * dt;
            if (parts[i].x > w + 12) parts.splice(i, 1);
          }
          if (parts.length > 26) parts.splice(0, parts.length - 26);
        },

        draw: function (ctx) {
          var G = geom(), i;
          var cx = w / 2, cy = h * 0.33;
          if (env.fx && env.fx.scene) env.fx.scene(ctx, th, w, h, { horizon: h * 0.9, t: st.t, s: s, kind: 'city', sp: 26, clouds: 2 });

          /* هالة */
          var gl = ctx.createRadialGradient(cx, cy, 4, cx, cy, Math.min(w, h) * 0.45);
          gl.addColorStop(0, rgba(th.accent, 0.16 + 0.06 * Math.sin(gear)));
          gl.addColorStop(1, rgba(th.accent, 0));
          ctx.fillStyle = gl;
          ctx.fillRect(0, 0, w, h);

          /* الماكينة */
          ctx.save();
          ctx.translate(cx, cy);
          ctx.shadowColor = 'rgba(0,0,0,.45)';
          ctx.shadowBlur = 14 * s; ctx.shadowOffsetY = 5 * s;
          var body = ctx.createLinearGradient(0, -46 * s, 0, 46 * s);
          body.addColorStop(0, rgba(th.accent, 0.95));
          body.addColorStop(0.6, rgba(th.accent, 0.62));
          body.addColorStop(1, 'rgba(0,0,0,.40)');
          ctx.fillStyle = body;
          env.rr(ctx, -56 * s, -48 * s, 112 * s, 96 * s, 16 * s); ctx.fill();
          ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
          /* قمع فوق */
          ctx.fillStyle = 'rgba(255,253,246,.92)';
          ctx.beginPath();
          ctx.moveTo(-32 * s, -48 * s); ctx.lineTo(32 * s, -48 * s);
          ctx.lineTo(17 * s, -70 * s); ctx.lineTo(-17 * s, -70 * s);
          ctx.closePath(); ctx.fill();
          /* ترس */
          ctx.save();
          ctx.rotate(gear);
          ctx.fillStyle = 'rgba(255,255,255,.92)';
          for (var t = 0; t < 8; t++) {
            ctx.save(); ctx.rotate(t * Math.PI / 4);
            env.rr(ctx, -5 * s, -30 * s, 10 * s, 15 * s, 4 * s); ctx.fill();
            ctx.restore();
          }
          ctx.beginPath(); ctx.arc(0, 0, 20 * s, 0, 7); ctx.fill();
          ctx.fillStyle = rgba(th.accent, 0.95);
          ctx.beginPath(); ctx.arc(0, 0, 7.5 * s, 0, 7); ctx.fill();
          ctx.restore();
          ctx.restore();

          /* سير */
          var beltY = cy + 82 * s;
          ctx.fillStyle = 'rgba(0,0,0,.30)';
          env.rr(ctx, G.m, beltY, w - G.m * 2, 10 * s, 5 * s); ctx.fill();
          ctx.fillStyle = rgba(th.accent, 0.9);
          for (i = 0; i < parts.length; i++) {
            env.rr(ctx, parts[i].x, beltY - 4 * s, 9 * s, 8 * s, 3 * s); ctx.fill();
          }

          /* شريط التقدم */
          var pbg = { x: G.m, y: beltY + 26 * s, w: w - G.m * 2, h: 12 * s };
          var gp = Math.max(0, Math.min(1, made / (env.goal || 40)));
          ctx.fillStyle = 'rgba(0,0,0,.32)';
          env.rr(ctx, pbg.x, pbg.y, pbg.w, pbg.h, pbg.h / 2); ctx.fill();
          var pg = ctx.createLinearGradient(pbg.x, 0, pbg.x + pbg.w, 0);
          pg.addColorStop(0, rgba(th.accent, 0.65));
          pg.addColorStop(1, 'rgba(255,253,246,.95)');
          ctx.fillStyle = pg;
          env.rr(ctx, pbg.x, pbg.y, Math.max(pbg.h, pbg.w * gp), pbg.h, pbg.h / 2); ctx.fill();

          /* صناديق التطوير */
          for (var ci = 0; ci < Math.min(lvl, 8); ci++) {
            var cw = 16 * s, chh = 13 * s;
            var cxp = w / 2 - (Math.min(lvl, 8) * (cw + 6 * s) - 6 * s) / 2 + ci * (cw + 6 * s);
            var cyp = pbg.y + pbg.h + 18 * s;
            ctx.fillStyle = rgba(th.accent, 0.85);
            env.rr(ctx, cxp, cyp, cw, chh, 3 * s); ctx.fill();
            ctx.strokeStyle = 'rgba(0,0,0,.35)';
            ctx.lineWidth = Math.max(1, 1.2 * s);
            env.rr(ctx, cxp, cyp, cw, chh, 3 * s); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(cxp, cyp + chh / 2); ctx.lineTo(cxp + cw, cyp + chh / 2); ctx.stroke();
          }

          /* عدّاد */
          if (!env.nohud) {
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.font = '700 ' + Math.round(30 * s) + 'px "Noto Kufi Arabic",Tahoma,Arial';
            ctx.fillStyle = 'rgba(0,0,0,.34)';
            env.rr(ctx, cx - 62 * s, h * 0.10, 124 * s, 52 * s, 14 * s); ctx.fill();
            ctx.fillStyle = '#ffffff';
            ctx.fillText(String(Math.floor(made)), cx, h * 0.10 + 26 * s);
            ctx.font = '700 ' + Math.round(11 * s) + 'px "Noto Kufi Arabic",Tahoma,Arial';
            ctx.fillStyle = rgba(th.ink, 0.9);
            ctx.fillText('الإنتاج ' + (Math.round(rate * 10) / 10) + ' في الثانية · تطوير ' + lvl, cx, h * 0.10 + 66 * s);
          }

          /* الأزرار */
          var a = { x: G.m, y: G.by, w: G.bw, h: G.bh };
          var b = { x: G.m + G.bw + 12 * s, y: G.by, w: G.bw, h: G.bh };
          var canUp = made >= cost;
          function btn(r, label, sub, on, hot) {
            ctx.save();
            ctx.shadowColor = 'rgba(0,0,0,.35)';
            ctx.shadowBlur = 10 * s; ctx.shadowOffsetY = 3 * s;
            var g2 = ctx.createLinearGradient(r.x, r.y, r.x, r.y + r.h);
            if (on) { g2.addColorStop(0, 'rgba(255,253,246,.98)'); g2.addColorStop(1, rgba(th.accent, 0.92)); }
            else { g2.addColorStop(0, 'rgba(40,32,30,.72)'); g2.addColorStop(1, 'rgba(20,16,16,.72)'); }
            ctx.fillStyle = g2;
            env.rr(ctx, r.x, r.y, r.w, r.h, 14 * s); ctx.fill();
            ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
            if (hot > 0) {
              ctx.strokeStyle = 'rgba(255,255,255,' + hot * 1.6 + ')';
              ctx.lineWidth = 3 * s;
              env.rr(ctx, r.x, r.y, r.w, r.h, 14 * s); ctx.stroke();
            }
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillStyle = on ? '#1d1410' : 'rgba(255,255,255,.92)';
            ctx.font = '700 ' + Math.round(14 * s) + 'px "Noto Kufi Arabic",Tahoma,Arial';
            ctx.fillText(label, r.x + r.w / 2, r.y + r.h * 0.38);
            ctx.font = '700 ' + Math.round(11 * s) + 'px "Noto Kufi Arabic",Tahoma,Arial';
            ctx.fillStyle = on ? 'rgba(29,20,16,.72)' : 'rgba(255,255,255,.6)';
            ctx.fillText(sub, r.x + r.w / 2, r.y + r.h * 0.72);
            ctx.restore();
          }
          if (!env.nohud) {
            btn(a, 'صنّع', '+2 قطعة', true, flash > 0 ? flash * 4 : 0);
            btn(b, 'طوّر', 'بـ ' + cost + ' قطعة', canUp, (upFlash > 0 ? upFlash * 2 : 0) + (poor > 0 ? poor : 0));
          }
        },

        hud: function (ctx, W, H, S) {
          if (env.fx && env.fx.textPill) {
            env.fx.textPill(ctx, 'صنّع وطوّر عشان توصل أسرع', W / 2, H - 22 * S, S, th, 11);
          }
        }
      };
    }
  };

  /* ============ 13) كلمة (لغز كلمات) ============ */
  G.word = {
    create: function (env) {
      var st = env.st, th = env.th;
      var w = env.W, h = env.H, s = env.S;
      var WORDS = [
        { w: 'كتاب', h: 'بتقرا فيه الدروس' },
        { w: 'قلم', h: 'بتكتب بيه' },
        { w: 'شمس', h: 'بتطلع في الصبح' },
        { w: 'قمر', h: 'بيبان في الليل' },
        { w: 'نهر', h: 'المية بتجري فيه' },
        { w: 'بيت', h: 'بتسكن فيه' },
        { w: 'باب', h: 'بتدخل منه' },
        { w: 'عين', h: 'بتشوف بيها' },
        { w: 'سمك', h: 'بيعيش في المية' },
        { w: 'زهرة', h: 'بتطلع في الجنينة' },
        { w: 'مطر', h: 'بينزل من السما' },
        { w: 'جبل', h: 'عالي وأصله حجر' },
        { w: 'نجم', h: 'بيلمع في السما بالليل' },
        { w: 'عسل', h: 'النحل بيعمله' },
        { w: 'قمر', h: 'بيبان في الليل' },
        { w: 'سحاب', h: 'بيمشي في السما' }
      ];
      var cur = null, tiles = [], slots = [], score = 0, mistakes = 0;
      var flash = 0, shake = 0, fade = 0, lastIdx = -1, pageG = null;

      function next() {
        var i = (Math.random() * WORDS.length) | 0, guard = 0;
        while (i === lastIdx && guard++ < 8) i = (Math.random() * WORDS.length) | 0;
        lastIdx = i;
        cur = WORDS[i];
        slots = [];
        var chars = cur.w.split('');
        var order = [];
        for (var k = 0; k < chars.length; k++) order.push(k);
        for (var j = order.length - 1; j > 0; j--) {
          var r = (Math.random() * (j + 1)) | 0, t = order[j]; order[j] = order[r]; order[r] = t;
        }
        tiles = order.map(function (oi) { return { ch: chars[oi], used: false }; });
      }
      next();

      function geom() {
        var n = cur.w.length;
        var bw = Math.min((w - 40 * s) / n - 8 * s, 54 * s);
        var gap = 8 * s;
        var total = bw * n + gap * (n - 1);
        var sx = (w - total) / 2;
        var sy = h * 0.40;
        var tw = Math.min((w - 40 * s) / Math.max(tiles.length, 4) - 8 * s, 52 * s);
        var tgap = 8 * s;
        var ttotal = tw * tiles.length + tgap * (tiles.length - 1);
        var tx = (w - ttotal) / 2;
        var ty = h * 0.60;
        return { bw: bw, gap: gap, sx: sx, sy: sy, tw: tw, tgap: tgap, tx: tx, ty: ty, n: n };
      }

      if (typeof location !== 'undefined' && /[?&]dbg=1/.test(location.search)) {
        g.__word = function () {
          var G = geom();
          return { word: cur.w, hint: cur.h, slots: slots.slice(), mistakes: mistakes, score: score, fade: fade,
            tiles: tiles.map(function (t, ix) {
              return { ch: t.ch, used: t.used, cx: G.tx + ix * (G.tw + G.tgap) + G.tw / 2, cy: G.ty + G.tw / 2 };
            }) };
        };
      }

      return {
        resize: function (nw, nh, ns) { w = nw; h = nh; s = ns; },

        onDown: function () {
          if (fade > 0) return;
          var G = geom(), mx = env.P.x * w, my = env.P.y * h;
          /* الأزرار */
          if (my > h * 0.80) {
            if (mx > w / 2 - 60 * s && mx < w / 2 + 60 * s) {
              slots = [];
              for (var u = 0; u < tiles.length; u++) tiles[u].used = false;
              if (env.sfx) env.sfx.jump();
              return;
            }
          }
          for (var i = 0; i < tiles.length; i++) {
            if (tiles[i].used) continue;
            var r = { x: G.tx + i * (G.tw + G.tgap), y: G.ty, w: G.tw, h: G.tw };
            if (mx >= r.x && mx <= r.x + r.w && my >= r.y && my <= r.y + r.h) {
              if (tiles[i].ch === cur.w.charAt(slots.length)) {
                tiles[i].used = true; slots.push(tiles[i].ch);
                if (env.sfx) env.sfx.coin();
                if (slots.length === cur.w.length) {
                  score++; st.score = score; flash = 0.5; fade = 0.9;
                  if (env.sfx) env.sfx.catch();
                  if (env.fx) env.fx.burst(w / 2, G.sy + G.bw / 2, th.accent, 16, { speed: 180, grav: 90, life: 0.6, r: 2.6 * s });
                }
              } else {
                mistakes++; shake = 0.32;
                if (env.sfx) env.sfx.hit();
              }
              return;
            }
          }
        },

        step: function (dt) {
          if (flash > 0) flash -= dt;
          if (shake > 0) shake -= dt;
          if (fade > 0) { fade -= dt; if (fade <= 0) next(); }
        },

        draw: function (ctx) {
          var G = geom(), i;
          /* صفحة ورق على مكتب */
          if (!pageG) {
            pageG = ctx.createLinearGradient(0, 0, 0, h);
            pageG.addColorStop(0, th.sky[0]); pageG.addColorStop(1, th.sky[1]);
          }
          ctx.fillStyle = pageG; ctx.fillRect(0, 0, w, h);
          ctx.fillStyle = 'rgba(0,0,0,.10)';
          env.rr(ctx, 10 * s + 3 * s, 8 * s + 4 * s, w - 20 * s, h - 16 * s, 8 * s); ctx.fill();
          ctx.fillStyle = '#fffdf6';
          env.rr(ctx, 10 * s, 8 * s, w - 20 * s, h - 16 * s, 8 * s); ctx.fill();
          ctx.save();
          env.rr(ctx, 10 * s, 8 * s, w - 20 * s, h - 16 * s, 8 * s); ctx.clip();
          ctx.fillStyle = 'rgba(46,92,138,.09)';
          for (var wl = 30 * s; wl < h; wl += 22 * s) ctx.fillRect(10 * s, wl, w - 20 * s, 1 * s);
          ctx.fillStyle = 'rgba(228,87,46,.20)';
          ctx.fillRect(w - 34 * s, 8 * s, 1.2 * s, h - 16 * s);
          /* خربشات صغيرة تملأ الصفحة */
          ctx.strokeStyle = 'rgba(26,26,26,.14)'; ctx.lineWidth = 1.4 * s;
          for (var dq = 0; dq < 2; dq++) {
            var dx0 = 26 * s + dq * 120 * s, dy0 = h - 40 * s - dq * 22 * s;
            ctx.beginPath();
            ctx.moveTo(dx0, dy0);
            ctx.quadraticCurveTo(dx0 + 9 * s, dy0 - 9 * s, dx0 + 18 * s, dy0);
            ctx.quadraticCurveTo(dx0 + 27 * s, dy0 - 9 * s, dx0 + 36 * s, dy0);
            ctx.stroke();
          }
          env.drawStar(ctx, w - 56 * s, h - 46 * s, 9 * s, 'rgba(26,26,26,.12)', 0.3);
          ctx.fillStyle = 'rgba(228,87,46,.16)';
          ctx.fillRect(28 * s, h - 96 * s, 54 * s, 4 * s);
          ctx.restore();
          ctx.save();
          if (shake > 0) ctx.translate(Math.sin(shake * 90) * 5 * s, 0);

          /* التلميح */
          if (!env.nohud) {
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.font = '700 ' + Math.round(12 * s) + 'px "Noto Kufi Arabic",Tahoma,Arial';
            ctx.fillStyle = 'rgba(18,14,10,.66)';
            env.rr(ctx, w / 2 - 92 * s, h * 0.20, 184 * s, 26 * s, 13 * s); ctx.fill();
            ctx.fillStyle = 'rgba(255,255,255,.96)';
            ctx.fillText(cur.h, w / 2, h * 0.20 + 13 * s);
          }

          /* خانات الحروف */
          for (i = 0; i < G.n; i++) {
            var x = w - G.sx - (i + 1) * G.bw - i * G.gap;
            var filled = slots.length > i;
            ctx.save();
            ctx.shadowColor = 'rgba(0,0,0,.45)';
            ctx.shadowBlur = 8 * s; ctx.shadowOffsetY = 3 * s;
            ctx.fillStyle = filled ? rgba(th.accent, 0.95) : 'rgba(255,255,255,.62)';
            env.rr(ctx, x, G.sy, G.bw, G.bw, 12 * s); ctx.fill();
            ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
            ctx.strokeStyle = filled ? 'rgba(255,255,255,.75)' : rgba(th.accent, 0.75);
            ctx.lineWidth = Math.max(1, 1.5 * s);
            env.rr(ctx, x + 0.5, G.sy + 0.5, G.bw - 1, G.bw - 1, 12 * s); ctx.stroke();
            if (filled) {
              ctx.fillStyle = '#1d1410';
              ctx.font = '700 ' + Math.round(G.bw * 0.5) + 'px "Noto Kufi Arabic",Tahoma,Arial';
              ctx.fillText(slots[i], x + G.bw / 2, G.sy + G.bw / 2 + 1);
            }
            ctx.restore();
          }

          /* بلاطات الحروف */
          for (i = 0; i < tiles.length; i++) {
            var tx = G.tx + i * (G.tw + G.tgap);
            ctx.save();
            ctx.globalAlpha = tiles[i].used ? 0.22 : 1;
            ctx.shadowColor = 'rgba(0,0,0,.4)';
            ctx.shadowBlur = 8 * s; ctx.shadowOffsetY = 3 * s;
            var tg = ctx.createLinearGradient(tx, G.ty, tx, G.ty + G.tw);
            tg.addColorStop(0, 'rgba(255,253,246,.98)');
            tg.addColorStop(1, rgba(th.accent, 0.9));
            ctx.fillStyle = tg;
            env.rr(ctx, tx, G.ty, G.tw, G.tw, 13 * s); ctx.fill();
            ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
            ctx.fillStyle = '#1d1410';
            ctx.font = '700 ' + Math.round(G.tw * 0.5) + 'px "Noto Kufi Arabic",Tahoma,Arial';
            ctx.fillText(tiles[i].ch, tx + G.tw / 2, G.ty + G.tw / 2 + 1);
            ctx.restore();
          }

          /* زرار مسح */
          if (!env.nohud) {
            var by = h * 0.80;
            ctx.fillStyle = 'rgba(0,0,0,.34)';
            env.rr(ctx, w / 2 - 60 * s, by, 120 * s, 38 * s, 19 * s); ctx.fill();
            ctx.fillStyle = 'rgba(255,255,255,.95)';
            ctx.font = '700 ' + Math.round(13 * s) + 'px "Noto Kufi Arabic",Tahoma,Arial';
            ctx.fillText('امسح وابدأ من جديد', w / 2, by + 19 * s);
          }

          if (flash > 0) {
            ctx.fillStyle = 'rgba(255,255,255,' + (flash * 0.3) + ')';
            ctx.fillRect(0, 0, w, h);
          }
          ctx.restore();
        },

        hud: function (ctx, W, H, S) {
          if (env.fx && env.fx.textPill) env.fx.textPill(ctx, 'غلطات ' + mistakes, W / 2, H - 26 * S, S, th, 11);
        }
      };
    }
  };

  /* ============ 14) حسبة (لغز أرقام) ============ */
  G.sum = {
    create: function (env) {
      var st = env.st, th = env.th;
      var w = env.W, h = env.H, s = env.S;
      var target = 10, tiles = [], sum = 0, rounds = 0, mistakes = 0;
      var flash = 0, shake = 0, fade = 0;

      function next() {
        rounds++;
        var t = 7 + rounds * 2 + ((Math.random() * 4) | 0);
        target = t;
        sum = 0;
        var picks = [];
        /* قطعتين أو تلاتة مجموعهم الهدف بالظبط */
        var parts = (t > 12 && Math.random() < 0.5) ? 3 : 2;
        var remain = t;
        for (var p = 0; p < parts; p++) {
          var left = parts - p - 1;
          var lo = 1, hi = Math.min(9, remain - left);
          var v = lo + ((Math.random() * (hi - lo + 1)) | 0);
          if (left === 0) v = Math.min(remain, 9);
          if (v < 1) v = 1;
          picks.push(v); remain -= v;
        }
        if (remain > 0) picks[picks.length - 1] += remain;
        /* قطع زيادة */
        var extra = 2;
        for (var e = 0; e < extra; e++) picks.push(1 + ((Math.random() * 9) | 0));
        tiles = picks.map(function (v) { return { v: v, used: false }; });
        for (var j = tiles.length - 1; j > 0; j--) {
          var r = (Math.random() * (j + 1)) | 0, tt = tiles[j]; tiles[j] = tiles[r]; tiles[r] = tt;
        }
      }
      next();

      function geom() {
        var n = tiles.length;
        var tw = Math.min((w - 36 * s) / Math.max(n, 4) - 8 * s, 60 * s);
        var gap = 8 * s;
        var total = tw * n + gap * (n - 1);
        return { tw: tw, gap: gap, tx: (w - total) / 2, ty: h * 0.56, total: total };
      }

      if (typeof location !== 'undefined' && /[?&]dbg=1/.test(location.search)) {
        g.__sum = function () {
          var G = geom();
          return { target: target, sum: sum, rounds: rounds, mistakes: mistakes, score: st.score, fade: fade,
            tiles: tiles.map(function (t, ix) {
              return { v: t.v, used: t.used, cx: G.tx + ix * (G.tw + G.gap) + G.tw / 2, cy: G.ty + G.tw / 2 };
            }) };
        };
      }

      return {
        resize: function (nw, nh, ns) { w = nw; h = nh; s = ns; },

        onDown: function () {
          if (fade > 0) return;
          var G = geom(), mx = env.P.x * w, my = env.P.y * h;
          /* مسح */
          if (my > h * 0.78 && mx > w / 2 - 62 * s && mx < w / 2 + 62 * s) {
            sum = 0;
            for (var u = 0; u < tiles.length; u++) tiles[u].used = false;
            if (env.sfx) env.sfx.jump();
            return;
          }
          for (var i = 0; i < tiles.length; i++) {
            if (tiles[i].used) continue;
            var r = { x: G.tx + i * (G.tw + G.gap), y: G.ty, w: G.tw, h: G.tw };
            if (mx >= r.x && mx <= r.x + r.w && my >= r.y && my <= r.y + r.h) {
              tiles[i].used = true;
              sum += tiles[i].v;
              if (sum === target) {
                st.score = rounds; flash = 0.5; fade = 0.9;
                if (env.sfx) env.sfx.catch();
                if (env.fx) env.fx.burst(w / 2, h * 0.36, th.accent, 16, { speed: 180, grav: 90, life: 0.6, r: 2.6 * s });
              } else if (sum > target) {
                mistakes++; shake = 0.32;
                if (env.sfx) env.sfx.hit();
                sum = 0;
                for (var k = 0; k < tiles.length; k++) tiles[k].used = false;
              } else if (env.sfx) env.sfx.coin();
              return;
            }
          }
        },

        step: function (dt) {
          if (flash > 0) flash -= dt;
          if (shake > 0) shake -= dt;
          if (fade > 0) { fade -= dt; if (fade <= 0) next(); }
        },

        draw: function (ctx) {
          var G = geom(), i;
          if (env.fx && env.fx.scene) env.fx.scene(ctx, th, w, h, { horizon: h * 0.92, t: st.t, s: s, kind: 'city', sp: 24 });
          ctx.save();
          if (shake > 0) ctx.translate(Math.sin(shake * 90) * 5 * s, 0);

          /* الهدف */
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.font = '700 ' + Math.round(11 * s) + 'px "Noto Kufi Arabic",Tahoma,Arial';
          if (!env.nohud) {
            ctx.fillStyle = 'rgba(255,255,255,.8)';
            ctx.fillText('الهدف', w / 2, h * 0.17);
          }
          var tg = ctx.createRadialGradient(w / 2, h * 0.31, 4, w / 2, h * 0.31, 74 * s);
          tg.addColorStop(0, rgba(th.accent, 0.45));
          tg.addColorStop(1, rgba(th.accent, 0));
          ctx.fillStyle = tg;
          ctx.beginPath(); ctx.arc(w / 2, h * 0.31, 74 * s, 0, 7); ctx.fill();
          ctx.fillStyle = 'rgba(0,0,0,.34)';
          env.rr(ctx, w / 2 - 52 * s, h * 0.31 - 40 * s, 104 * s, 80 * s, 18 * s); ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.font = '700 ' + Math.round(38 * s) + 'px "Noto Kufi Arabic",Tahoma,Arial';
          ctx.fillText(String(target), w / 2, h * 0.31);

          /* المجموع */
          if (!env.nohud) {
            ctx.font = '700 ' + Math.round(15 * s) + 'px "Noto Kufi Arabic",Tahoma,Arial';
            ctx.fillStyle = sum === 0 ? 'rgba(255,255,255,.55)' : 'rgba(255,255,255,.95)';
            ctx.fillText('المجموع ' + sum, w / 2, h * 0.47);
          }

          /* البلاطات */
          for (i = 0; i < tiles.length; i++) {
            var tx = G.tx + i * (G.tw + G.gap);
            ctx.save();
            ctx.globalAlpha = tiles[i].used ? 0.28 : 1;
            ctx.shadowColor = 'rgba(0,0,0,.4)';
            ctx.shadowBlur = 8 * s; ctx.shadowOffsetY = 3 * s;
            var bg = ctx.createLinearGradient(tx, G.ty, tx, G.ty + G.tw);
            bg.addColorStop(0, 'rgba(255,253,246,.98)');
            bg.addColorStop(1, rgba(th.accent, 0.9));
            ctx.fillStyle = bg;
            env.rr(ctx, tx, G.ty, G.tw, G.tw, 13 * s); ctx.fill();
            ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
            ctx.fillStyle = '#1d1410';
            ctx.font = '700 ' + Math.round(G.tw * 0.46) + 'px "Noto Kufi Arabic",Tahoma,Arial';
            ctx.fillText(String(tiles[i].v), tx + G.tw / 2, G.ty + G.tw / 2 + 1);
            ctx.restore();
          }

          /* مسح */
          if (!env.nohud) {
            var by = h * 0.78;
            ctx.fillStyle = 'rgba(0,0,0,.34)';
            env.rr(ctx, w / 2 - 62 * s, by, 124 * s, 38 * s, 19 * s); ctx.fill();
            ctx.fillStyle = 'rgba(255,255,255,.95)';
            ctx.font = '700 ' + Math.round(13 * s) + 'px "Noto Kufi Arabic",Tahoma,Arial';
            ctx.fillText('امسح المجموع', w / 2, by + 19 * s);
          }

          if (flash > 0) {
            ctx.fillStyle = 'rgba(255,255,255,' + (flash * 0.3) + ')';
            ctx.fillRect(0, 0, w, h);
          }
          ctx.restore();
        },

        hud: function (ctx, W, H, S) {
          if (env.fx && env.fx.textPill) env.fx.textPill(ctx, 'غلطات ' + mistakes, W / 2, H - 26 * S, S, th, 11);
        }
      };
    }
  };

  })(typeof window !== 'undefined' ? window : this);
