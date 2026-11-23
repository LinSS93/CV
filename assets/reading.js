/* C3: Measure chapter positions on layout changes, then reuse them while scrolling. */
(() => {
  'use strict';
  const main = document.querySelector('main');
  const dialog = document.getElementById('readingDialog');
  const current = document.getElementById('readingCurrent');
  const nav = document.getElementById('readingNav');
  if (!main || !dialog || !current || !nav) return;

  const root = document.documentElement;
  const meter = document.querySelector('.site-reading-meter');
  const label = document.querySelector('[data-reading-label]')?.dataset.readingLabel || current.textContent;
  const chapterSelector = '[id][data-reading-title]';
  const headerLinks = [...document.querySelectorAll('.report-chrome nav a[href^="#"]')];
  let chapters = [];
  let positions = [];
  let maxScroll = 0;
  let lastProgress;
  let currentChapter;
  let frame = 0;
  let directoryDirty = true;
  let layoutDirty = true;

  function buildDirectory() {
    chapters = [...main.querySelectorAll(chapterSelector)].map((section, index) => {
      const link = document.createElement('a');
      const number = document.createElement('span');
      number.textContent = String(index + 1).padStart(2, '0');
      const title = section.dataset.readingTitle;
      link.href = `#${encodeURIComponent(section.id)}`;
      link.append(number, document.createTextNode(title));
      return { section, link, label: `${number.textContent} / ${title}` };
    });
    nav.replaceChildren(...chapters.map(chapter => chapter.link));
    currentChapter = null;
  }

  function measure() {
    positions = chapters
      .filter(({ section }) => section.getClientRects().length > 0)
      .map(chapter => ({ chapter, top: chapter.section.getBoundingClientRect().top + scrollY }))
      .sort((a, b) => a.top - b.top);
    maxScroll = Math.max(0, root.scrollHeight - innerHeight);
  }

  function chapterAt(y) {
    let low = 0;
    let high = positions.length;
    while (low < high) {
      const mid = Math.floor((low + high) / 2);
      if (positions[mid].top <= y) low = mid + 1;
      else high = mid;
    }
    return positions[low - 1]?.chapter;
  }

  function update() {
    frame = 0;
    if (directoryDirty) buildDirectory();
    if (layoutDirty) measure();
    directoryDirty = false;
    layoutDirty = false;

    const progress = maxScroll ? Math.min(1, Math.max(0, scrollY / maxScroll)) : 0;
    if (progress !== lastProgress) {
      meter?.style.setProperty('--reading-progress', String(progress));
      lastProgress = progress;
    }
    const active = chapterAt(scrollY + innerHeight * .36);
    if (currentChapter === active) return;
    currentChapter?.link.removeAttribute('aria-current');
    active?.link.setAttribute('aria-current', 'location');
    current.textContent = active?.label ?? label;
    for (const link of headerLinks) {
      if (link.hash === active?.link.hash) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
    currentChapter = active;
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(update);
  }

  function invalidateLayout() {
    layoutDirty = true;
    schedule();
  }

  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', invalidateLayout);
  window.addEventListener('hashchange', invalidateLayout);
  main.addEventListener('toggle', invalidateLayout, true);
  main.addEventListener('load', invalidateLayout, true);
  document.fonts?.ready.then(invalidateLayout);
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(invalidateLayout);
    observer.observe(main);
    observer.observe(document.body);
  }
  if ('MutationObserver' in window) {
    const containsChapter = node => node.matches?.(chapterSelector) || node.querySelector?.(chapterSelector);
    new MutationObserver(records => {
      for (const record of records) {
        if (record.attributeName === 'data-reading-title' ||
            (record.attributeName === 'id' && record.target.hasAttribute('data-reading-title')) ||
            [...record.addedNodes, ...record.removedNodes].some(containsChapter)) {
          directoryDirty = true;
        }
      }
      invalidateLayout();
    }).observe(main, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['id', 'data-reading-title', 'hidden', 'open', 'class', 'style'] });
  }

  document.getElementById('readingOpen')?.addEventListener('click', () => dialog.showModal());
  document.getElementById('readingClose')?.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
  });
  nav.addEventListener('click', event => {
    const link = event.target.closest('a');
    if (!link || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const target = document.getElementById(decodeURIComponent(link.hash.slice(1)));
    dialog.close();
    if (target) {
      if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
      requestAnimationFrame(() => target.focus({ preventScroll: true }));
    }
  });
  document.getElementById('reportPrint')?.addEventListener('click', () => {
    dialog.close();
    window.print();
  });
  let printState;
  window.addEventListener('beforeprint', () => {
    if (printState) return;
    printState = [...main.querySelectorAll('details')].map(details => [details, details.open]);
    for (const [details] of printState) details.open = true;
  });
  window.addEventListener('afterprint', () => {
    for (const [details, open] of printState ?? []) details.open = open;
    printState = undefined;
    invalidateLayout();
  });
  update();
})();
