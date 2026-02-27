/* ========================================================
   KAUSHIK KOSHTI - PORTFOLIO JAVASCRIPT
   Features: Scroll animations, skill bars, mobile nav,
             scroll-to-top, counter animation, particles,
             contact form, active nav highlight
   ======================================================== */

'use strict';

/* ---- DOM Ready ---- */
document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initMobileNav();
  initScrollAnimations();
  initSkillBars();
  initCounterAnimation();
  initHeroECG();
  initScrollTop();
  initContactForm();
  initSmoothScroll();
});

/* ========================================================
   1. NAVBAR — shrink on scroll, highlight active link
   ======================================================== */
function initNavbar() {
  const navbar = document.getElementById('navbar');
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('section[id]');

  function onScroll() {
    /* Add 'scrolled' class when page is scrolled */
    if (window.scrollY > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }

    /* Highlight nav link corresponding to current section */
    let currentSection = '';
    sections.forEach(section => {
      const sectionTop = section.offsetTop - 100;
      if (window.scrollY >= sectionTop) {
        currentSection = section.getAttribute('id');
      }
    });

    navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${currentSection}`) {
        link.classList.add('active');
      }
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // run once on load
}

/* ========================================================
   2. MOBILE NAVIGATION — hamburger toggle
   ======================================================== */
function initMobileNav() {
  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.getElementById('navLinks');
  const allLinks  = navLinks.querySelectorAll('a');

  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('open');
    navLinks.classList.toggle('open');
    /* Toggle aria for accessibility */
    const isOpen = navLinks.classList.contains('open');
    hamburger.setAttribute('aria-expanded', isOpen);
  });

  /* Close nav when a link is clicked */
  allLinks.forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('open');
      navLinks.classList.remove('open');
      hamburger.setAttribute('aria-expanded', false);
    });
  });

  /* Close nav when clicking outside */
  document.addEventListener('click', (e) => {
    if (!hamburger.contains(e.target) && !navLinks.contains(e.target)) {
      hamburger.classList.remove('open');
      navLinks.classList.remove('open');
    }
  });
}

/* ========================================================
   3. SCROLL ANIMATIONS — reveal elements on scroll
   ======================================================== */
function initScrollAnimations() {
  const animatedEls = document.querySelectorAll(
    '.animate-fade-up, .animate-slide-left, .animate-slide-right'
  );

  /* Skip hero children — they use CSS keyframe animation */
  const heroEl = document.querySelector('.hero');

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          /* Unobserve after animation fires (performance) */
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.12,
      rootMargin: '0px 0px -60px 0px'
    }
  );

  animatedEls.forEach(el => {
    /* Don't re-observe hero elements (already animated via CSS) */
    if (!heroEl.contains(el)) {
      observer.observe(el);
    }
  });
}

/* ========================================================
   4. ANIMATED SKILL BARS — trigger when section is visible
   ======================================================== */
function initSkillBars() {
  const skillBars = document.querySelectorAll('.skill-progress');

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const bar = entry.target;
          const targetWidth = bar.getAttribute('data-width');
          /* Small delay for visual polish */
          setTimeout(() => {
            bar.style.width = targetWidth + '%';
          }, 200);
          observer.unobserve(bar);
        }
      });
    },
    { threshold: 0.3 }
  );

  skillBars.forEach(bar => observer.observe(bar));
}

/* ========================================================
   5. COUNTER ANIMATION — animate stat numbers
   ======================================================== */
function initCounterAnimation() {
  const counters = document.querySelectorAll('.stat-number[data-target]');

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 }
  );

  counters.forEach(counter => observer.observe(counter));
}

function animateCounter(el) {
  const target   = parseInt(el.getAttribute('data-target'), 10);
  const duration = 1500; // ms
  const step     = target / (duration / 16); // 60fps
  let current    = 0;

  const timer = setInterval(() => {
    current += step;
    if (current >= target) {
      el.textContent = target + '+';
      clearInterval(timer);
    } else {
      el.textContent = Math.floor(current);
    }
  }, 16);
}

/* ========================================================
   6. HERO ECG ANIMATION
   Draws a real PQRST cardiac waveform on a canvas element
   positioned at the bottom of the hero section.
   Two render passes: wide glow + sharp bright line on top.
   A glowing cyan dot acts as the "live cursor".
   ======================================================== */
function initHeroECG() {
  const canvas = document.getElementById('ecgCanvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let W, H;

  /* Fit canvas to its CSS-rendered size */
  function resize() {
    W = canvas.width  = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
  }
  resize();
  window.addEventListener('resize', debounce(resize, 200));

  /* ── ecgY(t) ───────────────────────────────────────────
     Returns a normalised y-displacement for cycle position
     t ∈ [0,1).  Negative = upward (spike), Positive = down.
     Models a real PQRST complex:
       P  wave  — small smooth atrial depolarisation bump
       QRS      — sharp ventricular spike (the classic peak)
       T  wave  — smooth repolarisation bump
  ─────────────────────────────────────────────────────── */
  function ecgY(t) {
    t = t - Math.floor(t); // wrap to 0–1

    /* P wave: gentle dome */
    if (t >= 0.10 && t < 0.22)
      return -0.18 * Math.sin(((t - 0.10) / 0.12) * Math.PI);

    /* Q: tiny dip just before R */
    if (t >= 0.26 && t < 0.28)
      return  0.08 * Math.sin(((t - 0.26) / 0.02) * Math.PI);

    /* R: dramatic sharp spike up */
    if (t >= 0.28 && t < 0.34)
      return -1.00 * Math.sin(((t - 0.28) / 0.06) * Math.PI);

    /* S: brief dip below baseline */
    if (t >= 0.34 && t < 0.38)
      return  0.22 * Math.sin(((t - 0.34) / 0.04) * Math.PI);

    /* T wave: smooth rounded recovery */
    if (t >= 0.42 && t < 0.56)
      return -0.28 * Math.sin(((t - 0.42) / 0.14) * Math.PI);

    return 0; /* flat baseline */
  }

  const CYCLE_PX = 460;  /* pixels per complete heartbeat */
  const SPEED    = 1.4;  /* pixels moved per animation frame */
  let   offset   = 0;

  function draw() {
    ctx.clearRect(0, 0, W, H);
    offset = (offset + SPEED) % CYCLE_PX;

    const amp     = H * 0.40; /* waveform amplitude */
    const centerY = H * 0.52; /* vertical centre of the waveform */

    /* Horizontal fade gradient — fades at both edges */
    const grad = ctx.createLinearGradient(0, 0, W, 0);
    grad.addColorStop(0.00, 'rgba(0,229,255,0.00)');
    grad.addColorStop(0.07, 'rgba(0,229,255,0.90)');
    grad.addColorStop(0.88, 'rgba(0,229,255,0.90)');
    grad.addColorStop(1.00, 'rgba(0,229,255,0.00)');

    /* ── Pass 1: Wide soft glow ── */
    ctx.beginPath();
    ctx.lineWidth   = 6;
    ctx.strokeStyle = grad;
    ctx.shadowBlur  = 20;
    ctx.shadowColor = 'rgba(0,184,217,0.75)';
    ctx.lineJoin    = 'round';
    ctx.lineCap     = 'round';

    for (let x = 0; x <= W; x += 2) {
      const y = centerY + ecgY((x + offset) / CYCLE_PX) * amp;
      x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();

    /* ── Pass 2: Sharp bright centre line ── */
    ctx.beginPath();
    ctx.lineWidth   = 1.8;
    ctx.strokeStyle = 'rgba(200,248,255,0.88)';
    ctx.shadowBlur  = 5;
    ctx.shadowColor = '#ffffff';

    for (let x = 0; x <= W; x += 2) {
      const y = centerY + ecgY((x + offset) / CYCLE_PX) * amp;
      x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();

    /* ── Live cursor dot at 80% across the canvas ── */
    const cx = W * 0.80;
    const cy = centerY + ecgY((cx + offset) / CYCLE_PX) * amp;

    /* Outer glow ring */
    ctx.beginPath();
    ctx.arc(cx, cy, 10, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(0,229,255,0.25)';
    ctx.lineWidth   = 1.5;
    ctx.shadowBlur  = 0;
    ctx.stroke();

    /* Solid filled dot */
    ctx.beginPath();
    ctx.arc(cx, cy, 4.5, 0, Math.PI * 2);
    ctx.fillStyle   = '#00e5ff';
    ctx.shadowBlur  = 22;
    ctx.shadowColor = '#00e5ff';
    ctx.fill();

    requestAnimationFrame(draw);
  }

  draw();
}

/* ========================================================
   7. SCROLL TO TOP BUTTON
   ======================================================== */
function initScrollTop() {
  const btn = document.getElementById('scrollTop');
  if (!btn) return;

  window.addEventListener('scroll', () => {
    if (window.scrollY > 400) {
      btn.classList.add('visible');
    } else {
      btn.classList.remove('visible');
    }
  }, { passive: true });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/* ========================================================
   8. CONTACT FORM — basic validation + feedback
   ======================================================== */
function initContactForm() {
  const form     = document.getElementById('contactForm');
  const feedback = document.getElementById('formFeedback');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const name    = form.name.value.trim();
    const email   = form.email.value.trim();
    const subject = form.subject.value.trim();
    const message = form.message.value.trim();

    /* Basic validation */
    if (!name || !email || !subject || !message) {
      showFeedback(feedback, 'Please fill in all fields.', 'error');
      return;
    }

    if (!isValidEmail(email)) {
      showFeedback(feedback, 'Please enter a valid email address.', 'error');
      return;
    }

    /* Simulate form submission (replace with actual API call) */
    const submitBtn = form.querySelector('.btn-submit');
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
    submitBtn.disabled = true;

    setTimeout(() => {
      showFeedback(
        feedback,
        '✓ Message sent successfully! I will get back to you soon.',
        'success'
      );
      form.reset();
      submitBtn.innerHTML = '<i class="fas fa-paper-plane"></i> <span>Send Message</span>';
      submitBtn.disabled = false;

      /* Clear feedback after 5 seconds */
      setTimeout(() => { feedback.textContent = ''; feedback.className = 'form-feedback'; }, 5000);
    }, 1500);
  });
}

function showFeedback(el, message, type) {
  el.textContent = message;
  el.className   = `form-feedback ${type}`;
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/* ========================================================
   9. SMOOTH SCROLL — for all anchor links
   ======================================================== */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const href = anchor.getAttribute('href');
      if (href === '#') return;

      const target = document.querySelector(href);
      if (!target) return;

      e.preventDefault();
      const navHeight = parseInt(
        getComputedStyle(document.documentElement).getPropertyValue('--nav-height'),
        10
      ) || 70;

      const targetY = target.getBoundingClientRect().top + window.scrollY - navHeight;
      window.scrollTo({ top: targetY, behavior: 'smooth' });
    });
  });
}

/* ========================================================
   10. UTILITY — Debounce (for resize events if needed)
   ======================================================== */
function debounce(fn, wait) {
  let t;
  return function (...args) {
    clearTimeout(t);
    t = setTimeout(() => fn.apply(this, args), wait);
  };
}
