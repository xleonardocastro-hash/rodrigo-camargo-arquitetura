(() => {
  const preference = matchMedia('(prefers-reduced-motion: no-preference)');
  if (!('IntersectionObserver' in window)) return;

  const selector = '.hero-copy h1, .hero-details p, main h1, main h2, main h3, main p:not(.label):not(.project-kicker):not([role])';
  const records = new Map();
  const visible = new Set();
  const clamp = value => Math.max(0, Math.min(1, value));
  const stagger = 0.05;
  const wordDuration = 0.5;
  let frame = 0;
  let entranceStart = null;

  function splitText(element) {
    const text = document.createElement('span');
    text.className = 'text-reveal-content';
    text.append(...element.childNodes);

    const walker = document.createTreeWalker(text, NodeFilter.SHOW_TEXT);
    const nodes = [];
    const words = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    for (const node of nodes) {
      const pieces = document.createDocumentFragment();
      for (const chunk of node.data.match(/\s+|\S+/g) ?? []) {
        if (/^\s+$/.test(chunk)) {
          pieces.append(chunk);
          continue;
        }
        const word = document.createElement('span');
        word.className = 'text-reveal-word';
        word.textContent = chunk;
        pieces.append(word);
        words.push(word);
      }
      node.replaceWith(pieces);
    }
    element.append(text);
    return {
      text,
      words,
      last: -1,
      entrance: window.scrollY < 1 && element.matches('.hero-copy h1, .hero-details p, .project-main h1, .project-description p')
    };
  }

  function paint(record, progress) {
    if (progress === record.last) return;
    record.last = progress;
    const sequence = wordDuration + (record.words.length - 1) * stagger;
    record.text.style.rotate = progress === 1 ? '' : `${3 * (1 - progress)}deg`;
    record.words.forEach((word, index) => {
      const amount = clamp((progress * sequence - index * stagger) / wordDuration);
      word.style.opacity = amount === 1 ? '' : (0.1 + 0.9 * amount).toFixed(3);
      word.style.filter = amount === 1 ? '' : `blur(${(4 * (1 - amount)).toFixed(2)}px)`;
    });
  }

  function render(now) {
    frame = 0;
    if (!preference.matches) return;
    entranceStart ??= now;
    let playEntrance = false;
    const viewport = window.innerHeight;
    for (const element of visible) {
      const record = records.get(element);
      const bounds = element.getBoundingClientRect();
      const start = viewport - 0.2 * Math.min(bounds.height, viewport);
      const distance = Math.max(0.8 * bounds.height, viewport * 0.18);
      let progress = clamp((start - bounds.top) / distance);
      if (record.entrance) {
        const entrance = clamp((now - entranceStart) / 850);
        if (bounds.top < viewport && entrance < 1) {
          progress = Math.min(progress, entrance);
          playEntrance = true;
        } else {
          record.entrance = false;
        }
      }
      paint(record, progress);
    }
    if (playEntrance) requestRender();
  }

  function requestRender() {
    if (!frame) frame = requestAnimationFrame(render);
  }

  const observer = new IntersectionObserver(entries => {
    if (!preference.matches) return;
    for (const entry of entries) {
      const record = records.get(entry.target);
      if (entry.isIntersecting) {
        visible.add(entry.target);
      } else {
        visible.delete(entry.target);
        paint(record, 1);
      }
    }
    requestRender();
  }, { rootMargin: '0px 0px 15% 0px' });

  function updatePreference() {
    observer.disconnect();
    visible.clear();
    if (!preference.matches) {
      for (const record of records.values()) {
        record.entrance = false;
        paint(record, 1);
      }
      return;
    }
    if (!records.size) {
      document.querySelectorAll(selector).forEach(element => {
        if (element.textContent.trim()) records.set(element, splitText(element));
      });
    }
    entranceStart = null;
    for (const element of records.keys()) observer.observe(element);
  }

  preference.addEventListener('change', updatePreference);
  window.addEventListener('scroll', requestRender, { passive: true });
  window.addEventListener('resize', requestRender, { passive: true });
  updatePreference();
})();
