/* Accessible interactions and form-to-WhatsApp behavior for JKCORP. */
(() => {
  'use strict';
  const $ = (selector, root = document) => root.querySelector(selector);
  const phone = '916354616851';
  const strings = {
    gu: {
      navHome:'હોમ',navAbout:'અમારા વિશે',navServices:'સેવાઓ',navProcess:'કેવી રીતે કામ કરે છે',navBooking:'બુકિંગ',navContact:'સંપર્ક ↗',
      heroEyebrow:'સ્થાનિક માર્ગદર્શન · વ્યક્તિગત સહાય',heroTitle:'તમારી સરકારી સેવાઓ,<br><em>હવે વધુ સરળ!</em>',heroText:'સરકારી દસ્તાવેજો અને ડિજિટલ સેવાઓ માટે વિશ્વાસપાત્ર સહાય — JKCORP Service Centre.',heroServices:'સેવાઓ જુઓ',heroWhatsApp:'WhatsApp પર વાત કરો',heroNote:'અમે અરજીની તૈયારીમાં સહાય કરીએ છીએ. મંજૂરી સંબંધિત સરકારી વિભાગના નિયમો પર આધારિત છે.',
      trustOne:'સરળ પ્રક્રિયા',trustTwo:'સ્પષ્ટ માર્ગદર્શન',trustThree:'સ્થાનિક સહાય',aboutEyebrow:'JKCORP વિશે',aboutTitle:'તમારા ડિજિટલ કામમાં<br><em>સાથે ચાલતી સહાય.</em>',aboutText:'JKCORP Service Centre, સારંગપુરમાં સરકારી દસ્તાવેજો અને ડિજિટલ સેવાઓ સંબંધિત પ્રક્રિયાઓ માટે લોકોને સહાય આપે છે. અમે જરૂરી માહિતી સમજવામાં અને અરજીની તૈયારીમાં માર્ગદર્શન આપીએ છીએ, જેથી દરેક પગલું વધુ સ્પષ્ટ બને.',servicesEyebrow:'સેવાઓ',servicesTitle:'તમારી જરૂરિયાત માટે<br><em>યોગ્ય સહાય.</em>',processEyebrow:'કેવી રીતે કામ કરે છે',processTitle:'સ્પષ્ટ વાતચીતથી<br><em>શરૂઆત કરીએ.</em>',processText:'તમારી જરૂરિયાત જણાવો, પ્રક્રિયા વિશે માર્ગદર્શન મેળવો અને આગળના પગલાં નક્કી કરો.',stepOneTitle:'સંપર્ક કરો',stepOneText:'ફોન અથવા WhatsApp દ્વારા તમારી જરૂરિયાત જણાવો.',stepTwoTitle:'માર્ગદર્શન મેળવો',stepTwoText:'પ્રક્રિયા અને જરૂરી આગળના પગલાં વિશે વાત કરો.',stepThreeTitle:'આગળ વધો',stepThreeText:'તમારી અનુકૂળતા મુજબ મુલાકાત માટે વિનંતી કરો.',bookingEyebrow:'મુલાકાતની વિનંતી',bookingTitle:'તમારા અનુકૂળ સમયે<br><em>વાત કરીએ.</em>',bookingText:'આ ફોર્મ WhatsAppમાં સંદેશ તૈયાર કરે છે. મોકલતા પહેલાં વિગતો તપાસી શકો છો.',labelName:'તમારું નામ',labelPhone:'ફોન નંબર',labelService:'સેવા પસંદ કરો',selectService:'સેવા પસંદ કરો',labelDate:'પસંદગીની તારીખ',labelTime:'પસંદગીનો સમય',bookingSubmit:'WhatsApp પર વિનંતી મોકલો',contactEyebrow:'સંપર્ક',contactTitle:'તમને સહાય જોઈએ છે?<br><em>ચાલો વાત કરીએ.</em>',contactText:'તમારી જરૂરિયાત જણાવવા માટે નીચેના સંપર્ક વિકલ્પોનો ઉપયોગ કરો.',whatsappLink:'WhatsApp પર સંદેશ કરો ↗',contactFormTitle:'સંદેશ તૈયાર કરો',labelMessage:'તમારો સંદેશ',contactSubmit:'WhatsApp સંદેશ તૈયાર કરો',formMissing:'કૃપા કરીને દરેક ફીલ્ડ ભરો.',openingWhatsApp:'WhatsApp ખુલી રહ્યું છે…'
    },
    en: {
      navHome:'Home',navAbout:'About',navServices:'Services',navProcess:'How it works',navBooking:'Booking',navContact:'Contact ↗',
      heroEyebrow:'LOCAL GUIDANCE · PERSONAL SUPPORT',heroTitle:'Government services,<br><em>made simpler.</em>',heroText:'Trusted assistance for government documents and digital services — JKCORP Service Centre.',heroServices:'Explore services',heroWhatsApp:'Chat on WhatsApp',heroNote:'We assist with application preparation. Approval follows the rules of the relevant government authority.',
      trustOne:'A clear process',trustTwo:'Straightforward guidance',trustThree:'Local assistance',aboutEyebrow:'ABOUT JKCORP',aboutTitle:'Guidance for your<br><em>digital needs.</em>',aboutText:'JKCORP Service Centre helps people in Sarangpur with processes related to government documents and digital services. We guide people in understanding relevant information and preparing applications, helping make each step clearer.',servicesEyebrow:'SERVICES',servicesTitle:'Assistance for<br><em>what you need.</em>',processEyebrow:'HOW IT WORKS',processTitle:'Start with a<br><em>clear conversation.</em>',processText:'Tell us what you need, get guidance about the process, and discuss the next steps.',stepOneTitle:'Get in touch',stepOneText:'Tell us what you need by phone or WhatsApp.',stepTwoTitle:'Get guidance',stepTwoText:'Discuss the process and relevant next steps.',stepThreeTitle:'Take the next step',stepThreeText:'Request a visit at a time that suits you.',bookingEyebrow:'VISIT REQUEST',bookingTitle:'Let’s talk at<br><em>a convenient time.</em>',bookingText:'This form prepares a message in WhatsApp. You can review it before sending.',labelName:'Your name',labelPhone:'Phone number',labelService:'Choose a service',selectService:'Choose a service',labelDate:'Preferred date',labelTime:'Preferred time',bookingSubmit:'Prepare WhatsApp request',contactEyebrow:'CONTACT',contactTitle:'Need assistance?<br><em>Let’s talk.</em>',contactText:'Use one of the contact options below to tell us what you need.',whatsappLink:'Message us on WhatsApp ↗',contactFormTitle:'Prepare a message',labelMessage:'Your message',contactSubmit:'Prepare WhatsApp message',formMissing:'Please complete every field.',openingWhatsApp:'Opening WhatsApp…'
    },
    hi: {
      navHome:'होम',navAbout:'हमारे बारे में',navServices:'सेवाएँ',navProcess:'कैसे काम करता है',navBooking:'बुकिंग',navContact:'संपर्क ↗',
      heroEyebrow:'स्थानीय मार्गदर्शन · व्यक्तिगत सहायता',heroTitle:'सरकारी सेवाएँ,<br><em>अब और आसान!</em>',heroText:'सरकारी दस्तावेज़ों और डिजिटल सेवाओं के लिए भरोसेमंद सहायता — JKCORP Service Centre.',heroServices:'सेवाएँ देखें',heroWhatsApp:'WhatsApp पर बात करें',heroNote:'हम आवेदन की तैयारी में सहायता करते हैं। मंज़ूरी संबंधित सरकारी विभाग के नियमों पर निर्भर करती है.',
      trustOne:'सरल प्रक्रिया',trustTwo:'स्पष्ट मार्गदर्शन',trustThree:'स्थानीय सहायता',aboutEyebrow:'JKCORP के बारे में',aboutTitle:'आपके डिजिटल काम में<br><em>साथ देने वाली सहायता.</em>',aboutText:'JKCORP Service Centre, सारंगपुर में सरकारी दस्तावेज़ों और डिजिटल सेवाओं से जुड़ी प्रक्रियाओं में लोगों की सहायता करता है। हम जानकारी समझने और आवेदन की तैयारी के लिए मार्गदर्शन देते हैं, ताकि हर कदम अधिक स्पष्ट हो.',servicesEyebrow:'सेवाएँ',servicesTitle:'आपकी ज़रूरत के लिए<br><em>उचित सहायता.</em>',processEyebrow:'कैसे काम करता है',processTitle:'स्पष्ट बातचीत से<br><em>शुरुआत करें.</em>',processText:'अपनी ज़रूरत बताएं, प्रक्रिया के बारे में मार्गदर्शन लें और अगले कदम तय करें.',stepOneTitle:'संपर्क करें',stepOneText:'फोन या WhatsApp से अपनी ज़रूरत बताएं.',stepTwoTitle:'मार्गदर्शन लें',stepTwoText:'प्रक्रिया और अगले कदमों पर बात करें.',stepThreeTitle:'आगे बढ़ें',stepThreeText:'अपनी सुविधा के अनुसार मिलने का अनुरोध करें.',bookingEyebrow:'मुलाकात का अनुरोध',bookingTitle:'आपकी सुविधा के समय<br><em>बात करते हैं.</em>',bookingText:'यह फ़ॉर्म WhatsApp में संदेश तैयार करता है। भेजने से पहले आप विवरण देख सकते हैं.',labelName:'आपका नाम',labelPhone:'फोन नंबर',labelService:'सेवा चुनें',selectService:'सेवा चुनें',labelDate:'पसंदीदा तारीख',labelTime:'पसंदीदा समय',bookingSubmit:'WhatsApp अनुरोध तैयार करें',contactEyebrow:'संपर्क',contactTitle:'क्या सहायता चाहिए?<br><em>बात करते हैं.</em>',contactText:'अपनी ज़रूरत बताने के लिए नीचे दिए संपर्क विकल्पों का उपयोग करें.',whatsappLink:'WhatsApp पर संदेश करें ↗',contactFormTitle:'संदेश तैयार करें',labelMessage:'आपका संदेश',contactSubmit:'WhatsApp संदेश तैयार करें',formMissing:'कृपया सभी फ़ील्ड भरें.',openingWhatsApp:'WhatsApp खुल रहा है…'
    }
  };
  const languageSelect = $('#language');
  const menu = $('#menu');
  const nav = $('#nav');
  const header = $('.header');
  function applyLanguage(code) {
    const safe = strings[code] ? code : 'gu';
    document.documentElement.lang = safe;
    document.querySelectorAll('[data-i18n]').forEach(element => {
      const value = strings[safe][element.dataset.i18n];
      if (value !== undefined) element.innerHTML = value;
    });
    const titles = {gu:'JKCORP Service Centre — સરકારી અને ડિજિટલ સેવાઓ | સારંગપુર, અમરેલી',en:'JKCORP Service Centre — Government & Digital Services | Sarangpur, Amreli',hi:'JKCORP Service Centre — सरकारी और डिजिटल सेवाएँ | सारंगपुर, अमरेली'};
    document.title = titles[safe];
    if (languageSelect) languageSelect.value = safe;
    try { localStorage.setItem('jkcorp-language', safe); } catch (_) {}
  }
  let initialLanguage = 'gu';
  try { initialLanguage = localStorage.getItem('jkcorp-language') || 'gu'; } catch (_) {}
  applyLanguage(initialLanguage);
  languageSelect?.addEventListener('change', () => applyLanguage(languageSelect.value));
  menu?.addEventListener('click', () => {
    const open = menu.getAttribute('aria-expanded') !== 'true';
    menu.setAttribute('aria-expanded', String(open));
    nav?.classList.toggle('is-open', open);
  });
  nav?.addEventListener('click', event => {
    if (event.target.closest('a')) { menu?.setAttribute('aria-expanded', 'false'); nav.classList.remove('is-open'); }
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav?.classList.contains('is-open')) {
      nav.classList.remove('is-open'); menu?.setAttribute('aria-expanded', 'false'); menu?.focus();
    }
  });
  window.addEventListener('scroll', () => header?.classList.toggle('is-scrolled', window.scrollY > 12), {passive:true});
  const year = $('#year');
  if (year) year.textContent = String(new Date().getFullYear());
  const contactForm = $('#contact-form');
  contactForm?.addEventListener('submit', event => {
    event.preventDefault();
    const data = new FormData(contactForm);
    const name = String(data.get('name') || '').trim();
    const customerPhone = String(data.get('phone') || '').trim();
    const service = String(data.get('service') || '').trim();
    const message = String(data.get('message') || '').trim();
    const status = $('#status');
    const copy = strings[document.documentElement.lang] || strings.gu;
    if (!name || !customerPhone || !service || !message) { if (status) status.textContent = copy.formMissing; return; }
    if (status) status.textContent = copy.openingWhatsApp;
    const content = `Hello JKCORP Service Centre, I need assistance.\nName: ${name}\nPhone: ${customerPhone}\nService: ${service}\nMessage: ${message}`;
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(content)}`, '_blank', 'noopener,noreferrer');
  });
})();
