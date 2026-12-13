(function () {
  'use strict';

  const WEEKS = [
    { n: 1, drink: 'Doppio', tint: '#E6DAD3', dot: '#634235' },
    { n: 2, drink: 'Flat White', tint: '#EDE6DA', dot: '#D9C7A6' },
    { n: 3, drink: 'Berry Matcha', tint: '#DFE3CF', dot: '#A7B48A' },
    { n: 4, drink: 'Mochaccino', tint: '#EADBD5', dot: '#3B2420' },
    { n: 5, drink: 'Matcha Latte', tint: '#E4E9D6', dot: '#B5C48F' },
    { n: 6, drink: 'Hojicha Latte', tint: '#EADFD4', dot: '#8A5A44' },
  ];
  const DEFAULTS = {
    speaker: '[Speaker name]', title: '[Lecture title]', date: '[Lecture date]', role: '[Role · Company]',
    takeaways: ['[Key takeaway 1]', '[Key takeaway 2]', '[Key takeaway 3]'],
    reflection: '[My reflection: what I thought about the lecture, what surprised me, and what I would challenge.]',
    connection: '[How it connects to my experience]',
    question: "[One question I'm still thinking about]", quiz: [],
  };
  // Sample questions to preview the quiz engine: open the site with ?quizdemo
  const DEMO_QUIZ = [
    { q: 'What is a network effect?', options: ['A product gets more valuable as more people use it', 'Costs fall as production volume rises', 'Ads reach more people over time', 'Prices rise with demand'], answer: 0, why: 'Each new user adds value for every other user.' },
    { q: 'Which is a two-sided platform?', options: ['A neighbourhood bakery', 'Grab, matching riders and drivers', 'A printed newspaper archive', 'A factory supply chain'], answer: 1, why: 'Grab creates value by connecting two distinct user groups.' },
    { q: 'A common fix for the chicken-and-egg problem is to…', options: ['Raise prices on both sides', 'Wait for organic demand', 'Subsidise the side that is harder to attract', 'Limit the number of users'], answer: 2, why: 'Seeding one side pulls the other side in.' },
    { q: 'Multi-homing means users…', options: ['Own several homes', 'Use several competing platforms at once', 'Log in from many devices', 'Share one account'], answer: 1, why: 'Think riders with both Grab and Gojek installed.' },
    { q: "A platform's take rate is…", options: ['Its daily active users', 'Its app store rating', 'Its share of each transaction', 'Its server uptime'], answer: 2, why: 'The commission it keeps from the value flowing through it.' },
  ];
  const SECS = 20;
  const CONTENT = window.COFFEE_CONTENT || {};
  const QUIZ_DEMO = new URLSearchParams(location.search).has('quizdemo');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const $ = (id) => document.getElementById(id);
  const weekData = (n) => ({ ...DEFAULTS, ...(CONTENT[n] || {}) });
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

  let tab = 0;

  // ---------- tabs ----------
  function setTab(i, opts = {}) {
    stopGame();
    tab = i;
    document.querySelectorAll('.cup-tab').forEach((b) => {
      if (+b.dataset.tab === i) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    });
    $('page-about').hidden = i !== 0;
    $('page-week').hidden = i === 0;
    if (i > 0) renderWeek(i);
    if (!opts.noHash) history.replaceState(null, '', i === 0 ? location.pathname + location.search : '#week-' + i);
    if (!opts.noScroll) {
      const nav = $('cup-nav');
      const top = nav.getBoundingClientRect().top + window.scrollY - 12;
      if (window.scrollY > top) window.scrollTo({ top, behavior: reduceMotion || opts.instantScroll ? 'auto' : 'smooth' });
    }
  }

  // ---------- brewing transition: beans fall into a cup before a week opens ----------
  const brew = $('brew'), brewBeans = $('brew-beans');
  let brewing = null;
  function go(i) {
    if (i === 0 || i === tab || reduceMotion) { if (brewing) brewing.finish(); setTab(i); return; }
    if (brewing) brewing.finish();
    const w = WEEKS[i - 1];
    $('brew-week').textContent = `WEEK ${i} · ${w.drink.toUpperCase()}`;
    $('brew-text').textContent = `Brewing your ${w.drink}…`;
    const cupSrc = document.querySelector(`.cup-tab[data-tab="${i}"] img`).src;
    $('brew-cup-empty').src = cupSrc;
    $('brew-fill').src = cupSrc;
    brew.hidden = false;
    brewBeans.textContent = '';

    let swapped = false;
    const swap = () => { if (!swapped) { swapped = true; setTab(i, { instantScroll: true }); } };
    const anims = [brew.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, fill: 'forwards' })];
    anims[0].finished.then(swap, () => {});

    const cup = $('brew-cup').getBoundingClientRect();
    const mx = cup.left + cup.width / 2, my = cup.top + cup.height * 0.14;
    for (let k = 0; k < 22; k++) {
      const b = el('span', 'brew-bean' + (k % 3 === 0 ? ' is-dark' : ''));
      brewBeans.append(b);
      const sx = Math.random() * window.innerWidth, sy = -40 - Math.random() * 80;
      const ex = mx + (Math.random() - 0.5) * cup.width * 0.5;
      const r0 = Math.random() * 360, r1 = r0 + (Math.random() < 0.5 ? -1 : 1) * (180 + Math.random() * 240);
      anims.push(b.animate([
        { transform: `translate(${sx}px, ${sy}px) rotate(${r0}deg)`, opacity: 1 },
        { transform: `translate(${ex}px, ${my}px) rotate(${r1}deg)`, opacity: 1, offset: 0.9 },
        { transform: `translate(${ex}px, ${my + 22}px) rotate(${r1}deg) scale(.6)`, opacity: 0 },
      ], { duration: 650 + Math.random() * 200, delay: 150 + k * 40 + Math.random() * 60, easing: 'cubic-bezier(.45, 0, .9, .6)', fill: 'both' }));
    }
    anims.push($('brew-fill').animate(
      [{ clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0 0 0 0)' }],
      { duration: 1150, delay: 750, easing: 'cubic-bezier(.4, .2, .5, 1)', fill: 'both' }));
    const fadeOut = brew.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 350, delay: 2050, fill: 'forwards' });
    anims.push(fadeOut);

    const state = {
      finish() {
        if (brewing !== state) return;
        brewing = null;
        swap();
        anims.forEach((a) => a.cancel());
        brew.hidden = true;
        brewBeans.textContent = '';
      },
    };
    brewing = state;
    fadeOut.finished.then(() => state.finish(), () => {});
  }
  brew.addEventListener('click', () => brewing && brewing.finish());
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape' && brewing) brewing.finish(); });
  document.querySelectorAll('[data-tab]').forEach((b) => b.addEventListener('click', () => go(+b.dataset.tab)));

  // ---------- menu cards ----------
  const grid = $('menu-grid'), nextCard = grid.querySelector('.menu-card-next');
  WEEKS.forEach((w, i) => {
    const c = weekData(w.n);
    const b = el('button', 'menu-card rise');
    b.type = 'button';
    b.style.animationRange = `entry ${i * 8}% cover ${25 + i * 8}%`;
    const top = el('span', 'menu-card-top');
    top.append(el('span', 'label', 'WEEK ' + w.n));
    const dot = el('span', 'menu-dot'); dot.style.background = w.dot; top.append(dot);
    b.append(top, el('span', 'menu-drink', w.drink), el('span', 'menu-speaker', c.speaker), el('span', 'menu-title', c.title), el('span', 'menu-cta', 'Read reflection & play →'));
    b.addEventListener('click', () => go(w.n));
    grid.insertBefore(b, nextCard);
  });

  // ---------- week page ----------
  function renderWeek(n) {
    const w = WEEKS[n - 1], c = weekData(n);
    $('wk-banner').style.background = w.tint;
    $('wk-meta').textContent = `WEEK ${n} · ${w.drink.toUpperCase()} · ${c.date}`;
    $('wk-title').textContent = c.title;
    $('wk-speaker').textContent = `${c.speaker} · ${c.role}`;
    const ol = $('wk-takeaways'); ol.textContent = '';
    c.takeaways.forEach((t, i) => {
      const li = el('li');
      li.append(el('span', 'num', String(i + 1).padStart(2, '0')), el('span', null, t));
      ol.append(li);
    });
    const bio = c.bio;
    $('wk-bio').hidden = !bio;
    if (bio) {
      $('bio-label').textContent = bio.label || 'MEET THE GUEST SPEAKER';
      $('wk-bio').setAttribute('aria-label', bio.label ? bio.label.charAt(0) + bio.label.slice(1).toLowerCase() : 'Meet the guest speaker');
      $('bio-photo').hidden = !bio.photo;
      if (bio.photo) {
        $('bio-photo-img').src = bio.photo.src;
        $('bio-photo-img').alt = bio.photo.alt;
        $('bio-photo-caption').textContent = bio.photo.caption;
      }
      const avatar = $('bio-initials');
      avatar.textContent = '';
      avatar.classList.toggle('has-photo', !!bio.avatar);
      avatar.classList.toggle('has-people', !!bio.people);
      if (bio.people) {
        bio.people.forEach((person) => {
          const fig = el('span', 'bio-person');
          const face = el('span', 'bio-face' + (person.avatar ? '' : ' is-initials'));
          if (person.avatar) {
            const img = el('img');
            img.src = person.avatar; img.alt = '';
            face.append(img);
          } else {
            face.textContent = person.initials;
          }
          fig.append(face, el('span', 'bio-person-name', person.name));
          avatar.append(fig);
        });
      } else if (bio.avatar) {
        const img = el('img');
        img.src = bio.avatar; img.alt = '';
        avatar.append(img);
      } else {
        avatar.textContent = bio.initials;
      }
      $('bio-name').textContent = c.speaker;
      $('bio-tagline').textContent = bio.tagline;
      const roles = $('bio-roles'); roles.textContent = '';
      bio.roles.forEach((r) => roles.append(el('span', null, r)));
      const cols = $('bio-cols'); cols.textContent = '';
      bio.cols.forEach((col) => {
        const d = el('div', 'bio-col');
        d.append(el('span', 'label', col.label), el('p', null, col.text));
        cols.append(d);
      });
      const focus = $('bio-focus');
      focus.querySelectorAll('.focus-chip').forEach((f) => f.remove());
      bio.focus.forEach((f) => focus.append(el('span', 'focus-chip', f)));
    }
    const chain = c.chain || [];
    $('wk-chain-section').hidden = !chain.length;
    $('wk-chain-title').textContent = c.chainTitle || 'The handoff chain';
    const chainList = $('wk-chain'); chainList.textContent = '';
    chain.forEach((step, i) => {
      const li = el('li', step.me ? 'is-me' : null);
      li.append(el('span', 'chain-n', String(i + 1)), el('span', 'chain-role', step.role), el('span', 'chain-job', step.job));
      chainList.append(li);
    });
    $('wk-reflection').textContent = c.reflection;
    $('wk-connection').textContent = c.connection;
    $('wk-question').textContent = c.question;
    $('wk-quiz-n').textContent = n;
    quiz = { qs: QUIZ_DEMO ? DEMO_QUIZ : (c.quiz || []), qi: 0, picked: null, score: 0, done: false };
    renderQuiz();
  }

  // ---------- quiz ----------
  let quiz = { qs: [], qi: 0, picked: null, score: 0, done: false };
  function renderQuiz() {
    const { qs, qi, picked, score, done } = quiz;
    const total = qs.length || 5;
    $('quiz-locked').hidden = qs.length > 0;
    $('quiz-active').hidden = !(qs.length > 0 && !done);
    $('quiz-done').hidden = !(qs.length > 0 && done);
    $('glass-fill').style.height = (score / total * 100) + '%';
    if (!qs.length) return;
    if (done) {
      $('quiz-score').textContent = `${score} / ${total}`;
      $('quiz-rating').textContent = score >= 5 ? 'Barista champion' : score === 4 ? 'Double shot!' : score >= 2 ? 'A comforting flat white' : 'Decaf day';
      return;
    }
    const q = qs[qi];
    $('quiz-progress').textContent = `QUESTION ${qi + 1} OF ${total}`;
    $('quiz-q').textContent = q.q;
    const box = $('quiz-options'); box.textContent = '';
    q.options.forEach((text, i) => {
      const b = el('button', 'quiz-option');
      b.type = 'button';
      if (picked != null && i === q.answer) b.classList.add('is-correct');
      else if (picked === i) b.classList.add('is-wrong');
      b.disabled = picked != null;
      b.append(el('span', 'letter', 'ABCD'[i]), el('span', null, text));
      b.addEventListener('click', () => {
        if (quiz.picked != null) return;
        quiz.picked = i; if (i === q.answer) quiz.score++;
        renderQuiz();
        $('quiz-next').focus();
      });
      box.append(b);
    });
    $('quiz-feedback').hidden = picked == null;
    if (picked != null) {
      $('quiz-verdict').textContent = picked === q.answer ? 'Correct.' : 'Not quite.';
      $('quiz-why').textContent = q.why;
      $('quiz-next').textContent = qi + 1 >= qs.length ? 'See my cup' : 'Next question';
    }
  }
  $('quiz-next').addEventListener('click', () => {
    if (quiz.qi + 1 >= quiz.qs.length) quiz.done = true; else { quiz.qi++; quiz.picked = null; }
    renderQuiz();
    const first = quiz.done ? $('quiz-again') : $('quiz-options').querySelector('button');
    if (first) first.focus();
  });
  $('quiz-again').addEventListener('click', () => {
    Object.assign(quiz, { qi: 0, picked: null, score: 0, done: false });
    renderQuiz();
  });

  // ---------- custom bean cursor ----------
  const cursor = $('cursor');
  const mouse = { x: -100, y: -100, cx: -100, cy: -100 };
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    cursor.hidden = false;
    document.documentElement.classList.add('bean-cursor');
    window.addEventListener('mousemove', (e) => { mouse.x = e.clientX; mouse.y = e.clientY; });
    const loop = () => {
      mouse.cx += (mouse.x - mouse.cx) * 0.22; mouse.cy += (mouse.y - mouse.cy) * 0.22;
      cursor.style.transform = `translate(${mouse.cx - 11}px, ${mouse.cy - 14}px)`;
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  // ---------- marquee: loops, speeds up / reverses with scroll ----------
  if (!reduceMotion) {
    const e1 = $('mq1'), e2 = $('mq2');
    let off = 0, lastY = window.scrollY, boost = 0, prev = performance.now();
    const mq = (ts) => {
      const dt = Math.min(0.05, (ts - prev) / 1000); prev = ts;
      const y = window.scrollY; boost += (y - lastY) * 0.9; lastY = y; boost *= 0.9;
      off += 40 * dt + boost * dt * 4;
      const w1 = e1.scrollWidth / 2, w2 = e2.scrollWidth / 2;
      e1.style.transform = `translateX(${-(((off % w1) + w1) % w1)}px)`;
      e2.style.transform = `translateX(${(((off % w2) + w2) % w2) - w2}px)`;
      requestAnimationFrame(mq);
    };
    requestAnimationFrame(mq);
  }

  // ---------- game: catch the beans ----------
  const area = $('game'), canvas = $('game-canvas'), scoreEl = $('game-score'), timerEl = $('game-timer');
  let g = null, raf = 0, best = 0, gameState = 'idle';
  try { best = +localStorage.getItem('sahana-beans-best') || 0; } catch (e) {}

  function cupImg() {
    const im = $('cup-latte-img');
    return im && im.complete && im.naturalWidth ? im : null;
  }
  function setGameState(s) {
    gameState = s;
    $('game-idle').hidden = s !== 'idle';
    $('game-over').hidden = s !== 'over';
    area.classList.toggle('is-playing', s === 'playing');
  }
  function startGame() {
    stopGame();
    setGameState('playing');
    const dpr = window.devicePixelRatio || 1, W = area.clientWidth, H = area.clientHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    const ctx = canvas.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const now = performance.now();
    g = { W, H, ctx, beans: [], pops: [], score: 0, px: W / 2, start: now, last: now, next: now + 300, keys: {}, img: cupImg() };
    scoreEl.textContent = '0 beans'; timerEl.style.width = '100%';
    raf = requestAnimationFrame(tick);
  }
  function stopGame() {
    if (g) { cancelAnimationFrame(raf); g = null; }
    if (gameState === 'playing') setGameState('idle');
  }
  function endGame() {
    const s = g.score; cancelAnimationFrame(raf); g = null;
    best = Math.max(best, s);
    try { localStorage.setItem('sahana-beans-best', String(best)); } catch (e) {}
    const r = s >= 25 ? ['Barista champion!', 'Network effects, fully brewed.']
      : s >= 15 ? ['Double shot!', 'Strong and steady. Champion is close.']
      : s >= 8 ? ['Smooth flat white', 'Balanced. One more round?']
      : ['Decaf day', 'The beans won this time.'];
    $('over-score').textContent = s; $('over-best').textContent = best;
    $('over-rating').textContent = r[0]; $('over-line').textContent = r[1];
    setGameState('over');
    $('game-over').querySelector('button').focus({ preventScroll: true });
  }
  function onAreaPointer(e) {
    if (!g) return;
    g.px = e.clientX - area.getBoundingClientRect().left;
  }
  area.addEventListener('pointermove', onAreaPointer);
  area.addEventListener('pointerdown', onAreaPointer);
  document.querySelectorAll('[data-start-game]').forEach((b) => b.addEventListener('click', startGame));
  const onKey = (e) => {
    if (!g || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return;
    e.preventDefault(); g.keys[e.key] = e.type === 'keydown';
  };
  window.addEventListener('keydown', onKey); window.addEventListener('keyup', onKey);
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopGame(); });

  function tick(ts) {
    if (!g) return;
    const dt = Math.min(0.05, (ts - g.last) / 1000); g.last = ts;
    const left = Math.max(0, SECS - (ts - g.start) / 1000);
    const CW = 76, CH = 86, cy = g.H - CH - 10;
    if (g.keys.ArrowLeft) g.px -= 460 * dt;
    if (g.keys.ArrowRight) g.px += 460 * dt;
    g.px = Math.max(CW / 2, Math.min(g.W - CW / 2, g.px));
    if (ts >= g.next) {
      g.beans.push({ x: 18 + Math.random() * (g.W - 36), y: -20, burnt: Math.random() < 0.28, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 5 });
      g.next = ts + Math.max(170, 780 - g.score * 26) * (0.7 + Math.random() * 0.6);
    }
    const speed = 150 + g.score * 9;
    g.beans = g.beans.filter((b) => {
      b.y += speed * dt * (b.burnt ? 1.12 : 1); b.rot += b.vr * dt;
      if (b.y > cy && b.y < cy + 28 && Math.abs(b.x - g.px) < CW / 2 + 4) {
        if (b.burnt) { g.score = Math.max(0, g.score - 2); g.pops.push({ t: 'Burnt! −2', c: '#A3262A', x: g.px, y: cy - 10, life: 0.9 }); }
        else { g.score += 1; g.pops.push({ t: '+1', c: '#595F34', x: g.px, y: cy - 10, life: 0.7 }); }
        return false;
      }
      return b.y < g.H + 24;
    });
    const ctx = g.ctx; ctx.clearRect(0, 0, g.W, g.H);
    for (const b of g.beans) drawBean(ctx, b);
    drawCup(ctx, g.px - CW / 2, cy, CW, CH);
    ctx.textAlign = 'center'; ctx.font = '700 26px Gaegu, cursive';
    g.pops = g.pops.filter((p) => { p.y -= 44 * dt; p.life -= dt; ctx.globalAlpha = Math.max(0, Math.min(1, p.life * 2)); ctx.fillStyle = p.c; ctx.fillText(p.t, p.x, p.y); return p.life > 0; });
    ctx.globalAlpha = 1;
    scoreEl.textContent = `${g.score} bean${g.score === 1 ? '' : 's'}`;
    timerEl.style.width = (left / SECS * 100) + '%';
    if (left <= 0) return endGame();
    raf = requestAnimationFrame(tick);
  }
  function drawBean(ctx, b) {
    ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.rot);
    ctx.fillStyle = b.burnt ? '#1C1213' : '#7A4E35';
    ctx.beginPath(); ctx.ellipse(0, 0, 10, 14, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = b.burnt ? '#4A3A3A' : '#3E2418'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, -11); ctx.quadraticCurveTo(-5, 0, 0, 11); ctx.stroke();
    ctx.restore();
  }
  function drawCup(ctx, x, y, w, h) {
    if (!g.img) g.img = cupImg();
    if (g.img) {
      const r = Math.min(w / g.img.naturalWidth, h / g.img.naturalHeight) * 1.15;
      const iw = g.img.naturalWidth * r, ih = g.img.naturalHeight * r;
      ctx.drawImage(g.img, x + (w - iw) / 2, y + h - ih, iw, ih); return;
    }
    const inset = 8;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w - inset, y + h); ctx.lineTo(x + inset, y + h); ctx.closePath();
    ctx.fillStyle = 'rgba(248,245,238,.6)'; ctx.fill();
    ctx.save(); ctx.clip();
    ctx.fillStyle = '#B98A62'; ctx.fillRect(x, y + h * 0.3, w, h);
    ctx.fillStyle = '#F3E9D8'; ctx.fillRect(x, y + h * 0.18, w, h * 0.14);
    ctx.restore();
    ctx.strokeStyle = '#2B1A1B'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + inset, y + h); ctx.lineTo(x + w - inset, y + h); ctx.lineTo(x + w, y); ctx.stroke();
  }

  // ---------- init ----------
  const m = /^#week-([1-6])$/.exec(location.hash);
  setTab(m ? +m[1] : 0, { noScroll: true, noHash: true });
})();
