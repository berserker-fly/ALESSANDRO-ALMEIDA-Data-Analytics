// Ano no rodapé
document.getElementById('ano').textContent = new Date().getFullYear();

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Parallax: cada elemento com data-speed se move numa velocidade diferente da rolagem
const layers = document.querySelectorAll('[data-speed]');
let ticking = false;

function updateParallax() {
  const vh = window.innerHeight;
  layers.forEach(el => {
    const speed = parseFloat(el.dataset.speed);
    const box = el.parentElement.getBoundingClientRect();
    if (box.bottom < 0 || box.top > vh) return; // fora da tela
    const offset = (box.top + box.height / 2 - vh / 2) * -speed;
    el.style.transform = `translate3d(0, ${offset}px, 0)`;
  });
  ticking = false;
}

if (!reduceMotion) {
  window.addEventListener('scroll', () => {
    if (!ticking) { requestAnimationFrame(updateParallax); ticking = true; }
  }, { passive: true });
  window.addEventListener('resize', updateParallax);
  updateParallax();
}

// Seções aparecem suavemente ao entrar na tela
const observer = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('visible'); observer.unobserve(e.target); }
  });
}, { threshold: 0.15 });
document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
