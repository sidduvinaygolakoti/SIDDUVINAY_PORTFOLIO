/* ============================================================
   SIDDU VINAY KUMAR — PORTFOLIO MAIN.JS
   assets/js/main.js
   ============================================================ */

'use strict';

gsap.registerPlugin(ScrollTrigger);

/* ─────────────────────────────────────────────
   1. LOADER
───────────────────────────────────────────── */
(function Loader() {
  const loader  = document.getElementById('loader');
  const fill    = document.getElementById('loaderFill');
  const pct     = document.getElementById('loaderPct');
  const msg     = document.getElementById('loaderMsg');
  const canvas  = document.getElementById('loaderCanvas');
  const ctx     = canvas.getContext('2d');

  document.body.classList.add('no-scroll');

  const messages = [
    'Initializing...',
    'Loading assets...',
    'Building UI...',
    'Compiling styles...',
    'Running animations...',
    'Almost ready...',
    'Welcome!'
  ];

  let pctVal = 0;
  let raf;

  /* ── Resize canvas ── */
  function sizeCanvas() {
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  sizeCanvas();
  window.addEventListener('resize', sizeCanvas);

  /* ── 3D Wireframe Cube ── */
  const S = Math.min(window.innerWidth, window.innerHeight) * 0.11;
  let rX = 0, rY = 0, rZ = 0;

  const verts = [
    [-S,-S,-S],[S,-S,-S],[S,S,-S],[-S,S,-S],
    [-S,-S, S],[S,-S, S],[S,S, S],[-S,S, S]
  ];
  const edges = [
    [0,1],[1,2],[2,3],[3,0],
    [4,5],[5,6],[6,7],[7,4],
    [0,4],[1,5],[2,6],[3,7]
  ];

  function rX3(v,a) {
    const [x,y,z]=v; const c=Math.cos(a),s=Math.sin(a);
    return [x, y*c-z*s, y*s+z*c];
  }
  function rY3(v,a) {
    const [x,y,z]=v; const c=Math.cos(a),s=Math.sin(a);
    return [x*c+z*s, y, -x*s+z*c];
  }
  function rZ3(v,a) {
    const [x,y,z]=v; const c=Math.cos(a),s=Math.sin(a);
    return [x*c-y*s, x*s+y*c, z];
  }
  function proj(v) {
    const fov=450, z=v[2]+700;
    return [ canvas.width/2 + v[0]*fov/z, canvas.height/2 + v[1]*fov/z ];
  }

  function drawCube(t) {
    rX+=0.009; rY+=0.014; rZ+=0.005;
    ctx.clearRect(0,0,canvas.width,canvas.height);

    /* background glow */
    const bg = ctx.createRadialGradient(canvas.width/2,canvas.height/2,0,canvas.width/2,canvas.height/2,S*3);
    bg.addColorStop(0,'rgba(0,212,255,0.06)');
    bg.addColorStop(1,'transparent');
    ctx.fillStyle=bg;
    ctx.fillRect(0,0,canvas.width,canvas.height);

    const pts = verts.map(v => proj(rZ3(rY3(rX3(v,rX),rY),rZ)));

    edges.forEach(([a,b]) => {
      const alpha = 0.35 + 0.25*Math.sin(t/800);
      ctx.beginPath();
      ctx.moveTo(pts[a][0],pts[a][1]);
      ctx.lineTo(pts[b][0],pts[b][1]);
      ctx.strokeStyle = `rgba(0,212,255,${alpha})`;
      ctx.lineWidth = 1.5;
      ctx.shadowColor = '#00d4ff';
      ctx.shadowBlur = 8;
      ctx.stroke();
      ctx.shadowBlur = 0;
    });

    pts.forEach(([px,py]) => {
      ctx.beginPath();
      ctx.arc(px,py,3,0,Math.PI*2);
      ctx.fillStyle='#00d4ff';
      ctx.shadowColor='#00d4ff'; ctx.shadowBlur=12;
      ctx.fill(); ctx.shadowBlur=0;
    });

    raf=requestAnimationFrame(drawCube);
  }
  drawCube(0);

  /* ── Progress ── */
  let msgIdx=0;
  const tick = setInterval(() => {
    const inc = Math.random()*4+1;
    pctVal = Math.min(pctVal+inc, 100);
    fill.style.width = pctVal+'%';
    pct.textContent  = Math.floor(pctVal)+'%';

    const newIdx = Math.floor((pctVal/100)*messages.length);
    if (newIdx!==msgIdx && newIdx<messages.length) {
      msgIdx=newIdx;
      msg.style.opacity=0;
      setTimeout(()=>{ msg.textContent=messages[msgIdx]; msg.style.opacity=1; },150);
    }

    if (pctVal>=100) {
      clearInterval(tick);
      setTimeout(() => {
        cancelAnimationFrame(raf);
        gsap.to(loader, {
          opacity:0, duration:.7, ease:'power2.inOut',
          onComplete: () => {
            loader.style.display='none';
            document.body.classList.remove('no-scroll');
            initAll();
          }
        });
      }, 500);
    }
  }, 38);
})();

/* ─────────────────────────────────────────────
   2. CURSOR
───────────────────────────────────────────── */
function initCursor() {
  if (window.matchMedia('(max-width:768px)').matches) return;
  const cur    = document.getElementById('cur');
  const curDot = document.getElementById('curDot');
  let mx=-200, my=-200, cx=-200, cy=-200;

  window.addEventListener('mousemove', e => {
    mx=e.clientX; my=e.clientY;
    curDot.style.left=mx+'px'; curDot.style.top=my+'px';
  });

  (function track() {
    cx += (mx-cx)*0.1;
    cy += (my-cy)*0.1;
    cur.style.left=cx+'px'; cur.style.top=cy+'px';
    requestAnimationFrame(track);
  })();

  document.querySelectorAll('a,button,.proj-card,.glass,.s-ico,.btn').forEach(el => {
    el.addEventListener('mouseenter',()=>cur.classList.add('expand'));
    el.addEventListener('mouseleave',()=>cur.classList.remove('expand'));
  });
}

/* ─────────────────────────────────────────────
   3. NAVBAR
───────────────────────────────────────────── */
function initNavbar() {
  const navbar  = document.getElementById('navbar');
  const burger  = document.getElementById('burger');
  const navMenu = document.getElementById('navMenu');
  const links   = document.querySelectorAll('.nl');

  window.addEventListener('scroll', () => {
    navbar.classList.toggle('stuck', window.scrollY > 60);
    highlightNav();
  }, { passive:true });

  burger.addEventListener('click', () => {
    burger.classList.toggle('open');
    navMenu.classList.toggle('open');
  });

  navMenu.addEventListener('click', e => {
    if (e.target.classList.contains('nl')) {
      burger.classList.remove('open');
      navMenu.classList.remove('open');
    }
  });

  function highlightNav() {
    const sections = document.querySelectorAll('section[id]');
    const y = window.scrollY + 160;
    sections.forEach(s => {
      if (y >= s.offsetTop && y < s.offsetTop + s.offsetHeight) {
        links.forEach(l=>l.classList.remove('active'));
        const a = document.querySelector(`.nl[href="#${s.id}"]`);
        if (a) a.classList.add('active');
      }
    });
  }
}

/* ─────────────────────────────────────────────
   4. HERO CANVAS (PARTICLES)
───────────────────────────────────────────── */
function initHeroCanvas() {
  const canvas = document.getElementById('heroCanvas');
  const ctx    = canvas.getContext('2d');
  let W, H, particles=[];

  function resize() {
    W=canvas.width=canvas.offsetWidth;
    H=canvas.height=canvas.offsetHeight;
  }

  class P {
    constructor() { this.init(); }
    init() {
      this.x  = Math.random()*W;
      this.y  = Math.random()*H;
      this.vx = (Math.random()-.5)*.35;
      this.vy = (Math.random()-.5)*.35;
      this.r  = Math.random()*1.5+.3;
      this.a  = Math.random()*.5+.1;
      this.c  = Math.random()>.65 ? '#7c3aed' : '#00d4ff';
    }
    update() {
      this.x+=this.vx; this.y+=this.vy;
      if (this.x<0||this.x>W||this.y<0||this.y>H) this.init();
    }
    draw() {
      ctx.beginPath();
      ctx.arc(this.x,this.y,this.r,0,Math.PI*2);
      ctx.fillStyle=this.c;
      ctx.globalAlpha=this.a;
      ctx.shadowColor=this.c; ctx.shadowBlur=6;
      ctx.fill();
      ctx.shadowBlur=0; ctx.globalAlpha=1;
    }
  }

  function spawn() {
    particles=Array.from({length:Math.min(Math.floor(W*H/8000),160)},()=>new P());
  }

  function connect() {
    for (let i=0;i<particles.length;i++)
      for (let j=i+1;j<particles.length;j++) {
        const dx=particles[i].x-particles[j].x, dy=particles[i].y-particles[j].y;
        const d=Math.sqrt(dx*dx+dy*dy);
        if (d<110) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x,particles[i].y);
          ctx.lineTo(particles[j].x,particles[j].y);
          ctx.strokeStyle=`rgba(0,212,255,${(1-d/110)*.08})`;
          ctx.lineWidth=.5; ctx.stroke();
        }
      }
  }

  function loop() {
    ctx.clearRect(0,0,W,H);
    particles.forEach(p=>{ p.update(); p.draw(); });
    connect();
    requestAnimationFrame(loop);
  }

  resize(); spawn(); loop();
  window.addEventListener('resize',()=>{ resize(); spawn(); },{ passive:true });
}

