(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const compact = matchMedia('(max-width: 760px)');
  const running = new Map();

  function swing(card, degrees, delay = 0) {
    if (reduced.matches) return;
    if (running.has(card)) {
      if (!slides.length && !delay) return;
      running.get(card).cancel();
    }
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
    animation.onfinish = animation.oncancel = () => { if (running.get(card) === animation) running.delete(card); };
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
  const section = document.querySelector('.team-editorial');
  const rail = section.querySelector('.expert-portraits');
  const controls = section.querySelector('.expert-controls');
  const status = controls.querySelector('.expert-status');
  const cards = [...rail.children];
  let slides = [];
  let queued = 0;

  function update() {
    const count = compact.matches ? 1 : 4;
    controls.hidden = cards.length <= count;
    const ordered = [...rail.children];
    ordered.forEach((card, index) => { card.inert = index >= count; });
    status.textContent = compact.matches
      ? String(cards.indexOf(ordered[0]) + 1).padStart(2, '0') + ' / ' + String(cards.length).padStart(2, '0')
      : ordered.slice(0, count).map(card => card.querySelector('h3').firstChild.textContent).join(', ');
  }

  function shift(direction) {
    if (controls.hidden) return;
    if (slides.length) {
      queued = direction;
      return;
    }
    const right = direction > 0;
    const step = rail.children[1].getBoundingClientRect().left - rail.firstElementChild.getBoundingClientRect().left;
    // The incoming badge starts one slot outside the visible row.
    if (right) rail.prepend(rail.lastElementChild);
    const finish = () => {
      if (!right) rail.append(rail.firstElementChild);
      slides.forEach(animation => animation.cancel());
      slides = [];
      update();
      if (queued) {
        const next = queued;
        queued = 0;
        shift(next);
      }
    };
    if (reduced.matches) return finish();
    const from = right ? -step : 0;
    const to = right ? 0 : -step;
    const visible = [...rail.children].slice(0, compact.matches ? 2 : 5);
    slides = visible.map((card, i) => {
      seen.add(card);
      swing(card, direction * (compact.matches ? 1.5 : 2.3), 35 + i * 18);
      return card.animate([
        {transform:'translateX(' + from + 'px)'},
        {transform:'translateX(' + to + 'px)'}
      ], {duration:compact.matches ? 440 : 620, easing:'cubic-bezier(.35,0,.15,1)', fill:'both'});
    });
    slides[0].onfinish = finish;
  }

  rail.classList.add('is-carousel');
  controls.querySelectorAll('button').forEach(button => {
    const direction = Number(button.dataset.expertStep);
    button.setAttribute('aria-label', direction > 0 ? 'Сдвинуть врачей вправо' : 'Сдвинуть врачей влево');
    button.addEventListener('click', () => shift(direction));
  });
  let touch;
  rail.addEventListener('touchstart', event => {
    touch = event.touches.length === 1 ? event.touches[0] : null;
  }, {passive:true});
  rail.addEventListener('touchend', event => {
    if (!touch) return;
    const dx = event.changedTouches[0].clientX - touch.clientX;
    const dy = event.changedTouches[0].clientY - touch.clientY;
    touch = null;
    if (Math.abs(dx) > Math.max(36, Math.abs(dy) * 1.3)) shift(Math.sign(dx));
  }, {passive:true});
  rail.addEventListener('touchcancel', () => { touch = null; });
  compact.addEventListener('change', update);
  update();
})();
