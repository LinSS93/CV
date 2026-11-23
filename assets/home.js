(() => {
  'use strict';

  const lightbox = document.getElementById('lightbox');
  const preview = document.getElementById('lightboxImage');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('[data-gallery]').forEach(track => {
    const card = track.closest('.gallery-card');
    const controls = card.querySelector('.gallery-buttons');
    const slides = [...track.querySelectorAll('a')];

    const move = direction => {
      const current = slides.reduce((nearest, slide, index) => {
        const distance = Math.abs(slide.offsetLeft - slides[0].offsetLeft - track.scrollLeft);
        return distance < nearest.distance ? { index, distance } : nearest;
      }, { index: 0, distance: Infinity });
      const next = (current.index + direction + slides.length) % slides.length;

      track.scrollTo({
        left: slides[next].offsetLeft - slides[0].offsetLeft,
        behavior: reducedMotion.matches ? 'instant' : 'smooth',
      });
    };

    controls.hidden = false;
    controls.querySelector('[data-prev]').addEventListener('click', () => move(-1));
    controls.querySelector('[data-next]').addEventListener('click', () => move(1));

    if (!lightbox?.showModal || !preview) return;
    slides.forEach(slide => {
      slide.addEventListener('click', event => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        preview.alt = slide.querySelector('img').alt;
        preview.src = slide.href;
        lightbox.showModal();
      });
    });
  });

  lightbox?.addEventListener('click', event => {
    if (event.target === lightbox) lightbox.close();
  });
})();
