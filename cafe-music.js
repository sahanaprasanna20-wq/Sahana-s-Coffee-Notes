// Café jazz: a small generative lo-fi jazz loop built with the Web Audio API.
// Electric piano comping, walking bass, brushed drums and vinyl crackle,
// all synthesised in the browser, so there is no audio file to download.
(function () {
  'use strict';

  const BPM = 76, BEAT = 60 / BPM, SWING = 0.64; // the first eighth takes 64% of the beat
  const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

  // An eight-bar loop in F: rootless voicings for the piano, three walking notes for the bass.
  const CHORDS = [
    { root: 41, voice: [57, 60, 64, 67], walk: [41, 45, 48] }, // Fmaj9
    { root: 38, voice: [53, 57, 60, 64], walk: [38, 41, 45] }, // Dm9
    { root: 43, voice: [58, 62, 65, 69], walk: [43, 46, 50] }, // Gm9
    { root: 36, voice: [52, 58, 62, 69], walk: [36, 40, 43] }, // C13
    { root: 45, voice: [55, 60, 64, 69], walk: [45, 48, 52] }, // Am7
    { root: 38, voice: [54, 60, 63, 69], walk: [38, 42, 45] }, // D7b9
    { root: 43, voice: [58, 62, 65, 69], walk: [43, 46, 50] }, // Gm9
    { root: 36, voice: [52, 58, 62, 67], walk: [36, 43, 46] }, // C9
  ];
  CHORDS.forEach((c) => {
    c.melody = [...c.voice.map((n) => n + 12), ...c.voice.map((n) => n + 24)]
      .filter((n) => n >= 72 && n <= 86).sort((a, b) => a - b);
  });
  const COMPS = [[0, 3], [0, 5], [2, 5], [0, 4, 7], [1, 6], [0, 3, 6]];

  // Builds the band on any AudioContext (live or offline) and returns a scheduler.
  function CafeJazz(ctx, out) {
    const noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const nd = noise.getChannelData(0);
    for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;

    const reverb = ctx.createConvolver();
    const ir = ctx.createBuffer(2, ctx.sampleRate * 2.4, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = ir.getChannelData(ch);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3);
    }
    reverb.buffer = ir;
    const wet = ctx.createGain(); wet.gain.value = 0.22;
    reverb.connect(wet).connect(out);

    // Electric piano bus: warm low-pass plus a gentle amp tremolo.
    const keysTone = ctx.createBiquadFilter(); keysTone.type = 'lowpass'; keysTone.frequency.value = 2400;
    const keys = ctx.createGain(); keys.gain.value = 1;
    const trem = ctx.createOscillator(); trem.frequency.value = 4.2;
    const tremDepth = ctx.createGain(); tremDepth.gain.value = 0.12;
    trem.connect(tremDepth).connect(keys.gain); trem.start();
    keysTone.connect(keys); keys.connect(out); keys.connect(reverb);

    const drums = ctx.createGain(); drums.gain.value = 1; drums.connect(out);
    const drumVerb = ctx.createGain(); drumVerb.gain.value = 0.3; drums.connect(drumVerb).connect(reverb);

    // Vinyl crackle: sparse clicks over faint hiss, looped.
    const vinyl = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
    const vd = vinyl.getChannelData(0);
    for (let i = 0; i < vd.length; i++) {
      vd[i] = (Math.random() * 2 - 1) * 0.04 + (Math.random() < 0.0004 ? (Math.random() * 2 - 1) * 0.9 : 0);
    }
    const crackle = ctx.createBufferSource(); crackle.buffer = vinyl; crackle.loop = true;
    const crackleHp = ctx.createBiquadFilter(); crackleHp.type = 'highpass'; crackleHp.frequency.value = 900;
    const crackleGain = ctx.createGain(); crackleGain.gain.value = 0.05;
    crackle.connect(crackleHp).connect(crackleGain).connect(out); crackle.start();

    function epiano(t, midi, vel, dur) {
      const f = mtof(midi);
      const car = ctx.createOscillator(); car.frequency.value = f;
      const mod = ctx.createOscillator(); mod.frequency.value = f;
      const idx = ctx.createGain();
      idx.gain.setValueAtTime(f * 1.1, t); idx.gain.exponentialRampToValueAtTime(f * 0.06, t + 0.45);
      mod.connect(idx).connect(car.frequency);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vel, t + 0.008);
      g.gain.exponentialRampToValueAtTime(vel * 0.4, t + 0.5);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.5);
      car.connect(g).connect(keysTone);
      car.start(t); mod.start(t); car.stop(t + dur + 0.6); mod.stop(t + dur + 0.6);
    }

    function bass(t, midi, dur) {
      const f = mtof(midi);
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 650;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.24, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.09, t + dur * 0.6);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur * 0.98);
      [['triangle', 1], ['sine', 0.8]].forEach(([type, level]) => {
        const o = ctx.createOscillator(); o.type = type; o.frequency.value = f;
        const lg = ctx.createGain(); lg.gain.value = level;
        o.connect(lg).connect(lp); o.start(t); o.stop(t + dur);
      });
      lp.connect(g).connect(out);
    }

    function hit(t, type, freq, q, peak, decay) {
      const src = ctx.createBufferSource(); src.buffer = noise;
      const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(peak, t + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, t + decay);
      src.connect(f).connect(g).connect(drums);
      src.start(t, Math.random() * 0.5); src.stop(t + decay + 0.05);
    }
    const ride = (t, v) => hit(t, 'highpass', 7000, 0.5, 0.05 * v, 0.28);
    const brush = (t) => hit(t, 'bandpass', 1900, 0.6, 0.05, 0.2);
    function kick(t) {
      const o = ctx.createOscillator(); const g = ctx.createGain();
      o.frequency.setValueAtTime(85, t); o.frequency.exponentialRampToValueAtTime(45, t + 0.14);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.14, t + 0.005);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.32);
      o.connect(g).connect(drums); o.start(t); o.stop(t + 0.35);
    }

    let bar = 0, step = 0, next = 0, comp = COMPS[0], lastMel = 78;
    const stepTime = (s) => Math.floor(s / 2) * BEAT + (s % 2 ? SWING * BEAT : 0);

    function playStep(barStart) {
      const c = CHORDS[bar % CHORDS.length], n = CHORDS[(bar + 1) % CHORDS.length];
      const t = barStart + stepTime(step);
      const beat = step / 2;
      if (step === 0) comp = pick(COMPS);
      if (step % 2 === 0) {
        let approach = n.root + (Math.random() < 0.5 ? -1 : 1);
        if (approach < 36) approach += 12;
        bass(t, beat < 3 ? c.walk[beat] : approach, BEAT * 0.95);
        ride(t, beat % 2 ? 1 : 0.8);
        if (beat % 2 === 1) brush(t);
        if (beat === 0 || (beat === 2 && Math.random() < 0.3)) kick(t);
      } else if (step === 3 || step === 7) {
        ride(t, 0.55);
      }
      if (comp.includes(step)) {
        const v = 0.075 + Math.random() * 0.02;
        c.voice.forEach((m, i) => epiano(t + i * 0.012, m, v, BEAT * 1.2));
      }
      // Sparse melody: two bars of playing, two bars of space.
      if ((bar % 4) < 2 && Math.random() < 0.32) {
        const pool = c.melody;
        let i = pool.reduce((best, m, k) => (Math.abs(m - lastMel) < Math.abs(pool[best] - lastMel) ? k : best), 0);
        i = Math.max(0, Math.min(pool.length - 1, i + pick([-2, -1, 1, 1, 2])));
        lastMel = pool[i];
        epiano(t, lastMel, 0.11, BEAT * (Math.random() < 0.5 ? 0.6 : 1.4));
      }
    }

    return {
      start(t) { bar = 0; step = 0; next = t; },
      // Schedules every eighth-note step that starts before `until`.
      scheduleUntil(until) {
        while (next < until) {
          const barStart = next - stepTime(step);
          playStep(barStart);
          step++;
          if (step === 8) { step = 0; bar++; next = barStart + 4 * BEAT; } else { next = barStart + stepTime(step); }
        }
      },
    };
  }
  window.CafeJazz = CafeJazz;

  // ---------- the play / pause button ----------
  const btn = document.getElementById('music-toggle');
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!btn) return;
  if (!AC) { btn.hidden = true; return; }

  let ctx = null, master = null, band = null, timer = 0, playing = false;
  function setUi() {
    btn.setAttribute('aria-pressed', String(playing));
    btn.classList.toggle('is-playing', playing);
    btn.querySelector('.music-label').textContent = playing ? 'Pause café jazz' : 'Play café jazz';
  }
  function play() {
    if (!ctx) {
      ctx = new AC();
      const comp = ctx.createDynamicsCompressor();
      master = ctx.createGain(); master.gain.value = 0;
      master.connect(comp).connect(ctx.destination);
      band = CafeJazz(ctx, master);
    }
    ctx.resume();
    const now = ctx.currentTime;
    master.gain.cancelScheduledValues(now);
    master.gain.setValueAtTime(master.gain.value, now);
    master.gain.linearRampToValueAtTime(0.5, now + 1.5);
    band.start(now + 0.1);
    clearInterval(timer);
    timer = setInterval(() => band.scheduleUntil(ctx.currentTime + 0.3), 50);
    playing = true; setUi();
  }
  function pause() {
    const now = ctx.currentTime;
    master.gain.cancelScheduledValues(now);
    master.gain.setValueAtTime(master.gain.value, now);
    master.gain.linearRampToValueAtTime(0, now + 0.6);
    clearInterval(timer);
    setTimeout(() => { if (!playing) ctx.suspend(); }, 700);
    playing = false; setUi();
  }
  btn.addEventListener('click', () => (playing ? pause() : play()));
})();
