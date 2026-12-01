/* JKCORP PWA registration and install control. */
(() => {
  'use strict';
  const replacements = new Map([['Sevices','ડિજિટલ સેવાઓ'],['Digital Sevices','ડિજિટલ સેવાઓ'],['નેયે','ના']]);
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    let value = walker.currentNode.nodeValue;
    replacements.forEach((replacement, broken) => { value = value.split(broken).join(replacement); });
    if (value !== walker.currentNode.nodeValue) walker.currentNode.nodeValue = value;
  }

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js', {scope:'./'}).catch(() => {}), {once:true});
  }

  let deferredPrompt = null;
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'jk-install-button';
  button.hidden = true;
  button.textContent = document.documentElement.lang === 'en' ? 'Install app' : document.documentElement.lang === 'hi' ? 'ऐप इंस्टॉल करें' : 'એપ ઇન્સ્ટોલ કરો';
  button.addEventListener('click', async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    deferredPrompt = null;
    button.hidden = true;
  });
  document.body.append(button);
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault(); deferredPrompt = event; button.hidden = false;
  });
  window.addEventListener('appinstalled', () => { deferredPrompt = null; button.hidden = true; });
})();
