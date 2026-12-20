(function () {
  'use strict';
  var cv = document.getElementById('cv'), ctx = cv.getContext('2d');
  var stage = document.getElementById('stage');
  var subEl = document.getElementById('sub'), toastEl = document.getElementById('toast');
  var endcard = document.getElementById('endcard'), endTitle = document.getElementById('endTitle');
  var endLine = document.getElementById('endLine'), endBtn = document.getElementById('endBtn');
  var hintEl = document.getElementById('hint');

  var W = 360, H = 640, dpr = 1;
  var skyH = 0, waterY = 0, seaH = 0;
  var boatX = 0, rodTip = { x: 0, y: 0 }, hookX = 0;
  var fish = [], pops = [], spark = [];
  var hookY = 0, hookState = 0, hookT = 0;   /* 0 idle, 1 down, 2 up */
  var caught = 0, lives = 3, lv = 1, over = false, won = false;
  var timeLeft = 60, goal = 10;
  var spawnT = 0, shake = 0, t0 = 0;
  var actx = null, muted = false, baked = null;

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
    g.gain.exponentialRampToValueAtTime(vol || 0.15, a.currentTime + 0.012);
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
  function sfx(kind) {
    if (muted) return;
    if (kind === 'cast') { noise(0.10, 0.05, 1400); }
    else if (kind === 'catch') { tone(520, 0.12, 'sine', 0.15, 700); noise(0.06, 0.05, 1800); }
    else if (kind === 'gold') { tone(660, 0.10, 'sine', 0.15); setTimeout(function () { tone(880, 0.16, 'sine', 0.15); }, 90); }
    else if (kind === 'jelly') { noise(0.22, 0.14, 420); tone(120, 0.26, 'sawtooth', 0.12, 70); }
    else if (kind === 'win') { tone(440, 0.18, 'sine', 0.14); setTimeout(function () { tone(587, 0.20, 'sine', 0.14); }, 120); setTimeout(function () { tone(740, 0.32, 'sine', 0.14); }, 260); }
    else if (kind === 'lose') { tone(180, 0.5, 'sawtooth', 0.12, 70); }
  }
  function buzz(p) { if (!muted && navigator.vibrate) { try { navigator.vibrate(p); } catch (e) {} } }

  function resize() {
    var r = stage.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = Math.max(280, Math.round(r.width));
    H = Math.max(360, Math.round(r.height));
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    skyH = Math.round(H * 0.40);
    waterY = skyH;
    seaH = H - waterY;
    boatX = Math.round(W * 0.30);
    hookX = boatX + Math.round(W * 0.045);
    rodTip = { x: boatX + Math.round(W * 0.10), y: waterY - Math.round(H * 0.055) };
    bake();
    if (hookState === 0) hookY = waterY - 8;
  }

  function bake() {
    baked = document.createElement('canvas');
    baked.width = Math.round(W * dpr); baked.height = Math.round(H * dpr);
    var b = baked.getContext('2d');
    b.setTransform(dpr, 0, 0, dpr, 0, 0);

    /* سما الفجر */
    var sky = b.createLinearGradient(0, 0, 0, waterY);
    sky.addColorStop(0, '#0b1730'); sky.addColorStop(0.42, '#2a3050');
    sky.addColorStop(0.72, '#8a5a52'); sky.addColorStop(1, '#e0a068');
    b.fillStyle = sky; b.fillRect(0, 0, W, waterY);

    /* نجوم خفيفة فوق */
    for (var i = 0; i < 26; i++) {
      var sx = (Math.sin(i * 12.9898) * 43758.5453 % 1 + 1) % 1 * W;
      var sy = ((Math.sin(i * 78.233) * 12543.123 % 1 + 1) % 1) * waterY * 0.45;
      b.fillStyle = 'rgba(255,255,235,' + (0.10 + (i % 3) * 0.06) + ')';
      b.beginPath(); b.arc(sx, sy, i % 4 === 0 ? 1.4 : 0.9, 0, 7); b.fill();
    }

    /* الشمس على الأفق */
    var sunX = W * 0.66, sunY = waterY - 6;
    var sg = b.createRadialGradient(sunX, sunY, 2, sunX, sunY, W * 0.55);
    sg.addColorStop(0, 'rgba(255,214,150,.85)'); sg.addColorStop(0.16, 'rgba(255,168,96,.42)');
    sg.addColorStop(0.55, 'rgba(220,120,80,.12)'); sg.addColorStop(1, 'rgba(220,120,80,0)');
    b.fillStyle = sg; b.beginPath(); b.arc(sunX, sunY, W * 0.55, 0, 7); b.fill();
    b.fillStyle = '#ffe2b0';
    b.beginPath(); b.arc(sunX, sunY - 4, Math.max(11, W * 0.055), 0, 7); b.fill();

    /* تلال ونخل بعيد */
    b.fillStyle = 'rgba(22,18,26,.85)';
    b.beginPath();
    b.moveTo(0, waterY);
    for (var hx = 0; hx <= W; hx += 8) {
      var hy = waterY - 8 - Math.sin(hx * 0.018) * 6 - Math.sin(hx * 0.007 + 1.2) * 5;
      b.lineTo(hx, hy);
    }
    b.lineTo(W, waterY); b.closePath(); b.fill();
    b.fillStyle = 'rgba(16,13,20,.95)';
    var palms = [W * 0.10, W * 0.16, W * 0.86, W * 0.92];
    for (var pi = 0; pi < palms.length; pi++) {
      var px = palms[pi], ph = 16 + (pi % 2) * 7;
      b.fillRect(px - 1.2, waterY - ph, 2.4, ph);
      for (var fr = 0; fr < 5; fr++) {
        var ang = -0.5 - fr * 0.42;
        b.beginPath();
        b.moveTo(px, waterY - ph);
        b.quadraticCurveTo(px + Math.cos(ang) * 8, waterY - ph - 6, px + Math.cos(ang) * 13, waterY - ph + 2);
        b.lineTo(px, waterY - ph + 1);
        b.closePath(); b.fill();
      }
    }

    /* البحر */
    var sea = b.createLinearGradient(0, waterY, 0, H);
    sea.addColorStop(0, '#1d4a58'); sea.addColorStop(0.35, '#123a48');
    sea.addColorStop(0.75, '#0b2734'); sea.addColorStop(1, '#061a24');
    b.fillStyle = sea; b.fillRect(0, waterY, W, seaH);

    /* خط الأفق اللامع */
    b.fillStyle = 'rgba(255,205,150,.30)'; b.fillRect(0, waterY - 1, W, 2);

    /* طريق الشمس على الماية */
    for (var r = 0; r < 22; r++) {
      var ry = waterY + 4 + r * (seaH / 24);
      var rw = (W * 0.05) + r * 2.6 + Math.sin(r) * 5;
      b.fillStyle = 'rgba(255,196,130,' + (0.16 - r * 0.005) + ')';
      b.fillRect(sunX - rw / 2, ry, rw, 1.6);
    }

    /* موجات */
    for (var wy = waterY + 12; wy < H; wy += Math.max(14, seaH / 16)) {
      b.strokeStyle = 'rgba(180,225,235,.055)'; b.lineWidth = 1;
      b.beginPath();
      for (var wx = 0; wx <= W; wx += 6) {
        var yy2 = wy + Math.sin(wx * 0.055 + wy * 0.12) * 1.8;
        if (wx === 0) b.moveTo(wx, yy2); else b.lineTo(wx, yy2);
      }
      b.stroke();
    }

    /* القارب */
    var by = waterY + 2;
    b.fillStyle = 'rgba(0,0,0,.35)';
    b.beginPath(); b.ellipse(boatX, by + 10, W * 0.14, 4, 0, 0, 7); b.fill();
    b.fillStyle = '#241a14';
    b.beginPath();
    b.moveTo(boatX - W * 0.13, by);
    b.quadraticCurveTo(boatX, by + 16, boatX + W * 0.13, by - 1);
    b.quadraticCurveTo(boatX, by + 8, boatX - W * 0.13, by);
    b.closePath(); b.fill();
    /* الصياد */
    b.fillStyle = '#1a1310';
    b.beginPath(); b.ellipse(boatX - 6, by - 12, 4.6, 6.4, 0, 0, 7); b.fill();
    b.beginPath(); b.arc(boatX - 6, by - 20, 3.6, 0, 7); b.fill();
    /* السنارة */
    b.strokeStyle = '#2a1f18'; b.lineWidth = 2;
    b.beginPath(); b.moveTo(boatX - 6, by - 14); b.lineTo(rodTip.x, rodTip.y); b.stroke();
  }

  function toast(msg, ms) {
    toastEl.textContent = msg;
    toastEl.classList.add('on');
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { toastEl.classList.remove('on'); }, ms || 1600);
  }

  function reset(keepLv) {
    fish = []; pops = []; spark = [];
    caught = 0; lives = 3; over = false; won = false;
    timeLeft = 60; spawnT = 0; hookState = 0; hookT = 0;
    hookY = waterY - 8; shake = 0;
    if (!keepLv) lv = 1;
    goal = 8 + lv * 2;
    subEl.textContent = 'الجولة ' + lv + ' · الهدف ' + goal + ' سمكة';
    hintEl.textContent = 'دوس لما السمكة تيجي قصاد الخطاف';
    endcard.classList.remove('on');
    toast('صيّاد الفجر · اجمع ' + goal + ' سمكة', 2200);
  }

  function spawn() {
    var fromLeft = Math.random() < 0.5;
    var top = waterY + Math.max(26, seaH * 0.12);
    var bottom = H - Math.max(30, seaH * 0.14);
    var y = top + Math.random() * (bottom - top);
    var kind = 'fish';
    var r = Math.random();
    if (r > 0.86) kind = 'gold';
    else if (r > 0.66) kind = 'jelly';
    var speed = (0.055 + Math.random() * 0.045) * (1 + (lv - 1) * 0.22);
    fish.push({
      x: fromLeft ? -30 : W + 30, y: y, k: kind,
      vx: (fromLeft ? 1 : -1) * speed * (kind === 'jelly' ? 0.72 : 1),
      s: kind === 'gold' ? 1.15 : (kind === 'jelly' ? 1 : 0.95),
      ph: Math.random() * 6.28
    });
  }

  function puff(x, y, n, col, spd) {
    for (var i = 0; i < n; i++) {
      var a = Math.random() * 6.283, v = (spd || 1) * (0.4 + Math.random());
      spark.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 0.4, life: 18 + Math.random() * 12, max: 30, c: col || '255,225,180', r: 1 + Math.random() * 1.6 });
    }
  }

  function drop() {
    if (over || hookState !== 0) return;
    hookState = 1; hookT = 0;
    sfx('cast'); buzz(8);
  }

  function hitTest() {
    for (var i = fish.length - 1; i >= 0; i--) {
      var f = fish[i];
      if (Math.abs(f.x - hookX) > 22 || Math.abs(f.y - hookY) > 16) continue;
      var halo = ctx.createRadialGradient(0, 0, 1, 0, 0, 26 * s);
    halo.addColorStop(0, f.k === 'gold' ? 'rgba(255,205,110,.34)' : (f.k === 'jelly' ? 'rgba(214,150,235,.30)' : 'rgba(170,235,245,.26)'));
    halo.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(0, 0, 26 * s, 0, 7); ctx.fill();
    if (f.k === 'jelly') {
        lives--; shake = 8; sfx('jelly'); buzz([25, 35, 25]);
        puff(f.x, f.y, 14, '200,120,220', 1.6);
        pops.push({ x: f.x, y: f.y - 10, t: 34, txt: '- قلب', c: '224,120,120' });
        fish.splice(i, 1);
        if (lives <= 0) finish(false, 'القناديل خلصت قلوبك');
        return;
      }
      caught += f.k === 'gold' ? 2 : 1;
      sfx(f.k === 'gold' ? 'gold' : 'catch'); buzz(14);
      puff(f.x, f.y, 12, f.k === 'gold' ? '255,214,120' : '180,235,240', 1.5);
      pops.push({ x: f.x, y: f.y - 10, t: 34, txt: f.k === 'gold' ? '+2' : '+1', c: '255,225,160' });
      fish.splice(i, 1);
      if (caught >= goal) finish(true);
      return;
    }
  }

  function finish(win, why) {
    over = true; won = win;
    if (win) { sfx('win'); buzz([30, 50, 30, 50, 90]); }
    else { sfx('lose'); buzz(140); shake = 10; }
    endcard.classList.add('on');
    endTitle.textContent = win ? 'الصندوق اتملا' : 'الوقت خلص';
    endLine.textContent = win
      ? 'صيد ' + caught + ' سمكة في الجولة ' + lv + '. الجولة الجاية أسرع شوية.'
      : (why || 'السمك بيهرب بسرعة. جرّب ترمي بدري شوية.');
    endBtn.textContent = win ? 'الجولة الجاية' : 'جرّب تاني';
  }

  function update(dt, time) {
    if (!over) {
      timeLeft -= dt;
      if (timeLeft <= 0) { timeLeft = 0; finish(false, 'الستين ثانية خلصوا'); }
      spawnT -= dt;
      if (spawnT <= 0) { spawn(); spawnT = Math.max(0.42, 0.95 - lv * 0.07) * (0.75 + Math.random() * 0.5); }
    }

    /* حركة السنارة */
    var seabed = H - 18;
    if (hookState === 1) {
      hookT += dt;
      hookY = (waterY - 8) + (seabed - (waterY - 8)) * Math.min(1, hookT / 0.34);
      hitTest();
      if (hookT >= 0.34) { hookState = 2; hookT = 0; }
    } else if (hookState === 2) {
      hookT += dt;
      hookY = seabed - (seabed - (waterY - 8)) * Math.min(1, hookT / 0.5);
      hitTest();
      if (hookT >= 0.5) { hookState = 0; hookY = waterY - 8; }
    }

    for (var i = fish.length - 1; i >= 0; i--) {
      var f = fish[i];
      f.x += f.vx * dt * 60;
      f.ph += dt * 6;
      if (f.x < -60 || f.x > W + 60) fish.splice(i, 1);
    }
    for (var p = pops.length - 1; p >= 0; p--) {
      pops[p].y -= 0.5; pops[p].t--;
      if (pops[p].t <= 0) pops.splice(p, 1);
    }
    for (var s = spark.length - 1; s >= 0; s--) {
      var q = spark[s];
      q.x += q.vx; q.y += q.vy; q.vy += 0.10; q.vx *= 0.98; q.life--;
      if (q.life <= 0) spark.splice(s, 1);
    }
    if (shake > 0.2) shake *= 0.86; else shake = 0;
  }

  function drawFish(f) {
    var s = f.s * Math.max(0.9, W / 360) * 1.75;
    var dir = f.vx > 0 ? 1 : -1;
    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.scale(dir, 1);
    if (f.k === 'jelly') {
      var jg = ctx.createRadialGradient(0, -2, 1, 0, -2, 18 * s);
      jg.addColorStop(0, 'rgba(214,150,235,.42)'); jg.addColorStop(1, 'rgba(214,150,235,0)');
      ctx.fillStyle = jg; ctx.beginPath(); ctx.arc(0, -2, 18 * s, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(226,178,244,.80)';
      ctx.beginPath(); ctx.arc(0, 0, 9 * s, Math.PI, 0); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(214,150,235,.75)'; ctx.lineWidth = 1.4 * s;
      for (var t = -2; t <= 2; t++) {
        ctx.beginPath();
        ctx.moveTo(t * 3.4 * s, 1);
        ctx.quadraticCurveTo(t * 3.4 * s + Math.sin(f.ph + t) * 3 * s, 6 * s, t * 3.4 * s, 11 * s);
        ctx.stroke();
      }
    } else {
      var col = f.k === 'gold' ? '#ffd479' : '#bfeef4';
      var col2 = f.k === 'gold' ? '#ffb84d' : '#8fd6e0';
      if (f.k === 'gold') {
        var g2 = ctx.createRadialGradient(0, 0, 1, 0, 0, 20 * s);
        g2.addColorStop(0, 'rgba(255,205,110,.42)'); g2.addColorStop(1, 'rgba(255,205,110,0)');
        ctx.fillStyle = g2; ctx.beginPath(); ctx.arc(0, 0, 20 * s, 0, 7); ctx.fill();
      }
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.ellipse(0, 0, 10 * s, 5.6 * s, 0, 0, 7); ctx.fill();
      ctx.fillStyle = col2;
      ctx.beginPath();
      ctx.moveTo(-8 * s, 0); ctx.lineTo(-15 * s, -4.6 * s); ctx.lineTo(-15 * s, 4.6 * s);
      ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(0, -5 * s); ctx.lineTo(2 * s, -9 * s); ctx.lineTo(5 * s, -4.6 * s);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(20,30,36,.85)';
      ctx.beginPath(); ctx.arc(6 * s, -1.2 * s, 1.5 * s, 0, 7); ctx.fill();
    }
    ctx.restore();
  }

  function draw(time) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#07161f'; ctx.fillRect(0, 0, W, H);
    if (shake > 0.2) ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
    if (baked) ctx.drawImage(baked, 0, 0, W, H);

    /* لمعة الماية */
    for (var i = 0; i < 14; i++) {
      var gx = ((i * 97 + time * 0.012) % (W + 40)) - 20;
      var gy = waterY + 14 + (i * 37) % (seaH - 30);
      ctx.fillStyle = 'rgba(190,235,240,' + (0.05 + (i % 3) * 0.03) + ')';
      ctx.fillRect(gx, gy, 10 + (i % 4) * 6, 1.2);
    }

    /* خط السنارة */
    if (hookState !== 0) {
      ctx.strokeStyle = 'rgba(235,225,205,.55)'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(rodTip.x, rodTip.y); ctx.lineTo(hookX, hookY); ctx.stroke();
    } else {
      ctx.strokeStyle = 'rgba(235,225,205,.28)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(rodTip.x, rodTip.y); ctx.lineTo(hookX, waterY - 8); ctx.stroke();
    }
    /* الخطاف */
    ctx.strokeStyle = '#e8dcc4'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(hookX, hookY + 4, 4, Math.PI * 0.15, Math.PI * 1.1); ctx.stroke();
    if (hookState !== 0) {
      var hg = ctx.createRadialGradient(hookX, hookY, 1, hookX, hookY, 22);
      hg.addColorStop(0, 'rgba(255,235,190,.28)'); hg.addColorStop(1, 'rgba(255,235,190,0)');
      ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(hookX, hookY, 22, 0, 7); ctx.fill();
    }

    for (var f = 0; f < fish.length; f++) drawFish(fish[f]);

    for (var s = 0; s < spark.length; s++) {
      var q = spark[s];
      ctx.globalAlpha = Math.max(0, q.life / q.max);
      ctx.fillStyle = 'rgba(' + q.c + ',.9)';
      ctx.beginPath(); ctx.arc(q.x, q.y, q.r, 0, 7); ctx.fill();
    }
    ctx.globalAlpha = 1;

    for (var p = 0; p < pops.length; p++) {
      var o = pops[p];
      ctx.globalAlpha = Math.min(1, o.t / 20);
      ctx.fillStyle = 'rgba(' + o.c + ',1)';
      ctx.font = '700 ' + Math.round(Math.max(13, W * 0.042)) + 'px "Noto Kufi Arabic",Tahoma,Arial';
      ctx.textAlign = 'center';
      ctx.fillText(o.txt, o.x, o.y);
    }
    ctx.globalAlpha = 1;

    /* هيدر داخلي: العداد والقلوب والوقت */
    ctx.textAlign = 'right';
    ctx.font = '700 ' + Math.round(Math.max(12, W * 0.038)) + 'px "Noto Kufi Arabic",Tahoma,Arial';
    ctx.fillStyle = 'rgba(255,240,215,.92)';
    ctx.fillText(caught + ' / ' + goal, W - 14, 26);
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(255,240,215,.70)';
    ctx.fillText(Math.ceil(timeLeft) + 'ث', 14, 26);
    /* قلوب */
    for (var h = 0; h < 3; h++) {
      ctx.fillStyle = h < lives ? 'rgba(255,120,120,.95)' : 'rgba(255,120,120,.20)';
      var hx2 = W / 2 - 14 + h * 14, hy2 = 20;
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

  function tap(e) {
    e.preventDefault();
    drop();
  }
  cv.addEventListener('pointerdown', tap);
  document.getElementById('btnDrop').addEventListener('click', function (ev) { ev.preventDefault(); drop(); });

  var sndEl = document.getElementById('snd');
  sndEl.addEventListener('click', function () {
    muted = !muted;
    sndEl.textContent = muted ? '\uD83D\uDD07' : '\uD83D\uDD0A';
    if (!muted) sfx('cast');
  });

  document.getElementById('back').addEventListener('click', function () { location.href = '../arcade.html'; });
  document.getElementById('again').addEventListener('click', function () { reset(false); });
  endBtn.addEventListener('click', function () {
    if (won) { lv++; reset(true); } else { reset(false); }
  });

  window.addEventListener('resize', function () { resize(); });

  /* خطاف للتجربة */
  window.__sayyadState = function () {
    return { caught: caught, lives: lives, goal: goal, lv: lv, over: over, won: won, time: Math.round(timeLeft), hookY: Math.round(hookY), fish: fish.length };
  };
  window.__sayyadDrop = drop;

  resize();
  reset(false);
  requestAnimationFrame(frame);
})();
