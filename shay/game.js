(function () {
  'use strict';
  var cv = document.getElementById('cv'), ctx = cv.getContext('2d');
  var stage = document.getElementById('stage');
  var subEl = document.getElementById('sub'), toastEl = document.getElementById('toast');
  var endcard = document.getElementById('endcard'), endTitle = document.getElementById('endTitle');
  var endLine = document.getElementById('endLine'), endBtn = document.getElementById('endBtn');

  var W = 360, H = 640, dpr = 1;
  var glass = { x: 0, y: 0, w: 0, h: 0 };
  var level = 0, pouring = false, pours = 0, goal = 4, lives = 3, lv = 1;
  var band = { lo: 0.55, hi: 0.78 }, over = false, won = false;
  var rate = 0.62, shake = 0, baked = null, spark = [], pops = [];
  var actx = null, muted = false;

  function audio() {
    if (muted) return null;
    if (!actx) { try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { actx = null; } }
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
    g.gain.exponentialRampToValueAtTime(vol || 0.14, a.currentTime + 0.012);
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
    var g = a.createGain(); g.gain.value = vol || 0.1;
    src.connect(f); f.connect(g); g.connect(a.destination); src.start();
  }
  function sfx(k) {
    if (muted) return;
    if (k === 'pour') { noise(0.16, 0.06, 2200); }
    else if (k === 'ok') { tone(560, 0.12, 'sine', 0.15, 720); setTimeout(function () { tone(760, 0.16, 'sine', 0.13); }, 90); }
    else if (k === 'low') { tone(240, 0.14, 'triangle', 0.10, 200); }
    else if (k === 'spill') { noise(0.24, 0.14, 500); tone(120, 0.24, 'sawtooth', 0.11, 70); }
    else if (k === 'win') { tone(440, 0.18, 'sine', 0.14); setTimeout(function () { tone(587, 0.20, 'sine', 0.14); }, 120); setTimeout(function () { tone(740, 0.30, 'sine', 0.14); }, 250); }
    else if (k === 'lose') { tone(170, 0.5, 'sawtooth', 0.12, 65); }
  }
  function buzz(p) { if (!muted && navigator.vibrate) { try { navigator.vibrate(p); } catch (e) {} } }

  function resize() {
    var r = stage.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = Math.max(280, Math.round(r.width));
    H = Math.max(360, Math.round(r.height));
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var gw = Math.round(Math.min(W * 0.46, H * 0.20));
    var gh = Math.round(gw * 1.85);
    glass = { x: Math.round(W * 0.50), y: Math.round(H * 0.58), w: gw, h: gh };
    bake();
  }

  function bake() {
    baked = document.createElement('canvas');
    baked.width = Math.round(W * dpr); baked.height = Math.round(H * dpr);
    var b = baked.getContext('2d');
    b.setTransform(dpr, 0, 0, dpr, 0, 0);

    /* حيطة المطبخ */
    var wall = b.createLinearGradient(0, 0, 0, H);
    wall.addColorStop(0, '#241708'); wall.addColorStop(0.45, '#2e1e0c'); wall.addColorStop(1, '#180f06');
    b.fillStyle = wall; b.fillRect(0, 0, W, H);

    /* بلاط الحيطة */
    var th = Math.max(22, Math.round(H * 0.045)), tw = Math.round(th * 1.6);
    b.strokeStyle = 'rgba(255,215,160,.055)'; b.lineWidth = 1;
    for (var y = 0; y < H * 0.62; y += th) {
      for (var x = 0; x < W + tw; x += tw) {
        var ox = ((y / th) % 2) ? tw / 2 : 0;
        b.strokeRect(x + ox, y, tw, th);
      }
    }

    /* شباك بنور القمر */
    var wx = W * 0.5 - W * 0.23, wy = H * 0.055, ww = W * 0.46, wh = H * 0.19;
    var night = b.createLinearGradient(0, wy, 0, wy + wh);
    night.addColorStop(0, '#0d1a33'); night.addColorStop(0.7, '#1b2b4a'); night.addColorStop(1, '#243a5e');
    b.fillStyle = night; b.fillRect(wx, wy, ww, wh);
    b.fillStyle = 'rgba(255,246,220,.92)';
    b.beginPath(); b.arc(wx + ww * 0.72, wy + wh * 0.30, Math.max(9, W * 0.035), 0, 7); b.fill();
    var mg = b.createRadialGradient(wx + ww * 0.72, wy + wh * 0.30, 2, wx + ww * 0.72, wy + wh * 0.30, W * 0.30);
    mg.addColorStop(0, 'rgba(255,240,205,.20)'); mg.addColorStop(1, 'rgba(255,240,205,0)');
    b.fillStyle = mg; b.fillRect(wx, wy, ww, wh);
    for (var st = 0; st < 12; st++) {
      var sx = wx + ((Math.sin(st * 9.13) * 9999 % 1 + 1) % 1) * ww;
      var sy = wy + ((Math.sin(st * 3.71) * 9999 % 1 + 1) % 1) * wh * 0.7;
      b.fillStyle = 'rgba(255,255,240,' + (0.2 + (st % 3) * 0.15) + ')';
      b.beginPath(); b.arc(sx, sy, 1, 0, 7); b.fill();
    }
    /* إطار الشباك */
    b.strokeStyle = '#3d2a14'; b.lineWidth = Math.max(4, W * 0.014);
    b.strokeRect(wx, wy, ww, wh);
    b.beginPath(); b.moveTo(wx + ww / 2, wy); b.lineTo(wx + ww / 2, wy + wh); b.stroke();
    b.beginPath(); b.moveTo(wx, wy + wh / 2); b.lineTo(wx + ww, wy + wh / 2); b.stroke();

    /* طاولة خشب */
    var ty2 = Math.round(H * 0.70);
    var tb = b.createLinearGradient(0, ty2, 0, H);
    tb.addColorStop(0, '#5a3a1c'); tb.addColorStop(0.25, '#4a2f16'); tb.addColorStop(1, '#2a1a0c');
    b.fillStyle = tb; b.fillRect(0, ty2, W, H - ty2);
    b.fillStyle = 'rgba(255,205,140,.10)'; b.fillRect(0, ty2, W, 2);
    for (var p = 0; p < 7; p++) {
      b.strokeStyle = 'rgba(0,0,0,.16)'; b.lineWidth = 1;
      b.beginPath();
      b.moveTo(0, ty2 + 10 + p * (H - ty2) / 7);
      b.bezierCurveTo(W * 0.3, ty2 + 6 + p * (H - ty2) / 7, W * 0.7, ty2 + 16 + p * (H - ty2) / 7, W, ty2 + 9 + p * (H - ty2) / 7);
      b.stroke();
    }

    /* ضوء دافي على الطاولة */
    var lamp = b.createRadialGradient(W * 0.5, ty2 - 20, 10, W * 0.5, ty2 - 20, W * 0.75);
    lamp.addColorStop(0, 'rgba(255,190,110,.22)'); lamp.addColorStop(1, 'rgba(255,190,110,0)');
    b.fillStyle = lamp; b.fillRect(0, ty2 - H * 0.2, W, H * 0.5);

    /* طبق تحت الكوباية */
    b.fillStyle = 'rgba(0,0,0,.35)';
    b.beginPath(); b.ellipse(glass.x, glass.y + glass.h * 0.52, glass.w * 0.72, glass.w * 0.17, 0, 0, 7); b.fill();
    b.fillStyle = '#e9dcc4';
    b.beginPath(); b.ellipse(glass.x, glass.y + glass.h * 0.50, glass.w * 0.66, glass.w * 0.15, 0, 0, 7); b.fill();
    b.fillStyle = '#cfc0a4';
    b.beginPath(); b.ellipse(glass.x, glass.y + glass.h * 0.50, glass.w * 0.80, glass.w * 0.18, 0, 0, 7); b.fill();
    b.fillStyle = '#f2e7d2';
    b.beginPath(); b.ellipse(glass.x, glass.y + glass.h * 0.47, glass.w * 0.58, glass.w * 0.12, 0, 0, 7); b.fill();
  }

  function newBand() {
    var span = Math.max(0.10, 0.20 - (lv - 1) * 0.03);
    var lo = 0.35 + Math.random() * (0.80 - span - 0.35);
    band = { lo: lo, hi: lo + span };
  }

  function reset(keepLv) {
    if (!keepLv) lv = 1;
    level = 0; pours = 0; lives = 3; over = false; won = false; pouring = false;
    shake = 0; spark = []; pops = [];
    goal = 3 + lv;
    rate = 0.55 + (lv - 1) * 0.10;
    subEl.textContent = 'الجولة ' + lv + ' · الهدف ' + goal + ' كبايات';
    endcard.classList.remove('on');
    newBand();
    toast('كوباية شاي · اسكب لحد الخط', 2200);
  }

  function toast(msg, ms) {
    toastEl.textContent = msg;
    toastEl.classList.add('on');
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { toastEl.classList.remove('on'); }, ms || 1600);
  }

  function puff(x, y, n, col, spd) {
    for (var i = 0; i < n; i++) {
      var a = Math.random() * 6.283, v = (spd || 1) * (0.4 + Math.random());
      spark.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 0.5, life: 18 + Math.random() * 12, max: 30, c: col || '255,220,170', r: 1 + Math.random() * 1.6 });
    }
  }

  function startPour() {
    if (over || pouring) return;
    pouring = true;
    sfx('pour');
  }
  function stopPour() {
    if (!pouring || over) return;
    pouring = false;
    if (level >= band.lo && level <= band.hi) {
      pours++;
      sfx('ok'); buzz(18);
      puff(glass.x, glass.y - glass.h * 0.1, 16, '255,225,170', 1.5);
      pops.push({ x: glass.x, y: glass.y - glass.h * 0.25, t: 40, txt: 'تمام', c: '255,230,170' });
      level = 0;
      if (pours >= goal) { finish(true); return; }
      newBand();
      toast('كوباية ' + pours + ' من ' + goal, 900);
    } else if (level > band.hi) {
      lives--;
      sfx('spill'); buzz([24, 36, 24]); shake = 9;
      puff(glass.x, glass.y + glass.h * 0.1, 20, '190,120,70', 1.8);
      pops.push({ x: glass.x, y: glass.y - glass.h * 0.2, t: 40, txt: 'فات', c: '255,150,120' });
      level = 0;
      if (lives <= 0) { finish(false, 'الشاي فاض على الطاولة'); return; }
      newBand();
    } else {
      sfx('low');
      toast('لسه ناقص شوية', 900);
    }
  }

  function finish(win, why) {
    over = true; won = win; pouring = false;
    if (win) { sfx('win'); buzz([30, 50, 30, 50, 90]); }
    else { sfx('lose'); buzz(140); shake = 10; }
    endcard.classList.add('on');
    endTitle.textContent = win ? 'الشاي مضبوط' : 'الكوباية وقعت';
    endLine.textContent = win
      ? pours + ' كبايات في الجولة ' + lv + '. الجولة الجاية الخط أضيق.'
      : (why || 'خلي عينك على الخط الأخضر وسيب بدري.');
    endBtn.textContent = win ? 'الجولة الجاية' : 'جرّب تاني';
  }

  function update(dt, time) {
    if (!over && pouring) {
      level += rate * dt;
      if (level > 1.0) level = 1.0;
      if (level >= 1.0) {
        /* فاض من فوق */
        lives--;
        pouring = false;
        sfx('spill'); buzz([26, 40, 26]); shake = 10;
        puff(glass.x, glass.y + glass.h * 0.2, 22, '190,120,70', 2);
        level = 0;
        if (lives <= 0) finish(false, 'الكوباية فاضت');
        else newBand();
      }
    }
    for (var i = spark.length - 1; i >= 0; i--) {
      var q = spark[i];
      q.x += q.vx; q.y += q.vy; q.vy += 0.10; q.vx *= 0.98; q.life--;
      if (q.life <= 0) spark.splice(i, 1);
    }
    for (var p = pops.length - 1; p >= 0; p--) {
      pops[p].y -= 0.55; pops[p].t--;
      if (pops[p].t <= 0) pops.splice(p, 1);
    }
    if (shake > 0.2) shake *= 0.86; else shake = 0;
  }

  function glassPath(b, inset) {
    var w = glass.w - (inset || 0) * 2, h = glass.h;
    var x = glass.x - w / 2, y = glass.y - h / 2;
    b.beginPath();
    b.moveTo(x, y);
    b.lineTo(x + w, y);
    b.lineTo(x + w * 0.86, y + h);
    b.quadraticCurveTo(glass.x, y + h * 1.06, x + w * 0.14, y + h);
    b.closePath();
    return { x: x, y: y, w: w, h: h };
  }

  function draw(time) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#1a1108'; ctx.fillRect(0, 0, W, H);
    if (shake > 0.2) ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
    if (baked) ctx.drawImage(baked, 0, 0, W, H);

    var g = { x: glass.x - glass.w / 2, y: glass.y - glass.h / 2, w: glass.w, h: glass.h };

    /* الشاي جوه الكوباية */
    ctx.save();
    glassPath(ctx, 0);
    ctx.clip();
    var teaTop = g.y + g.h * (1 - level);
    var tea = ctx.createLinearGradient(0, teaTop, 0, g.y + g.h);
    tea.addColorStop(0, '#a4551c'); tea.addColorStop(0.35, '#7d3c11'); tea.addColorStop(1, '#4a2109');
    ctx.fillStyle = tea;
    ctx.fillRect(g.x, teaTop, g.w, g.y + g.h - teaTop);
    /* سطح الشاي */
    if (level > 0.01) {
      ctx.fillStyle = 'rgba(255,190,120,.55)';
      ctx.fillRect(g.x, teaTop - 1.5, g.w, 3);
      ctx.fillStyle = 'rgba(255,225,180,.28)';
      ctx.beginPath(); ctx.ellipse(glass.x, teaTop, g.w * 0.34, 3, 0, 0, 7); ctx.fill();
    }
    /* نطاق الهدف */
    var by1 = g.y + g.h * (1 - band.hi), by2 = g.y + g.h * (1 - band.lo);
    var pulse = 0.30 + Math.sin(time * 0.005) * 0.10;
    ctx.fillStyle = 'rgba(120,235,180,' + pulse * 0.45 + ')';
    ctx.fillRect(g.x, by1, g.w, by2 - by1);
    ctx.strokeStyle = 'rgba(150,255,205,.75)'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(g.x, by1); ctx.lineTo(g.x + g.w, by1); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(g.x, by2); ctx.lineTo(g.x + g.w, by2); ctx.stroke();
    /* لمعة الزجاج */
    var gl = ctx.createLinearGradient(g.x, 0, g.x + g.w, 0);
    gl.addColorStop(0, 'rgba(255,255,255,.16)'); gl.addColorStop(0.18, 'rgba(255,255,255,.04)');
    gl.addColorStop(0.75, 'rgba(255,255,255,.02)'); gl.addColorStop(1, 'rgba(255,255,255,.12)');
    ctx.fillStyle = gl; ctx.fillRect(g.x, g.y, g.w, g.h);
    ctx.restore();

    /* حرف الكوباية */
    glassPath(ctx, 0);
    ctx.strokeStyle = 'rgba(255,246,225,.55)'; ctx.lineWidth = 2; ctx.stroke();
    glassPath(ctx, 3);
    ctx.strokeStyle = 'rgba(255,255,255,.10)'; ctx.lineWidth = 1; ctx.stroke();

    /* بخار */
    if (level > 0.08) {
      for (var s = 0; s < 3; s++) {
        var ph = (time * 0.0006 + s * 0.33) % 1;
        ctx.globalAlpha = (1 - ph) * 0.22;
        ctx.strokeStyle = 'rgba(255,245,230,1)'; ctx.lineWidth = 2;
        ctx.beginPath();
        var sx = glass.x - 10 + s * 10;
        ctx.moveTo(sx, teaTop - 6 - ph * 40);
        ctx.quadraticCurveTo(sx + 7, teaTop - 18 - ph * 40, sx, teaTop - 30 - ph * 40);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }

    /* شلال الشاي وقت السكب */
    if (pouring) {
      var st2 = g.y + g.h * (1 - level);
      var spoutX = glass.x - glass.w * 0.13, spoutY = g.y - glass.h * 0.24;
      var bx = spoutX - glass.w * 0.46, by2 = spoutY - glass.h * 0.01;
      ctx.save();
      var pg = ctx.createLinearGradient(bx - glass.w * 0.3, 0, bx + glass.w * 0.3, 0);
      pg.addColorStop(0, '#6d4d2a'); pg.addColorStop(0.45, '#a8814d'); pg.addColorStop(1, '#7d5a31');
      ctx.fillStyle = pg;
      ctx.beginPath(); ctx.ellipse(bx, by2, glass.w * 0.30, glass.h * 0.115, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#c2a06a';
      ctx.beginPath(); ctx.ellipse(bx, by2 - glass.h * 0.10, glass.w * 0.17, glass.h * 0.035, 0, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(bx, by2 - glass.h * 0.13, glass.w * 0.045, 0, 7); ctx.fill();
      ctx.strokeStyle = '#8a6538'; ctx.lineWidth = Math.max(3, glass.w * 0.05);
      ctx.beginPath(); ctx.arc(bx - glass.w * 0.30, by2, glass.w * 0.16, -1.25, 1.25); ctx.stroke();
      ctx.fillStyle = '#a8814d';
      ctx.beginPath();
      ctx.moveTo(bx + glass.w * 0.26, by2 - glass.h * 0.05);
      ctx.quadraticCurveTo(spoutX - glass.w * 0.06, spoutY - 6, spoutX, spoutY + 2);
      ctx.lineTo(spoutX, spoutY + 6);
      ctx.quadraticCurveTo(spoutX - glass.w * 0.10, spoutY + 2, bx + glass.w * 0.24, by2 + glass.h * 0.02);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(255,235,195,.28)'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.ellipse(bx, by2 - glass.h * 0.10, glass.w * 0.17, glass.h * 0.035, 0, 0, 7); ctx.stroke();
      ctx.restore();
      ctx.strokeStyle = 'rgba(168,92,34,.92)'; ctx.lineWidth = Math.max(2, glass.w * 0.036);
      ctx.beginPath();
      ctx.moveTo(spoutX, spoutY + 4);
      ctx.quadraticCurveTo(spoutX + glass.w * 0.02, (spoutY + st2) / 2, glass.x - glass.w * 0.05, st2);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,205,140,.35)'; ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(spoutX, spoutY + 4);
      ctx.quadraticCurveTo(spoutX + glass.w * 0.02, (spoutY + st2) / 2, glass.x - glass.w * 0.05, st2);
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,215,160,.5)';
      ctx.beginPath(); ctx.ellipse(glass.x, st2, glass.w * 0.16, 2.4, 0, 0, 7); ctx.fill();
    }

    for (var i = 0; i < spark.length; i++) {
      var q = spark[i];
      ctx.globalAlpha = Math.max(0, q.life / q.max);
      ctx.fillStyle = 'rgba(' + q.c + ',.9)';
      ctx.beginPath(); ctx.arc(q.x, q.y, q.r, 0, 7); ctx.fill();
    }
    ctx.globalAlpha = 1;

    for (var p = 0; p < pops.length; p++) {
      var o = pops[p];
      ctx.globalAlpha = Math.min(1, o.t / 22);
      ctx.fillStyle = 'rgba(' + o.c + ',1)';
      ctx.font = '700 ' + Math.round(Math.max(14, W * 0.045)) + 'px "Noto Kufi Arabic",Tahoma,Arial';
      ctx.textAlign = 'center';
      ctx.fillText(o.txt, o.x, o.y);
    }
    ctx.globalAlpha = 1;

    /* HUD */
    ctx.textAlign = 'right';
    ctx.font = '700 ' + Math.round(Math.max(12, W * 0.038)) + 'px "Noto Kufi Arabic",Tahoma,Arial';
    ctx.fillStyle = 'rgba(255,240,215,.92)';
    ctx.fillText(pours + ' / ' + goal, W - 14, 26);
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(255,240,215,.72)';
    for (var h = 0; h < 3; h++) {
      ctx.fillStyle = h < lives ? 'rgba(255,120,120,.95)' : 'rgba(255,120,120,.20)';
      var hx2 = 14 + h * 14, hy2 = 20;
      ctx.beginPath();
      ctx.moveTo(hx2, hy2 + 4);
      ctx.quadraticCurveTo(hx2 - 6, hy2 - 3, hx2 - 3, hy2 - 4);
      ctx.quadraticCurveTo(hx2, hy2 - 5, hx2, hy2 - 1);
      ctx.quadraticCurveTo(hx2, hy2 - 5, hx2 + 3, hy2 - 4);
      ctx.quadraticCurveTo(hx2 + 6, hy2 - 3, hx2, hy2 + 4);
      ctx.fill();
    }
  }

  var last = 0;
  function frame(time) {
    if (!last) last = time;
    var dt = Math.min(0.05, (time - last) / 1000);
    last = time;
    update(dt, time);
    draw(time);
    requestAnimationFrame(frame);
  }

  function down(e) { e.preventDefault(); startPour(); }
  function up(e) { if (e) e.preventDefault(); stopPour(); }
  cv.addEventListener('pointerdown', down);
  window.addEventListener('pointerup', up);
  window.addEventListener('pointercancel', up);
  var bp = document.getElementById('btnPour');
  bp.addEventListener('pointerdown', down);
  bp.addEventListener('pointerup', up);

  var sndEl = document.getElementById('snd');
  sndEl.addEventListener('click', function () {
    muted = !muted;
    sndEl.textContent = muted ? '\uD83D\uDD07' : '\uD83D\uDD0A';
    if (!muted) sfx('pour');
  });

  document.getElementById('back').addEventListener('click', function () { location.href = '../arcade.html'; });
  document.getElementById('again').addEventListener('click', function () { reset(false); });
  endBtn.addEventListener('click', function () { if (won) { lv++; reset(true); } else reset(false); });
  window.addEventListener('resize', resize);

  window.__shayState = function () {
    return { level: +level.toFixed(2), pours: pours, goal: goal, lives: lives, lv: lv, over: over, won: won, band: band, pouring: pouring };
  };

  resize();
  reset(false);
  requestAnimationFrame(frame);
})();
