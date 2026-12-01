(() => {
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  if (!motion.matches || !('IntersectionObserver' in window)) return;

  const counts = document.querySelectorAll('.hero-facts .hero-count');
  const pending = new Map();

  function animateCount(count) {
    const final = count.textContent.trim();
    const display = document.createElement('span');
    display.className = 'hero-count-live';
    display.setAttribute('aria-hidden', 'true');
    display.textContent = '0';
    count.append(display);
    count.classList.add('is-counting');

    let start;
    let frame;
    const finish = () => {
      cancelAnimationFrame(frame);
      display.remove();
      count.classList.remove('is-counting');
      pending.delete(count);
    };

    function tick(now) {
      start ??= now;
      const progress = Math.min(1, (now - start) / 2000);
      if (progress === 1) {
        finish();
        return;
      }
      const eased = 1 - (1 - progress) ** 3;
      display.textContent = String(Math.round(Number(final) * eased));
      frame = requestAnimationFrame(tick);
    }

    pending.set(count, finish);
    frame = requestAnimationFrame(tick);
  }

  const observer = new IntersectionObserver(entries => {
    if (!motion.matches) return;
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      animateCount(entry.target);
    }
  }, { threshold: 0.35 });

  counts.forEach(count => observer.observe(count));
  motion.addEventListener('change', () => {
    if (motion.matches) return;
    observer.disconnect();
    for (const finish of pending.values()) finish();
  });
})();
