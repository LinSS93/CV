(() => {
  'use strict';

  document.querySelectorAll('.project-explorer').forEach(explorer => {
    const tablist = explorer.querySelector('.project-tabs');
    const panels = [...explorer.querySelectorAll('[data-project]')];
    const tabs = panels.map(panel => {
      const tab = document.createElement('button');
      tab.type = 'button';
      tab.id = `${panel.id}-tab`;
      tab.textContent = panel.dataset.project;
      tab.setAttribute('role', 'tab');
      tab.setAttribute('aria-controls', panel.id);
      panel.setAttribute('role', 'tabpanel');
      panel.setAttribute('aria-labelledby', tab.id);
      panel.tabIndex = 0;
      return tab;
    });

    const select = index => {
      tabs.forEach((tab, position) => {
        const active = position === index;
        tab.setAttribute('aria-selected', String(active));
        tab.tabIndex = active ? 0 : -1;
        panels[position].hidden = !active;
      });
    };

    tabs.forEach((tab, index) => {
      tab.addEventListener('click', () => select(index));
      tab.addEventListener('keydown', event => {
        let next;
        switch (event.key) {
          case 'ArrowLeft': next = (index - 1 + tabs.length) % tabs.length; break;
          case 'ArrowRight': next = (index + 1) % tabs.length; break;
          case 'Home': next = 0; break;
          case 'End': next = tabs.length - 1; break;
          default: return;
        }
        event.preventDefault();
        select(next);
        tabs[next].focus();
      });
    });

    tablist.setAttribute('role', 'tablist');
    tablist.setAttribute('aria-labelledby', 'explorer-title');
    tablist.replaceChildren(...tabs);
    select(0);
    tablist.hidden = false;
  });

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