/* ─────────────────────────────────────────────
   5. TYPED ROLE TEXT
───────────────────────────────────────────── */
function initTyped() {
  const el = document.getElementById('typedEl');
  const roles = [
    'Java Full Stack Developer',
    'Spring Boot Engineer',
    'REST API Developer',
    'Problem Solver 🚀',
    'Open Source Contributor'
  ];
  let i=0, c=0, del=false;

  function tick() {
    const cur = roles[i];
    if (!del) {
      el.textContent = cur.slice(0,++c);
      if (c===cur.length) { del=true; return setTimeout(tick,2200); }
    } else {
      el.textContent = cur.slice(0,--c);
      if (c===0) { del=false; i=(i+1)%roles.length; }
    }
    setTimeout(tick, del?55:95);
  }
  tick();
}

/* ─────────────────────────────────────────────
   6. SCROLL REVEAL
───────────────────────────────────────────── */
function initReveal() {
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        obs.unobserve(e.target);
      }
    });
  }, { threshold:0.12, rootMargin:'0px 0px -40px 0px' });

  document.querySelectorAll('[data-reveal]').forEach(el => obs.observe(el));
}

/* ─────────────────────────────────────────────
   7. STAT COUNTERS
───────────────────────────────────────────── */
function initCounters() {
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el     = e.target;
      const target = parseFloat(el.dataset.target);
      const suffix = el.dataset.suffix || '';
      const isFloat= !Number.isInteger(target);
      let v = 0;
      const step = target/70;
      const iv = setInterval(() => {
        v = Math.min(v+step, target);
        el.textContent = isFloat ? v.toFixed(2)+suffix : Math.floor(v)+suffix;
        if (v>=target) { el.textContent=target+suffix; clearInterval(iv); }
      }, 18);
      obs.unobserve(el);
    });
  }, { threshold:.5 });

  document.querySelectorAll('.stat-num').forEach(el => obs.observe(el));
}

