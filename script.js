document.documentElement.classList.add('js');
document.addEventListener('DOMContentLoaded', () => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

  document.querySelector('footer p').innerHTML = `&copy; ${new Date().getFullYear()} Daniel Dias. Todos os direitos reservados.`;

  // Cabeçalho compacto + barra de progresso + parallax da foto
  const header = document.querySelector('header');
  const photo = document.querySelector('[data-parallax]');
  const onScroll = () => {
    const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
    header.classList.toggle('scrolled', y > 40);
    document.documentElement.style.setProperty('--hero', Math.min(1, y / (innerHeight * .9)));
    document.documentElement.style.setProperty('--scroll', max > 0 ? y / max : 0);
    if (photo && !reduce) {
      const r = photo.getBoundingClientRect();
      photo.style.setProperty('--py', `${((r.top + r.height / 2) - innerHeight / 2) * -0.06}px`);
    }
  };
  onScroll();
  addEventListener('scroll', onScroll, { passive: true });

  // Título do hero palavra por palavra
  const h1 = document.querySelector('.hero h1');
  h1.setAttribute('aria-label', h1.textContent);
  h1.innerHTML = h1.textContent.trim().split(/\s+/)
    .map((w, i) => `<span class="w" aria-hidden="true" style="--i:${i}"><span>${w}</span></span>`).join(' ');

  // Revelação ao rolar
  const targets = document.querySelectorAll('.about-card > *, .section-title, .tech-lead, .tech-group, .tech-item, .marquee, .project-card, .contact-link, .contact .container > p');
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  targets.forEach((el, i) => {
    el.classList.add('reveal');
    el.style.setProperty('--d', `${(i % 3) * 80}ms`);
    io.observe(el);
  });

  if (reduce) return;

  // Brilho que segue o cursor
  const spot = document.querySelector('.spotlight');
  if (fine) {
    addEventListener('pointermove', e => {
      spot.classList.add('on');
      spot.style.setProperty('--sx', e.clientX + 'px');
      spot.style.setProperty('--sy', e.clientY + 'px');
    }, { passive: true });
  }

  // Cards: brilho + inclinação 3D
  document.querySelectorAll('.project-card').forEach(card => {
    card.addEventListener('pointermove', e => {
      const r = card.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      card.style.setProperty('--mx', x + 'px');
      card.style.setProperty('--my', y + 'px');
      if (!fine) return;
      card.classList.add('tilting');
      const rx = ((y / r.height) - .5) * -9, ry = ((x / r.width) - .5) * 9;
      card.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg) translateY(-6px)`;
    });
    card.addEventListener('pointerleave', () => { card.classList.remove('tilting'); card.style.transform = ''; });
  });

  // Botões magnéticos
  if (fine) document.querySelectorAll('.btn, .contact-link').forEach(b => {
    b.addEventListener('pointermove', e => {
      const r = b.getBoundingClientRect();
      b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .18}px, ${(e.clientY - r.top - r.height / 2) * .28}px)`;
    });
    b.addEventListener('pointerleave', () => b.style.transform = '');
  });

  // Constelação interativa no hero
  const cv = document.querySelector('.hero-canvas'), ctx = cv.getContext('2d');
  let W, H, pts = [], mouse = { x: -999, y: -999 }, run = true;
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const size = () => {
    const r = cv.getBoundingClientRect(); W = r.width; H = r.height;
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.min(110, Math.floor(W * H / 14000));
    pts = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .25, vy: (Math.random() - .5) * .25, c: Math.random() < .5 ? '124,58,237' : '34,211,238' }));
  };
  size(); addEventListener('resize', size);
  cv.parentElement.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
  cv.parentElement.addEventListener('pointerleave', () => mouse.x = mouse.y = -999);
  new IntersectionObserver(([e]) => run = e.isIntersecting).observe(cv);
  (function loop() {
    requestAnimationFrame(loop);
    if (!run) return;
    ctx.clearRect(0, 0, W, H);
    for (const p of pts) {
      const dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.hypot(dx, dy);
      if (d < 140) { p.vx += dx / d * .02; p.vy += dy / d * .02; }
      p.vx *= .99; p.vy *= .99;
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > W) p.vx *= -1;
      if (p.y < 0 || p.y > H) p.vy *= -1;
      ctx.fillStyle = `rgba(${p.c},.85)`; ctx.beginPath(); ctx.arc(p.x, p.y, 1.6, 0, 6.283); ctx.fill();
    }
    for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
      const a = pts[i], b = pts[j], d = Math.hypot(a.x - b.x, a.y - b.y);
      if (d < 120) { ctx.strokeStyle = `rgba(${a.c},${(1 - d / 120) * .35})`; ctx.lineWidth = .7; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
    }
    for (const p of pts) {
      const d = Math.hypot(p.x - mouse.x, p.y - mouse.y);
      if (d < 160) { ctx.strokeStyle = `rgba(34,211,238,${(1 - d / 160) * .5})`; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke(); }
    }
  })();

  // Cursor imersivo (anel que segue com atraso + rótulo nos projetos)
  if (fine) {
    document.documentElement.classList.add('has-cursor');
    const dot = document.querySelector('.cursor-dot'), ring = document.querySelector('.cursor-ring'), lab = ring.querySelector('span');
    let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;
    addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; dot.style.transform = `translate(${mx}px,${my}px)`; }, { passive: true });
    addEventListener('pointerover', e => {
      const card = e.target.closest('.project-card'), hot = e.target.closest('a, button');
      ring.classList.toggle('label', !!card); ring.classList.toggle('hot', !!hot && !card);
      lab.textContent = card ? 'Abrir' : '';
    });
    (function follow() { rx += (mx - rx) * .16; ry += (my - ry) * .16; ring.style.transform = `translate(${rx}px,${ry}px)`; requestAnimationFrame(follow); })();
  }

  // Foto do hero: parallax com o mouse
  const hp = document.querySelector('.hero-photo img');
  if (hp && fine) addEventListener('pointermove', e => {
    hp.style.setProperty('--hx', ((e.clientX / innerWidth - .5) * -26) + 'px');
    hp.style.setProperty('--hy', ((e.clientY / innerHeight - .5) * -26) + 'px');
  }, { passive: true });

  // Tecnologias: brilho na cor da tecnologia + inclinação
  document.querySelectorAll('.tech-item').forEach(t => {
    t.addEventListener('pointermove', e => {
      const r = t.getBoundingClientRect();
      t.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      t.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });

  // Foto redonda: inclinação 3D com o mouse
  const hph = document.querySelector('.hero-photo');
  if (hph && fine) addEventListener('pointermove', e => {
    const rx = (e.clientY / innerHeight - .5) * -14, ry = (e.clientX / innerWidth - .5) * 14;
    hph.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg)`;
  }, { passive: true });

  // Estrelas em profundidade: viram rastros conforme a velocidade do scroll
  const sc = document.querySelector('.stars'), sx = sc.getContext('2d');
  let SW, SH, stars = [], lastY = scrollY, vel = 0;
  const sres = () => {
    SW = sc.width = innerWidth; SH = sc.height = innerHeight;
    stars = Array.from({ length: Math.min(120, Math.floor(SW * SH / 14000)) }, () => ({ x: Math.random() * SW, y: Math.random() * SH, z: .2 + Math.random() * .8 }));
  };
  sres(); addEventListener('resize', sres);
  (function sloop() {
    requestAnimationFrame(sloop);
    const dy = scrollY - lastY; lastY = scrollY; vel += (dy - vel) * .12;
    sx.clearRect(0, 0, SW, SH);
    for (const s of stars) {
      s.y -= (.12 + Math.abs(vel) * .5) * s.z * (vel < 0 ? -1 : 1);
      if (s.y < -20) s.y = SH + 10; if (s.y > SH + 20) s.y = -10;
      sx.strokeStyle = `rgba(${s.z > .65 ? '34,211,238' : '167,139,250'},${.25 + s.z * .55})`;
      sx.lineWidth = s.z * 1.6; sx.lineCap = 'round';
      sx.beginPath(); sx.moveTo(s.x, s.y); sx.lineTo(s.x, s.y + Math.min(60, Math.abs(vel) * 3 * s.z) + .1); sx.stroke();
    }
  })();

  // Onda ao clicar
  addEventListener('pointerdown', e => {
    const d = document.createElement('i'); d.className = 'ripple';
    d.style.left = e.clientX + 'px'; d.style.top = e.clientY + 'px';
    document.body.appendChild(d); setTimeout(() => d.remove(), 900);
  });

  // Título do projeto "decodifica" ao passar o mouse
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#%&';
  document.querySelectorAll('.project-card').forEach(card => {
    const h = card.querySelector('h3'), orig = h.textContent; let t;
    card.addEventListener('pointerenter', () => {
      let f = 0; clearInterval(t);
      t = setInterval(() => {
        h.textContent = [...orig].map((c, i) => c === ' ' || i < f / 2 ? c : chars[Math.random() * chars.length | 0]).join('');
        if (++f > orig.length * 2) { clearInterval(t); h.textContent = orig; }
      }, 28);
    });
  });
});
