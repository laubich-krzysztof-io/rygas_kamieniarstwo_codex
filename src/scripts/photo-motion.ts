// On touch screens a photograph gently settles into its frame the first time it enters view.
const touch = window.matchMedia('(hover: none)');
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

if ('IntersectionObserver' in window) {
  const seen = new WeakSet<HTMLElement>();
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const frame = entry.target as HTMLElement;
      observer.unobserve(frame);
      seen.add(frame);
      if (touch.matches && !reduced.matches && !document.documentElement.hasAttribute('data-motion-paused')) {
        frame.dataset.photoSettling = '';
      }
    }
  }, { threshold: .12 });

  function watchPhoto(image: HTMLImageElement) {
    const frame = image.closest<HTMLElement>('.photo-frame:not(.photo-frame--full)');
    if (frame && touch.matches && !seen.has(frame)) observer.observe(frame);
  }

  function watchLoadedPhotos() {
    if (!touch.matches) return;
    for (const image of document.images) {
      if (image.complete && image.naturalWidth) watchPhoto(image);
    }
  }

  // Capture also covers lazy images and photographs inserted by gallery filters or the calculator.
  document.addEventListener('load', event => {
    if (event.target instanceof HTMLImageElement) watchPhoto(event.target);
  }, true);
  function finish(event: AnimationEvent) {
    if (event.animationName === 'stone-photo-settle' && event.target instanceof HTMLImageElement) {
      event.target.closest('.photo-frame')?.removeAttribute('data-photo-settling');
    }
  }
  document.addEventListener('animationend', finish);
  document.addEventListener('animationcancel', finish);
  touch.addEventListener('change', watchLoadedPhotos);
  watchLoadedPhotos();
}