/* ─────────────────────────────────────────────
   8. SKILL BARS
───────────────────────────────────────────── */
function initSkillBars() {
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.querySelectorAll('.sk-fill').forEach(f => {
        setTimeout(() => { f.style.width = f.dataset.w + '%'; }, 200);
      });
      obs.unobserve(e.target);
    });
  }, { threshold:.25 });

  document.querySelectorAll('.skill-group').forEach(g => obs.observe(g));
}

/* ─────────────────────────────────────────────
   9. GSAP SCROLL ANIMATIONS
───────────────────────────────────────────── */
function initGSAP() {
  /* Hero entrance */
  const tl = gsap.timeline({ delay:.1 });
  tl.from('.hero-chip',      { opacity:0, y:30, duration:.6, ease:'power3.out' })
    .from('.hero-h1',        { opacity:0, y:45, duration:.7, ease:'power3.out' }, '-=.3')
    .from('.hero-typed-row', { opacity:0, y:30, duration:.6, ease:'power3.out' }, '-=.4')
    .from('.hero-bio',       { opacity:0, y:30, duration:.6, ease:'power3.out' }, '-=.3')
    .from('.hero-actions',   { opacity:0, y:30, duration:.6, ease:'power3.out' }, '-=.3')
    .from('.hero-socials',   { opacity:0, y:20, duration:.5, ease:'power3.out' }, '-=.3')
    .from('.profile-orb',    { opacity:0, scale:.85, duration:.9, ease:'back.out(1.2)' }, '-=.7');

  /* Project cards 3D tilt */
  document.querySelectorAll('.proj-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const r = card.getBoundingClientRect();
      const rx = ((e.clientY - r.top) / r.height - .5) * -16;
      const ry = ((e.clientX - r.left) / r.width - .5) * 16;
      gsap.to(card, { rotateX:rx, rotateY:ry, duration:.3, ease:'power2.out', transformPerspective:900 });
    });
    card.addEventListener('mouseleave', () => {
      gsap.to(card, { rotateX:0, rotateY:0, duration:.6, ease:'elastic.out(1,.6)' });
    });
  });

  /* Skill groups stagger */
  gsap.from('.skill-group', {
    scrollTrigger:{ trigger:'.skills-master-grid', start:'top 80%' },
    opacity:0, y:40, stagger:.12, duration:.65, ease:'power3.out'
  });

  /* Project cards stagger */
  gsap.from('.proj-card', {
    scrollTrigger:{ trigger:'.proj-grid', start:'top 82%' },
    opacity:0, y:55, stagger:.13, duration:.7, ease:'power3.out'
  });

  /* Repo cards */
  gsap.from('.repo-card', {
    scrollTrigger:{ trigger:'.gh-repos', start:'top 82%' },
    opacity:0, y:30, stagger:.1, duration:.6, ease:'power3.out'
  });

  /* Section headers */
  document.querySelectorAll('.sec-head').forEach(h => {
    gsap.from(h, {
      scrollTrigger:{ trigger:h, start:'top 88%' },
      opacity:0, y:35, duration:.7, ease:'power3.out'
    });
  });

  /* Subtle hero parallax */
  gsap.to('.hero-wrap', {
    scrollTrigger:{ trigger:'.hero', scrub:true },
    y:70, opacity:.7
  });
}

