// SnickyLink website (static, Vercel-ready): theme, reveal-on-scroll, SNICK
// marquee, Try a SNICK, Mystery of the day, level path, Google Form waitlist,
// confetti easter egg. No backend needed.
(() => {
  'use strict';
  // Public respondent link of the waitlist Google Form.
  const WAITLIST_FORM = 'https://docs.google.com/forms/d/e/1FAIpQLSfpvXYWIAXUl2ggcyJYrHn5ZOgUr8Z3Xm-Sjvn4GtPEJkLUug/viewform';
  const SITE = 'https://snickylink.com';

  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch {} },
  };
  $('#yr').textContent = new Date().getFullYear();

  // ------------------------------------------------------------ theme --
  const root = document.documentElement;
  const setTheme = (t) => {
    root.dataset.theme = t;
    $('#mode .mode-icon').textContent = t === 'dark' ? '🌙' : '☀️';
    $('#mode .mode-label').textContent = t === 'dark' ? 'Date-night' : 'Daylight';
    document.querySelector('meta[name="theme-color"]').content = t === 'dark' ? '#000000' : '#FBF4F1';
  };
  setTheme(store.get('sl.theme') || 'dark');
  $('#mode').addEventListener('click', () => {
    const t = root.dataset.theme === 'dark' ? 'light' : 'dark';
    setTheme(t); store.set('sl.theme', t);
    const m = $('#mode'); m.classList.remove('spin'); void m.offsetWidth; m.classList.add('spin');
  });

  // --------------------------------------------------- reveal on scroll --
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: 0.14 });
  $$('.reveal').forEach((el, i) => { el.style.transitionDelay = `${(i % 4) * 70}ms`; io.observe(el); });

  const hero = $('.hero');
  new IntersectionObserver(([e]) => hero.classList.toggle('off', !e.isIntersecting)).observe(hero);

  // ------------------------------------------------------- SNICK data --
  const PILL = { c: ['💬', 'Communication'], e: ['💞', 'Emotional Connection'], f: ['🌱', 'Efforts'], t: ['🤝', 'Trust'] };
  let SN = [];
  const ready = fetch('/snicks.json').then((r) => r.json()).then((d) => { SN = d; }).catch(() => {});

  // marquee of real SNICK titles
  ready.then(() => {
    const picks = SN.filter((s) => s[3] === 'd' && s[0].length < 34).sort(() => Math.random() - 0.5).slice(0, 18);
    const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
    const html = picks.map((s) => `<span>${PILL[s[2]][0]} ${esc(s[0])}</span>`).join('');
    $('#marquee').innerHTML = html + html;   // doubled for a seamless loop
  });

  // ------------------------------------------------------- try a SNICK --
  let filter = '';
  let current = null;
  const flip = $('#flip');
  const pool = () => SN.filter((s) => s[3] === 'd' && (!filter || s[2] === filter));
  const pick = () => {
    const p = pool(); if (!p.length) return null;
    let s; do { s = p[Math.floor(Math.random() * p.length)]; } while (p.length > 1 && s === current);
    return s;
  };
  const paint = (s) => {
    if (!s) return;
    current = s;
    const [e, name] = PILL[s[2]];
    $('#s-pillar').textContent = `${e} ${name}`;
    $('#s-xp').textContent = `+${s[4]} XP`;
    $('#s-e').textContent = e;
    $('#s-title').textContent = s[0];
    $('#s-desc').textContent = s[1];
    $('#s-id').textContent = s[5] ? `“${s[5]}”` : '';
  };
  ready.then(() => paint(pick()));
  flip.addEventListener('click', () => {
    const open = flip.classList.toggle('open');
    flip.setAttribute('aria-label', open ? `${current?.[0] || 'SNICK'}. Tap to hide` : 'SNICK card. Tap to reveal');
  });
  $('#shuffle').addEventListener('click', () => {
    const wasOpen = flip.classList.contains('open');
    flip.classList.remove('open');
    setTimeout(() => { paint(pick()); if (wasOpen) flip.classList.add('open'); }, wasOpen ? 380 : 0);
    if (!wasOpen) { flip.classList.remove('bump'); void flip.offsetWidth; flip.classList.add('bump'); }
  });
  $$('.chip').forEach((c) => c.addEventListener('click', () => {
    $$('.chip').forEach((x) => { x.classList.toggle('on', x === c); x.setAttribute('aria-selected', String(x === c)); });
    filter = c.dataset.p; flip.classList.remove('open'); setTimeout(() => paint(pick()), 300);
  }));
  async function share(text) {
    if (navigator.share) { try { await navigator.share({ text }); } catch {} return; }
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
  }
  $('#send').addEventListener('click', () => {
    if (current) share(`💞 SNICK for us today: ${current[0]} — ${current[1]}\n(from ${SITE})`);
  });

  // ----------------------------------------------- mystery of the day --
  // Same card for everyone (India date). Unlocks once you tap Join.
  const istNow = () => new Date(Date.now() + (330 + new Date().getTimezoneOffset()) * 60000);
  const dayKey = () => { const d = istNow(); return d.getFullYear() * 1000 + Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 864e5); };
  const mysteryOfDay = () => {
    const p = SN.filter((s) => s[3] === 'x' || s[3] === 'd');
    return p.length ? p[(dayKey() * 2654435761 % 4294967296) % p.length] : null;
  };
  function tick() {
    const n = istNow(); const m = new Date(n); m.setHours(24, 0, 0, 0);
    const s = Math.max(0, Math.floor((m - n) / 1000));
    const pad = (x) => String(x).padStart(2, '0');
    $('#mysCount').textContent = `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}`;
  }
  tick(); setInterval(tick, 1000);
  function unlockMystery(animate) {
    const s = mysteryOfDay(); if (!s) return;
    const card = $('#mysCard');
    card.classList.add('open');
    $('#mysFace .q').textContent = PILL[s[2]][0];
    $('#mysFace').setAttribute('aria-label', `Today's Mystery SNICK: ${s[0]}`);
    $('#mysTitle').textContent = s[0];
    $('#mysDesc').textContent = s[1];
    $('#mysJoin').textContent = 'Send it to my person 💌';
    $('#mysJoin').onclick = (e) => { e.preventDefault(); share(`🎁 Today's Mystery SNICK: ${s[0]} — ${s[1]}\n(${SITE})`); };
    if (animate) { const r = card.getBoundingClientRect(); burst(innerWidth / 2, Math.max(80, r.top + 120), 70); }
  }
  ready.then(() => { if (store.get('sl.joined')) unlockMystery(false); });
  $('#mysFace').addEventListener('click', () => {
    if ($('#mysCard').classList.contains('open')) return;
    const f = $('#mysFace'); f.classList.remove('nudge'); void f.offsetWidth; f.classList.add('nudge');
  });

  // ---------------------------------------------------------- waitlist --
  const joinBtn = $('#joinBtn');
  joinBtn.href = WAITLIST_FORM;
  joinBtn.addEventListener('click', () => {
    store.set('sl.joined', '1');
    const r = joinBtn.getBoundingClientRect(); burst(r.left + r.width / 2, r.top, 90);
    ready.then(() => unlockMystery(false));
    setTimeout(() => { joinBtn.textContent = 'Form opened ✓ — fill it to save your spot'; }, 300);
  });
  $('#inviteBtn').addEventListener('click', () =>
    share(`I'm joining the SnickyLink waitlist 💞 — a couples app with 3 tiny daily challenges for us. Join with me: ${SITE}/#join`));

  // ------------------------------------------------------- level path --
  const path = $('#path'); const walker = $('#walker'); const fill = $('#pathFill');
  function onScroll() {
    const r = path.getBoundingClientRect();
    const t = Math.min(1, Math.max(0, (innerHeight * 0.85 - r.top) / (r.height + innerHeight * 0.35)));
    if (innerWidth <= 620) { fill.style.height = `${t * 100}%`; walker.style.top = `${t * (r.height - 52)}px`; }
    else { fill.style.width = `${t * 100}%`; walker.style.left = `${12 + t * 76}%`; }
  }
  let ticking = false;
  const onScrollRaf = () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { ticking = false; onScroll(); }); } };
  if (!reduce) { addEventListener('scroll', onScrollRaf, { passive: true }); addEventListener('resize', onScrollRaf); onScroll(); }

  // ---------------------------------------------------------- confetti --
  const cv = $('#confetti'); const cx = cv.getContext('2d');
  let parts = []; let raf = 0;
  const COLORS = ['#E8B99C', '#6B2B3C', '#FBF4F1', '#3A1620'];
  const EMO = ['💞', '✨', '💗'];
  const size = () => { cv.width = innerWidth * devicePixelRatio; cv.height = innerHeight * devicePixelRatio; };
  size(); addEventListener('resize', size);
  function burst(x, y, n = 80) {
    if (reduce) return;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2; const v = 4 + Math.random() * 7;
      parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 6, r: 4 + Math.random() * 5, c: COLORS[i % 4],
        e: i % 9 === 0 ? EMO[i % 3] : null, rot: Math.random() * 6, life: 0 });
    }
    if (!raf) raf = requestAnimationFrame(step);
  }
  function step() {
    const d = devicePixelRatio; cx.clearRect(0, 0, cv.width, cv.height);
    parts = parts.filter((p) => p.life < 140 && p.y < innerHeight + 40);
    for (const p of parts) {
      p.life++; p.vy += 0.22; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.rot += 0.1;
      cx.globalAlpha = Math.max(0, 1 - p.life / 140);
      if (p.e) { cx.font = `${22 * d}px serif`; cx.fillText(p.e, p.x * d, p.y * d); }
      else { cx.save(); cx.translate(p.x * d, p.y * d); cx.rotate(p.rot); cx.fillStyle = p.c; cx.fillRect(-p.r * d / 2, -p.r * d / 4, p.r * d, p.r * d / 2); cx.restore(); }
    }
    raf = parts.length ? requestAnimationFrame(step) : 0;
  }

  // easter egg: tap the logo 3 times quickly
  let taps = [];
  $('#logo').addEventListener('click', (e) => {
    const t = Date.now(); taps = taps.filter((x) => t - x < 700); taps.push(t);
    if (taps.length >= 3) {
      e.preventDefault(); taps = [];
      const r = e.currentTarget.getBoundingClientRect(); burst(r.left + 20, r.top + 20, 90);
      const s = SN.length ? SN[Math.floor(Math.random() * SN.length)] : null;
      if (s) setTimeout(() => alert(`🤫 Secret SNICK unlocked:\n\n${s[0]}\n${s[1]}`), 400);
    }
  });
})();
