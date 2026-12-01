(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);

  // Header state and resilient mobile navigation.
  const header = $('.header');
  const updateHeader = () => header?.classList.toggle('is-scrolled', window.scrollY > 12);
  window.addEventListener('scroll', updateHeader, { passive: true });
  updateHeader();

  // Correct known text defects even if old cached HTML is still delivered briefly.
  const replacements = new Map([
    ['Sevices', 'ડિજિટલ સેવાઓ'],
    ['નેયે', 'ના'],
    ['નેનો', 'ના']
  ]);
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walk.nextNode()) {
    let value = walk.currentNode.nodeValue;
    replacements.forEach((replacement, broken) => { value = value.split(broken).join(replacement); });
    walk.currentNode.nodeValue = value;
  }

  // Reveal content when supported, while preserving all content without JavaScript.
  const revealTargets = document.querySelectorAll('.cards > a, .steps article, .extra-card, .faqs details');
  revealTargets.forEach(target => target.classList.add('jk-reveal'));
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealTargets.forEach(target => observer.observe(target));
  } else {
    revealTargets.forEach(target => target.classList.add('is-visible'));
  }

  // Reading progress and back-to-top control.
  if (!$('.jk-reading-progress')) {
    const progress = document.createElement('div');
    progress.className = 'jk-reading-progress';
    progress.setAttribute('aria-hidden', 'true');
    progress.innerHTML = '<span></span>';
    document.body.append(progress);
  }
  if (!$('.jk-top-button')) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'jk-top-button';
    button.setAttribute('aria-label', 'Back to top');
    button.textContent = '↑';
    button.addEventListener('click', () => window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }));
    document.body.append(button);
  }

  let scheduled = false;
  const update = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const percent = max > 0 ? Math.min(100, Math.max(0, window.scrollY / max * 100)) : 0;
    const bar = $('.jk-reading-progress span');
    const button = $('.jk-top-button');
    if (bar) bar.style.width = `${percent}%`;
    button?.classList.toggle('is-visible', window.scrollY > 420);
    scheduled = false;
  };
  window.addEventListener('scroll', () => {
    if (!scheduled) { scheduled = true; requestAnimationFrame(update); }
  }, { passive: true });
  update();

  // Add safe-area-aware call and booking actions on phones.
  if (!$('.jk-mobile-actions')) {
    const dock = document.createElement('nav');
    dock.className = 'jk-mobile-actions';
    dock.setAttribute('aria-label', 'Quick contact');
    dock.innerHTML = '<a href="tel:+916354616851">ફોન કરો</a><a href="#booking">મુલાકાત બુક કરો</a>';
    document.body.append(dock);
  }

  // Register the PWA on the GitHub Pages project-site scope.
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(() => {});
    }, { once: true });
  }
})();
