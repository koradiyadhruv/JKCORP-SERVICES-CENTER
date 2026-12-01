/* Progressive enhancements: service search, quick contact, saved preferences, reading progress. */
(() => {
  'use strict';
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const words = {
    gu: { search: 'તમને કઈ સેવા જોઈએ છે?', all: 'બધી સેવાઓ', documents: 'દસ્તાવેજો', online: 'ઓનલાઇન અરજી', digital: 'ડિજિટલ સેવાઓ', result: n => `${n} સેવાઓ મળી`, none: 'મેળ ખાતી સેવા મળી નથી. ફોનથી અમારો સંપર્ક કરો.', call: 'ફોન કરો', visit: 'મુલાકાત બુક કરો', top: 'ઉપર જાઓ', filters: 'સેવા પસંદ કરો', quick: 'ઝડપી સંપર્ક' },
    en: { search: 'What service do you need?', all: 'All services', documents: 'Documents', online: 'Online applications', digital: 'Digital services', result: n => `${n} services found`, none: 'No matching service. Please call us for help.', call: 'Call us', visit: 'Request a visit', top: 'Back to top', filters: 'Filter services', quick: 'Quick contact' },
    hi: { search: 'आपको कौन सी सेवा चाहिए?', all: 'सभी सेवाएँ', documents: 'दस्तावेज़', online: 'ऑनलाइन आवेदन', digital: 'डिजिटल सेवाएँ', result: n => `${n} सेवाएँ मिलीं`, none: 'कोई सेवा नहीं मिली। कृपया हमें फोन करें।', call: 'कॉल करें', visit: 'मुलाकात माँगें', top: 'ऊपर जाएँ', filters: 'सेवा छाँटें', quick: 'त्वरित संपर्क' }
  };
  const language = () => words[document.documentElement.lang] || words.gu;
  const safely = fn => { try { fn(); } catch (_) { /* Storage is optional; core navigation still works. */ } };

  const languageSelect = $('#language');
  const themeSelect = $('#theme');
  safely(() => {
    const savedLanguage = localStorage.getItem('jkcorp-language');
    const savedTheme = localStorage.getItem('jkcorp-theme');
    if (savedLanguage && languageSelect && [...languageSelect.options].some(option => option.value === savedLanguage)) {
      languageSelect.value = savedLanguage;
      languageSelect.dispatchEvent(new Event('change', { bubbles: true }));
    }
    if (savedTheme && themeSelect && [...themeSelect.options].some(option => option.value === savedTheme)) {
      themeSelect.value = savedTheme;
      themeSelect.dispatchEvent(new Event('change', { bubbles: true }));
    }
    languageSelect?.addEventListener('change', () => localStorage.setItem('jkcorp-language', languageSelect.value));
    themeSelect?.addEventListener('change', () => localStorage.setItem('jkcorp-theme', themeSelect.value));
  });

  const cards = $$('.cards > a');
  const section = $('#services');
  const cardGrid = $('.cards', section || document);
  if (cards.length && cardGrid && section) {
    const categoryKeys = ['documents', 'online', 'digital'];
    cards.forEach((card, index) => { card.dataset.serviceCategory = categoryKeys[index] || 'other'; });
    const tools = document.createElement('div');
    tools.className = 'jk-service-tools';
    const search = document.createElement('input');
    search.className = 'jk-service-search';
    search.type = 'search';
    search.id = 'jk-service-search';
    search.placeholder = language().search;
    search.setAttribute('aria-label', language().search);
    const filters = document.createElement('div');
    filters.className = 'jk-filter-list';
    filters.setAttribute('role', 'group');
    filters.setAttribute('aria-label', language().filters);
    const status = document.createElement('p');
    status.className = 'jk-filter-status';
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');
    const empty = document.createElement('p');
    empty.className = 'jk-service-empty';
    empty.hidden = true;
    let activeCategory = 'all';
    const buttons = [];
    [['all', 'all'], ['documents', 'documents'], ['online', 'online'], ['digital', 'digital']].forEach(([key, label]) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'jk-filter';
      button.dataset.category = key;
      button.textContent = language()[label];
      button.setAttribute('aria-pressed', String(key === activeCategory));
      button.addEventListener('click', () => {
        activeCategory = key;
        buttons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
        updateCards();
      });
      buttons.push(button);
      filters.append(button);
    });
    tools.append(search, filters);
    cardGrid.before(tools, status);
    cardGrid.after(empty);
    function updateCards() {
      const text = search.value.trim().toLocaleLowerCase();
      let visible = 0;
      cards.forEach(card => {
        const shown = (!text || card.textContent.toLocaleLowerCase().includes(text)) && (activeCategory === 'all' || card.dataset.serviceCategory === activeCategory);
        card.hidden = !shown;
        if (shown) visible += 1;
      });
      status.textContent = visible ? language().result(visible) : language().none;
      empty.textContent = language().none;
      empty.hidden = visible !== 0;
    }
    search.addEventListener('input', updateCards);
    languageSelect?.addEventListener('change', () => {
      const text = language();
      search.placeholder = text.search;
      search.setAttribute('aria-label', text.search);
      filters.setAttribute('aria-label', text.filters);
      buttons.forEach(button => { button.textContent = text[button.dataset.category]; });
      updateCards();
    });
    updateCards();
  }

  cards.forEach((card, index) => card.addEventListener('click', () => {
    const value = ['documents', 'online', 'digital'][index];
    ['#booking-service', '#contact-service'].forEach(selector => {
      const select = $(selector);
      if (select && [...select.options].some(option => option.value === value)) select.value = value;
    });
  }));

  const dateInput = $('#booking-date');
  if (dateInput) {
    const now = new Date();
    dateInput.min = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  }

  const progress = document.createElement('div');
  progress.className = 'jk-reading-progress';
  progress.setAttribute('aria-hidden', 'true');
  progress.innerHTML = '<span></span>';
  document.body.append(progress);
  const topButton = document.createElement('button');
  topButton.type = 'button';
  topButton.className = 'jk-top-button';
  topButton.textContent = '↑';
  topButton.setAttribute('aria-label', language().top);
  topButton.addEventListener('click', () => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  });
  document.body.append(topButton);
  let scheduled = false;
  function updateScrollControls() {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const percent = max > 0 ? Math.min(100, Math.max(0, window.scrollY / max * 100)) : 0;
    $('.jk-reading-progress span').style.width = `${percent}%`;
    topButton.classList.toggle('is-visible', window.scrollY > 420);
    scheduled = false;
  }
  window.addEventListener('scroll', () => {
    if (!scheduled) { scheduled = true; requestAnimationFrame(updateScrollControls); }
  }, { passive: true });
  window.addEventListener('resize', updateScrollControls, { passive: true });
  updateScrollControls();
  languageSelect?.addEventListener('change', () => topButton.setAttribute('aria-label', language().top));

  const dock = document.createElement('nav');
  dock.className = 'jk-mobile-actions';
  dock.setAttribute('aria-label', language().quick);
  const call = document.createElement('a');
  call.href = 'tel:+916354616851';
  const visit = document.createElement('a');
  visit.href = '#booking';
  dock.append(call, visit);
  document.body.append(dock);
  function updateDock() {
    call.textContent = language().call;
    visit.textContent = language().visit;
    dock.setAttribute('aria-label', language().quick);
  }
  updateDock();
  languageSelect?.addEventListener('change', updateDock);
})();
