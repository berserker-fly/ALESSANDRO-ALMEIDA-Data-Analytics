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

/* ================= JOGO: CAÇA AO OUTLIER ================= */
(function game() {
  const cv = $('#game'), ctx = cv.getContext('2d'), board = cv.parentElement;
  const ui = { score: $('#g-score'), level: $('#g-level'), time: $('#g-time'), best: $('#g-best'), bar: $('#g-bar'),
    overlay: $('#g-overlay'), title: $('#g-title'), msg: $('#g-msg'), start: $('#g-start') };
  const TOTAL = 30;
  let W, H, dpr, pts = [], outlier = null, score = 0, level = 1, time = TOTAL, playing = false, last = 0;
  let fx = []; // efeitos de acerto/erro
  let best = 0;
  try { best = +localStorage.getItem('outlier-recorde') || 0; } catch (e) {}
  ui.best.textContent = best;

  function size() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    const b = cv.getBoundingClientRect();
    W = b.width; H = b.height;
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!playing) demo(); else draw();
  }

  const pad = () => ({ l: 44, r: 20, t: 24, b: 36 });
  const rnd = (a, b) => a + Math.random() * (b - a);
  const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;

  // cria uma nova rodada: pontos seguindo uma tendência + 1 ponto fora da curva
  function round() {
    const n = Math.min(14 + level * 4, 70);
    const kind = level < 3 ? 0 : (Math.random() * 3) | 0; // 0 linear, 1 curva, 2 sazonal
    const slope = rnd(-0.6, 0.9), b0 = rnd(.15, .45);
    const f = x => kind === 0 ? b0 + slope * x * .6
      : kind === 1 ? b0 + .7 * x * x * Math.sign(slope || 1) * .8
      : b0 + .25 + Math.sin(x * Math.PI * 2 + slope * 3) * .18;
    const noise = .06;
    pts = [];
    for (let i = 0; i < n; i++) {
      const x = rnd(.03, .97);
      pts.push({ x, y: clamp01(f(x) + gauss() * noise) });
    }
    // distância do outlier diminui com o nível (fica mais difícil)
    const dist = Math.max(.42 - level * .035, .15);
    const ox = rnd(.1, .9), base = f(ox);
    const oy = base + (base > .5 ? -dist : dist);
    outlier = { x: ox, y: clamp01(oy) };
    pts.push(outlier);
    pts.sort(() => Math.random() - .5);
    pts.forEach((p, i) => { p.born = performance.now() + i * 8; });
    draw();
  }
  const clamp01 = v => Math.min(Math.max(v, .04), .96);

  function toPx(p) {
    const m = pad();
    return { x: m.l + p.x * (W - m.l - m.r), y: H - m.b - p.y * (H - m.t - m.b) };
  }

  function axes() {
    const m = pad();
    ctx.strokeStyle = 'rgba(212,175,55,.12)'; ctx.lineWidth = 1;
    for (let i = 0; i <= 5; i++) {
      const y = m.t + i * (H - m.t - m.b) / 5, x = m.l + i * (W - m.l - m.r) / 5;
      ctx.beginPath(); ctx.moveTo(m.l, y); ctx.lineTo(W - m.r, y); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x, m.t); ctx.lineTo(x, H - m.b); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(212,175,55,.5)';
    ctx.beginPath(); ctx.moveTo(m.l, m.t); ctx.lineTo(m.l, H - m.b); ctx.lineTo(W - m.r, H - m.b); ctx.stroke();
    ctx.fillStyle = '#9a948a'; ctx.font = '11px Inter, sans-serif';
    ctx.fillText('vendas', 6, m.t + 4);
    ctx.fillText('tempo →', W - m.r - 50, H - 12);
  }

  function draw(now = performance.now()) {
    ctx.clearRect(0, 0, W, H);
    axes();
    const r = W < 500 ? 5 : 6;
    for (const p of pts) {
      const k = Math.min(Math.max((now - p.born) / 300, 0), 1);
      if (k <= 0) continue;
      const q = toPx(p);
      ctx.beginPath(); ctx.arc(q.x, q.y, r * k, 0, 7);
      ctx.fillStyle = 'rgba(212,175,55,.9)'; ctx.fill();
      ctx.strokeStyle = 'rgba(241,217,138,.6)'; ctx.stroke();
    }
    fx = fx.filter(e => now - e.t < 700);
    for (const e of fx) {
      const k = (now - e.t) / 700;
      ctx.beginPath(); ctx.arc(e.x, e.y, 10 + k * 40, 0, 7);
      ctx.strokeStyle = e.ok ? `rgba(95,207,165,${1 - k})` : `rgba(220,80,70,${1 - k})`;
      ctx.lineWidth = 3; ctx.stroke(); ctx.lineWidth = 1;
      ctx.fillStyle = e.ok ? `rgba(95,207,165,${1 - k})` : `rgba(230,90,80,${1 - k})`;
      ctx.font = '700 18px Syne, sans-serif';
      ctx.fillText(e.txt, e.x + 14, e.y - 14 - k * 20);
    }
  }

  // tela de fundo (antes de jogar)
  function demo() { level = 2; round(); level = 1; pts.forEach(p => { p.born = 0; }); draw(); }

  function loop(t) {
    if (!playing) return;
    const dt = Math.min((t - last) / 1000, .1); last = t;
    time -= dt;
    if (time <= 0) { time = 0; end(); }
    ui.time.textContent = Math.ceil(time);
    ui.bar.style.transform = `scaleX(${Math.min(time / TOTAL, 1)})`;
    draw(t);
    if (playing) requestAnimationFrame(loop);
  }

  function start() {
    score = 0; level = 1; time = TOTAL; playing = true;
    ui.score.textContent = 0; ui.level.textContent = 1;
    ui.overlay.classList.add('hide');
    round();
    last = performance.now();
    requestAnimationFrame(loop);
  }

  function end() {
    playing = false;
    const rec = score > best;
    if (rec) { best = score; try { localStorage.setItem('outlier-recorde', best); } catch (e) {} ui.best.textContent = best; }
    ui.title.textContent = rec ? `Novo recorde: ${score} pontos!` : `Fim de jogo: ${score} pontos`;
    ui.msg.textContent = score >= 150 ? 'Olhar de analista sênior. Nenhum outlier escapa de você.'
      : score >= 60 ? 'Muito bom! Você já pensa como analista de dados.'
      : 'Os dados enganam no começo. Tente de novo!';
    ui.start.textContent = 'Jogar de novo';
    ui.overlay.classList.remove('hide');
  }

  cv.addEventListener('pointerdown', e => {
    if (!playing) return;
    const b = cv.getBoundingClientRect();
    const x = e.clientX - b.left, y = e.clientY - b.top;
    const o = toPx(outlier);
    const hitR = Math.max(W < 500 ? 22 : 18, 0);
    if (Math.hypot(x - o.x, y - o.y) <= hitR) {
      const pts10 = 10 + level * 2;
      score += pts10; level++; time = Math.min(time + 2, TOTAL);
      fx.push({ x: o.x, y: o.y, t: performance.now(), ok: true, txt: '+' + pts10 });
      ui.score.textContent = score; ui.level.textContent = level;
      setTimeout(round, 260);
    } else {
      time -= 3;
      fx.push({ x, y, t: performance.now(), ok: false, txt: '−3s' });
      board.classList.remove('shake'); void board.offsetWidth; board.classList.add('shake');
    }
  });
  ui.start.addEventListener('click', start);

  size();
  addEventListener('resize', size);
})();
