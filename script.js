// ==========================================================================
// PORTFOLIO V10.0 — CINEMATIC INTERACTION LAYER
// Enhanced: Motion, Cursor, Spotlight, 3D Tilt, Scrollspy, Command Palette
// ==========================================================================

document.addEventListener('DOMContentLoaded', () => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouch = window.matchMedia('(pointer: coarse)').matches;

  // ========================================================================
  // SCROLL PROGRESS BAR (gradient)
  // ========================================================================
  const scrollProgress = document.querySelector('.scroll-progress');
  if (scrollProgress) {
    window.addEventListener('scroll', () => {
      const scrollPx = document.documentElement.scrollTop;
      const winHeightPx = document.documentElement.scrollHeight - document.documentElement.clientHeight;
      scrollProgress.style.width = Math.min((scrollPx / winHeightPx) * 100, 100) + '%';
    }, { passive: true });
  }

  // ========================================================================
  // INTERSECTION OBSERVER — SCROLL REVEAL (staggered, multi-variant)
  // ========================================================================
  const revealClasses = ['.reveal', '.reveal-left', '.reveal-right', '.reveal-scale', '.reveal-blur'];
  
  if (!prefersReducedMotion) {
    const allRevealElements = document.querySelectorAll(revealClasses.join(','));
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const parent = entry.target.parentElement;
          const siblings = Array.from(parent.querySelectorAll(revealClasses.join(',')));
          const index = siblings.indexOf(entry.target);
          const delay = index * 80;
          entry.target.style.transitionDelay = delay + 'ms';
          entry.target.classList.add('revealed');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

    allRevealElements.forEach(el => revealObserver.observe(el));
  } else {
    document.querySelectorAll(revealClasses.join(',')).forEach(el => {
      el.classList.add('revealed');
      el.style.opacity = '1';
      el.style.transform = 'none';
      el.style.filter = 'none';
    });
  }

  // ========================================================================
  // ABOUT PORTRAIT PARALLAX
  // ========================================================================
  if (!prefersReducedMotion && !isTouch) {
    const aboutPortrait = document.getElementById('about-portrait');
    if (aboutPortrait) {
      window.addEventListener('scroll', () => {
        const rect = aboutPortrait.getBoundingClientRect();
        const viewHeight = window.innerHeight;
        if (rect.top < viewHeight && rect.bottom > 0) {
          const progress = (viewHeight - rect.top) / (viewHeight + rect.height);
          const offset = (progress - 0.5) * 60;
          aboutPortrait.style.transform = `translateY(${offset}px)`;
        }
      }, { passive: true });
    }
  }

  // ========================================================================
  // TIMELINE PROGRESS LINE
  // ========================================================================
  if (!prefersReducedMotion) {
    const timelineNodes = document.querySelectorAll('.timeline-node');
    const timelineObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('active');
        }
      });
    }, { threshold: 0.3 });

    timelineNodes.forEach(node => timelineObserver.observe(node));

    const timelineCols = document.querySelectorAll('.timeline-col');
    window.addEventListener('scroll', () => {
      timelineCols.forEach(col => {
        const progressEl = col.querySelector('.timeline-progress');
        if (!progressEl) return;
        const rect = col.getBoundingClientRect();
        const viewHeight = window.innerHeight;
        if (rect.top < viewHeight && rect.bottom > 0) {
          const progress = Math.min(Math.max((viewHeight - rect.top) / rect.height, 0), 1);
          progressEl.style.height = (progress * 100) + '%';
        }
      });
    }, { passive: true });
  }

  // ========================================================================
  // SMOOTH SCROLLING
  // ========================================================================
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      e.preventDefault();
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;
      const targetElement = document.querySelector(targetId);
      if (targetElement) {
        const targetY = targetElement.getBoundingClientRect().top + window.scrollY - 80;
        window.scrollTo({ top: targetY, behavior: 'smooth' });
      }
    });
  });

  // ========================================================================
  // MAGNETIC BUTTON PULL (desktop only)
  // ========================================================================
  if (!isTouch && !prefersReducedMotion) {
    const magneticBtns = document.querySelectorAll('.magnetic-btn');
    magneticBtns.forEach(btn => {
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        btn.style.transform = `translate(${x * 0.15}px, ${y * 0.15}px) scale(1.03)`;
      });
      btn.addEventListener('mouseleave', () => {
        btn.style.transform = '';
      });
    });
  }

  // ========================================================================
  // CLICK RIPPLE ON BUTTONS
  // ========================================================================
  document.querySelectorAll('.brutal-btn').forEach(btn => {
    btn.addEventListener('click', function (e) {
      const existingRipple = this.querySelector('.ripple');
      if (existingRipple) existingRipple.remove();

      const ripple = document.createElement('span');
      ripple.classList.add('ripple');
      const rect = this.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);
      ripple.style.width = ripple.style.height = size + 'px';
      ripple.style.left = (e.clientX - rect.left - size / 2) + 'px';
      ripple.style.top = (e.clientY - rect.top - size / 2) + 'px';
      this.appendChild(ripple);

      setTimeout(() => ripple.remove(), 600);
    });
  });

  // ========================================================================
  // BUTTON PRESS STATES
  // ========================================================================
  const brutalBtns = document.querySelectorAll('.brutal-btn, .brutal-link');
  brutalBtns.forEach(btn => {
    btn.addEventListener('mousedown', () => {
      btn.style.transform = 'translate(4px, 4px)';
      btn.style.boxShadow = '0px 0px 0px var(--c-black)';
    });
    btn.addEventListener('mouseup', () => {
      btn.style.transform = '';
      btn.style.boxShadow = '';
    });
    btn.addEventListener('mouseleave', () => {
      btn.style.transform = '';
      btn.style.boxShadow = '';
    });
  });

  // ========================================================================
  // CUSTOM CURSOR — Enhanced with multiple states (desktop only)
  // ========================================================================
  if (!isTouch && !prefersReducedMotion) {
    const cursor = document.querySelector('.custom-cursor');
    if (cursor) {
      let cursorX = 0, cursorY = 0;
      let currentX = 0, currentY = 0;

      document.addEventListener('mousemove', (e) => {
        cursorX = e.clientX;
        cursorY = e.clientY;
        if (!cursor.classList.contains('visible')) {
          cursor.classList.add('visible');
        }
      });

      document.addEventListener('mouseleave', () => {
        cursor.classList.remove('visible');
      });

      // Smooth follow with lerp
      function animateCursor() {
        currentX += (cursorX - currentX) * 0.15;
        currentY += (cursorY - currentY) * 0.15;
        cursor.style.left = currentX + 'px';
        cursor.style.top = currentY + 'px';
        requestAnimationFrame(animateCursor);
      }
      animateCursor();

      // State: general interactive elements
      const interactives = document.querySelectorAll('a, button, input, textarea, .brutal-btn, .hover-push');
      interactives.forEach(el => {
        el.addEventListener('mouseenter', () => {
          cursor.classList.remove('cursor-project', 'cursor-external');
          cursor.classList.add('hovering');
        });
        el.addEventListener('mouseleave', () => {
          cursor.classList.remove('hovering', 'cursor-project', 'cursor-external');
        });
      });

      // State: project cards
      document.querySelectorAll('.project-card').forEach(el => {
        el.addEventListener('mouseenter', () => {
          cursor.classList.remove('hovering', 'cursor-external');
          cursor.classList.add('cursor-project');
        });
        el.addEventListener('mouseleave', () => {
          cursor.classList.remove('cursor-project');
        });
      });

      // State: external links
      document.querySelectorAll('a[target="_blank"]').forEach(el => {
        el.addEventListener('mouseenter', () => {
          cursor.classList.remove('hovering', 'cursor-project');
          cursor.classList.add('cursor-external');
        });
        el.addEventListener('mouseleave', () => {
          cursor.classList.remove('cursor-external');
        });
      });
    }
  }

  // ========================================================================
  // POINTER SPOTLIGHT — Follows cursor at low opacity (desktop only)
  // ========================================================================
  if (!isTouch && !prefersReducedMotion) {
    const spotlight = document.querySelector('.pointer-spotlight');
    if (spotlight) {
      let spotX = 0, spotY = 0;
      let spotCurrentX = 0, spotCurrentY = 0;

      document.addEventListener('mousemove', (e) => {
        spotX = e.clientX;
        spotY = e.clientY;
        if (!spotlight.classList.contains('visible')) {
          spotlight.classList.add('visible');
        }
      });

      document.addEventListener('mouseleave', () => {
        spotlight.classList.remove('visible');
      });

      function animateSpotlight() {
        spotCurrentX += (spotX - spotCurrentX) * 0.08;
        spotCurrentY += (spotY - spotCurrentY) * 0.08;
        spotlight.style.left = spotCurrentX + 'px';
        spotlight.style.top = spotCurrentY + 'px';
        requestAnimationFrame(animateSpotlight);
      }
      animateSpotlight();
    }
  }

  // ========================================================================
  // CONTACT FORM SUBMIT
  // ========================================================================
  const contactForm = document.getElementById('contact-form');
  const submitBtn = document.getElementById('submit-btn');
  const formSuccess = document.getElementById('form-success');

  if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      
      submitBtn.classList.add('btn-loading');
      submitBtn.disabled = true;

      const formData = new FormData(contactForm);
      const actionUrl = contactForm.getAttribute('action');

      try {
        const response = await fetch(actionUrl, {
          method: 'POST',
          body: formData,
          headers: {
            'Accept': 'application/json'
          }
        });

        if (response.ok) {
          submitBtn.classList.remove('btn-loading');
          contactForm.style.display = 'none';
          formSuccess.classList.add('active');
          contactForm.reset();
        } else {
          alert('Oops! There was a problem submitting your form.');
          submitBtn.classList.remove('btn-loading');
          submitBtn.disabled = false;
        }
      } catch (error) {
        alert('Oops! There was a problem submitting your form.');
        submitBtn.classList.remove('btn-loading');
        submitBtn.disabled = false;
      }
    });
  }

  // ========================================================================
  // SMART NAV ON SCROLL — Enhanced with backdrop blur state
  // ========================================================================
  const navbar = document.getElementById('navbar');
  let lastScrollY = window.scrollY;

  if (navbar) {
    window.addEventListener('scroll', () => {
      const currentScrollY = window.scrollY;
      
      if (currentScrollY > 100 && currentScrollY > lastScrollY) {
        navbar.style.transform = 'translateY(-100%)';
      } else {
        navbar.style.transform = 'translateY(0)';
      }

      // Add scrolled state for backdrop blur
      if (currentScrollY > 50) {
        navbar.classList.add('scrolled');
      } else {
        navbar.classList.remove('scrolled');
      }
      
      lastScrollY = currentScrollY;
    }, { passive: true });
  }

  // ========================================================================
  // SCROLLSPY — Active section indicator in nav
  // ========================================================================
  const navLinks = document.querySelectorAll('.nav-link[href^="#"]');
  const sections = [];
  
  navLinks.forEach(link => {
    const id = link.getAttribute('href').substring(1);
    const section = document.getElementById(id);
    if (section) {
      sections.push({ id, element: section, link });
    }
  });

  function updateActiveSection() {
    const scrollY = window.scrollY + 150; // offset for sticky nav

    let activeSection = null;
    for (let i = sections.length - 1; i >= 0; i--) {
      if (scrollY >= sections[i].element.offsetTop) {
        activeSection = sections[i];
        break;
      }
    }

    navLinks.forEach(link => link.classList.remove('active'));
    if (activeSection) {
      activeSection.link.classList.add('active');
    }
  }

  window.addEventListener('scroll', updateActiveSection, { passive: true });
  updateActiveSection();

  // ========================================================================
  // MOBILE NAVIGATION TOGGLE
  // ========================================================================
  const mobileMenuToggle = document.getElementById('mobile-menu-toggle');
  const navLinksContainer = document.getElementById('navLinks');
  
  if (mobileMenuToggle && navLinksContainer) {
    mobileMenuToggle.addEventListener('click', () => {
      const isExpanded = mobileMenuToggle.getAttribute('aria-expanded') === 'true';
      mobileMenuToggle.setAttribute('aria-expanded', !isExpanded);
      navLinksContainer.classList.toggle('nav-open');
    });

    const mobileNavLinks = navLinksContainer.querySelectorAll('.nav-link');
    mobileNavLinks.forEach(link => {
      link.addEventListener('click', () => {
        mobileMenuToggle.setAttribute('aria-expanded', 'false');
        navLinksContainer.classList.remove('nav-open');
      });
    });
  }

  // ========================================================================
  // LIGHTBOX
  // ========================================================================
  const lightbox = document.getElementById('lightbox');
  if (lightbox) {
    const lightboxImg = lightbox.querySelector('img');
    const lightboxClose = lightbox.querySelector('.lightbox-close');

    document.querySelectorAll('[data-lightbox]').forEach(img => {
      img.style.cursor = 'zoom-in';
      img.addEventListener('click', () => {
        lightboxImg.src = img.src;
        lightboxImg.alt = img.alt;
        lightbox.classList.add('active');
        lightbox.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
      });
    });

    function closeLightbox() {
      lightbox.classList.remove('active');
      lightbox.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    }

    lightboxClose.addEventListener('click', closeLightbox);
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && lightbox.classList.contains('active')) {
        closeLightbox();
      }
    });
  }

  // Hero intro now lives in motion.js (runs after the preloader).

  // ========================================================================
  // PROJECT CARD 3D TILT — Subtle perspective on hover (desktop only)
  // ========================================================================
  if (!isTouch && !prefersReducedMotion) {
    const projectCards = document.querySelectorAll('.project-card');
    
    projectCards.forEach(card => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        
        // Max rotation: 3 degrees
        const rotateX = ((y - centerY) / centerY) * -3;
        const rotateY = ((x - centerX) / centerX) * 3;
        
        card.style.transform = `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-4px)`;
        
        // Update pointer highlight position via CSS custom properties
        const percentX = ((x / rect.width) * 100);
        const percentY = ((y / rect.height) * 100);
        card.style.setProperty('--mouse-x', percentX + '%');
        card.style.setProperty('--mouse-y', percentY + '%');
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
        card.style.setProperty('--mouse-x', '50%');
        card.style.setProperty('--mouse-y', '50%');
      });
    });
  }

  // ========================================================================
  // CANVAS PARTICLE FIELD (hero background, desktop only)
  // ========================================================================
  if (!prefersReducedMotion && !isTouch) {
    const canvas = document.getElementById('hero-particles');
    if (canvas) {
      const ctx = canvas.getContext('2d');
      let particles = [];
      let mouseX = -1000, mouseY = -1000;
      const PARTICLE_COUNT = 50;
      const CONNECTION_DISTANCE = 120;
      const MOUSE_RADIUS = 150;

      function resizeCanvas() {
        const hero = document.getElementById('hero');
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = hero.offsetWidth * dpr;
        canvas.height = hero.offsetHeight * dpr;
        canvas.style.width = hero.offsetWidth + 'px';
        canvas.style.height = hero.offsetHeight + 'px';
        ctx.scale(dpr, dpr);
      }

      function createParticles() {
        particles = [];
        const hero = document.getElementById('hero');
        for (let i = 0; i < PARTICLE_COUNT; i++) {
          particles.push({
            x: Math.random() * hero.offsetWidth,
            y: Math.random() * hero.offsetHeight,
            vx: (Math.random() - 0.5) * 0.4,
            vy: (Math.random() - 0.5) * 0.4,
            radius: Math.random() * 2 + 1
          });
        }
      }

      function drawParticles() {
        const hero = document.getElementById('hero');
        const w = hero.offsetWidth;
        const h = hero.offsetHeight;
        ctx.clearRect(0, 0, w, h);

        particles.forEach((p, i) => {
          const dx = mouseX - p.x;
          const dy = mouseY - p.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < MOUSE_RADIUS) {
            const force = (MOUSE_RADIUS - dist) / MOUSE_RADIUS;
            p.vx -= (dx / dist) * force * 0.02;
            p.vy -= (dy / dist) * force * 0.02;
          }

          p.x += p.vx;
          p.y += p.vy;
          p.vx *= 0.999;
          p.vy *= 0.999;

          if (p.x < 0 || p.x > w) p.vx *= -1;
          if (p.y < 0 || p.y > h) p.vy *= -1;
          p.x = Math.max(0, Math.min(w, p.x));
          p.y = Math.max(0, Math.min(h, p.y));

          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(26, 29, 32, 0.15)';
          ctx.fill();

          for (let j = i + 1; j < particles.length; j++) {
            const p2 = particles[j];
            const lineDx = p.x - p2.x;
            const lineDy = p.y - p2.y;
            const lineDist = Math.sqrt(lineDx * lineDx + lineDy * lineDy);
            if (lineDist < CONNECTION_DISTANCE) {
              ctx.beginPath();
              ctx.moveTo(p.x, p.y);
              ctx.lineTo(p2.x, p2.y);
              ctx.strokeStyle = `rgba(26, 29, 32, ${0.08 * (1 - lineDist / CONNECTION_DISTANCE)})`;
              ctx.lineWidth = 0.5;
              ctx.stroke();
            }
          }
        });

        if (heroVisible) requestAnimationFrame(drawParticles);
        else particlesRunning = false;
      }

      // Pause the particle loop while the hero is off-screen
      let heroVisible = true, particlesRunning = true;
      new IntersectionObserver(([entry]) => {
        heroVisible = entry.isIntersecting;
        if (heroVisible && !particlesRunning) { particlesRunning = true; requestAnimationFrame(drawParticles); }
      }).observe(document.getElementById('hero'));

      const heroEl = document.getElementById('hero');
      heroEl.addEventListener('mousemove', (e) => {
        const rect = heroEl.getBoundingClientRect();
        mouseX = e.clientX - rect.left;
        mouseY = e.clientY - rect.top;
      });
      heroEl.addEventListener('mouseleave', () => {
        mouseX = -1000;
        mouseY = -1000;
      });

      resizeCanvas();
      createParticles();
      drawParticles();

      window.addEventListener('resize', () => {
        resizeCanvas();
        createParticles();
      });
    }
  }

  // ========================================================================
  // TEXT SCRAMBLE — For section labels/chips
  // ========================================================================
  if (!prefersReducedMotion) {
    const scrambleChars = '!<>-_\\/[]{}—=+*^?#@$%&~';
    
    class TextScramble {
      constructor(el) {
        this.el = el;
        this.chars = scrambleChars;
        this.frame = 0;
        this.queue = [];
        this.resolve = null;
      }
      
      setText(newText) {
        const oldText = this.el.textContent;
        const length = Math.max(oldText.length, newText.length);
        this.queue = [];
        for (let i = 0; i < length; i++) {
          const from = oldText[i] || '';
          const to = newText[i] || '';
          const start = Math.floor(Math.random() * 20);
          const end = start + Math.floor(Math.random() * 20);
          this.queue.push({ from, to, start, end });
        }
        cancelAnimationFrame(this.frameRequest);
        this.frame = 0;
        this.update();
      }
      
      update() {
        let output = '';
        let complete = 0;
        for (let i = 0; i < this.queue.length; i++) {
          let { from, to, start, end, char } = this.queue[i];
          if (this.frame >= end) {
            complete++;
            output += to;
          } else if (this.frame >= start) {
            if (!char || Math.random() < 0.28) {
              char = this.chars[Math.floor(Math.random() * this.chars.length)];
              this.queue[i].char = char;
            }
            output += char;
          } else {
            output += from;
          }
        }
        this.el.textContent = output;
        if (complete < this.queue.length) {
          this.frameRequest = requestAnimationFrame(() => this.update());
          this.frame++;
        }
      }
    }

    // Apply scramble to section chips on reveal
    const scrambleTargets = document.querySelectorAll('.brutal-chip');
    const scrambleObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const el = entry.target;
          const originalText = el.textContent;
          const scramble = new TextScramble(el);
          scramble.setText(originalText);
          scrambleObserver.unobserve(el);
        }
      });
    }, { threshold: 0.5 });

    scrambleTargets.forEach(el => scrambleObserver.observe(el));
  }

  // ========================================================================
  // COMMAND PALETTE — Quick navigation (Cmd+K / Ctrl+K)
  // ========================================================================
  const cmdOverlay = document.getElementById('command-palette-overlay');
  const cmdInput = document.getElementById('command-input');
  const cmdList = document.getElementById('command-list');
  
  if (cmdOverlay && cmdInput && cmdList) {
    const commands = [
      { label: 'About', key: 'A', action: () => scrollToSection('#about') },
      { label: 'Founder · Vovalyx', key: 'F', action: () => scrollToSection('#founder') },
      { label: 'Clients', key: 'K', action: () => scrollToSection('#clients') },
      { label: 'Solutions · Software We Built', key: 'S', action: () => scrollToSection('#solutions') },
      { label: 'Journey', key: 'J', action: () => scrollToSection('#journey') },
      { label: 'Terminal', key: '>', action: () => { scrollToSection('#terminal'); setTimeout(() => document.getElementById('shell-input')?.focus({ preventScroll: true }), 900); } },
      { label: 'Founder Story Page', key: 'P', action: () => { window.location.href = '/vovalyx'; } },
      { label: 'Toggle Dark Mode', key: 'D', action: () => window.setTheme && window.setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark') },
      { label: 'Skills', key: 'S', action: () => scrollToSection('#skills') },
      { label: 'Experience', key: 'E', action: () => scrollToSection('#experience') },
      { label: 'Projects', key: 'W', action: () => scrollToSection('#projects') },
      { label: 'Certifications', key: 'C', action: () => scrollToSection('#certifications') },
      { label: 'Contact', key: 'T', action: () => scrollToSection('#contact') },
      { label: 'Download Resume', key: 'R', action: () => window.open('assets/Bhavish_S_Resume.pdf', '_blank') },
      { label: 'Appreciation Letter', key: 'M', action: () => window.open('assets/MIT_Mysore_Appreciation_Letter.pdf', '_blank') },
      { label: 'GitHub', key: 'G', action: () => window.open('https://github.com/Bhavish-S', '_blank') },
      { label: 'LinkedIn', key: 'L', action: () => window.open('https://www.linkedin.com/in/bhavish-s-/', '_blank') },
      { label: 'Vovalyx', key: 'V', action: () => window.open('https://www.vovalyx.in/', '_blank') },
      { label: 'Email Me', key: '@', action: () => { window.location.href = 'mailto:bhavish@vovalyx.in'; } },
      { label: 'Security Lab', key: 'X', action: () => scrollToSection('#security-lab') },
      { label: 'Achievements', key: 'H', action: () => scrollToSection('#achievements') },
    ];

    let activeIndex = 0;
    let filteredCommands = [...commands];

    function scrollToSection(selector) {
      const el = document.querySelector(selector);
      if (!el) { window.location.href = '/' + selector; return; } // on a sub-page: go home
      if (window.portfolioScrollTo) { window.portfolioScrollTo(selector); return; }
      if (el) {
        const y = el.getBoundingClientRect().top + window.scrollY - 80;
        window.scrollTo({ top: y, behavior: 'smooth' });
      }
    }

    function renderCommands() {
      cmdList.innerHTML = '';
      filteredCommands.forEach((cmd, i) => {
        const li = document.createElement('li');
        li.innerHTML = `<span>${cmd.label}</span><span class="cmd-key">${cmd.key}</span>`;
        if (i === activeIndex) li.classList.add('active');
        li.addEventListener('click', () => {
          cmd.action();
          closeCommandPalette();
        });
        li.addEventListener('mouseenter', () => {
          activeIndex = i;
          renderCommands();
        });
        cmdList.appendChild(li);
      });
    }

    function openCommandPalette() {
      cmdOverlay.classList.add('active');
      cmdInput.value = '';
      activeIndex = 0;
      filteredCommands = [...commands];
      renderCommands();
      setTimeout(() => cmdInput.focus(), 50);
    }

    function closeCommandPalette() {
      cmdOverlay.classList.remove('active');
      cmdInput.blur();
    }

    // Keyboard shortcut
    document.addEventListener('keydown', (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        if (cmdOverlay.classList.contains('active')) {
          closeCommandPalette();
        } else {
          openCommandPalette();
        }
      }

      if (!cmdOverlay.classList.contains('active')) return;

      if (e.key === 'Escape') {
        closeCommandPalette();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        activeIndex = (activeIndex + 1) % filteredCommands.length;
        renderCommands();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        activeIndex = (activeIndex - 1 + filteredCommands.length) % filteredCommands.length;
        renderCommands();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (filteredCommands[activeIndex]) {
          filteredCommands[activeIndex].action();
          closeCommandPalette();
        }
      }
    });

    // Filter on input
    cmdInput.addEventListener('input', () => {
      const query = cmdInput.value.toLowerCase();
      filteredCommands = commands.filter(cmd => 
        cmd.label.toLowerCase().includes(query)
      );
      activeIndex = 0;
      renderCommands();
    });

    // Close on overlay click
    cmdOverlay.addEventListener('click', (e) => {
      if (e.target === cmdOverlay) closeCommandPalette();
    });

    renderCommands();
  }
});
