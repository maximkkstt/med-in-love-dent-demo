(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const compact = matchMedia('(max-width: 760px)');
  const running = new Map();

  function swing(card, degrees, delay = 0) {
    if (reduced.matches || running.has(card)) return;
    const badge = card.querySelector('.id-badge');
    // Pivot at the top of the ribbon. Release the transform when the motion ends.
    const pivot = card.closest('.experts-stage').getBoundingClientRect().top - badge.getBoundingClientRect().top;
    const keyframes = [0, 1, -.48, .21, -.065, 0].map((amplitude, index) => ({
      transformOrigin: '50% ' + pivot + 'px',
      transform: 'rotate(' + degrees * amplitude + 'deg)',
      offset: [0, .15, .42, .66, .86, 1][index],
      easing: index === 0 ? 'ease-out' : 'ease-in-out'
    }));
    const animation = badge.animate(keyframes, {duration: 1280, delay});
    running.set(card, animation);
    animation.onfinish = animation.oncancel = () => running.delete(card);
  }

  const seen = new WeakSet();
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const card = entry.target;
      if (entry.intersectionRatio < .55 || (seen.has(card) && !compact.matches)) continue;
      seen.add(card);
      const i = Number(card.dataset.expert);
      swing(card, i % 2 ? -1.25 : 1.25, compact.matches ? 0 : i * 85);
    }
  }, {threshold: .55});

  document.querySelectorAll('[data-expert]').forEach(card => {
    observer.observe(card);
    card.addEventListener('pointerenter', event => {
      if (event.pointerType !== 'mouse') return;
      const rect = card.getBoundingClientRect();
      swing(card, event.clientX < rect.left + rect.width / 2 ? -2 : 2);
    });
    card.addEventListener('focus', () => {
      if (card.matches(':focus-visible')) swing(card, 1.4);
    });
  });
  reduced.addEventListener('change', () => {
    if (reduced.matches) running.forEach(animation => animation.cancel());
  });
})();
