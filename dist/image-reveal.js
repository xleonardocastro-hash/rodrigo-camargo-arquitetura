(() => {
  const nativeTimeline = CSS.supports('animation-timeline', 'view()') &&
    CSS.supports('animation-range', 'entry 0% entry 72%');
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  if (nativeTimeline || !motion.matches || !('IntersectionObserver' in window)) return;

  const images = document.querySelectorAll('main img');
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('image-reveal-visible');
      observer.unobserve(entry.target);
    }
  }, { threshold: 0.18 });

  for (const image of images) {
    image.classList.add('image-reveal-waiting');
    observer.observe(image);
  }
})();
