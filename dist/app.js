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

const whatsapp = document.querySelector('#whatsapp-contato');

document.querySelector('#briefing').addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  const message = [
    'Olá, Rodrigo! Gostaria de conversar sobre um projeto.',
    '',
    'Nome: ' + data.get('nome').trim(),
    'Tipo de projeto: ' + data.get('tipo'),
    '',
    'Ideia do projeto:',
    data.get('ideia').trim()
  ].join('\n');
  const conversation = new URL(whatsapp.href);
  conversation.searchParams.set('text', message);
  window.location.assign(conversation.href);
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
