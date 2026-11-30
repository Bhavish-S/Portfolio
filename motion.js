// ==========================================================================
// MOTION LAYER — V11
// Preloader · split text · hero intro · role rotator · pointer parallax
// Lenis smooth scroll · GSAP scroll-scrub · velocity skew · count-ups
// Loaded with `defer` after script.js. Degrades gracefully if GSAP/Lenis
// fail to load, and is fully skipped for prefers-reduced-motion.
// ==========================================================================

(() => {
  const root = document.documentElement;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const touch = window.matchMedia('(pointer: coarse)').matches;
  const hasGSAP = !!(window.gsap && window.ScrollTrigger);

  root.classList.add('js-motion');
  window.__motionReady = true; // tells the inline fail-safe in <head> we loaded

  // ------------------------------------------------------------------------
  // Helpers
  // ------------------------------------------------------------------------
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));

  function onceInView(els, cb, opts = { threshold: 0.25, rootMargin: '0px 0px -8% 0px' }) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { cb(e.target); io.unobserve(e.target); }
      });
    }, opts);
    els.forEach((el) => io.observe(el));
  }

  // Split an element's text into masked words → chars. Keeps child elements
  // (e.g. .word spans) and recurses into them.
  function splitChars(el) {
    let i = 0;
    const walk = (node) => {
      Array.from(node.childNodes).forEach((child) => {
        if (child.nodeType === Node.TEXT_NODE) {
          const frag = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach((chunk) => {
            if (!chunk) return;
            if (/^\s+$/.test(chunk)) { frag.appendChild(document.createTextNode(chunk)); return; }
            const line = document.createElement('span');
            line.className = 'split-line';
            Array.from(chunk).forEach((ch) => {
              const c = document.createElement('span');
              c.className = 'split-char';
              c.textContent = ch;
              c.style.setProperty('--i', i++);
              line.appendChild(c);
            });
            frag.appendChild(line);
          });
          child.replaceWith(frag);
        } else if (child.nodeType === Node.ELEMENT_NODE) {
          walk(child);
        }
      });
    };
    if (!el.getAttribute('aria-label')) el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
    walk(el);
    $$('.split-line', el).forEach((l) => l.setAttribute('aria-hidden', 'true'));
    el.classList.add('split-chars');
    return el;
  }

  // Split into words for scroll-scrubbed highlight.
  function splitWords(el) {
    const words = [];
    const walk = (node) => {
      Array.from(node.childNodes).forEach((child) => {
        if (child.nodeType === Node.TEXT_NODE) {
          const frag = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach((chunk) => {
            if (!chunk) return;
            if (/^\s+$/.test(chunk)) { frag.appendChild(document.createTextNode(chunk)); return; }
            const w = document.createElement('span');
            w.className = 'scrub-word';
            w.textContent = chunk;
            words.push(w);
            frag.appendChild(w);
          });
          child.replaceWith(frag);
        } else if (child.nodeType === Node.ELEMENT_NODE) {
          walk(child);
        }
      });
    };
    walk(el);
    el.classList.add('scrub-text');
    return words;
  }

  // ------------------------------------------------------------------------
  // Static index variables (stagger hooks for CSS)
  // ------------------------------------------------------------------------
  $$('.skill-group').forEach((g) => $$('.brutal-tag', g).forEach((t, i) => t.style.setProperty('--i', i)));
  $$('.nav-link').forEach((l, i) => l.style.setProperty('--i', i));
  $$('.hero-shapes .shape').forEach((s, i) => s.style.setProperty('--i', i));

  // Project index numbers (01, 02 …)
  $$('.project-card').forEach((card, i) => {
    const n = document.createElement('span');
    n.className = 'project-index';
    n.setAttribute('aria-hidden', 'true');
    n.textContent = String(i + 1).padStart(2, '0');
    card.appendChild(n);
  });

  // ------------------------------------------------------------------------
  // Split headings. Strip the generic .reveal from them so the two systems
  // don't double-animate.
  // ------------------------------------------------------------------------
  const heroTitle = $('.hero-title');
  if (heroTitle) {
    splitChars(heroTitle);
    heroTitle.classList.add('split-ready');
  }

  const headings = $$('main h2.font-display, .footer-mega');
  if (!reduced) {
    headings.forEach((h) => {
      h.classList.remove('reveal', 'reveal-left', 'reveal-right', 'reveal-blur', 'reveal-scale');
      splitChars(h);
    });
    const showHeading = (h) => {
      h.classList.add('in');
      setTimeout(() => h.classList.add('settled'), 1600);
    };
    const mega = headings.filter((h) => h.classList.contains('footer-mega'));
    onceInView(headings.filter((h) => !mega.includes(h)), showHeading, { threshold: 0.2, rootMargin: '0px 0px -8% 0px' });
    // The footer wordmark sits at the very bottom of the page, so it needs a
    // trigger with no bottom inset or it can never fire on short viewports.
    onceInView(mega, showHeading, { threshold: 0.05 });
  }

  // ------------------------------------------------------------------------
  // Role rotator
  // ------------------------------------------------------------------------
  function startRoleRotator() {
    const win = $('.role-window');
    if (!win) return;
    const words = (win.dataset.words || '').split('|').filter(Boolean);
    if (words.length < 2) return;
    let idx = 0;
    let cur = win.querySelector('.role-word');
    const fit = (el) => {
      const cs = getComputedStyle(win);
      const extra = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight) +
                    parseFloat(cs.borderLeftWidth) + parseFloat(cs.borderRightWidth);
      win.style.width = Math.ceil(el.offsetWidth + extra) + 'px';
    };
    fit(cur);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => fit(cur));
    if (reduced) return;
    setInterval(() => {
      if (document.hidden) return;
      idx = (idx + 1) % words.length;
      const next = document.createElement('span');
      next.className = 'role-word in';
      next.textContent = words[idx];
      next.style.position = 'absolute';
      next.style.left = getComputedStyle(win).paddingLeft;
      next.style.top = '0';
      win.appendChild(next);
      fit(next);
      const old = cur;
      void next.offsetWidth; // commit the .in start state before transitioning
      old.classList.add('out');
      next.classList.remove('in');
      setTimeout(() => {
        old.remove();
        next.style.position = '';
        next.style.left = '';
        next.style.top = '';
      }, 650);
      cur = next;
    }, 2400);
  }

  // ------------------------------------------------------------------------
  // Hero intro (runs after the preloader, or immediately)
  // ------------------------------------------------------------------------
  function heroIntro() {
    root.classList.add('intro-done');
    const steps = [
      [heroTitle, 60, 'in'],
      [$('.hero-meta'), 350, 'revealed'],
      [$('.hero-role'), 520, 'revealed'],
      [$('.hero-sub'), 700, 'revealed'],
      [$('.hero-actions'), 900, 'revealed'],
    ];
    steps.forEach(([el, t, cls]) => {
      if (!el) return;
      if (reduced) el.classList.add(cls);
      else setTimeout(() => el.classList.add(cls), t);
    });
    if (heroTitle) setTimeout(() => heroTitle.classList.add('settled'), reduced ? 0 : 1800);
    startRoleRotator();
  }

  // ------------------------------------------------------------------------
  // Preloader (first visit per session only)
  // ------------------------------------------------------------------------
  function runPreloader(done) {
    let seen = false;
    try { seen = sessionStorage.getItem('bs-intro') === '1'; } catch (e) { /* storage blocked */ }
    if (reduced || seen) { done(); return; }
    try { sessionStorage.setItem('bs-intro', '1'); } catch (e) { /* ignore */ }

    const pre = document.createElement('div');
    pre.className = 'preloader';
    pre.setAttribute('aria-hidden', 'true');
    pre.innerHTML = `
      <div class="preloader-layer l1"></div>
      <div class="preloader-layer l2"></div>
      <div class="preloader-layer l3">
        <div class="preloader-top"><span>BHAVISH&nbsp;S</span><span>PORTFOLIO / 2026</span></div>
        <div>
          <div class="preloader-log"></div>
          <div class="preloader-bottom">
            <span class="preloader-count">0</span>
            <span>MYSORE, IN</span>
          </div>
          <div class="preloader-bar"><span></span></div>
        </div>
      </div>`;
    document.body.appendChild(pre);
    document.body.style.overflow = 'hidden';

    const countEl = $('.preloader-count', pre);
    const barEl = $('.preloader-bar span', pre);
    const logEl = $('.preloader-log', pre);
    const lines = [
      '&gt; establishing secure handshake ......... <span class="ok">OK</span>',
      '&gt; decrypting payload [skills, projects] .. <span class="ok">OK</span>',
      '&gt; verifying certificates ................ <span class="ok">OK</span>',
      '&gt; access granted_',
    ];
    const DURATION = 1500;
    const start = performance.now();
    let shown = 0;
    const ease = (t) => 1 - Math.pow(1 - t, 3);

    function tick(now) {
      const t = Math.min((now - start) / DURATION, 1);
      const v = ease(t);
      countEl.textContent = Math.round(v * 100);
      barEl.style.transform = `scaleX(${v})`;
      const want = Math.min(lines.length, Math.floor(t * lines.length + 0.6));
      while (shown < want) { logEl.insertAdjacentHTML('beforeend', `<div>${lines[shown++]}</div>`); }
      if (t < 1) { requestAnimationFrame(tick); return; }
      setTimeout(() => {
        pre.classList.add('done');
        document.body.style.overflow = '';
        setTimeout(done, 350);
        setTimeout(() => pre.remove(), 1300);
      }, 180);
    }
    requestAnimationFrame(tick);
  }

  // ------------------------------------------------------------------------
  // Security lab: terminal commands type themselves out
  // ------------------------------------------------------------------------
  const cmds = $$('.term-cmd');
  if (!reduced) {
    cmds.forEach((c) => { c.dataset.text = c.textContent; c.textContent = ''; });
    onceInView(cmds, (c) => {
      const text = c.dataset.text;
      let i = 0;
      c.classList.add('typing');
      const tick = () => {
        c.textContent = text.slice(0, ++i);
        if (i < text.length) setTimeout(tick, 28 + Math.random() * 40);
        else setTimeout(() => c.classList.remove('typing'), 1200);
      };
      setTimeout(tick, 300);
    }, { threshold: 0.6 });
  }

  // ------------------------------------------------------------------------
  // Hero pointer: hot grid mask + shape parallax
  // ------------------------------------------------------------------------
  const hero = $('#hero');
  if (hero && !touch && !reduced) {
    const shapes = $$('.hero-shapes .shape');
    let tx = 0, ty = 0, cx = 0, cy = 0, raf = null;
    const loop = () => {
      cx += (tx - cx) * 0.08;
      cy += (ty - cy) * 0.08;
      shapes.forEach((s, i) => {
        const d = (i % 3 + 1) * 10;
        s.style.transform = `translate3d(${cx * d}px, ${cy * d}px, 0)`;
      });
      if (Math.abs(tx - cx) > 0.001 || Math.abs(ty - cy) > 0.001) raf = requestAnimationFrame(loop);
      else raf = null;
    };
    hero.addEventListener('mousemove', (e) => {
      const r = hero.getBoundingClientRect();
      hero.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      hero.style.setProperty('--my', (e.clientY - r.top) + 'px');
      tx = (e.clientX / window.innerWidth - 0.5) * 2;
      ty = (e.clientY / window.innerHeight - 0.5) * 2;
      if (!raf) raf = requestAnimationFrame(loop);
    });
    hero.addEventListener('mouseleave', () => {
      hero.style.setProperty('--mx', '-500px');
      hero.style.setProperty('--my', '-500px');
    });
  }

  // ------------------------------------------------------------------------
  // Count-up stats
  // ------------------------------------------------------------------------
  const stats = $$('.company-stats .font-display.text-6xl, .glance-num');
  if (!reduced) {
    stats.forEach((el) => {
      const m = el.textContent.trim().match(/^(\d+)(.*)$/);
      if (!m) return;
      el.dataset.target = m[1];
      el.dataset.suffix = m[2];
      // Only zero-pad numbers written that way ("02"), not "100" or "24".
      el.dataset.pad = m[1].startsWith('0') ? m[1].length : 1;
      el.textContent = '0'.padStart(+el.dataset.pad, '0') + m[2];
    });
    onceInView(stats.filter((s) => s.dataset.target), (el) => {
      const target = +el.dataset.target, pad = +el.dataset.pad, suf = el.dataset.suffix;
      const t0 = performance.now(), dur = 1400;
      const step = (now) => {
        const t = Math.min((now - t0) / dur, 1);
        const v = Math.round((1 - Math.pow(1 - t, 4)) * target);
        el.textContent = String(v).padStart(pad, '0') + suf;
        if (t < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }, { threshold: 0.6 });
  }

  // ------------------------------------------------------------------------
  // Lenis smooth scroll (desktop only) + anchor routing
  // ------------------------------------------------------------------------
  let lenis = null;
  if (window.Lenis && !reduced && !touch) {
    lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1, smoothWheel: true });
    if (hasGSAP) {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((t) => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
    // Pause smooth scroll while overlays are open
    const overlays = ['#command-palette-overlay', '#lightbox'].map((s) => $(s)).filter(Boolean);
    const mo = new MutationObserver(() => {
      overlays.some((o) => o.classList.contains('active')) ? lenis.stop() : lenis.start();
    });
    overlays.forEach((o) => mo.observe(o, { attributes: true, attributeFilter: ['class'] }));
    $$('.command-palette-list').forEach((l) => l.setAttribute('data-lenis-prevent', ''));
  }

  window.portfolioScrollTo = (target) => {
    const el = typeof target === 'string' ? $(target) : target;
    if (!el) return;
    if (lenis) { lenis.start(); lenis.scrollTo(el, { offset: -80, duration: 1.4, force: true }); }
    else window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 80, behavior: reduced ? 'auto' : 'smooth' });
  };

  // Intercept in-page anchors before script.js's handler so they use Lenis.
  document.addEventListener('click', (e) => {
    const a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href');
    if (id.length < 2) return;
    const el = document.querySelector(id);
    if (!el) return;
    e.preventDefault();
    e.stopPropagation();
    window.portfolioScrollTo(el);
    const navToggle = $('#mobile-menu-toggle');
    const nav = $('#navLinks');
    if (nav && nav.classList.contains('nav-open')) {
      nav.classList.remove('nav-open');
      if (navToggle) navToggle.setAttribute('aria-expanded', 'false');
    }
  }, true);

  // ------------------------------------------------------------------------
  // GSAP scroll effects
  // ------------------------------------------------------------------------
  if (hasGSAP && !reduced) {
    gsap.registerPlugin(ScrollTrigger);
    root.classList.add('js-gsap');

    // About copy: words light up as you scroll through them
    $$('.about-content p').forEach((p) => {
      const words = splitWords(p);
      gsap.to(words, {
        opacity: 1,
        ease: 'none',
        stagger: 0.05,
        scrollTrigger: { trigger: p, start: 'top 85%', end: 'bottom 55%', scrub: 0.6 },
      });
    });

    // Giant outlined words slide sideways behind sections
    $$('.bg-word').forEach((w) => {
      const dir = w.dataset.dir === 'right' ? 1 : -1;
      gsap.fromTo(w, { xPercent: dir > 0 ? -40 : 0 }, {
        xPercent: dir > 0 ? 0 : -40,
        ease: 'none',
        scrollTrigger: { trigger: w.parentElement, start: 'top bottom', end: 'bottom top', scrub: true },
      });
    });

    // Hero drifts up gently as you leave it. No opacity fade: if the scroll
    // state ever desyncs (zoom, frozen tab, restored scroll) the hero must
    // never be left dimmed.
    gsap.to('#hero > .grid-container', {
      yPercent: -10, ease: 'none',
      scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true },
    });
    gsap.to('.hero-shapes', {
      yPercent: -40, ease: 'none',
      scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true },
    });

    // Stat tiles and capability cards: slight parallax lift
    $$('.company-stats .brutal-card').forEach((c, i) => {
      gsap.fromTo(c, { y: 40 + (i % 2) * 40 }, {
        y: 0, ease: 'none',
        scrollTrigger: { trigger: '.company-stats', start: 'top bottom', end: 'center center', scrub: true },
      });
    });

    // Scroll-velocity skew on marquees / tapes
    const skew = { v: 0 };
    const skewTo = gsap.quickTo(skew, 'v', {
      duration: 0.6, ease: 'power3',
      onUpdate: () => root.style.setProperty('--skew', skew.v.toFixed(2) + 'deg'),
    });
    let settle = null;
    ScrollTrigger.create({
      onUpdate: (self) => {
        skewTo(gsap.utils.clamp(-6, 6, self.getVelocity() / -400));
        clearTimeout(settle);
        settle = setTimeout(() => skewTo(0), 140);
      },
    });

    // Footer mega text rises as the footer enters
    const mega = $('.footer-mega');
    if (mega) {
      gsap.fromTo(mega, { yPercent: 30 }, {
        yPercent: 0, ease: 'none',
        scrollTrigger: { trigger: 'footer', start: 'top bottom', end: 'bottom bottom', scrub: true },
      });
    }

    // Recalculate after fonts swap in (Anton changes heading heights)
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => ScrollTrigger.refresh());
    // Re-sync scroll animations when the page comes back from the back/forward
    // cache, a frozen background tab, or a zoom change.
    const resync = () => { if (lenis) lenis.resize(); ScrollTrigger.refresh(); ScrollTrigger.update(); };
    window.addEventListener('pageshow', (e) => { if (e.persisted) resync(); });
    document.addEventListener('visibilitychange', () => { if (!document.hidden) resync(); });
    document.getElementById('toggle-projects-btn')?.addEventListener('click', () => setTimeout(() => ScrollTrigger.refresh(), 50));
  }

  // ------------------------------------------------------------------------
  // Kick off
  // ------------------------------------------------------------------------
  const start = () => runPreloader(heroIntro);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
