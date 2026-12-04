(() => {
  const scene = document.querySelector('.tooth-scene');
  if (!scene) return;
  const hero = scene.closest('.hero');
  const button = scene.querySelector('.tooth-toggle');
  const label = button.querySelector('.tooth-toggle-text');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  let userPaused = false;
  let visible = true;
  let ready = false;

  function resetTilt() {
    scene.style.setProperty('--tooth-x', '0deg');
    scene.style.setProperty('--tooth-y', '0deg');
  }
  function update() {
    const running = ready && visible && !document.hidden && !reduced.matches && !userPaused;
    scene.dataset.motion = running ? 'running' : 'paused';
    button.hidden = !ready || reduced.matches;
    button.setAttribute('aria-pressed', String(userPaused));
    button.setAttribute('aria-label', userPaused ? 'Продолжить анимацию зуба' : 'Приостановить анимацию зуба');
    label.textContent = userPaused ? 'Продолжить' : 'Пауза';
    if (!running) resetTilt();
  }
  button.addEventListener('click', () => { userPaused = !userPaused; update(); });
  reduced.addEventListener('change', update);
  fine.addEventListener('change', resetTilt);
  document.addEventListener('visibilitychange', update);
  window.addEventListener('pagehide', () => { visible = false; update(); });
  window.addEventListener('pageshow', () => { visible = true; update(); });
  hero.addEventListener('pointermove', event => {
    if (scene.dataset.motion !== 'running' || !fine.matches || event.pointerType !== 'mouse') return;
    const rect = hero.getBoundingClientRect();
    const x = Math.max(-.5, Math.min(.5, (event.clientX - rect.left) / rect.width - .5));
    const y = Math.max(-.5, Math.min(.5, (event.clientY - rect.top) / rect.height - .5));
    scene.style.setProperty('--tooth-x', `${(-y * 8).toFixed(2)}deg`);
    scene.style.setProperty('--tooth-y', `${(x * 12).toFixed(2)}deg`);
  });
  hero.addEventListener('pointerleave', resetTilt);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => {
      visible = entries[0].isIntersecting;
      update();
    }, { threshold: .05 }).observe(scene);
  }
  scene.querySelector('img').decode().then(() => {
    ready = true;
    scene.classList.add('is-ready');
    update();
  }).catch(() => { button.hidden = true; });
  update();
})();
