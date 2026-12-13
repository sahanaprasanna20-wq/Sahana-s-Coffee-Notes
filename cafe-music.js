// Café music: "Fall Asleep" by Tokyo Music Walker, played on a loop behind
// the floating button. The file only downloads when someone presses play.
(function () {
  'use strict';

  const SRC = 'assets/music/fall-asleep-tokyo-music-walker.mp3';
  const LOOP_AT = 180.5; // the track ends with ~4.5s of silence; loop before it
  const VOLUME = 0.35, FADE_IN = 1500, FADE_OUT = 600;

  const btn = document.getElementById('music-toggle');
  if (!btn) return;

  let audio = null, playing = false, fadeRaf = 0;

  function setUi() {
    btn.setAttribute('aria-pressed', String(playing));
    btn.classList.toggle('is-playing', playing);
    btn.querySelector('.music-label').textContent = playing ? 'Pause café music' : 'Play café music';
  }

  function fadeTo(target, ms, done) {
    cancelAnimationFrame(fadeRaf);
    const from = audio.volume, start = performance.now();
    const step = (now) => {
      const k = Math.min(1, (now - start) / ms);
      audio.volume = from + (target - from) * k;
      if (k < 1) fadeRaf = requestAnimationFrame(step);
      else if (done) done();
    };
    fadeRaf = requestAnimationFrame(step);
  }

  function play() {
    if (!audio) {
      audio = new Audio(SRC);
      audio.preload = 'auto';
      audio.volume = 0;
      audio.addEventListener('timeupdate', () => { if (audio.currentTime >= LOOP_AT) audio.currentTime = 0; });
      audio.addEventListener('ended', () => { audio.currentTime = 0; audio.play(); });
    }
    playing = true; setUi();
    audio.play().then(() => fadeTo(VOLUME, FADE_IN)).catch(() => { playing = false; setUi(); });
  }

  function pause() {
    playing = false; setUi();
    fadeTo(0, FADE_OUT, () => { if (!playing) audio.pause(); });
  }

  btn.addEventListener('click', () => (playing ? pause() : play()));
})();
