/* ==========================================
   MAIN.JS — SIDDU VINAY KUMAR PORTFOLIO
   ========================================== */

'use strict';

// ===========================
// 1. GSAP PLUGINS REGISTER
// ===========================
gsap.registerPlugin(ScrollTrigger, TextPlugin);

// ===========================
// 2. LOADER ANIMATION
// ===========================
(function initLoader() {
  const loader = document.getElementById('loader');
  const loaderBar = document.getElementById('loaderBar');
  const loaderPercent = document.getElementById('loaderPercent');
  const canvas = document.getElementById('loaderCanvas');
  const ctx = canvas.getContext('2d');

  document.body.classList.add('loading');

  // Resize canvas
  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  // 3D Rotating Wireframe Cube
  const cube = {
    size: Math.min(window.innerWidth, window.innerHeight) * 0.12,
    rotX: 0, rotY: 0, rotZ: 0,
    vertices: [],
    edges: []
  };

  function buildCube(s) {
    cube.vertices = [
      [-s, -s, -s], [s, -s, -s], [s, s, -s], [-s, s, -s],
      [-s, -s,  s], [s, -s,  s], [s, s,  s], [-s, s,  s]
    ];
    cube.edges = [
      [0,1],[1,2],[2,3],[3,0], // back
      [4,5],[5,6],[6,7],[7,4], // front
      [0,4],[1,5],[2,6],[3,7]  // sides
    ];
  }

  buildCube(cube.size);

  function rotateX(v, a) {
    const [x, y, z] = v;
    return [x, y * Math.cos(a) - z * Math.sin(a), y * Math.sin(a) + z * Math.cos(a)];
  }
  function rotateY(v, a) {
    const [x, y, z] = v;
    return [x * Math.cos(a) + z * Math.sin(a), y, -x * Math.sin(a) + z * Math.cos(a)];
  }
  function rotateZ(v, a) {
    const [x, y, z] = v;
    return [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a), z];
  }

  function project(v) {
    const fov = 400;
    const z = v[2] + 600;
    return [
      canvas.width / 2 + (v[0] * fov) / z,
      canvas.height / 2 + (v[1] * fov) / z
    ];
  }

  let animFrameId;
  let loadPct = 0;

  function drawCube() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    cube.rotX += 0.008;
    cube.rotY += 0.012;
    cube.rotZ += 0.004;

    const projected = cube.vertices.map(v => {
      let r = rotateX(v, cube.rotX);
      r = rotateY(r, cube.rotY);
      r = rotateZ(r, cube.rotZ);
      return project(r);
    });

    // Draw edges
    cube.edges.forEach(([a, b]) => {
      ctx.beginPath();
      ctx.moveTo(projected[a][0], projected[a][1]);
      ctx.lineTo(projected[b][0], projected[b][1]);
      ctx.strokeStyle = `rgba(0, 212, 255, ${0.4 + 0.3 * Math.sin(Date.now() / 800)})`;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    });

    // Draw vertices
    projected.forEach(([px, py]) => {
      ctx.beginPath();
      ctx.arc(px, py, 3, 0, Math.PI * 2);
      ctx.fillStyle = '#00d4ff';
      ctx.shadowColor = '#00d4ff';
      ctx.shadowBlur = 10;
      ctx.fill();
      ctx.shadowBlur = 0;
    });

    // Glow center
    const grad = ctx.createRadialGradient(
      canvas.width / 2, canvas.height / 2, 0,
      canvas.width / 2, canvas.height / 2, cube.size * 2
    );
    grad.addColorStop(0, 'rgba(0, 212, 255, 0.06)');
    grad.addColorStop(1, 'transparent');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    animFrameId = requestAnimationFrame(drawCube);
  }

  drawCube();

  // Load percentage increment
  const loadInterval = setInterval(() => {
    loadPct += Math.random() * 4 + 1;
    if (loadPct >= 100) {
      loadPct = 100;
      clearInterval(loadInterval);
    }
    loaderBar.style.width = loadPct + '%';
    loaderPercent.textContent = Math.floor(loadPct) + '%';

    if (loadPct >= 100) {
      setTimeout(() => {
        cancelAnimationFrame(animFrameId);
        gsap.to(loader, {
          opacity: 0,
          duration: 0.8,
          ease: 'power2.inOut',
          onComplete: () => {
            loader.style.display = 'none';
            document.body.classList.remove('loading');
            initPortfolio();
          }
        });
      }, 400);
    }
  }, 40);
})();

