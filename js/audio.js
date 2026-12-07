/* ScrapTank audio. All sounds are synthesized in the browser. No audio files. */
'use strict';
(function () {
  var actx = null;
  var master = null;
  var engineGain = null;
  var engineFilter = null;
  var noiseBuf = null;
  var musicOn = true;
  var started = false;

  function ctx() {
    if (actx) return actx;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    actx = new AC();
    master = actx.createGain();
    master.gain.value = 0.8;
    master.connect(actx.destination);

    engineGain = actx.createGain();
    engineGain.gain.value = 0;
    engineFilter = actx.createBiquadFilter();
    engineFilter.type = 'lowpass';
    engineFilter.frequency.value = 220;
    var osc = actx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.value = 46;
    var osc2 = actx.createOscillator();
    osc2.type = 'square';
    osc2.frequency.value = 69;
    var g2 = actx.createGain();
    g2.gain.value = 0.18;
    osc.connect(engineFilter);
    osc2.connect(g2);
    g2.connect(engineFilter);
    engineFilter.connect(engineGain);
    engineGain.connect(master);
    osc.start();
    osc2.start();
    engineGain._osc = osc;
    engineGain._osc2 = osc2;

    var len = actx.sampleRate * 0.6;
    noiseBuf = actx.createBuffer(1, len, actx.sampleRate);
    var data = noiseBuf.getChannelData(0);
    for (var i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    started = true;
    return actx;
  }

  function unlock() {
    try {
      var c = ctx();
      if (c && c.state === 'suspended') c.resume();
    } catch (e) { /* audio is optional */ }
  }

  function envGain(duration, peak) {
    var c = ctx();
    if (!c) return null;
    var g = c.createGain();
    var t = c.currentTime;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.001, peak), t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    g.connect(master);
    return g;
  }

  function tone(freq, duration, peak, type) {
    var c = ctx();
    if (!c) return;
    var g = envGain(duration, peak);
    if (!g) return;
    var o = c.createOscillator();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, c.currentTime);
    o.connect(g);
    o.start();
    o.stop(c.currentTime + duration + 0.02);
  }

  function noise(duration, peak, freq, q) {
    var c = ctx();
    if (!c || !noiseBuf) return;
    var g = envGain(duration, peak);
    if (!g) return;
    var src = c.createBufferSource();
    src.buffer = noiseBuf;
    src.loop = true;
    var f = c.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = freq;
    f.Q.value = q == null ? 0.7 : q;
    src.connect(f);
    f.connect(g);
    src.start();
    src.stop(c.currentTime + duration + 0.02);
  }

  function engine(amount) {
    try {
      if (!started) return;
      var c = ctx();
      if (!c || !engineGain) return;
      var a = Math.max(0, Math.min(1, amount || 0));
      var t = c.currentTime;
      engineGain.gain.cancelScheduledValues(t);
      engineGain.gain.setTargetAtTime(a * 0.045, t, 0.08);
      engineGain._osc.frequency.setTargetAtTime(42 + a * 38, t, 0.08);
      engineFilter.frequency.setTargetAtTime(180 + a * 260, t, 0.08);
    } catch (e) { /* ignore */ }
  }

  var pickN = 0;

  window.SFX = {
    unlock: unlock,
    engine: engine,
    musicOn: function () { return musicOn; },
    toggleMusic: function () { musicOn = !musicOn; return musicOn; },
    mg: function () {
      noise(0.045, 0.05, 1800, 0.6);
      tone(220 + Math.random() * 40, 0.03, 0.03, 'square');
    },
    cannon: function () {
      noise(0.28, 0.28, 180, 0.45);
      var c = ctx();
      if (!c) return;
      var g = envGain(0.35, 0.22);
      if (!g) return;
      var o = c.createOscillator();
      o.type = 'sine';
      o.frequency.setValueAtTime(150, c.currentTime);
      o.frequency.exponentialRampToValueAtTime(42, c.currentTime + 0.28);
      o.connect(g);
      o.start();
      o.stop(c.currentTime + 0.36);
    },
    explosion: function (big) {
      noise(big ? 0.5 : 0.28, big ? 0.4 : 0.22, big ? 120 : 200, 0.4);
      tone(big ? 70 : 110, big ? 0.4 : 0.22, big ? 0.16 : 0.08, 'sine');
    },
    pop: function () {
      noise(0.12, 0.08, 900, 0.8);
      tone(180, 0.08, 0.04, 'triangle');
    },
    hit: function () {
      tone(320, 0.04, 0.03, 'square');
    },
    hurt: function () {
      noise(0.18, 0.16, 140, 0.5);
      tone(90, 0.16, 0.08, 'sine');
    },
    pickup: function () {
      var notes = [523.25, 659.25, 783.99, 1046.5];
      tone(notes[pickN % notes.length], 0.09, 0.05, 'triangle');
      pickN++;
    },
    upgrade: function () {
      tone(392, 0.1, 0.06, 'triangle');
      setTimeout(function () { tone(523.25, 0.1, 0.06, 'triangle'); }, 90);
      setTimeout(function () { tone(659.25, 0.16, 0.07, 'triangle'); }, 180);
    },
    ui: function () { tone(660, 0.05, 0.04, 'sine'); },
    deny: function () { tone(140, 0.12, 0.05, 'square'); },
    ready: function () { tone(880, 0.06, 0.035, 'sine'); },
    win: function () {
      var seq = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
      seq.forEach(function (f, i) {
        setTimeout(function () { tone(f, 0.22, 0.07, 'triangle'); }, i * 140);
      });
    },
    enemyGun: function () { noise(0.05, 0.035, 1400, 0.7); },
    shell: function () {
      noise(0.16, 0.08, 240, 0.5);
      tone(100, 0.14, 0.05, 'sine');
    },
    mortar: function () { tone(240, 0.2, 0.04, 'sine'); },
    die: function () {
      noise(0.45, 0.3, 100, 0.35);
      tone(60, 0.4, 0.12, 'sine');
    },
    note: function (freq) {
      if (!started || !musicOn) return;
      tone(freq, 0.42, 0.018, 'sine');
    }
  };
})();