/* ─────────────────────────────────────────────
   10. GITHUB CONTRIBUTION HEATMAP
───────────────────────────────────────────── */
function initContribHeatmap() {
  const grid = document.getElementById('contribGrid');
  if (!grid) return;

  const WEEKS=52, DAYS=7;
  const levels=['rgba(255,255,255,0.05)','rgba(0,212,255,0.2)','rgba(0,212,255,0.45)','rgba(0,212,255,0.7)','#00d4ff'];

  /* Simulated activity — weighted toward recent weeks */
  for (let w=0;w<WEEKS;w++) {
    for (let d=0;d<DAYS;d++) {
      const recency = w/WEEKS;
      const prob = 0.15 + recency*0.45;
      const rnd  = Math.random();
      let lvl = 0;
      if (rnd < prob) {
        if (rnd < prob*.2)      lvl=4;
        else if (rnd < prob*.4) lvl=3;
        else if (rnd < prob*.65) lvl=2;
        else                     lvl=1;
      }
      const cell = document.createElement('div');
      cell.className='contrib-cell';
      cell.style.background=levels[lvl];
      cell.title = lvl===0 ? 'No contributions' : `${lvl} contribution${lvl>1?'s':''}`;
      grid.appendChild(cell);
    }
  }

  /* Animate cells in */
  const cells = [...grid.querySelectorAll('.contrib-cell')];
  const obs = new IntersectionObserver(entries => {
    if (!entries[0].isIntersecting) return;
    gsap.from(cells, { opacity:0, scale:0, stagger:{ each:.003 }, duration:.3, ease:'power2.out' });
    obs.disconnect();
  }, { threshold:.2 });
  obs.observe(grid);
}