// ===========================
// 3. CUSTOM CURSOR
// ===========================
function initCursor() {
  const cursor = document.getElementById('cursor');
  const dot = document.getElementById('cursorDot');
  let mx = -100, my = -100;
  let cx = -100, cy = -100;

  window.addEventListener('mousemove', e => {
    mx = e.clientX;
    my = e.clientY;
    dot.style.left = mx + 'px';
    dot.style.top = my + 'px';
  });

  function followCursor() {
    cx += (mx - cx) * 0.1;
    cy += (my - cy) * 0.1;
    cursor.style.left = cx + 'px';
    cursor.style.top = cy + 'px';
    requestAnimationFrame(followCursor);
  }
  followCursor();

  document.querySelectorAll('a, button, .project-card, .glass-card, .social-icon').forEach(el => {
    el.addEventListener('mouseenter', () => cursor.classList.add('hovering'));
    el.addEventListener('mouseleave', () => cursor.classList.remove('hovering'));
  });
}

// ===========================
// 4. NAVBAR
// ===========================
function initNavbar() {
  const navbar = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('navLinks');
  const links = document.querySelectorAll('.nav-link');

  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 50);
    updateActiveLink();
  });

  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('active');
    navLinks.classList.toggle('open');
  });

  navLinks.addEventListener('click', e => {
    if (e.target.classList.contains('nav-link')) {
      hamburger.classList.remove('active');
      navLinks.classList.remove('open');
    }
  });

  function updateActiveLink() {
    const sections = document.querySelectorAll('section[id]');
    const scrollY = window.scrollY + 150;
    sections.forEach(sec => {
      const top = sec.offsetTop;
      const height = sec.offsetHeight;
      const id = sec.getAttribute('id');
      if (scrollY >= top && scrollY < top + height) {
        links.forEach(l => l.classList.remove('active'));
        const active = document.querySelector(`.nav-link[href="#${id}"]`);
        if (active) active.classList.add('active');
      }
    });
  }
}

// ===========================
// 5. HERO CANVAS — PARTICLES
// ===========================
function initHeroCanvas() {
  const canvas = document.getElementById('heroCanvas');
  const ctx = canvas.getContext('2d');
  let w, h, particles = [];

  function resize() {
    w = canvas.width = canvas.offsetWidth;
    h = canvas.height = canvas.offsetHeight;
  }

  class Particle {
    constructor() { this.reset(); }
    reset() {
      this.x = Math.random() * w;
      this.y = Math.random() * h;
      this.size = Math.random() * 1.5 + 0.3;
      this.vx = (Math.random() - 0.5) * 0.4;
      this.vy = (Math.random() - 0.5) * 0.4;
      this.alpha = Math.random() * 0.5 + 0.1;
      this.color = Math.random() > 0.7 ? '#7c3aed' : '#00d4ff';
    }
    update() {
      this.x += this.vx;
      this.y += this.vy;
      if (this.x < 0 || this.x > w || this.y < 0 || this.y > h) this.reset();
    }
    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = this.color;
      ctx.globalAlpha = this.alpha;
      ctx.shadowColor = this.color;
      ctx.shadowBlur = 6;
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.shadowBlur = 0;
    }
  }

  function initParticles() {
    const count = Math.min(Math.floor((w * h) / 8000), 150);
    particles = Array.from({ length: count }, () => new Particle());
  }

  function connectParticles() {
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 120) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(0, 212, 255, ${(1 - dist / 120) * 0.08})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    }
  }

  function loop() {
    ctx.clearRect(0, 0, w, h);
    particles.forEach(p => { p.update(); p.draw(); });
    connectParticles();
    requestAnimationFrame(loop);
  }

  resize();
  initParticles();
  loop();

  window.addEventListener('resize', () => {
    resize();
    initParticles();
  });
}

