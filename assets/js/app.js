/* JKCORP core UI and inquiry handling. */
(() => {
  'use strict';
  const $ = (selector, root = document) => root.querySelector(selector);
  const phone = '916354616851';
  const translations = {
    gu: {home:'હોમ',aboutNav:'અમારા વિશે',servicesNav:'સેવાઓ',processNav:'પ્રક્રિયા',bookingNav:'બુકિંગ',faqNav:'પ્રશ્નો',contactNav:'સંપર્ક કરો ↗',heroTitle:'સરકારી કામ.<br><em>સરળ અને સ્પષ્ટ.</em>',heroText:'સરકારી ફોર્મ અને ડિજિટલ સેવાઓ માટે સારંગપુરમાં સ્થાનિક માર્ગદર્શન.',heroServices:'અમારી સેવાઓ જુઓ',heroCall:'હમણાં વાત કરો',heroNote:'અરજીની તૈયારીમાં સહાય. મંજૂરી સંબંધિત સરકારી વિભાગના નિયમો પર આધારિત છે.'},
    en: {home:'Home',aboutNav:'About',servicesNav:'Services',processNav:'How it works',bookingNav:'Booking',faqNav:'FAQs',contactNav:'Contact ↗',heroTitle:'Government tasks.<br><em>Clear and simple.</em>',heroText:'Local guidance for government forms and digital services in Sarangpur.',heroServices:'Explore services',heroCall:'Call now',heroNote:'We assist with application preparation. Approval follows the rules of the relevant government authority.'},
    hi: {home:'होम',aboutNav:'हमारे बारे में',servicesNav:'सेवाएँ',processNav:'प्रक्रिया',bookingNav:'बुकिंग',faqNav:'प्रश्न',contactNav:'संपर्क करें ↗',heroTitle:'सरकारी काम।<br><em>सरल और स्पष्ट।</em>',heroText:'सारंगपुर में सरकारी फ़ॉर्म और डिजिटल सेवाओं के लिए स्थानीय मार्गदर्शन।',heroServices:'सेवाएँ देखें',heroCall:'अभी कॉल करें',heroNote:'हम आवेदन की तैयारी में सहायता करते हैं। स्वीकृति संबंधित सरकारी प्राधिकरण के नियमों पर निर्भर है।'}
  };

  const languageSelect = $('#language');
  const themeSelect = $('#theme');
  const menu = $('#menu');
  const nav = $('#nav');
  const header = $('.header');

  function applyLanguage(code) {
    const safe = translations[code] ? code : 'gu';
    document.documentElement.lang = safe;
    document.querySelectorAll('[data-t]').forEach(element => {
      const value = translations[safe][element.dataset.t];
      if (value !== undefined) element.innerHTML = value;
    });
    document.title = safe === 'en' ? 'JKCORP Service Center — Government & Digital Services | Sarangpur, Amreli' : safe === 'hi' ? 'JKCORP Service Center — सरकारी और डिजिटल सेवाएँ | सारंगपुर, अमरेली' : 'JKCORP Service Center — સરકારી અને ડિજિટલ સેવાઓ | સારંગપુર, અમરેલી';
    try { localStorage.setItem('jkcorp-language', safe); } catch (_) {}
  }

  function applyTheme(theme) {
    const safe = ['ocean','midnight','sunset'].includes(theme) ? theme : 'ocean';
    document.body.dataset.theme = safe;
    if (themeSelect) themeSelect.value = safe;
    try { localStorage.setItem('jkcorp-theme', safe); } catch (_) {}
  }

  try { applyLanguage(localStorage.getItem('jkcorp-language') || 'gu'); applyTheme(localStorage.getItem('jkcorp-theme') || 'ocean'); } catch (_) { applyLanguage('gu'); applyTheme('ocean'); }
  languageSelect?.addEventListener('change', () => applyLanguage(languageSelect.value));
  themeSelect?.addEventListener('change', () => applyTheme(themeSelect.value));

  menu?.addEventListener('click', () => {
    const open = menu.getAttribute('aria-expanded') !== 'true';
    menu.setAttribute('aria-expanded', String(open));
    nav?.classList.toggle('is-open', open);
  });
  nav?.addEventListener('click', event => {
    if (event.target.closest('a')) { menu?.setAttribute('aria-expanded','false'); nav.classList.remove('is-open'); }
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav?.classList.contains('is-open')) {
      nav.classList.remove('is-open'); menu?.setAttribute('aria-expanded','false'); menu?.focus();
    }
  });
  window.addEventListener('scroll', () => header?.classList.toggle('is-scrolled', window.scrollY > 12), {passive:true});

  const form = $('#contact-form');
  form?.addEventListener('submit', event => {
    event.preventDefault();
    const data = new FormData(form);
    const name = String(data.get('name') || '').trim();
    const customerPhone = String(data.get('phone') || '').trim();
    const service = String(data.get('service') || '').trim();
    const message = String(data.get('message') || '').trim();
    const status = $('#status');
    if (!name || !customerPhone || !service || !message) {
      const code = document.documentElement.lang;
      if (status) status.textContent = code === 'en' ? 'Please complete every field.' : code === 'hi' ? 'कृपया सभी फ़ील्ड भरें।' : 'બધા ફીલ્ડ પૂર્ણ કરો.';
      return;
    }
    const code = document.documentElement.lang;
    const prefix = code === 'en' ? 'Hello JKCORP, I need help.' : code === 'hi' ? 'नमस्ते JKCORP, मुझे सहायता चाहिए।' : 'નમસ્તે JKCORP, મને સહાય જોઈએ છે.';
    const content = `${prefix}\nName: ${name}\nPhone: ${customerPhone}\nService: ${service}\nMessage: ${message}`;
    if (status) status.textContent = code === 'en' ? 'Opening WhatsApp…' : code === 'hi' ? 'WhatsApp खुल रहा है…' : 'WhatsApp ખુલી રહ્યું છે…';
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(content)}`, '_blank', 'noopener,noreferrer');
  });
})();
