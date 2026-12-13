// Café jazz: a small generative jazz combo built with the Web Audio API.
// Saxophone lead, electric piano comping, walking bass, brushed drums and
// vinyl crackle, all synthesised in the browser, so there is no audio file.
(function () {
  'use strict';

  const BPM = 86, BEAT = 60 / BPM, SWING = 0.66; // the first eighth takes 66% of the beat
  const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

  // Chord symbols with rootless piano voicings.
  const CH = {
    Fmaj9: { root: 41, voice: [57, 60, 64, 67] },
    Dm9: { root: 38, voice: [53, 57, 60, 64] },
    Gm9: { root: 43, voice: [58, 62, 65, 69] },
    C13: { root: 36, voice: [52, 58, 62, 69] },
    Am7: { root: 45, voice: [55, 60, 64, 69] },
    D7b9: { root: 38, voice: [54, 60, 63, 69] },
    C7b9: { root: 36, voice: [52, 58, 61, 67] },
  };
  Object.values(CH).forEach((c) => {
    c.pcs = [c.root % 12, ...c.voice.map((n) => n % 12)];
    c.melody = [...c.voice.map((n) => n + 12), ...c.voice.map((n) => n + 24)]
      .filter((n) => n >= 72 && n <= 86).sort((a, b) => a - b);
  });
  // An eight-bar loop in F; the last four bars change chord every two beats.
  const BARS = [
    [CH.Fmaj9], [CH.Dm9], [CH.Gm9], [CH.C13],
    [CH.Am7, CH.D7b9], [CH.Gm9, CH.C13], [CH.Fmaj9, CH.D7b9], [CH.Gm9, CH.C7b9],
  ];
  const chordAt = (bar, step) => { const b = BARS[bar % BARS.length]; return step < 4 ? b[0] : b[b.length - 1]; };
  // F major plus the bluesy flat third (Ab) and flat fifth (B), in the alto sax range.
  const SCALE_PCS = [5, 7, 9, 10, 0, 2, 4];
  const BLUE_PCS = [8, 11];
  const SAX_LO = 62, SAX_HI = 82;
  const saxScale = [];
  for (let m = SAX_LO; m <= SAX_HI; m++) if (SCALE_PCS.includes(m % 12)) saxScale.push(m);
  const COMPS = [[0, 3], [0, 5], [2, 5], [0, 4, 7], [1, 6], [0, 3, 6], [3, 7]];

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
    const pan = () => (ctx.createStereoPanner ? ctx.createStereoPanner() : null);

    // Electric piano bus: warm low-pass plus a gentle amp tremolo, panned a little left.
    const keysTone = ctx.createBiquadFilter(); keysTone.type = 'lowpass'; keysTone.frequency.value = 2400;
    const keys = ctx.createGain(); keys.gain.value = 1;
    const trem = ctx.createOscillator(); trem.frequency.value = 4.2;
    const tremDepth = ctx.createGain(); tremDepth.gain.value = 0.12;
    trem.connect(tremDepth).connect(keys.gain); trem.start();
    const keysPan = pan(); if (keysPan) { keysPan.pan.value = -0.25; keysTone.connect(keys).connect(keysPan).connect(out); } else keysTone.connect(keys).connect(out);
    keys.connect(reverb);

    // Saxophone bus: body resonances, panned a little right, with more room.
    const saxBody1 = ctx.createBiquadFilter(); saxBody1.type = 'peaking'; saxBody1.frequency.value = 750; saxBody1.Q.value = 1.4; saxBody1.gain.value = 7;
    const saxBody2 = ctx.createBiquadFilter(); saxBody2.type = 'peaking'; saxBody2.frequency.value = 1650; saxBody2.Q.value = 2; saxBody2.gain.value = 4;
    const saxBus = ctx.createGain(); saxBus.gain.value = 1;
    saxBody1.connect(saxBody2).connect(saxBus);
    const saxPan = pan(); if (saxPan) { saxPan.pan.value = 0.25; saxBus.connect(saxPan).connect(out); } else saxBus.connect(out);
    const saxVerb = ctx.createGain(); saxVerb.gain.value = 0.6; saxBus.connect(saxVerb).connect(reverb);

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

    // A breathy alto sax: two detuned saws through a breath-controlled filter,
    // with a scoop into each note, delayed vibrato on long notes and air noise.
    function sax(t, midi, dur, vel, legato) {
      const f = mtof(midi), end = t + dur;
      const tone = ctx.createBiquadFilter(); tone.type = 'lowpass'; tone.Q.value = 0.9;
      tone.frequency.setValueAtTime(f * 1.5, t);
      tone.frequency.linearRampToValueAtTime(Math.min(f * 4.5, 4200), t + 0.05);
      tone.frequency.linearRampToValueAtTime(Math.min(f * 3, 3000), end);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vel, t + (legato ? 0.02 : 0.045));
      g.gain.setValueAtTime(vel * 0.85, end - 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, end + 0.09);
      const vib = ctx.createOscillator(); vib.frequency.value = 5.3;
      const vibDepth = ctx.createGain(); vibDepth.gain.setValueAtTime(0, t);
      if (dur > 0.4) { vibDepth.gain.setValueAtTime(0, t + 0.22); vibDepth.gain.linearRampToValueAtTime(f * 0.011, end); }
      vib.connect(vibDepth);
      [0, 6].forEach((cents) => {
        const o = ctx.createOscillator(); o.type = 'sawtooth';
        const target = f * Math.pow(2, cents / 1200);
        o.frequency.setValueAtTime(target * (legato ? 0.992 : 0.972), t);
        o.frequency.exponentialRampToValueAtTime(target, t + (legato ? 0.025 : 0.07));
        vibDepth.connect(o.frequency);
        const lg = ctx.createGain(); lg.gain.value = 0.5;
        o.connect(lg).connect(tone); o.start(t); o.stop(end + 0.12);
      });
      const air = ctx.createBufferSource(); air.buffer = noise;
      const airBp = ctx.createBiquadFilter(); airBp.type = 'bandpass'; airBp.frequency.value = 2600; airBp.Q.value = 0.8;
      const airG = ctx.createGain(); airG.gain.value = 0.06;
      air.connect(airBp).connect(airG).connect(tone);
      air.start(t, Math.random() * 0.5); air.stop(end + 0.12);
      vib.start(t); vib.stop(end + 0.12);
      tone.connect(g).connect(saxBody1);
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
    const brush = (t, v = 1) => hit(t, 'bandpass', 1900, 0.6, 0.05 * v, 0.2);
    const hat = (t) => hit(t, 'highpass', 8500, 0.7, 0.03, 0.05);
    function kick(t) {
      const o = ctx.createOscillator(); const g = ctx.createGain();
      o.frequency.setValueAtTime(85, t); o.frequency.exponentialRampToValueAtTime(45, t + 0.14);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.14, t + 0.005);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.32);
      o.connect(g).connect(drums); o.start(t); o.stop(t + 0.35);
    }

    // Walking bass: roots on chord changes, chord tones in between, and a
    // chromatic approach note into the next chord.
    let lastBass = 41;
    function walkNote(bar, beat) {
      const c = chordAt(bar, beat * 2);
      const nextChord = beat === 3 ? chordAt(bar + 1, 0) : chordAt(bar, (beat + 1) * 2);
      const changes = c !== chordAt(bar, (beat - 1) * 2) || beat === 0;
      let note;
      if (changes) {
        note = c.root;
      } else if (nextChord !== c) {
        note = nextChord.root + (Math.random() < 0.5 ? -1 : 1);
      } else {
        const cands = [];
        for (let m = 36; m <= 52; m++) if (c.pcs.includes(m % 12) && m !== lastBass) cands.push(m);
        cands.sort((a, b) => Math.abs(a - lastBass) - Math.abs(b - lastBass));
        note = pick(cands.slice(0, 3));
      }
      while (note < 36) note += 12;
      while (note > 52) note -= 12;
      lastBass = note;
      return note;
    }

    // Writes a two-bar sax phrase: swung eighths that move mostly by step,
    // land on chord tones on the beat, and finish on a long note with vibrato.
    let lastSax = 72;
    function saxPhrase(bar) {
      const notes = [];
      let s = Math.random() < 0.5 ? 0 : 1, dir = Math.random() < 0.5 ? -1 : 1, prev = lastSax;
      const endAt = 10 + Math.floor(Math.random() * 3);
      while (s < endAt) {
        if (notes.length && Math.random() < 0.18) { s += pick([1, 2]); continue; }
        const c = chordAt(bar + Math.floor(s / 8), s % 8);
        let m;
        if (s % 2 === 0) {
          const tones = [];
          for (let x = SAX_LO; x <= SAX_HI; x++) if (c.pcs.includes(x % 12)) tones.push(x);
          const ahead = tones.filter((x) => (dir > 0 ? x > prev : x < prev));
          m = (ahead.length ? ahead : tones).sort((a, b) => Math.abs(a - prev) - Math.abs(b - prev))[0];
        } else if (Math.random() < 0.12) {
          m = prev + dir; // chromatic passing note
          if (Math.random() < 0.5) {
            const blue = [m - 1, m, m + 1].find((x) => BLUE_PCS.includes(((x % 12) + 12) % 12));
            if (blue) m = blue;
          }
        } else {
          let i = saxScale.indexOf(saxScale.reduce((a, b) => (Math.abs(b - prev) < Math.abs(a - prev) ? b : a)));
          i += dir * pick([1, 1, 1, 2]);
          m = saxScale[clamp(i, 0, saxScale.length - 1)];
        }
        if (m >= SAX_HI - 1 || m <= SAX_LO + 1 || Math.random() < 0.15) dir = -dir;
        m = clamp(m, SAX_LO, SAX_HI);
        const len = Math.random() < 0.8 ? 1 : 2;
        notes.push({ s, m, len });
        prev = m; s += len;
      }
      // a long held note to end the phrase, on a chord tone
      const c = chordAt(bar + Math.floor(s / 8), s % 8);
      const tones = [];
      for (let x = SAX_LO; x <= SAX_HI; x++) if (c.pcs.includes(x % 12)) tones.push(x);
      const last = tones.sort((a, b) => Math.abs(a - prev) - Math.abs(b - prev))[0];
      notes.push({ s, m: last, len: Math.max(3, 16 - s) });
      lastSax = last;
      return notes;
    }

    let bar = 0, step = 0, next = 0, comp = COMPS[0], lastMel = 78, phrase = [];
    const stepTime = (s) => Math.floor(s / 2) * BEAT + (s % 2 ? SWING * BEAT : 0);
    const stepsToSec = (from, len) => stepTime(from + len) - stepTime(from);

    function playStep(barStart) {
      const t = barStart + stepTime(step);
      const beat = step / 2;
      const saxBars = (bar % 4) < 2;
      if (step === 0) comp = pick(COMPS);
      if (step === 0 && bar % 4 === 0) phrase = saxPhrase(bar);

      if (step % 2 === 0) {
        bass(t, walkNote(bar, beat), BEAT * 0.95);
        ride(t, beat % 2 ? 1 : 0.8);
        if (beat % 2 === 1) { brush(t); hat(t); }
        if (beat === 0 || (beat === 2 && Math.random() < 0.3)) kick(t);
      } else {
        if (step === 3 || step === 7) ride(t, 0.55);
        if (Math.random() < 0.18) brush(t, 0.3); // ghost note
      }

      if (comp.includes(step)) {
        const c = chordAt(bar, step);
        const v = (saxBars ? 0.06 : 0.075) + Math.random() * 0.02;
        c.voice.forEach((m, i) => epiano(t + i * 0.012, m, v, BEAT * 1.2));
      }

      // Call and response: the sax plays for two bars, then the piano answers.
      if (saxBars) {
        const local = (bar % 4) * 8 + step;
        phrase.filter((n) => n.s === local).forEach((n) => {
          const legato = phrase.some((p) => p.s + p.len === n.s);
          sax(t, n.m, Math.max(0.12, stepsToSec(n.s % 8, n.len) * 0.98 + (legato ? 0.02 : 0)), 0.11, legato);
        });
      } else if (Math.random() < 0.3) {
        const pool = chordAt(bar, step).melody;
        let i = pool.reduce((best, m, k) => (Math.abs(m - lastMel) < Math.abs(pool[best] - lastMel) ? k : best), 0);
        i = clamp(i + pick([-2, -1, 1, 1, 2]), 0, pool.length - 1);
        lastMel = pool[i];
        epiano(t, lastMel, 0.1, BEAT * (Math.random() < 0.5 ? 0.6 : 1.4));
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