/* ─────────────────────────────────────────────
   11. CONTACT FORM
───────────────────────────────────────────── */
function initContactForm() {
  const form    = document.getElementById('contactForm');
  const btnText = document.getElementById('cfBtnText');
  const success = document.getElementById('cfSuccess');

  if (!form) return;
  form.addEventListener('submit', e => {
    e.preventDefault();
    btnText.innerHTML='<i class="fas fa-spinner fa-spin"></i> Sending...';
    form.querySelector('.cf-submit').disabled=true;

    setTimeout(() => {
      btnText.innerHTML='<i class="fas fa-paper-plane"></i> Send Message';
      form.querySelector('.cf-submit').disabled=false;
      form.reset();
      success.classList.add('show');
      setTimeout(()=>success.classList.remove('show'), 5000);
    }, 2000);
  });
}

/* ─────────────────────────────────────────────
   12. GITHUB AVATAR FALLBACK
───────────────────────────────────────────── */
function initGHAvatar() {
  const img = document.getElementById('ghAvatar');
  if (!img) return;
  /* Try to load from GitHub CDN */
  const ghImg = new Image();
  ghImg.src = 'https://avatars.githubusercontent.com/u/sidduvinaygolakoti?v=4';
  ghImg.onload = () => { img.src = ghImg.src; };
}

/* ─────────────────────────────────────────────
   13. SMOOTH SCROLL
───────────────────────────────────────────── */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      e.preventDefault();
      const t = document.querySelector(a.getAttribute('href'));
      if (t) t.scrollIntoView({ behavior:'smooth', block:'start' });
    });
  });
}

/* ─────────────────────────────────────────────
   14. FOOTER YEAR
───────────────────────────────────────────── */
function initFooter() {
  const el = document.getElementById('fyear');
  if (el) el.textContent = new Date().getFullYear();
}

/* ─────────────────────────────────────────────
   15. CURSOR TRAIL GLOW
───────────────────────────────────────────── */
function initCursorTrail() {
  if (window.matchMedia('(max-width:768px)').matches) return;
  const N=6;
  const dots = Array.from({length:N}, (_,i) => {
    const d=document.createElement('div');
    d.style.cssText=`position:fixed;width:${3+i}px;height:${3+i}px;border-radius:50%;
      background:rgba(0,212,255,${.12-i*.015});pointer-events:none;z-index:9997;
      box-shadow:0 0 ${5+i*2}px rgba(0,212,255,.25);transform:translate(-50%,-50%);
      transition:left ${.04+i*.03}s ease,top ${.04+i*.03}s ease;`;
    document.body.appendChild(d);
    return d;
  });
  window.addEventListener('mousemove', e => dots.forEach(d=>{
    d.style.left=e.clientX+'px'; d.style.top=e.clientY+'px';
  }));
}

/* ─────────────────────────────────────────────
   16. BOOT — runs after loader finishes
───────────────────────────────────────────── */
function initAll() {
  initCursor();
  initNavbar();
  initHeroCanvas();
  initTyped();
  initReveal();
  initCounters();
  initSkillBars();
  initGSAP();
  initContribHeatmap();
  initContactForm();
  initGHAvatar();
  initSmoothScroll();
  initFooter();
  initCursorTrail();
}
