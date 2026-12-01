(() => {
  const nativeTimeline = CSS.supports('animation-timeline', 'view(block 0% 33%)') &&
    CSS.supports('animation-range', 'entry 0% entry 72%');
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  if (!motion.matches || !('IntersectionObserver' in window)) return;

  const selector = nativeTimeline ? '.portfolio-tile img' : 'main img:not(.feedback-banner img)';
  const images = document.querySelectorAll(selector);
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('image-reveal-visible');
      observer.unobserve(entry.target);
    }
  }, {
    rootMargin: '0px 0px -' + Math.round(window.innerHeight * 0.28) + 'px 0px',
    threshold: 0.1
  });

  for (const image of images) {
    image.classList.add('image-reveal-waiting');
    observer.observe(image);
  }
})();
