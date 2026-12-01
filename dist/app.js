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
const motion = matchMedia('(prefers-reduced-motion: no-preference)');
let frame = 0;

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
}

function requestMotionFrame() {
  if (!frame) frame = requestAnimationFrame(renderMotion);
}

window.addEventListener('scroll', requestMotionFrame, { passive: true });
motion.addEventListener('change', requestMotionFrame);
requestMotionFrame();

const comparison = document.querySelector('#comparacao');
comparison.addEventListener('input', () => {
  comparison.parentElement.style.setProperty('--split', comparison.value + '%');
});
