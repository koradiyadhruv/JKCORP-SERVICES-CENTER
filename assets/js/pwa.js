/* Register the GitHub Pages PWA without blocking the website. */
(() => {
  if (!('serviceWorker' in navigator)) return;
  window.addEventListener('load', () => {
    const base = document.querySelector('base')?.href || `${location.origin}/JKCORP-SERVICES-CENTER/`;
    navigator.serviceWorker.register(new URL('sw.js', base), { scope: new URL('./', base).pathname })
      .then(registration => registration.update())
      .catch(() => {});
  });
})();
