// Ano no rodapé
document.getElementById('ano').textContent = new Date().getFullYear();

// Os efeitos ficam sempre ligados (mesmo com "efeitos de animação" desligados no Windows)
const reduceMotion = false;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const isTouch = matchMedia('(hover: none)').matches;

/* ================= MENU DO CELULAR ================= */
const burger = $('.burger');
burger.addEventListener('click', () => {
  const open = document.body.classList.toggle('menu-open');
  burger.setAttribute('aria-expanded', open);
  burger.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
});
$$('.mobile-menu a').forEach(a => a.addEventListener('click', () => {
  document.body.classList.remove('menu-open');
  burger.setAttribute('aria-expanded', false);
}));

/* ================= PARALLAX E ROLAGEM ================= */
const nav = $('.nav');
const progress = $('.progress');
const layers = $$('[data-speed]');
const texts = $$('[data-px]');
const scaled = $$('[data-scale]');
const navLinks = $$('.nav-links a');
const sections = navLinks.map(a => $(a.getAttribute('href')));
let vh = innerHeight;

function update() {
  const y = scrollY;
  nav.classList.toggle('scrolled', y > 40);
  const max = document.documentElement.scrollHeight - vh;
  progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;

  // camadas que se movem em velocidades diferentes (vertical)
  for (const el of layers) {
    const box = el.parentElement.getBoundingClientRect();
    if (box.bottom < -200 || box.top > vh + 200) continue;
    const offset = (box.top + box.height / 2 - vh / 2) * -1;
    el.style.transform = `translate3d(0, ${(offset * parseFloat(el.dataset.speed) * 0.6).toFixed(1)}px, 0)`;
  }

  // textos que deslizam para os lados
  for (const el of texts) {
    const host = el.closest('section, .band') || el.parentElement;
    const box = host.getBoundingClientRect();
    if (box.bottom < -200 || box.top > vh + 200) continue;
    let p = (box.top + box.height / 2 - vh / 2) / vh;
    if (el.hasAttribute('data-clamp')) p = Math.max(p, 0);
    el.style.transform = `translate3d(${(p * parseFloat(el.dataset.px) * 28).toFixed(2)}vw, 0, 0)`;
  }

  // imagens que dão zoom ao rolar
  for (const img of scaled) {
    const box = img.parentElement.getBoundingClientRect();
    if (box.bottom < 0 || box.top > vh) continue;
    const prog = Math.min(Math.max(1 - (box.top + box.height) / (vh + box.height), 0), 1);
    img.style.transform = `scale(${(1.35 - prog * 0.25).toFixed(3)}) translateY(${((prog - .5) * -8).toFixed(2)}%)`;
  }

  // link ativo no menu
  let current = -1;
  sections.forEach((s, i) => { if (s && s.getBoundingClientRect().top < vh * .45) current = i; });
  navLinks.forEach((a, i) => a.classList.toggle('active', i === current));
}

let ticking = false;
function onScroll() {
  if (!ticking) { requestAnimationFrame(() => { update(); ticking = false; }); ticking = true; }
}
addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', () => { vh = innerHeight; onScroll(); });
update();

/* ================= REVELAÇÕES E CONTADORES ================= */
function countUp(el) {
  const end = +el.dataset.count, dur = 1600, t0 = performance.now();
  const fmt = n => n.toLocaleString('pt-BR');
  (function tick(t) {
    const k = Math.min((t - t0) / dur, 1);
    el.textContent = fmt(Math.round(end * (1 - Math.pow(1 - k, 3))));
    if (k < 1) requestAnimationFrame(tick);
  })(t0);
}
const io = new IntersectionObserver(entries => {
  for (const e of entries) {
    if (!e.isIntersecting) continue;
    e.target.classList.add('in');
    $$('[data-count]', e.target).forEach(countUp);
    if (e.target.matches('[data-count]')) countUp(e.target);
    io.unobserve(e.target);
  }
}, { threshold: .15, rootMargin: '0px 0px -40px 0px' });
// pequeno atraso em cascata para itens irmãos
$$('.reveal').forEach(el => {
  const sibs = [...el.parentElement.children].filter(c => c.classList.contains('reveal'));
  const i = sibs.indexOf(el);
  if (i > 0) el.style.setProperty('--d', `${Math.min(i, 6) * 0.08}s`);
  io.observe(el);
});
$$('.reveal-img, .kpi [data-count]').forEach(el => io.observe(el));

