/* Optional, once-only entrance for contents that are already visible by default. */
(() => {
  'use strict';
  if (!('IntersectionObserver' in window) || !window.matchMedia) return;
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (motion.matches || navigator.connection?.saveData ||
      (navigator.deviceMemory && navigator.deviceMemory <= 2) ||
      (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2)) return;

  const revealTargets = document.querySelectorAll('[data-reveal]');
  let remaining = revealTargets.length;
  if (!remaining) return;

  function hashTarget() {
    try {
      return document.getElementById(decodeURIComponent(location.hash.slice(1)));
    } catch {
      return null;
    }
  }

  const observer = new IntersectionObserver(entries => {
    const target = hashTarget();
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const element = entry.target;
      observer.unobserve(element);
      remaining -= 1;
      if (!motion.matches && !element.contains(target) && !target?.contains(element) &&
          !element.contains(document.activeElement)) element.classList.add('is-revealed');
    }
    if (!remaining) observer.disconnect();
  }, { rootMargin: '0px 0px -4% 0px' });
  revealTargets.forEach(element => observer.observe(element));
})();