// ===========================
// 6. TYPED ROLE ANIMATION
// ===========================
function initTyped() {
  const el = document.getElementById('typedRole');
  const roles = [
    'Java Full Stack Developer',
    'Spring Boot Expert',
    'REST API Builder',
    'Problem Solver'
  ];
  let roleIdx = 0, charIdx = 0, deleting = false;

  function type() {
    const current = roles[roleIdx];
    if (!deleting) {
      el.textContent = current.slice(0, charIdx + 1);
      charIdx++;
      if (charIdx === current.length) {
        deleting = true;
        setTimeout(type, 1800);
        return;
      }
    } else {
      el.textContent = current.slice(0, charIdx - 1);
      charIdx--;
      if (charIdx === 0) {
        deleting = false;
        roleIdx = (roleIdx + 1) % roles.length;
      }
    }
    setTimeout(type, deleting ? 60 : 90);
  }
  type();
}

// ===========================
// 7. SCROLL REVEAL
// ===========================
function initScrollReveal() {
  const revealEls = document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right');
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -50px 0px' });

  revealEls.forEach(el => obs.observe(el));
}

// ===========================
// 8. STAT COUNTER ANIMATION
// ===========================
function initCounters() {
  const counters = document.querySelectorAll('.stat-number');
  const obs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const target = parseInt(el.dataset.count, 10);
        const suffix = el.dataset.suffix || '';
        let current = 0;
        const step = target / 60;
        const interval = setInterval(() => {
          current += step;
          if (current >= target) {
            current = target;
            clearInterval(interval);
          }
          el.textContent = Math.floor(current) + suffix;
        }, 20);
        obs.unobserve(el);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(c => obs.observe(c));
}

// ===========================
// 9. SKILL BARS ANIMATION
// ===========================
function initSkillBars() {
  const fills = document.querySelectorAll('.skill-fill');
  const obs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const width = el.dataset.width;
        setTimeout(() => { el.style.width = width + '%'; }, 200);
        obs.unobserve(el);
      }
    });
  }, { threshold: 0.3 });

  fills.forEach(f => obs.observe(f));
}

// ===========================
// 10. GSAP SCROLL ANIMATIONS
// ===========================
function initGSAP() {
  // Hero entrance
  gsap.from('.hero-greeting', { opacity: 0, y: 30, duration: 0.8, delay: 0.2, ease: 'power3.out' });
  gsap.from('.hero-name', { opacity: 0, y: 40, duration: 0.8, delay: 0.4, ease: 'power3.out' });
  gsap.from('.hero-role-wrap', { opacity: 0, y: 30, duration: 0.8, delay: 0.6, ease: 'power3.out' });
  gsap.from('.hero-bio', { opacity: 0, y: 30, duration: 0.8, delay: 0.8, ease: 'power3.out' });
  gsap.from('.hero-btns', { opacity: 0, y: 30, duration: 0.8, delay: 1.0, ease: 'power3.out' });
  gsap.from('.hero-socials', { opacity: 0, y: 30, duration: 0.8, delay: 1.1, ease: 'power3.out' });
  gsap.from('.profile-container', { opacity: 0, scale: 0.8, duration: 1, delay: 0.3, ease: 'back.out(1.4)' });

  // Section headers
  document.querySelectorAll('.section-header').forEach(el => {
    gsap.from(el, {
      scrollTrigger: { trigger: el, start: 'top 85%' },
      opacity: 0, y: 40, duration: 0.8, ease: 'power3.out'
    });
  });

  // Project cards stagger
  gsap.from('.project-card', {
    scrollTrigger: { trigger: '.projects-grid', start: 'top 80%' },
    opacity: 0, y: 50, stagger: 0.15, duration: 0.7, ease: 'power3.out'
  });

  // Skills stagger
  gsap.from('.skill-category', {
    scrollTrigger: { trigger: '.skills-grid', start: 'top 80%' },
    opacity: 0, y: 40, stagger: 0.1, duration: 0.7, ease: 'power3.out'
  });

  // 3D card tilt on hover
  document.querySelectorAll('.project-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const rx = (e.clientY - cy) / rect.height * -15;
      const ry = (e.clientX - cx) / rect.width * 15;
      gsap.to(card, { rotateX: rx, rotateY: ry, duration: 0.3, ease: 'power2.out', transformPerspective: 800 });
    });
    card.addEventListener('mouseleave', () => {
      gsap.to(card, { rotateX: 0, rotateY: 0, duration: 0.5, ease: 'elastic.out(1, 0.5)' });
    });
  });

  // Smooth parallax on hero
  gsap.to('.hero-content', {
    scrollTrigger: { trigger: '.hero', scrub: true },
    y: 80, opacity: 0.6
  });
}