/* ================= FAIXA ROLANTE (esquerda → direita) ================= */
(function marquee() {
  const track = $('.marquee-track');
  let x = 0, last = performance.now(), boost = 0, lastY = scrollY;
  function loop(t) {
    const dt = Math.min(t - last, 50); last = t;
    const delta = Math.abs(scrollY - lastY); lastY = scrollY;
    boost = Math.min(Math.max(boost * 0.92, delta * 0.12), 6);
    const half = track.scrollWidth / 2;
    x += 0.09 * dt + boost;
    if (x >= half) x -= half;
    track.style.transform = `translate3d(${(x - half).toFixed(1)}px,0,0)`;
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();

/* ================= GLOBO 3D DE DADOS ================= */
(function globe() {
  const cv = $('#globe');
  const ctx = cv.getContext('2d');
  const wrap = cv.parentElement;
  const kpis = $$('.kpi', wrap);
  let W, H, R, dpr;
  const N = innerWidth < 760 ? 650 : 1100;
  const pts = [];
  // pontos distribuídos na esfera (espiral de Fibonacci)
  const ga = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < N; i++) {
    const y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), th = ga * i;
    pts.push({ x: Math.cos(th) * r, y, z: Math.sin(th) * r, hot: Math.random() < .06 });
  }
  // anéis de órbita (como gráficos circulares)
  const rings = [{ tilt: 1.15, r: 1.28, s: .6 }, { tilt: -0.5, r: 1.45, s: -.4 }];
  // arcos ligando pontos "quentes" (fluxo de dados)
  const hot = pts.filter(p => p.hot);
  const arcs = [];
  for (let i = 0; i < 14; i++) arcs.push([hot[(Math.random() * hot.length) | 0], hot[(Math.random() * hot.length) | 0], Math.random()]);

  function size() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    const b = cv.getBoundingClientRect();
    W = b.width; H = b.height; R = Math.min(W, H) * .4;
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  size(); addEventListener('resize', size);

  let rotY = 0, rotX = -0.35, mx = 0, my = 0, tmx = 0, tmy = 0, visible = true;
  addEventListener('pointermove', e => { tmx = e.clientX / innerWidth - .5; tmy = e.clientY / innerHeight - .5; }, { passive: true });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(cv);

  function proj(p, ry, rx) {
    let x = p.x * Math.cos(ry) - p.z * Math.sin(ry);
    let z = p.x * Math.sin(ry) + p.z * Math.cos(ry);
    let y = p.y * Math.cos(rx) - z * Math.sin(rx);
    z = p.y * Math.sin(rx) + z * Math.cos(rx);
    const f = 3 / (3 + z);
    return { x: W / 2 + x * R * f, y: H / 2 + y * R * f, z, f };
  }

  let t0 = performance.now();
  function draw(t) {
    requestAnimationFrame(draw);
    if (!visible) return;
    const dt = Math.min(t - t0, 50); t0 = t;
    mx += (tmx - mx) * .05; my += (tmy - my) * .05;
    rotY += dt * 0.00018 + scrollVel * 0.0006;
    scrollVel *= .9;
    const ry = rotY + mx * 1.2, rx = rotX + my * .8;
    ctx.clearRect(0, 0, W, H);

    // brilho interno
    const g = ctx.createRadialGradient(W / 2, H / 2, R * .1, W / 2, H / 2, R * 1.3);
    g.addColorStop(0, 'rgba(212,175,55,.16)'); g.addColorStop(1, 'rgba(212,175,55,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(W / 2, H / 2, R * 1.3, 0, 7); ctx.fill();

    // anéis
    for (const ring of rings) {
      ctx.beginPath();
      for (let a = 0; a <= 64; a++) {
        const ang = a / 64 * Math.PI * 2 + t * 0.0002 * ring.s;
        const p = { x: Math.cos(ang) * ring.r, y: Math.sin(ang) * ring.r * Math.sin(ring.tilt), z: Math.sin(ang) * ring.r * Math.cos(ring.tilt) };
        const q = proj(p, ry * .3, rx);
        a ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y);
      }
      ctx.strokeStyle = 'rgba(212,175,55,.22)'; ctx.lineWidth = 1; ctx.stroke();
      // satélite (ponto de dado viajando no anel)
      const ang = t * 0.0006 * ring.s * 2;
      const s = proj({ x: Math.cos(ang) * ring.r, y: Math.sin(ang) * ring.r * Math.sin(ring.tilt), z: Math.sin(ang) * ring.r * Math.cos(ring.tilt) }, ry * .3, rx);
      ctx.fillStyle = '#f1d98a'; ctx.beginPath(); ctx.arc(s.x, s.y, 3.2 * s.f, 0, 7); ctx.fill();
    }

    // pontos da esfera
    for (const p of pts) {
      const q = proj(p, ry, rx);
      const front = q.z < 0;
      const a = front ? .9 : .18;
      if (p.hot) {
        ctx.fillStyle = front ? 'rgba(95,207,165,.95)' : 'rgba(95,207,165,.25)';
        ctx.fillRect(q.x - 1.6, q.y - 1.6, 3.2 * q.f, 3.2 * q.f);
      } else {
        ctx.fillStyle = `rgba(212,175,55,${a})`;
        const s = (front ? 1.6 : 1.1) * q.f;
        ctx.fillRect(q.x - s / 2, q.y - s / 2, s, s);
      }
    }

    // arcos de fluxo de dados
    for (const arc of arcs) {
      const [A, B] = arc;
      arc[2] = (arc[2] + dt * 0.00035) % 1;
      const mid = { x: (A.x + B.x) * .8, y: (A.y + B.y) * .8, z: (A.z + B.z) * .8 };
      const ml = Math.hypot(mid.x, mid.y, mid.z) || 1;
      const lift = 1.35;
      const C = { x: mid.x / ml * lift, y: mid.y / ml * lift, z: mid.z / ml * lift };
      const a = proj(A, ry, rx), b = proj(B, ry, rx), c = proj(C, ry, rx);
      if (a.z > .2 && b.z > .2) continue;
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.quadraticCurveTo(c.x, c.y, b.x, b.y);
      ctx.strokeStyle = 'rgba(241,217,138,.28)'; ctx.lineWidth = 1; ctx.stroke();
      const k = arc[2], u = 1 - k;
      const px = u * u * a.x + 2 * u * k * c.x + k * k * b.x, py = u * u * a.y + 2 * u * k * c.y + k * k * b.y;
      ctx.fillStyle = '#f1d98a'; ctx.beginPath(); ctx.arc(px, py, 2.2, 0, 7); ctx.fill();
    }

    // cartões de KPI flutuando com profundidade
    kpis.forEach(k => {
      const d = +k.dataset.depth;
      k.style.transform = `translate3d(${(mx * d).toFixed(1)}px, ${(my * d + Math.sin(t / 900 + d) * 6).toFixed(1)}px, 0)`;
    });
  }
  let scrollVel = 0, lastSY = scrollY;
  addEventListener('scroll', () => { scrollVel += (scrollY - lastSY) * .02; lastSY = scrollY; }, { passive: true });
  requestAnimationFrame(draw);
})();

/* ================= GRÁFICO DE BARRAS 3D ================= */
(function chart3d() {
  const chart = $('.chart3d');
  const stage = chart.parentElement;
  const data = [
    { v: 95, c: '#d4af37' }, { v: 90, c: '#f1d98a' }, { v: 85, c: '#9c7a2b' },
    { v: 78, c: '#2f8f6f' }, { v: 82, c: '#e8dcc0' }, { v: 92, c: '#b8892d' }
  ];
  const pos = [[8, 10], [41, 10], [74, 10], [8, 60], [41, 60], [74, 60]];
  const legend = $$('.legend li');
  const bars = data.map((d, i) => {
    const b = document.createElement('div');
    b.className = 'bar3d';
    b.style.cssText = `left:${pos[i][0]}%;top:${pos[i][1]}%;--c:${d.c};--h:${(d.v * 2.2).toFixed(0)}px`;
    b.innerHTML = '<i class="fa"></i><i class="fb"></i><i class="fc"></i><i class="fd"></i><i class="top"></i><span class="val">' + d.v + '%</span>';
    chart.appendChild(b);
    legend[i].style.setProperty('--c', d.c);
    return b;
  });
  // ajusta a altura das barras ao tamanho do gráfico
  function scale() {
    const w = chart.getBoundingClientRect().width || 300;
    const base = Math.max(w, 200) / 330;
    bars.forEach((b, i) => b.style.setProperty('--h', `${(data[i].v * 2.2 * base * .62).toFixed(0)}px`));
  }
  scale(); addEventListener('resize', scale);

  // realce ao passar o mouse na legenda
  legend.forEach((li, i) => {
    li.addEventListener('mouseenter', () => bars[i].classList.add('hl'));
    li.addEventListener('mouseleave', () => bars[i].classList.remove('hl'));
  });

  new IntersectionObserver(([e]) => { if (e.isIntersecting) chart.classList.add('up'); }, { threshold: .35 }).observe(stage);

  // gira com o mouse/dedo e com a rolagem
  let rx = 58, rz = -38, trx = 58, trz = -38;
  function move(x, y) {
    const b = stage.getBoundingClientRect();
    const px = (x - b.left) / b.width - .5, py = (y - b.top) / b.height - .5;
    trz = -38 + px * 50; trx = 58 - py * 24;
  }
  stage.addEventListener('pointermove', e => move(e.clientX, e.clientY));
  stage.addEventListener('pointerleave', () => { trz = -38; trx = 58; });
  (function loop() {
    const b = stage.getBoundingClientRect();
    if (b.bottom > 0 && b.top < innerHeight) {
      const p = (b.top + b.height / 2 - innerHeight / 2) / innerHeight;
      rx += (trx + p * 10 - rx) * .08; rz += (trz + p * 30 - rz) * .08;
      chart.style.setProperty('--rx', rx.toFixed(2) + 'deg');
      chart.style.setProperty('--rz', rz.toFixed(2) + 'deg');
    }
    requestAnimationFrame(loop);
  })();
})();

/* ================= CARTÕES DE PROJETO COM INCLINAÇÃO 3D ================= */
if (!isTouch) {
  $$('.project').forEach(card => {
    const tilt = $('.tilt', card);
    card.addEventListener('pointermove', e => {
      const b = card.getBoundingClientRect();
      const x = (e.clientX - b.left) / b.width, y = (e.clientY - b.top) / b.height;
      tilt.style.transform = `rotateY(${((x - .5) * 10).toFixed(2)}deg) rotateX(${((.5 - y) * 10).toFixed(2)}deg)`;
      tilt.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`);
      tilt.style.setProperty('--my', `${(y * 100).toFixed(1)}%`);
    });
    card.addEventListener('pointerleave', () => { tilt.style.transform = ''; });
  });
}

/* ================= JOGO: CHUVA DE DADOS ================= */
(function game() {
  const cv = $('#game'), ctx = cv.getContext('2d'), board = cv.parentElement;
  const ui = { score: $('#g-score'), level: $('#g-level'), lives: $('#g-lives'), best: $('#g-best'),
    overlay: $('#g-overlay'), title: $('#g-title'), msg: $('#g-msg'), start: $('#g-start') };
  let W = 0, H = 0, dpr = 1, S = 1;           // S = escala (tudo é desenhado em relação à largura)
  let playing = false, visible = true, last = 0, raf = 0;
  let ship, shots, dice, parts, pops, stars, items;
  let score, level, lives, killed, spawnT, fireT, triple, invul, shake;
  const keys = {};
  let best = 0;
  try { best = +localStorage.getItem('chuva-dados-recorde') || 0; } catch (e) {}
  ui.best.textContent = best;

  const rnd = (a, b) => a + Math.random() * (b - a);

  function size() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    const b = cv.getBoundingClientRect();
    W = b.width; H = b.height; S = W / 420;
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!stars) makeStars();
    if (!playing) attract(); else ship.y = H - 70 * S;
  }
  function makeStars() {
    stars = [];
    for (let i = 0; i < 70; i++) stars.push({ x: Math.random(), y: Math.random(), z: rnd(.2, 1), c: Math.random() < .25 ? (Math.random() < .5 ? '0' : '1') : '' });
  }

  /* ---------- dado 3D: cubo girando com as faces e os pontos de verdade ---------- */
  const FACES = [ // normal, eixo u, eixo v, valor (faces opostas somam 7)
    { n: [0, 0, 1], u: [1, 0, 0], v: [0, 1, 0], val: 1 }, { n: [0, 0, -1], u: [-1, 0, 0], v: [0, 1, 0], val: 6 },
    { n: [1, 0, 0], u: [0, 0, -1], v: [0, 1, 0], val: 2 }, { n: [-1, 0, 0], u: [0, 0, 1], v: [0, 1, 0], val: 5 },
    { n: [0, 1, 0], u: [1, 0, 0], v: [0, 0, -1], val: 3 }, { n: [0, -1, 0], u: [1, 0, 0], v: [0, 0, 1], val: 4 }
  ];
  const PIPS = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]],
    5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
  const LIGHT = (() => { const l = [-.4, -.6, .7], m = Math.hypot(...l); return l.map(x => x / m); })();

  function rot(p, ax, ay, az) {
    let [x, y, z] = p, c, s, t;
    c = Math.cos(ax); s = Math.sin(ax); t = y * c - z * s; z = y * s + z * c; y = t;
    c = Math.cos(ay); s = Math.sin(ay); t = x * c + z * s; z = -x * s + z * c; x = t;
    c = Math.cos(az); s = Math.sin(az); t = x * c - y * s; y = x * s + y * c; x = t;
    return [x, y, z];
  }

  function drawDie(d) {
    const h = d.r; // meia aresta em pixels
    const faces = [];
    for (const f of FACES) {
      const n = rot(f.n, d.ax, d.ay, d.az);
      if (n[2] <= 0.02) continue; // só faces viradas para quem olha
      faces.push({ f, n, u: rot(f.u, d.ax, d.ay, d.az), v: rot(f.v, d.ax, d.ay, d.az) });
    }
    faces.sort((a, b) => a.n[2] - b.n[2]);
    for (const F of faces) {
      const { n, u, v } = F;
      const pt = (su, sv) => [d.x + (n[0] + u[0] * su + v[0] * sv) * h, d.y + (n[1] + u[1] * su + v[1] * sv) * h];
      const light = Math.max(0, n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]);
      const k = .45 + light * .65 + (d.flash > 0 ? .5 : 0);
      const base = d.gold ? [212, 175, 55] : [236, 228, 210];
      ctx.beginPath();
      const c = [pt(-1, -1), pt(1, -1), pt(1, 1), pt(-1, 1)];
      ctx.moveTo(...c[0]); for (let i = 1; i < 4; i++) ctx.lineTo(...c[i]); ctx.closePath();
      ctx.fillStyle = `rgb(${base.map(x => Math.min(255, x * k) | 0).join(',')})`;
      ctx.fill();
      ctx.strokeStyle = d.gold ? 'rgba(90,65,10,.8)' : 'rgba(120,100,60,.6)'; ctx.lineWidth = 1; ctx.stroke();
      // pontos do dado (desenhados como elipses na face inclinada)
      ctx.fillStyle = d.gold ? '#1a1306' : (F.f.val === 1 ? '#b3261e' : '#16130f');
      const pr = h * .2;
      for (const [a, b] of PIPS[F.f.val]) {
        const [px, py] = pt(a * .52, b * .52);
        ctx.save(); ctx.translate(px, py);
        ctx.transform(u[0], u[1], v[0], v[1], 0, 0);
        ctx.beginPath(); ctx.arc(0, 0, pr, 0, 7); ctx.restore(); ctx.fill();
      }
    }
    // número de vida restante
    if (d.hp > 1 || d.maxhp > 1) {
      ctx.font = `700 ${Math.round(12 * S)}px Syne, sans-serif`; ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(10,10,10,.75)'; ctx.fillRect(d.x - 12 * S, d.y - h * 1.9 - 10 * S, 24 * S, 16 * S);
      ctx.fillStyle = '#f1d98a'; ctx.fillText(d.hp, d.x, d.y - h * 1.9 + 2 * S); ctx.textAlign = 'left';
    }
  }

  /* ---------- avião (desenho próprio, dourado) ---------- */
  function drawShip(t) {
    if (invul > 0 && Math.floor(t / 80) % 2) return;
    const { x, y } = ship, s = S * 1.1;
    ctx.save(); ctx.translate(x, y); ctx.rotate(ship.tilt * .25);
    // chama do motor
    const fl = 10 + Math.random() * 8;
    const g = ctx.createLinearGradient(0, 14 * s, 0, (20 + fl) * s);
    g.addColorStop(0, 'rgba(241,217,138,.95)'); g.addColorStop(1, 'rgba(212,120,40,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(-5 * s, 14 * s); ctx.lineTo(0, (20 + fl) * s); ctx.lineTo(5 * s, 14 * s); ctx.fill();
    // asas
    ctx.fillStyle = '#9c7a2b';
    ctx.beginPath(); ctx.moveTo(0, -6 * s); ctx.lineTo(24 * s, 10 * s); ctx.lineTo(22 * s, 15 * s); ctx.lineTo(0, 8 * s);
    ctx.lineTo(-22 * s, 15 * s); ctx.lineTo(-24 * s, 10 * s); ctx.closePath(); ctx.fill();
    // corpo
    const body = ctx.createLinearGradient(-6 * s, 0, 6 * s, 0);
    body.addColorStop(0, '#b8892d'); body.addColorStop(.5, '#f1d98a'); body.addColorStop(1, '#9c7a2b');
    ctx.fillStyle = body;
    ctx.beginPath(); ctx.moveTo(0, -24 * s); ctx.quadraticCurveTo(7 * s, -8 * s, 6 * s, 16 * s); ctx.lineTo(-6 * s, 16 * s);
    ctx.quadraticCurveTo(-7 * s, -8 * s, 0, -24 * s); ctx.fill();
    // cauda
    ctx.fillStyle = '#d4af37';
    ctx.beginPath(); ctx.moveTo(0, 8 * s); ctx.lineTo(10 * s, 18 * s); ctx.lineTo(-10 * s, 18 * s); ctx.closePath(); ctx.fill();
    // cabine
    ctx.fillStyle = '#2f8f6f';
    ctx.beginPath(); ctx.ellipse(0, -9 * s, 2.6 * s, 6 * s, 0, 0, 7); ctx.fill();
    ctx.restore();
  }

  /* ---------- fluxo do jogo ---------- */
  function reset() {
    ship = { x: W / 2, y: H - 70 * S, tx: W / 2, tilt: 0 };
    shots = []; dice = []; parts = []; pops = []; items = [];
    score = 0; level = 1; lives = 3; killed = 0; spawnT = 0; fireT = 0; mouseDown = false; triple = 0; invul = 0; shake = 0;
    hud();
  }
  function hud() {
    ui.score.textContent = score; ui.level.textContent = level;
    ui.lives.textContent = '♥'.repeat(Math.max(lives, 0)) || '—';
  }

  function spawnDie() {
    const big = Math.random() < Math.min(.15 + level * .06, .55);
    const r = (big ? rnd(18, 23) : rnd(13, 16)) * S;
    const maxhp = big ? Math.min(1 + ((Math.random() * (2 + level)) | 0), 6) : 1 + (Math.random() < level * .08 ? 1 : 0);
    dice.push({
      x: rnd(r * 2, W - r * 2), y: -r * 2, r,
      vy: (rnd(38, 60) + level * 7) * S * (big ? .8 : 1), vx: rnd(-14, 14) * S,
      ax: rnd(0, 6), ay: rnd(0, 6), az: rnd(0, 6), sx: rnd(-2, 2), sy: rnd(-2, 2), sz: rnd(-1.5, 1.5),
      hp: maxhp, maxhp, flash: 0, gold: Math.random() < .08
    });
  }

  function boom(x, y, gold, n = 18) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 7, v = rnd(40, 220) * S;
      parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rnd(.4, .9), max: .9,
        c: Math.random() < .35 ? (Math.random() < .5 ? '0' : '1') : '', col: gold ? '#f1d98a' : (Math.random() < .5 ? '#d4af37' : '#ece4d2') });
    }
  }

  function step(dt, t) {
    // nave segue o mouse/dedo ou as setas
    const sp = 420 * S;
    if (keys.ArrowLeft || keys.a) ship.tx -= sp * dt;
    if (keys.ArrowRight || keys.d) ship.tx += sp * dt;
    ship.tx = Math.min(Math.max(ship.tx, 24 * S), W - 24 * S);
    const dx = ship.tx - ship.x;
    ship.x += dx * Math.min(dt * 14, 1);
    ship.tilt += (Math.max(-1, Math.min(1, dx / (40 * S))) - ship.tilt) * .2;

    // tiro: sai ao clicar com o botão esquerdo (ou tocar / barra de espaço); segurando, continua atirando
    fireT -= dt;
    const trigger = mouseDown || keys[' '];
    if (trigger && fireT <= 0) {
      fireT = .14;
      const v = -620 * S;
      shots.push({ x: ship.x, y: ship.y - 26 * S, vx: 0, vy: v });
      if (triple > 0) { shots.push({ x: ship.x - 10 * S, y: ship.y - 10 * S, vx: -110 * S, vy: v }); shots.push({ x: ship.x + 10 * S, y: ship.y - 10 * S, vx: 110 * S, vy: v }); }
    }
    triple = Math.max(0, triple - dt); invul = Math.max(0, invul - dt); shake = Math.max(0, shake - dt);

    // novos dados
    spawnT -= dt;
    if (spawnT <= 0) { spawnDie(); spawnT = Math.max(1.25 - level * .09, .38) * rnd(.7, 1.2); }

    for (const s of shots) { s.x += s.vx * dt; s.y += s.vy * dt; }
    shots = shots.filter(s => s.y > -20 && s.x > -20 && s.x < W + 20);

    for (const d of dice) {
      d.y += d.vy * dt; d.x += d.vx * dt;
      if (d.x < d.r * 1.5 || d.x > W - d.r * 1.5) d.vx *= -1;
      d.ax += d.sx * dt; d.ay += d.sy * dt; d.az += d.sz * dt; d.flash = Math.max(0, d.flash - dt);
      // acertos
      for (const s of shots) {
        if (s.dead) continue;
        if (Math.abs(s.x - d.x) < d.r * 1.5 && Math.abs(s.y - d.y) < d.r * 1.6) {
          s.dead = true; d.hp--; d.flash = .08; d.y -= 3 * S;
          if (d.hp <= 0) {
            d.dead = true; killed++;
            const pts = d.maxhp * 10 * (d.gold ? 3 : 1) + level * 2;
            score += pts; pops.push({ x: d.x, y: d.y, txt: '+' + pts, life: .9 });
            boom(d.x, d.y, d.gold, d.maxhp > 2 ? 30 : 18);
            if (d.gold || Math.random() < .07) items.push({ x: d.x, y: d.y, vy: 70 * S });
            if (killed % 12 === 0) { level++; pops.push({ x: W / 2, y: H * .4, txt: 'FASE ' + level, life: 1.6, big: true }); }
            hud();
          }
          break;
        }
      }
      // bateu no avião
      if (!d.dead && invul <= 0 && Math.hypot(d.x - ship.x, d.y - ship.y) < d.r * 1.3 + 16 * S) {
        d.dead = true; boom(d.x, d.y, false, 24); hit();
      }
      // chegou ao chão
      if (!d.dead && d.y - d.r > H) { d.dead = true; hit(true); }
    }
    shots = shots.filter(s => !s.dead);
    dice = dice.filter(d => !d.dead);

    for (const it of items) {
      it.y += it.vy * dt;
      if (Math.hypot(it.x - ship.x, it.y - ship.y) < 26 * S) { it.dead = true; triple = 8; pops.push({ x: it.x, y: it.y, txt: 'TIRO TRIPLO!', life: 1.2 }); }
    }
    items = items.filter(it => !it.dead && it.y < H + 20);

    for (const p of parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= .97; p.vy *= .97; p.life -= dt; }
    parts = parts.filter(p => p.life > 0);
    for (const p of pops) { p.y -= 30 * S * dt; p.life -= dt; }
    pops = pops.filter(p => p.life > 0);
  }

  function hit(ground) {
    if (invul > 0 && !ground) return;
    lives--; shake = .35; hud();
    pops.push({ x: ground ? W / 2 : ship.x, y: ground ? H - 40 * S : ship.y - 40 * S, txt: ground ? 'UM DADO CAIU!' : 'ATINGIDO!', life: 1, bad: true });
    if (!ground) invul = 1.6;
    if (lives <= 0) end();
  }

  function drawBg(dt) {
    ctx.fillStyle = '#0a0a0a'; ctx.fillRect(0, 0, W, H);
    const g = ctx.createRadialGradient(W / 2, H, 10, W / 2, H, H);
    g.addColorStop(0, 'rgba(212,175,55,.12)'); g.addColorStop(1, 'rgba(212,175,55,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.font = `${Math.round(10 * S)}px Inter, sans-serif`;
    for (const s of stars) {
      s.y += s.z * dt * .12; if (s.y > 1) { s.y -= 1; s.x = Math.random(); }
      ctx.fillStyle = `rgba(212,175,55,${s.z * .45})`;
      if (s.c) ctx.fillText(s.c, s.x * W, s.y * H); else ctx.fillRect(s.x * W, s.y * H, 1.6 * s.z * S, 1.6 * s.z * S);
    }
    // linha do chão (o "painel" a proteger)
    ctx.strokeStyle = 'rgba(224,100,90,.35)'; ctx.setLineDash([6, 6]);
    ctx.beginPath(); ctx.moveTo(0, H - 2); ctx.lineTo(W, H - 2); ctx.stroke(); ctx.setLineDash([]);
  }

  function render(t, dt) {
    ctx.save();
    if (shake > 0) ctx.translate(rnd(-6, 6) * shake * 3, rnd(-6, 6) * shake * 3);
    drawBg(dt);
    for (const it of items) {
      ctx.save(); ctx.translate(it.x, it.y); ctx.rotate(t / 300);
      ctx.fillStyle = '#f1d98a'; ctx.shadowColor = '#d4af37'; ctx.shadowBlur = 14;
      ctx.beginPath();
      for (let i = 0; i < 10; i++) { const r = (i % 2 ? 5 : 12) * S, a = i * Math.PI / 5; ctx.lineTo(Math.sin(a) * r, -Math.cos(a) * r); }
      ctx.fill(); ctx.restore();
    }
    for (const d of dice) drawDie(d);
    ctx.fillStyle = '#f1d98a';
    for (const s of shots) { ctx.fillRect(s.x - 1.5 * S, s.y - 8 * S, 3 * S, 14 * S); }
    if (ship) drawShip(t);
    for (const p of parts) {
      ctx.globalAlpha = Math.max(p.life / p.max, 0); ctx.fillStyle = p.col;
      if (p.c) { ctx.font = `600 ${Math.round(11 * S)}px Inter, sans-serif`; ctx.fillText(p.c, p.x, p.y); }
      else ctx.fillRect(p.x, p.y, 3 * S, 3 * S);
    }
    ctx.globalAlpha = 1; ctx.textAlign = 'center';
    for (const p of pops) {
      ctx.globalAlpha = Math.min(p.life, 1);
      ctx.font = `800 ${Math.round((p.big ? 34 : 15) * S)}px Syne, sans-serif`;
      ctx.fillStyle = p.bad ? '#e0645a' : p.big ? '#f1d98a' : '#5fcfa5';
      ctx.fillText(p.txt, p.x, p.y);
    }
    ctx.globalAlpha = 1; ctx.textAlign = 'left';
    if (triple > 0 && playing) { ctx.font = `600 ${Math.round(11 * S)}px Inter, sans-serif`; ctx.fillStyle = '#f1d98a'; ctx.fillText('★ TIRO TRIPLO ' + Math.ceil(triple) + 's', 12 * S, 22 * S); }
    ctx.restore();
  }

  function loop(t) {
    raf = requestAnimationFrame(loop);
    const dt = Math.min((t - last) / 1000, .05); last = t;
    if (!visible) return;
    if (playing) step(dt, t);
    else { // tela de espera: dados caindo ao fundo
      spawnT -= dt; if (spawnT <= 0 && dice.length < 6) { spawnDie(); spawnT = .9; }
      for (const d of dice) { d.y += d.vy * dt * .6; d.ax += d.sx * dt; d.ay += d.sy * dt; d.az += d.sz * dt; }
      dice = dice.filter(d => d.y - d.r < H + 10);
      for (const p of parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt; }
      parts = parts.filter(p => p.life > 0);
      for (const p of pops) { p.y -= 30 * S * dt; p.life -= dt; }
      pops = pops.filter(p => p.life > 0);
    }
    render(t, dt);
  }

  function attract() {
    if (!dice) { dice = []; parts = []; pops = []; items = []; shots = []; spawnT = 0; level = 1; triple = 0; shake = 0; }
    ship = null;
  }

  function start() {
    reset(); playing = true;
    board.classList.add('playing');
    ui.overlay.classList.add('hide');
    // em telas de toque, centraliza o tabuleiro para jogar
    if (isTouch) board.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  function end() {
    playing = false;
    board.classList.remove('playing');
    boom(ship.x, ship.y, true, 40);
    ship = null;
    const rec = score > best;
    if (rec) { best = score; try { localStorage.setItem('chuva-dados-recorde', best); } catch (e) {} ui.best.textContent = best; }
    ui.title.textContent = rec ? `Novo recorde: ${score} pontos!` : `Fim de jogo: ${score} pontos`;
    ui.msg.textContent = score >= 1500 ? 'Piloto lendário: nenhum dado passa por você.'
      : score >= 500 ? `Muito bom! Você chegou à fase ${level}.`
      : 'Os dados venceram desta vez. Bora de novo?';
    ui.start.textContent = 'Jogar de novo ▸';
    setTimeout(() => ui.overlay.classList.remove('hide'), 700);
  }

  // controles: mouse/dedo movem o avião
  function aim(e) {
    if (!playing) return;
    const b = cv.getBoundingClientRect();
    ship.tx = (e.clientX - b.left);
  }
  let mouseDown = false;
  cv.addEventListener('pointermove', aim);
  cv.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse' && e.button !== 0) return; // só o botão esquerdo
    aim(e);
    if (!playing) return;
    e.preventDefault();
    if (!mouseDown) fireT = 0; // cada clique dispara na hora
    mouseDown = true;
  });
  addEventListener('pointerup', e => { if (e.pointerType !== 'mouse' || e.button === 0) mouseDown = false; });
  addEventListener('pointercancel', () => { mouseDown = false; });
  addEventListener('blur', () => { mouseDown = false; });
  cv.addEventListener('contextmenu', e => { if (playing) e.preventDefault(); });
  addEventListener('keydown', e => {
    if (!playing) return;
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (['ArrowLeft', 'ArrowRight', 'a', 'd', ' '].includes(k)) { if (k === ' ' && !keys[' ']) fireT = 0; keys[k] = true; e.preventDefault(); }
  });
  addEventListener('keyup', e => { keys[e.key.length === 1 ? e.key.toLowerCase() : e.key] = false; });
  ui.start.addEventListener('click', start);

  new IntersectionObserver(([e]) => { visible = e.isIntersecting; last = performance.now(); }, { threshold: .05 }).observe(board);
  document.addEventListener('visibilitychange', () => { last = performance.now(); });

  size();
  addEventListener('resize', size);
  last = performance.now();
  raf = requestAnimationFrame(loop);
})();
