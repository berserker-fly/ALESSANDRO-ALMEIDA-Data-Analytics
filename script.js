// Ano no rodapé
document.getElementById('ano').textContent = new Date().getFullYear();

// Dispara a animação do título quando a página carrega
requestAnimationFrame(() => document.body.classList.add('loaded'));

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const nav = document.querySelector('.nav');

// ===== Parallax =====
// Cada elemento com data-speed se move numa velocidade diferente da rolagem.
// Imagens com data-scale diminuem o zoom enquanto passam pela tela.
const layers = document.querySelectorAll('[data-speed]');
const scaled = document.querySelectorAll('[data-scale]');
let ticking = false;

function update() {
  const vh = window.innerHeight;
  nav.classList.toggle('scrolled', window.scrollY > 40);

  layers.forEach(el => {
    const box = el.parentElement.getBoundingClientRect();
    if (box.bottom < 0 || box.top > vh) return;
    const offset = (box.top + box.height / 2 - vh / 2) * -parseFloat(el.dataset.speed);
    el.style.transform = `translate3d(0, ${offset}px, 0)`;
  });

  scaled.forEach(img => {
    const box = img.parentElement.getBoundingClientRect();
    if (box.bottom < 0 || box.top > vh) return;
    const progress = Math.min(Math.max(1 - box.top / vh, 0), 1.5); // 0 → entrando, 1 → topo da tela
    img.style.transform = `scale(${1.25 - progress * 0.17}) translateY(${(progress - .5) * -4}%)`;
  });
  ticking = false;
}

if (!reduceMotion) {
  window.addEventListener('scroll', () => {
    if (!ticking) { requestAnimationFrame(update); ticking = true; }
  }, { passive: true });
  window.addEventListener('resize', update);
}
update();

// ===== Contadores (8, 6, 3) =====
function countUp(el) {
  const target = +el.dataset.count;
  if (reduceMotion) { el.textContent = target; return; }
  const start = performance.now();
  const step = now => {
    const t = Math.min((now - start) / 1400, 1);
    el.textContent = Math.round(target * (1 - Math.pow(1 - t, 3)));
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

// ===== Elementos aparecem ao entrar na tela =====
const observer = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('visible');
    e.target.querySelectorAll('[data-count]').forEach(countUp);
    observer.unobserve(e.target);
  });
}, { threshold: 0.15, rootMargin: '0px 0px -5% 0px' });
document.querySelectorAll('.reveal, .reveal-img').forEach(el => observer.observe(el));
