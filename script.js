/* ============================================================
   Mahesh Digital — script.js
   Handles: loader, navbar, hero slider, reveal animations,
   counters, gallery filter, lightbox, contact form
   ============================================================ */

(function () {
  'use strict';

  /* ─── LOADER ─── */
  window.addEventListener('load', () => {
    const loader = document.getElementById('loader');
    setTimeout(() => loader.classList.add('hidden'), 800);
  });

  /* ─── NAVBAR ─── */
  const navbar    = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.getElementById('navLinks');

  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 60);
    updateActiveLink();
  });

  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('open');
    navLinks.classList.toggle('open');
  });

  // Close mobile menu when a link is clicked
  navLinks.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('open');
      navLinks.classList.remove('open');
    });
  });

  /* ─── ACTIVE NAV LINK ─── */
  function updateActiveLink() {
    const sections = document.querySelectorAll('section[id]');
    const scrollY  = window.scrollY + 100;
    let found = false;

    sections.forEach(sec => {
      if (!found && scrollY >= sec.offsetTop && scrollY < sec.offsetTop + sec.offsetHeight) {
        document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
        const match = document.querySelector(`.nav-link[href="#${sec.id}"]`);
        if (match) { match.classList.add('active'); found = true; }
      }
    });
  }

  /* ─── HERO SLIDER ─── */
  const slides     = document.querySelectorAll('.slide');
  const dotsWrap   = document.getElementById('sliderDots');
  let   current    = 0;
  let   slideTimer = null;

  // Build dots
  slides.forEach((_, i) => {
    const dot = document.createElement('button');
    dot.className = 'slider-dot' + (i === 0 ? ' active' : '');
    dot.setAttribute('aria-label', `Slide ${i + 1}`);
    dot.addEventListener('click', () => goToSlide(i));
    dotsWrap.appendChild(dot);
  });

  function goToSlide(index) {
    slides[current].classList.remove('active');
    dotsWrap.children[current].classList.remove('active');
    current = index;
    slides[current].classList.add('active');
    dotsWrap.children[current].classList.add('active');
  }

  function nextSlide() {
    goToSlide((current + 1) % slides.length);
  }

  function startSlider() {
    slideTimer = setInterval(nextSlide, 5000);
  }

  startSlider();

  /* ─── SCROLL REVEAL ─── */
  const revealEls = document.querySelectorAll('.reveal');

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const delay = parseInt(entry.target.dataset.delay) || 0;
          setTimeout(() => entry.target.classList.add('visible'), delay);
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  revealEls.forEach(el => revealObserver.observe(el));

  /* ─── ANIMATED COUNTERS ─── */
  const counters     = document.querySelectorAll('.counter');
  let   countersRun  = false;

  function runCounters() {
    if (countersRun) return;
    const statsEl = document.querySelector('.hero-stats');
    if (!statsEl) return;
    const rect = statsEl.getBoundingClientRect();
    if (rect.top < window.innerHeight - 50) {
      countersRun = true;
      counters.forEach(counter => {
        const target  = parseInt(counter.dataset.target);
        const duration = 1800;
        const step     = target / (duration / 16);
        let   current  = 0;

        const timer = setInterval(() => {
          current += step;
          if (current >= target) { current = target; clearInterval(timer); }
          counter.textContent = Math.floor(current).toLocaleString();
        }, 16);
      });
    }
  }

  window.addEventListener('scroll', runCounters);
  // Also try on load (in case hero is already in view)
  setTimeout(runCounters, 1200);

  /* ─── GALLERY FILTER ─── */
  const filterBtns  = document.querySelectorAll('.filter-btn');
  const galleryItems = document.querySelectorAll('.gallery-item');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.filter;

      galleryItems.forEach(item => {
        if (filter === 'all' || item.dataset.category === filter) {
          item.classList.remove('hidden');
          item.style.animation = 'fadeUp 0.5s ease forwards';
        } else {
          item.classList.add('hidden');
        }
      });
    });
  });

  /* ─── LIGHTBOX ─── */
  const lightbox     = document.getElementById('lightbox');
  const lightboxImg  = document.getElementById('lightboxImg');
  const lightboxClose = document.getElementById('lightboxClose');
  const lbPrev       = document.getElementById('lbPrev');
  const lbNext       = document.getElementById('lbNext');

  let   lbImages     = [];
  let   lbIndex      = 0;

  function buildLightboxImages() {
    lbImages = [];
    document.querySelectorAll('.gallery-item:not(.hidden) img').forEach(img => {
      lbImages.push({ src: img.src, alt: img.alt });
    });
  }

  function openLightbox(index) {
    buildLightboxImages();
    lbIndex = index;
    lightboxImg.src = lbImages[lbIndex].src;
    lightboxImg.alt = lbImages[lbIndex].alt;
    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    lightbox.classList.remove('open');
    document.body.style.overflow = '';
  }

  galleryItems.forEach((item, i) => {
    item.addEventListener('click', () => {
      const visibleItems = Array.from(document.querySelectorAll('.gallery-item:not(.hidden)'));
      openLightbox(visibleItems.indexOf(item));
    });
  });

  lightboxClose.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', e => { if (e.target === lightbox) closeLightbox(); });

  lbPrev.addEventListener('click', () => {
    lbIndex = (lbIndex - 1 + lbImages.length) % lbImages.length;
    lightboxImg.src = lbImages[lbIndex].src;
  });

  lbNext.addEventListener('click', () => {
    lbIndex = (lbIndex + 1) % lbImages.length;
    lightboxImg.src = lbImages[lbIndex].src;
  });

  document.addEventListener('keydown', e => {
    if (!lightbox.classList.contains('open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') lbPrev.click();
    if (e.key === 'ArrowRight') lbNext.click();
  });

  /* ─── CONTACT FORM ─── */
  const contactForm = document.getElementById('contactForm');
  const formSuccess = document.getElementById('formSuccess');

  if (contactForm) {
    contactForm.addEventListener('submit', e => {
      e.preventDefault();

      const name  = document.getElementById('fname').value.trim();
      const phone = document.getElementById('fphone').value.trim();

      if (!name || !phone) {
        shakeForm();
        return;
      }

      // Simulate async send
      const submitBtn = contactForm.querySelector('.full-btn');
      submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending…';
      submitBtn.disabled = true;

      setTimeout(() => {
        contactForm.reset();
        submitBtn.innerHTML = '<i class="fas fa-paper-plane"></i> Send Enquiry';
        submitBtn.disabled = false;
        formSuccess.classList.add('show');
        setTimeout(() => formSuccess.classList.remove('show'), 5000);
      }, 1400);
    });
  }

  function shakeForm() {
    contactForm.style.animation = 'shake 0.4s ease';
    contactForm.addEventListener('animationend', () => contactForm.style.animation = '', { once: true });
  }

  /* ─── SMOOTH SCROLL for anchor links ─── */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', e => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  /* ─── CURSOR GLOW on service cards ─── */
  document.querySelectorAll('.service-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect  = card.getBoundingClientRect();
      const glow  = card.querySelector('.service-glow');
      const x     = e.clientX - rect.left - 75;
      const y     = e.clientY - rect.top  - 75;
      glow.style.left = x + 'px';
      glow.style.top  = y + 'px';
    });
  });

  /* ─── KEYFRAME injection for shake ─── */
  const shakeKF = document.createElement('style');
  shakeKF.textContent = `
    @keyframes shake {
      0%,100%{transform:translateX(0)}
      20%{transform:translateX(-8px)}
      40%{transform:translateX(8px)}
      60%{transform:translateX(-6px)}
      80%{transform:translateX(6px)}
    }
  `;
  document.head.appendChild(shakeKF);

  /* ─── Parallax subtle on hero ─── */
  const heroContent = document.querySelector('.hero-content');
  window.addEventListener('scroll', () => {
    if (heroContent && window.scrollY < window.innerHeight) {
      heroContent.style.transform = `translateY(${window.scrollY * 0.15}px)`;
    }
  });

})();
