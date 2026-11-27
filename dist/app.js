const menu = document.querySelector('.menu');
const nav = document.querySelector('#nav');

function closeMenu() {
  menu.setAttribute('aria-expanded', 'false');
}

menu.addEventListener('click', () => {
  menu.setAttribute('aria-expanded', String(menu.getAttribute('aria-expanded') === 'false'));
});
nav.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    closeMenu();
    menu.focus();
  }
});

document.querySelector('#briefing').addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  const content = [
    'Resumo do projeto para Rodrigo Camargo',
    'Nome: ' + data.get('nome').trim(),
    'Serviço: ' + data.get('tipo'),
    '',
    data.get('ideia').trim()
  ].join('\n');
  const url = URL.createObjectURL(new Blob([content], { type: 'text/plain;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'meu-projeto-rodrigo-camargo.txt';
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  document.querySelector('#status').textContent = 'Resumo preparado para download.';
});

const hero = document.querySelector('.hero');
const rail = document.querySelector('.service-scroll');
const viewport = rail.querySelector('.service-viewport');
const controls = rail.querySelector('.rail-controls');
const motion = matchMedia('(prefers-reduced-motion: no-preference)');
const desktopScroll = matchMedia('(min-width: 901px) and (min-height: 670px) and (prefers-reduced-motion: no-preference)');
let frame = 0;
let railDistance = 0;

function renderMotion() {
  frame = 0;
  if (motion.matches) {
    const position = hero.getBoundingClientRect();
    const distance = Math.min(Math.max(-position.top, 0), position.height);
    hero.style.setProperty('--hero-offset', distance * 0.13 + 'px');
    hero.style.setProperty('--hero-scale', 1 + distance / position.height * 0.08);
  } else {
    hero.style.removeProperty('--hero-offset');
    hero.style.removeProperty('--hero-scale');
  }
  if (rail.classList.contains('is-scroll-driven')) {
    const progress = Math.min(1, Math.max(0, -rail.getBoundingClientRect().top / railDistance));
    viewport.scrollLeft = (viewport.scrollWidth - viewport.clientWidth) * progress;
  }
  updateProgress();
}

function updateProgress() {
  const total = viewport.scrollWidth - viewport.clientWidth;
  controls.style.setProperty('--rail-progress', total > 0 ? viewport.scrollLeft / total : 1);
}

function requestMotionFrame() {
  if (!frame) frame = requestAnimationFrame(renderMotion);
}

function measureRail() {
  const overflow = viewport.scrollWidth - viewport.clientWidth;
  railDistance = Math.max(0, overflow * 0.8);
  rail.style.setProperty('--rail-distance', railDistance + 'px');
  rail.classList.toggle('is-scroll-driven', desktopScroll.matches && railDistance > 0);
  requestMotionFrame();
}

controls.querySelectorAll('button').forEach(button => {
  button.addEventListener('click', () => {
    const step = viewport.querySelector('article').getBoundingClientRect().width;
    const next = viewport.scrollLeft + Number(button.dataset.direction) * step;
    goToSlide(next);
  });
});

function goToSlide(offset) {
  const max = viewport.scrollWidth - viewport.clientWidth;
  const target = Math.min(max, Math.max(0, offset));
  const behavior = motion.matches ? 'smooth' : 'instant';
  if (rail.classList.contains('is-scroll-driven') && max > 0) {
    window.scrollTo({ top: window.scrollY + rail.getBoundingClientRect().top + target / max * railDistance, behavior });
  } else {
    viewport.scrollTo({ left: target, behavior });
  }
}

viewport.addEventListener('keydown', event => {
  if (event.target !== viewport || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
  event.preventDefault();
  const step = viewport.querySelector('article').getBoundingClientRect().width;
  const offsets = { ArrowLeft: viewport.scrollLeft - step, ArrowRight: viewport.scrollLeft + step, Home: 0, End: viewport.scrollWidth };
  goToSlide(offsets[event.key]);
});
viewport.addEventListener('scroll', updateProgress, { passive: true });
window.addEventListener('scroll', requestMotionFrame, { passive: true });
window.addEventListener('resize', measureRail);
desktopScroll.addEventListener('change', measureRail);
motion.addEventListener('change', requestMotionFrame);
measureRail();

const comparison = document.querySelector('#comparacao');
comparison.addEventListener('input', () => {
  comparison.parentElement.style.setProperty('--split', comparison.value + '%');
});
