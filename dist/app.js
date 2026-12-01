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
const mobileGallery = matchMedia('(max-width: 720px) and (min-height: 400px) and (prefers-reduced-motion: no-preference)');
const gallery = document.querySelector('.portfolio-scroll');
const galleryStrip = gallery.querySelector('.portfolio-strip');
const methodSteps = document.querySelector('.method-steps');
const steps = Array.from(methodSteps.children);
let frame = 0;
let galleryTravel = 0;
let galleryTop = 0;
let activeStep = -1;

function measureGallery() {
  gallery.classList.toggle('is-scroll-gallery', mobileGallery.matches);
  if (mobileGallery.matches) {
    galleryTravel = galleryStrip.scrollWidth - galleryStrip.clientWidth;
    gallery.style.setProperty('--gallery-height', galleryStrip.offsetHeight + 'px');
    gallery.style.setProperty('--gallery-travel', galleryTravel + 'px');
    galleryTop = parseFloat(getComputedStyle(galleryStrip).top);
  } else {
    galleryTravel = 0;
  }
  requestMotionFrame();
}

function updateGallery() {
  if (!galleryTravel) return;
  const target = Math.min(galleryTravel, Math.max(0, galleryTop - gallery.getBoundingClientRect().top));
  if (Math.abs(galleryStrip.scrollLeft - target) > 0.6) galleryStrip.scrollLeft = target;
}

function updateMethod() {
  const tops = steps.map(step => step.getBoundingClientRect().top);
  const readingPoint = window.innerHeight * 0.55;
  const length = tops.at(-1) - tops[0];
  const progress = Math.min(length, Math.max(0, readingPoint - tops[0]));
  methodSteps.style.setProperty('--method-length', length + 'px');
  methodSteps.style.setProperty('--method-progress', progress + 'px');
  const current = tops.findLastIndex(top => top <= readingPoint);
  if (activeStep === current) return;
  activeStep = current;
  steps.forEach((step, index) => {
    step.classList.toggle('is-past', index < current);
    if (index === current) step.setAttribute('aria-current', 'step');
    else step.removeAttribute('aria-current');
  });
}

galleryStrip.addEventListener('focusin', event => {
  if (!galleryTravel || !event.target.matches('.portfolio-tile:focus-visible')) return;
  const index = Array.from(galleryStrip.children).indexOf(event.target);
  const start = window.scrollY + gallery.getBoundingClientRect().top - galleryTop;
  window.scrollTo({ top: start + index * galleryStrip.clientWidth, behavior: 'instant' });
});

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
  updateGallery();
  updateMethod();
}

function requestMotionFrame() {
  if (!frame) frame = requestAnimationFrame(renderMotion);
}

window.addEventListener('scroll', requestMotionFrame, { passive: true });
motion.addEventListener('change', requestMotionFrame);
mobileGallery.addEventListener('change', measureGallery);
window.addEventListener('resize', measureGallery);
measureGallery();
