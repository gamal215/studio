/* استوديو جمال — صوت بالكود (WebAudio، من غير أي ملف) */
(function (g) {
  'use strict';
  var ctx = null, muted = false, musicOn = false, musicTimer = null, step = 0, master = null;
  try { muted = localStorage.getItem('sg:mute') === '1'; } catch (e) {}

  function AC() {
    if (!ctx) {
      var A = g.AudioContext || g.webkitAudioContext;
      if (!A) return null;
      try { ctx = new A(); } catch (e) { return null; }
      master = ctx.createGain();
      master.gain.value = 0.5;
      master.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') { try { ctx.resume(); } catch (e) {} }
    return ctx;
  }
  function note(freq, dur, type, vol, delay) {
    if (muted) return;
    var c = AC(); if (!c) return;
    var t0 = c.currentTime + (delay || 0);
    var o = c.createOscillator(), gn = c.createGain();
    o.type = type || 'triangle';
    o.frequency.setValueAtTime(freq, t0);
    gn.gain.setValueAtTime(0.0001, t0);
    gn.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol || 0.12), t0 + 0.012);
    gn.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(gn); gn.connect(master);
    o.start(t0); o.stop(t0 + dur + 0.03);
  }
  function slide(f1, f2, dur, type, vol) {
    if (muted) return;
    var c = AC(); if (!c) return;
    var t0 = c.currentTime;
    var o = c.createOscillator(), gn = c.createGain();
    o.type = type || 'square';
    o.frequency.setValueAtTime(f1, t0);
    o.frequency.exponentialRampToValueAtTime(Math.max(40, f2), t0 + dur);
    gn.gain.setValueAtTime(vol || 0.09, t0);
    gn.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(gn); gn.connect(master);
    o.start(t0); o.stop(t0 + dur + 0.02);
  }

  /* لوب موسيقى: مقام حجاز + بيس + إيقاع خفيف */
  var HIJAZ = [0, 1, 4, 5, 7, 8, 11, 12, 11, 8, 7, 5, 4, 1, 0, 7];
  var ROOT = 196; /* G3 */
  var STEP = 0;
  function stepMs() { return 250; }
  function freq(semi) { return ROOT * Math.pow(2, semi / 12); }
  function tick() {
    if (muted) return;
    var i = STEP % HIJAZ.length;
    var semi = HIJAZ[i];
    /* ميلودي */
    note(freq(semi), 0.34, 'triangle', 0.042);
    /* بيس كل 4 خطوات */
    if (i % 4 === 0) note(freq(HIJAZ[0]) / 2, 0.55, 'sine', 0.05);
    /* طبقة عالية خفيفة كل 8 خطوات */
    if (i % 8 === 4) note(freq(semi + 12), 0.26, 'sine', 0.022);
    /* إيقاع: تكّة خفيفة على الوترات */
    if (i % 2 === 1) {
      var c = AC();
      if (c && !muted) {
        var t0 = c.currentTime;
        var o = c.createOscillator(), gn = c.createGain();
        o.type = 'square'; o.frequency.setValueAtTime(1800, t0);
        gn.gain.setValueAtTime(0.012, t0);
        gn.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.05);
        o.connect(gn); gn.connect(master);
        o.start(t0); o.stop(t0 + 0.06);
      }
    }
    STEP++;
  }

  var SFX = {
    init: function () { AC(); },
    click: function () { slide(420, 300, 0.06, 'square', 0.05); },
    jump: function () { slide(330, 620, 0.13, 'triangle', 0.08); },
    coin: function () { note(880, 0.09, 'square', 0.06); note(1180, 0.10, 'square', 0.05, 0.07); },
    hit: function () { slide(200, 70, 0.22, 'sawtooth', 0.1); },
    catch: function () { note(660, 0.08, 'triangle', 0.07); note(990, 0.09, 'triangle', 0.06, 0.06); },
    bounce: function () { slide(260, 420, 0.08, 'sine', 0.05); },
    win: function () {
      note(523, 0.13, 'triangle', 0.1); note(659, 0.13, 'triangle', 0.1, 0.12);
      note(784, 0.13, 'triangle', 0.1, 0.24); note(1046, 0.30, 'triangle', 0.1, 0.36);
    },
    fail: function () {
      note(392, 0.16, 'sawtooth', 0.07); note(311, 0.18, 'sawtooth', 0.07, 0.14);
      note(233, 0.34, 'sawtooth', 0.07, 0.30);
    },
    music: function (on) {
      if (on && !musicTimer && !muted) { STEP = 0; musicTimer = setInterval(tick, stepMs()); musicOn = true; }
      if (!on && musicTimer) { clearInterval(musicTimer); musicTimer = null; musicOn = false; }
    },
    isMuted: function () { return muted; },
    setMuted: function (v) {
      muted = !!v;
      try { localStorage.setItem('sg:mute', muted ? '1' : '0'); } catch (e) {}
      if (muted) { this.music(false); }
      return muted;
    },
    toggle: function () { return this.setMuted(!muted); }
  };

  /* نقرة أي زرار = صوت، وأول لمسة بتفتح الصوت */
  function wake() { AC(); }
  document.addEventListener('pointerdown', wake, { passive: true });
  document.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target.closest('button, .btn, .gcard, .idea, .tcard, .thcard') : null;
    if (t) SFX.click();
  }, true);

  SFX.bind = function () {
    var els = document.querySelectorAll('[data-mute]');
    function paint() {
      for (var i = 0; i < els.length; i++) {
        els[i].classList.toggle('off', muted);
        els[i].setAttribute('aria-pressed', muted ? 'false' : 'true');
        els[i].setAttribute('title', muted ? 'الصوت مقفول' : 'الصوت شغال');
      }
    }
    for (var i = 0; i < els.length; i++) {
      els[i].addEventListener('click', function (e) {
        e.preventDefault(); e.stopPropagation();
        SFX.toggle(); paint();
      });
    }
    paint();
  };

  g.SFX = SFX;
})(typeof window !== 'undefined' ? window : this);
