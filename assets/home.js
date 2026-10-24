(() => {
  'use strict';

  const lightbox = document.getElementById('lightbox');
  const lightboxImage = document.getElementById('lightboxImage');
  const lightboxClose = document.getElementById('lightboxClose');

  function openLightbox(src, alt) {
    if (!lightbox || !lightboxImage) return;
    lightboxImage.src = src;
    lightboxImage.alt = alt || '';
    lightbox.showModal();
  }

  if (lightboxClose) lightboxClose.addEventListener('click', () => lightbox.close());
  if (lightbox) lightbox.addEventListener('click', event => { if (event.target === lightbox) lightbox.close(); });

  document.querySelectorAll('[data-carousel]').forEach(root => {
    const track = root.querySelector('.carousel-track');
    const slides = [...track.querySelectorAll('img')];
    const dots = root.querySelector('[data-dots]');
    const count = root.querySelector('[data-count]');
    if (!slides.length || !dots || !count) return;

    let index = 0;
    const render = () => {
      track.style.transform = `translateX(-${index * 100}%)`;
      [...dots.children].forEach((dot, i) => {
        dot.setAttribute('aria-current', i === index ? 'true' : 'false');
      });
      count.textContent = `${index + 1} / ${slides.length}`;
    };
    const go = step => {
      index = (index + step + slides.length) % slides.length;
      render();
    };

    dots.replaceChildren();
    slides.forEach((img, i) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.setAttribute('aria-label', `第 ${i + 1} 张`);
      dot.addEventListener('click', () => { index = i; render(); });
      dots.append(dot);
      img.addEventListener('click', () => openLightbox(img.currentSrc || img.src, img.alt));
    });

    root.querySelector('[data-prev]').addEventListener('click', () => go(-1));
    root.querySelector('[data-next]').addEventListener('click', () => go(1));
    root.addEventListener('keydown', event => {
      if (event.key === 'ArrowLeft') go(-1);
      if (event.key === 'ArrowRight') go(1);
    });
    render();
  });

  document.querySelectorAll('.mobile-menu a').forEach(link => {
    link.addEventListener('click', () => link.closest('details')?.removeAttribute('open'));
  });
})();
