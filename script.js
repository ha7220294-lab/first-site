(function () {
  'use strict';

  var prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var isTouch = window.matchMedia('(hover: none)').matches;

  /* ===== NAVBAR SCROLL ===== */
  var nav = document.getElementById('mainNav');
  function handleNavScroll() {
    if (!nav) return;
    if (window.scrollY > 30) nav.classList.add('scrolled');
    else nav.classList.remove('scrolled');
  }
  window.addEventListener('scroll', handleNavScroll, { passive: true });
  handleNavScroll();

  /* ===== MOBILE MENU CLOSE ON LINK CLICK ===== */
  var collapseEl = document.getElementById('navMenu');
  document.querySelectorAll('.haidex-nav-links .nav-link, .haidex-cta').forEach(function (link) {
    link.addEventListener('click', function () {
      if (collapseEl && collapseEl.classList.contains('show')) {
        var bsCollapse = bootstrap.Collapse.getInstance(collapseEl) || new bootstrap.Collapse(collapseEl, { toggle: false });
        bsCollapse.hide();
      }
    });
  });

  /* ===== ACTIVE NAV TRACKING ===== */
  var sections = ['home', 'about', 'skills', 'projects', 'education', 'contact'];
  var navLinks = document.querySelectorAll('.haidex-nav-links .nav-link');

  function updateActiveNav() {
    var scrollPos = window.scrollY + 140;
    var current = 'home';
    sections.forEach(function (id) {
      var el = document.getElementById(id);
      if (el && el.offsetTop <= scrollPos) current = id;
    });
    navLinks.forEach(function (link) {
      var href = link.getAttribute('href').slice(1);
      link.classList.toggle('active', href === current);
    });
  }
  window.addEventListener('scroll', updateActiveNav, { passive: true });
  updateActiveNav();

  /* ===== SMOOTH SCROLL (native + offset) ===== */
  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener('click', function (e) {
      var href = link.getAttribute('href');
      if (!href || href === '#' || href.length < 2) return;
      var target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      var navH = nav ? nav.offsetHeight : 76;
      var top = target.getBoundingClientRect().top + window.pageYOffset - navH - 12;
      window.scrollTo({ top: top, behavior: 'smooth' });
    });
  });

  /* ===== RIPPLE ===== */
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('.ripple');
    if (!t) return;
    var rect = t.getBoundingClientRect();
    var size = Math.max(rect.width, rect.height);
    var circle = document.createElement('span');
    circle.className = 'ripple-circle';
    circle.style.width = circle.style.height = size + 'px';
    circle.style.left = (e.clientX - rect.left - size / 2) + 'px';
    circle.style.top = (e.clientY - rect.top - size / 2) + 'px';
    t.appendChild(circle);
    setTimeout(function () { circle.remove(); }, 700);
  });

  /* ===== SCROLL REVEAL ===== */
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !prefersReduced) {
    var revealObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(function (el) { revealObs.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('visible'); });
  }

  /* ===== SKILL CARD ANIMATION ===== */
  var skillCards = document.querySelectorAll('.skill-card');
  if ('IntersectionObserver' in window) {
    var skillObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          skillObs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.3 });
    skillCards.forEach(function (el) { skillObs.observe(el); });
  } else {
    skillCards.forEach(function (el) { el.classList.add('in-view'); });
  }

  /* ===== PROJECT FILTERS ===== */
  var filterBtns = document.querySelectorAll('.filter-btn');
  var projectItems = document.querySelectorAll('.project-item');
  var projectsEmpty = document.getElementById('projectsEmpty');

  filterBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      filterBtns.forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
      var filter = btn.dataset.filter;
      var visibleCount = 0;
      projectItems.forEach(function (item) {
        var match = filter === 'all' || item.dataset.category === filter;
        if (match) {
          item.classList.remove('hidden');
          item.style.opacity = '0';
          item.style.transform = 'translateY(12px)';
          requestAnimationFrame(function () {
            item.style.transition = 'opacity 0.4s, transform 0.4s';
            item.style.opacity = '1';
            item.style.transform = 'translateY(0)';
          });
          visibleCount++;
        } else {
          item.classList.add('hidden');
        }
      });
      if (projectsEmpty) projectsEmpty.hidden = visibleCount > 0;
    });
  });

  /* ===== CURSOR GLOW ===== */
  var cursorGlow = document.getElementById('cursorGlow');
  if (cursorGlow && !isTouch && !prefersReduced) {
    var tx = window.innerWidth / 2, ty = window.innerHeight / 2;
    var cx = tx, cy = ty;
    document.addEventListener('mousemove', function (e) { tx = e.clientX; ty = e.clientY; });
    (function tick() {
      cx += (tx - cx) * 0.15;
      cy += (ty - cy) * 0.15;
      cursorGlow.style.left = cx + 'px';
      cursorGlow.style.top = cy + 'px';
      requestAnimationFrame(tick);
    })();
  } else if (cursorGlow) {
    cursorGlow.style.display = 'none';
  }

  /* ===== PARTICLE CANVAS ===== */
  (function initParticles() {
    if (prefersReduced) return;
    var canvas = document.getElementById('particleCanvas');
    if (!canvas || !canvas.getContext) return;
    var ctx = canvas.getContext('2d');
    var particles = [], w, h;
    function resize() {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    }
    function make() {
      var count = Math.min(isTouch ? 25 : 60, Math.floor((w * h) / 30000));
      particles = [];
      for (var i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.2,
          vy: (Math.random() - 0.5) * 0.2,
          r: Math.random() * 1.4 + 0.4,
          a: Math.random() * 0.5 + 0.15
        });
      }
    }
    function draw() {
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < particles.length; i++) {
        var p = particles[i];
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(34, 211, 238, ' + p.a + ')';
        ctx.fill();
      }
      for (var a = 0; a < particles.length; a++) {
        for (var b = a + 1; b < particles.length; b++) {
          var dx = particles[a].x - particles[b].x;
          var dy = particles[a].y - particles[b].y;
          var d = Math.sqrt(dx * dx + dy * dy);
          if (d < 120) {
            ctx.beginPath();
            ctx.moveTo(particles[a].x, particles[a].y);
            ctx.lineTo(particles[b].x, particles[b].y);
            ctx.strokeStyle = 'rgba(168, 85, 247, ' + (0.08 * (1 - d / 120)) + ')';
            ctx.lineWidth = 0.6;
            ctx.stroke();
          }
        }
      }
      requestAnimationFrame(draw);
    }
    resize(); make(); draw();
    window.addEventListener('resize', function () { resize(); make(); });
  })();

  /* ===== TARGETING STAGE MOUSE RESPONSE ===== */
  (function initTarget() {
    if (isTouch || prefersReduced) return;
    var stage = document.getElementById('targetStage');
    if (!stage) return;
    stage.addEventListener('mousemove', function (e) {
      var r = stage.getBoundingClientRect();
      var x = ((e.clientX - r.left) / r.width - 0.5) * 20;
      var y = ((e.clientY - r.top) / r.height - 0.5) * 20;
      var rings = stage.querySelectorAll('.target-ring');
      rings.forEach(function (ring, i) {
        var mul = (i + 1) * 0.6;
        ring.style.transform = 'translate(' + (x * mul) + 'px,' + (y * mul) + 'px)';
      });
    });
    stage.addEventListener('mouseleave', function () {
      stage.querySelectorAll('.target-ring').forEach(function (ring) {
        ring.style.transform = '';
      });
    });
  })();

  /* ===== TYPEWRITER ===== */
  (function typewriter() {
    var el = document.getElementById('typewriter');
    if (!el || prefersReduced) return;
    var messages = [
      'INITIALIZING HAIDEX SYSTEM...',
      'LOADING CREATIVE MODULES...',
      'STATUS: READY TO BUILD.'
    ];
    var mIdx = 0, cIdx = 0, deleting = false;
    function step() {
      var current = messages[mIdx];
      if (!deleting) {
        el.textContent = current.slice(0, cIdx + 1);
        cIdx++;
        if (cIdx === current.length) {
          deleting = true;
          setTimeout(step, 2000);
          return;
        }
        setTimeout(step, 55);
      } else {
        el.textContent = current.slice(0, cIdx - 1);
        cIdx--;
        if (cIdx === 0) {
          deleting = false;
          mIdx = (mIdx + 1) % messages.length;
          setTimeout(step, 500);
          return;
        }
        setTimeout(step, 28);
      }
    }
    step();
  })();

  /* ===== CONTACT FORM ===== */
  var contactForm = document.getElementById('contactForm');
  var formNotice = document.getElementById('formNotice');

  function setErr(field, msg) {
    var g = field.closest('.form-group');
    if (!g) return;
    var err = g.querySelector('.field-error');
    if (msg) { g.classList.add('invalid'); if (err) err.textContent = msg; }
    else { g.classList.remove('invalid'); if (err) err.textContent = ''; }
  }
  function validEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); }

  if (contactForm) {
    contactForm.querySelectorAll('input, textarea').forEach(function (f) {
      f.addEventListener('input', function () { setErr(f, ''); });
    });

    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = document.getElementById('cfName');
      var email = document.getElementById('cfEmail');
      var subject = document.getElementById('cfSubject');
      var message = document.getElementById('cfMessage');
      var ok = true;

      if (!name.value.trim()) { setErr(name, 'Name is required.'); ok = false; }
      else if (name.value.trim().length < 2) { setErr(name, 'Name is too short.'); ok = false; }
      else setErr(name, '');

      if (!email.value.trim()) { setErr(email, 'Email is required.'); ok = false; }
      else if (!validEmail(email.value.trim())) { setErr(email, 'Enter a valid email.'); ok = false; }
      else setErr(email, '');

      if (!subject.value.trim()) { setErr(subject, 'Subject is required.'); ok = false; }
      else setErr(subject, '');

      if (!message.value.trim()) { setErr(message, 'Message is required.'); ok = false; }
      else if (message.value.trim().length < 10) { setErr(message, 'Message is too short.'); ok = false; }
      else setErr(message, '');

      if (!ok) return;

      if (formNotice) {
        formNotice.className = 'form-notice info';
        formNotice.hidden = false;
        formNotice.textContent = 'Frontend-only demo. No backend is connected — messages are not delivered. To enable sending, connect a backend service or configure a mailto: address.';
      }
      contactForm.reset();
    });
  }

  /* ===== CV BUTTON ===== */
  var cvBtn = document.getElementById('cvBtn');
  if (cvBtn) {
    cvBtn.addEventListener('click', function () {
      if (cvBtn.dataset.configured === 'true') return;
      if (formNotice) {
        formNotice.className = 'form-notice info';
        formNotice.hidden = false;
        formNotice.textContent = 'CV download not configured yet. Add a CV file and set data-configured="true" plus a real download link.';
      }
      var contact = document.getElementById('contact');
      if (contact) contact.scrollIntoView({ behavior: 'smooth' });
    });
  }

  /* ===== BACK TO TOP + YEAR + CLOCK ===== */
  var backTop = document.getElementById('backToTop');
  if (backTop) {
    backTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  var clockEl = document.getElementById('clock');
  if (clockEl && !prefersReduced) {
    function tickClock() {
      var d = new Date();
      var pad = function (n) { return String(n).padStart(2, '0'); };
      clockEl.textContent = pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds());
    }
    tickClock();
    setInterval(tickClock, 1000);
  }

})();