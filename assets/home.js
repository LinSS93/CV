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
  const previewCaption = document.getElementById('lightboxCaption');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const singlePhoto = window.matchMedia('(max-width: 650px)');

  document.querySelectorAll('[data-gallery]').forEach(track => {
    const card = track.closest('.gallery-card');
    const controls = card.querySelector('.gallery-buttons');
    const counter = card.querySelector('[data-gallery-count]');
    const slides = [...track.querySelectorAll('a')];

    const currentIndex = () => {
      const origin = slides[0].offsetLeft;
      let nearest = 0;
      let bestDistance = Infinity;
      slides.forEach((slide, index) => {
        const distance = Math.abs((slide.offsetLeft - origin) - track.scrollLeft);
        if (distance < bestDistance) {
          bestDistance = distance;
          nearest = index;
        }
      });
      return nearest;
    };

    // C9: Keep the slide counter synced with the visible frameless horizontal photo.
    const syncCounter = () => {
      const index = currentIndex();
      if (counter) counter.textContent = `${index + 1} / ${slides.length}`;
    };
    if ('onscrollend' in track) {
      track.addEventListener('scrollend', syncCounter);
    } else {
      let fitTimer;
      track.addEventListener('scroll', () => {
        clearTimeout(fitTimer);
        fitTimer = setTimeout(syncCounter, 120);
      }, { passive: true });
    }
    singlePhoto.addEventListener('change', syncCounter);
    syncCounter();

    const move = direction => {
      const limit = track.scrollWidth - track.clientWidth;
      const origin = slides[0].offsetLeft;
      const stops = [...new Set(slides.map(slide => Math.min(slide.offsetLeft - origin, limit)))];
      const current = stops.reduce((nearest, stop, index) => {
        const distance = Math.abs(stop - track.scrollLeft);
        return distance < nearest.distance ? { index, distance } : nearest;
      }, { index: 0, distance: Infinity });
      const next = (current.index + direction + stops.length) % stops.length;

      track.scrollTo({
        left: stops[next],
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
        const img = slide.querySelector('img');
        preview.alt = img.alt;
        preview.src = slide.href;
        if (previewCaption) previewCaption.textContent = img.alt;
        lightbox.showModal();
      });
    });
  });

  lightbox?.addEventListener('click', event => {
    if (event.target === lightbox) lightbox.close();
  });

  // C17: Sync top navigation active state and reading progress bar on click, hashchange, and scroll.
  const navLinks = [...document.querySelectorAll('.site-nav a[href^="#"]')];
  const readingMeter = document.querySelector('.site-reading-meter');
  const updateReadingProgress = () => {
    if (!readingMeter) return;
    const max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    const progress = max ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    readingMeter.style.setProperty('--reading-progress', String(progress));
  };

  if (navLinks.length || readingMeter) {
    const targets = navLinks
      .map(link => ({ link, id: link.getAttribute('href').slice(1), el: document.getElementById(link.getAttribute('href').slice(1)) }))
      .filter(item => item.el);
    let lockUntil = 0;

    const setActive = id => {
      navLinks.forEach(link => {
        if (link.getAttribute('href') === `#${id}`) link.setAttribute('aria-current', 'page');
        else link.removeAttribute('aria-current');
      });
    };

    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        const id = link.getAttribute('href').slice(1);
        setActive(id);
        lockUntil = performance.now() + 700;
      });
    });

    window.addEventListener('hashchange', () => {
      const id = location.hash.slice(1);
      if (targets.some(t => t.id === id)) setActive(id);
    });

    let raf = 0;
    const syncScroll = () => {
      raf = 0;
      updateReadingProgress();
      if (!targets.length || performance.now() < lockUntil) return;
      const y = window.scrollY + 140;
      let active = targets[0]?.id;
      const ordered = [...targets].sort((a, b) => a.el.offsetTop - b.el.offsetTop);
      for (const item of ordered) {
        if (item.el.getBoundingClientRect().top + window.scrollY <= y) active = item.id;
      }
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 24) {
        active = ordered[ordered.length - 1]?.id || active;
      }
      if (active) setActive(active);
    };
    const scheduleSync = () => {
      if (!raf) raf = requestAnimationFrame(syncScroll);
    };
    window.addEventListener('scroll', scheduleSync, { passive: true });
    window.addEventListener('resize', scheduleSync);
    if (location.hash && targets.some(t => t.id === location.hash.slice(1))) setActive(location.hash.slice(1));
    updateReadingProgress();
  }

  // C3: Lightweight pointer spotlight on desktop fine pointers only.
  if (window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches) {
    document.querySelectorAll('[data-spotlight]').forEach(panel => {
      panel.addEventListener('pointermove', event => {
        const rect = panel.getBoundingClientRect();
        panel.style.setProperty('--mx', `${event.clientX - rect.left}px`);
        panel.style.setProperty('--my', `${event.clientY - rect.top}px`);
      }, { passive: true });
    });
  }
})();