// ===========================
// 11. CONTACT FORM
// ===========================
function initContactForm() {
  const form = document.getElementById('contactForm');
  const success = document.getElementById('formSuccess');

  if (form) {
    form.addEventListener('submit', e => {
      e.preventDefault();
      const btn = form.querySelector('.submit-btn');
      btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
      btn.disabled = true;

      setTimeout(() => {
        btn.innerHTML = '<span>Send Message</span><i class="fas fa-paper-plane"></i>';
        btn.disabled = false;
        form.reset();
        success.classList.add('show');
        setTimeout(() => success.classList.remove('show'), 4000);
      }, 1800);
    });
  }
}

// ===========================
// 12. FOOTER YEAR
// ===========================
function initFooterYear() {
  const el = document.getElementById('footerYear');
  if (el) el.textContent = new Date().getFullYear();
}

// ===========================
// 13. SMOOTH SCROLL
// ===========================
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', e => {
      e.preventDefault();
      const target = document.querySelector(anchor.getAttribute('href'));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
}

// ===========================
// 14. CURSOR GLOW TRAIL
// ===========================
function initCursorGlow() {
  if (window.innerWidth < 768) return;
  const trail = [];
  const NUM = 8;

  for (let i = 0; i < NUM; i++) {
    const d = document.createElement('div');
    d.style.cssText = `
      position: fixed; width: ${4 + i}px; height: ${4 + i}px;
      border-radius: 50%; pointer-events: none; z-index: 9998;
      background: rgba(0, 212, 255, ${0.15 - i * 0.015});
      box-shadow: 0 0 ${6 + i * 2}px rgba(0,212,255,0.3);
      transform: translate(-50%,-50%);
      transition: left ${0.05 + i * 0.03}s ease, top ${0.05 + i * 0.03}s ease;
    `;
    document.body.appendChild(d);
    trail.push(d);
  }

  window.addEventListener('mousemove', e => {
    trail.forEach(d => {
      d.style.left = e.clientX + 'px';
      d.style.top = e.clientY + 'px';
    });
  });
}

// ===========================
// 15. SECTION BACKGROUND GLOW
// ===========================
function initSectionGlow() {
  if (window.innerWidth < 768) return;
  const glow = document.createElement('div');
  glow.style.cssText = `
    position: fixed; width: 300px; height: 300px;
    border-radius: 50%;
    background: radial-gradient(circle, rgba(0,212,255,0.04), transparent 70%);
    pointer-events: none; z-index: 0;
    transform: translate(-50%,-50%);
    transition: left 0.8s ease, top 0.8s ease;
  `;
  document.body.appendChild(glow);

  window.addEventListener('mousemove', e => {
    glow.style.left = e.clientX + 'px';
    glow.style.top = e.clientY + 'px';
  });
}

// ===========================
// 16. INIT ALL
// ===========================
function initPortfolio() {
  initCursor();
  initNavbar();
  initHeroCanvas();
  initTyped();
  initScrollReveal();
  initCounters();
  initSkillBars();
  initGSAP();
  initContactForm();
  initFooterYear();
  initSmoothScroll();
  initCursorGlow();
  initSectionGlow();

  // Stagger reveal on load
  const revealEls = document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right');
  setTimeout(() => {
    revealEls.forEach((el, i) => {
      const observer = new IntersectionObserver(entries => {
        entries.forEach(e => {
          if (e.isIntersecting) { e.target.classList.add('visible'); observer.unobserve(e.target); }
        });
      }, { threshold: 0.1 });
      observer.observe(el);
    });
  }, 100);
}
