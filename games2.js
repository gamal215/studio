/* استوديو جمال — أنواع اللعب: مطاردة، ذاكرة، برج */
(function (g) {
  'use strict';
  var G = g.GAMES = g.GAMES || {};

  /* ============ ٥) مطاردة ============ */
  G.chase = {
    create: function (env) {
      var st = env.st, P = env.P, th = env.th, mul = env.mul;
      var w = env.W, h = env.H, s = env.S;
      var pw, ph, px, py, tgt, got = 0, timeLeft = 45, speedBase = 130, pulse = 0;

      function resize(nw, nh, ns) {
        w = nw; h = nh; s = ns;
        pw = Math.min(32 * s, w * 0.12); ph = pw * 1.15;
        px = px == null ? w / 2 - pw / 2 : Math.min(px, w - pw);
        py = Math.min(py == null ? h * 0.6 : py, h - ph);
      }
      function place() {
        var m = 34 * s;
        tgt = { x: env.rnd(m, w - m), y: env.rnd(m, h * 0.8), vx: 0, vy: 0, flap: 0 };
      }
      resize(w, h, s); place();

      return {
        resize: resize,
        step: function (dt) {
          timeLeft -= dt; st.score = got;
          if (timeLeft <= 0) { env.end(); return; }
          var tx = P.x * w - pw / 2, ty = P.y * h - ph / 2;
          px = env.lerp(px, env.clamp(tx, 0, w - pw), Math.min(1, dt * 12));
          py = env.lerp(py, env.clamp(ty, 0, h - ph), Math.min(1, dt * 12));

          var cx = px + pw / 2, cy = py + ph / 2;
          var dx = tgt.x - cx, dy = tgt.y - cy, d = Math.sqrt(dx * dx + dy * dy) || 1;
          var sp = speedBase * s * mul * (1 + got * 0.14);
          tgt.vx = env.lerp(tgt.vx, (dx / d) * sp, Math.min(1, dt * 3.2));
          tgt.vy = env.lerp(tgt.vy, (dy / d) * sp, Math.min(1, dt * 3.2));
          tgt.x += tgt.vx * dt; tgt.y += tgt.vy * dt;
          tgt.flap += dt * 9;
          var mx = 26 * s, my = 56 * s;
          if (tgt.x < mx) { tgt.x = mx; tgt.vx = Math.abs(tgt.vx); }
          if (tgt.x > w - mx) { tgt.x = w - mx; tgt.vx = -Math.abs(tgt.vx); }
          if (tgt.y < my) { tgt.y = my; tgt.vy = Math.abs(tgt.vy); }
          if (tgt.y > h * 0.84) { tgt.y = h * 0.84; tgt.vy = -Math.abs(tgt.vy); }

          if (d < pw * 0.55 + 15 * s) {
            got++; pulse = 0.25; if (env.sfx) env.sfx.catch();
            if (env.fx) env.fx.burst(tgt.x, tgt.y, th.accent, 9, { speed: 120, grav: 40, life: 0.5, r: 2.2 * s });
            tgt.x = cx - dx / d * (w * 0.6); tgt.y = cy - dy / d * (h * 0.5);
            tgt.x = env.clamp(tgt.x, 30 * s, w - 30 * s);
            tgt.y = env.clamp(tgt.y, 30 * s, h * 0.8);
            tgt.vx = 0; tgt.vy = 0;
          }
          if (pulse > 0) pulse -= dt;
        },
        draw: function (ctx) {
          if (env.scroll) env.scroll(st.t * 10, 0);
          if (pulse > 0) {
            ctx.strokeStyle = 'rgba(255,255,255,' + pulse * 1.6 + ')';
            ctx.lineWidth = 3 * s;
            ctx.beginPath(); ctx.arc(px + pw / 2, py + ph / 2, 40 * s * (0.4 + pulse), 0, 7); ctx.stroke();
          }
          var f = Math.sin(tgt.flap) * 7 * s;
          if (env.fx) env.fx.shadow(ctx, tgt.x, tgt.y + 13 * s, 13 * s, 0.16);
          ctx.fillStyle = th.accent;
          ctx.strokeStyle = 'rgba(40,25,10,.5)'; ctx.lineWidth = 1.8 * s;
          ctx.beginPath(); ctx.ellipse(tgt.x, tgt.y, 15 * s, 11 * s, 0, 0, 7); ctx.fill(); ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(tgt.x - 2 * s, tgt.y); ctx.lineTo(tgt.x - 20 * s, tgt.y - 9 * s - f); ctx.lineTo(tgt.x - 14 * s, tgt.y + 4 * s);
          ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(tgt.x + 2 * s, tgt.y); ctx.lineTo(tgt.x + 20 * s, tgt.y - 9 * s + f); ctx.lineTo(tgt.x + 14 * s, tgt.y + 4 * s);
          ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = th.ink;
          ctx.beginPath(); ctx.arc(tgt.x + 6 * s, tgt.y - 3 * s, 1.8 * s, 0, 7); ctx.fill();
          env.drawHero(0, ctx, px, py, pw, th, { look: px + pw / 2 < tgt.x ? 1.2 : -1.2 });
        },
        hud: function (ctx, W, H, S) {
          ctx.font = '700 ' + Math.round(13 * S) + 'px "Noto Kufi Arabic",Tahoma,Arial';
          ctx.fillStyle = th.ink; ctx.textAlign = 'center';
          ctx.fillText('الوقت ' + Math.ceil(timeLeft), W / 2, 26 * S);
        },
        scoreLabel: function (v) { return Math.floor(v) + ' صيد'; }
      };
    }
  };

  /* ============ ٦) ذاكرة ============ */
  G.memory = {
    create: function (env) {
      var st = env.st, P = env.P, th = env.th;
      var w = env.W, h = env.H, s = env.S;
      var COLS = 3, ROWS = 4, cards = [], first = -1, second = -1, lock = 0, moves = 0, found = 0, started = false, elapsed = 0;
      var limit = env.goal || 20, done = false;

      function layout() {
        var m = 12 * s, gap = 8 * s;
        var top = h * 0.16, avail = h * 0.74;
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
          for (var i = 0; i < cards.length; i++) {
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
              ctx.fillStyle = 'rgba(0,0,0,.16)';
              ctx.beginPath(); ctx.arc(c.w / 2, c.h / 2, Math.min(c.w, c.h) * 0.12, 0, 7); ctx.fill();
            }
            ctx.restore();
          }
        },
        hud: function (ctx, W, H, S) {
          ctx.font = '700 ' + Math.round(13 * S) + 'px "Noto Kufi Arabic",Tahoma,Arial';
          ctx.fillStyle = th.ink; ctx.textAlign = 'center';
          ctx.fillText('أزواج ' + found + '/6 · حركات ' + moves + '/' + limit, W / 2, 26 * S);
        },
        scoreLabel: function (v) { return Math.floor(v) + ' نقطة'; }
      };
    }
  };

  /* ============ ٧) تسلّق برج ============ */
  G.tower = {
    create: function (env) {
      var st = env.st, P = env.P, th = env.th, mul = env.mul;
      var w = env.W, h = env.H, s = env.S;
      var pw, ph, px, py, vy = 0, plats = [], camY = 0, nextY = 0, jump = 700, top = 0;

      function resize(nw, nh, ns) {
        w = nw; h = nh; s = ns;
        pw = Math.min(30 * s, w * 0.12); ph = pw * 1.15;
        px = w / 2 - pw / 2;
        if (py == null) py = h * 0.7;
      }
      function plat(x, y, ww) { return { x: x, y: y, w: ww || env.rnd(52, 78) * s, h: 9 * s, hit: false }; }
      function seed() {
        plats = [plat(w / 2 - 40 * s, h * 0.86, 80 * s)];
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
          ctx.fillStyle = 'rgba(0,0,0,.10)';
          ctx.fillRect(0, 0, w, h);
          for (var i = 0; i < plats.length; i++) {
            var p = plats[i];
            if (p.y > h + 20 || p.y < -20) continue;
            ctx.fillStyle = th.ground;
            env.rr(ctx, p.x, p.y, p.w, p.h, 4 * s); ctx.fill();
            ctx.fillStyle = th.groundDark;
            env.rr(ctx, p.x, p.y + p.h - 3 * s, p.w, 3 * s, 2 * s); ctx.fill();
          }
          env.drawHero(0, ctx, px, py, pw, th, { rot: vy < 0 ? -0.1 : 0.05, sx: vy < 0 ? 0.92 : 1.04, sy: vy < 0 ? 1.08 : 0.96 });
        },
        scoreLabel: function (v) { return Math.floor(v) + ' م'; }
      };
    }
  };
})(typeof window !== 'undefined' ? window : this);
