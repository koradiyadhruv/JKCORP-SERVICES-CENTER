const API_URL = document.querySelector('meta[name="jkcorp-api-url"]')?.content.trim().replace(/\/$/, '') || '';

(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const phone = '916354616851';

  function langText() {
    const code = document.documentElement.lang;
    if (code === 'en') return { sent: 'Request submitted. We will confirm by phone.', unavailable: 'Online submission is unavailable. Please call or use WhatsApp.', call: 'Call us', visit: 'Request visit' };
    if (code === 'hi') return { sent: 'अनुरोध भेजा गया। हम फोन पर पुष्टि करेंगे।', unavailable: 'ऑनलाइन सबमिशन उपलब्ध नहीं है। कृपया कॉल करें या WhatsApp उपयोग करें।', call: 'कॉल करें', visit: 'मुलाकात माँगें' };
    return { sent: 'વિનંતી મોકલી. અમે ફોનથી પુષ્ટિ કરીશું.', unavailable: 'ઓનલાઇન વિનંતી ઉપલબ્ધ નથી. ફોન અથવા WhatsAppનો ઉપયોગ કરો.', call: 'ફોન કરો', visit: 'મુલાકાત બુક કરો' };
  }

  const bookingForm = $('#booking-form');
  bookingForm?.addEventListener('submit', async event => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const payload = {
      name: String(data.get('name') || '').trim(),
      phone: String(data.get('phone') || '').trim(),
      service: String(data.get('service') || '').trim(),
      date: String(data.get('date') || '').trim(),
      time: String(data.get('time') || '').trim()
    };
    const status = $('#booking-status');
    if (!payload.name || !payload.phone || !payload.service || !payload.date || !payload.time) {
      if (status) status.textContent = langText().unavailable;
      return;
    }

    if (API_URL) {
      try {
        const response = await fetch(`${API_URL}/api/bookings`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload)
        });
        if (!response.ok) throw new Error('Booking request failed');
        if (status) status.textContent = langText().sent;
        form.reset();
        return;
      } catch (_) {}
    }

    const message = `Hello JKCORP, I would like to request a visit.\nName: ${payload.name}\nPhone: ${payload.phone}\nService: ${payload.service}\nDate: ${payload.date}\nTime: ${payload.time}`;
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
  });

  const launcher = $('#chat-launcher');
  const chat = $('#chat-panel');
  const close = $('#chat-close');
  launcher?.addEventListener('click', () => {
    if (!chat) return;
    const open = chat.hidden;
    chat.hidden = !open;
    launcher.setAttribute('aria-expanded', String(open));
  });
  close?.addEventListener('click', () => {
    if (!chat) return;
    chat.hidden = true;
    launcher?.setAttribute('aria-expanded', 'false');
    launcher?.focus();
  });

  const chatContent = chat?.querySelector('.chat-content');
  if (chatContent) {
    const code = document.documentElement.lang;
    const title = code === 'en' ? 'How can we help?' : code === 'hi' ? 'हम आपकी कैसे मदद करें?' : 'અમે કેવી રીતે મદદ કરી શકીએ?';
    const button = code === 'en' ? 'Start WhatsApp chat' : code === 'hi' ? 'WhatsApp चैट शुरू करें' : 'WhatsApp ચેટ શરૂ કરો';
    chatContent.innerHTML = `<h2>${title}</h2><a class="primary" href="https://wa.me/${phone}?text=${encodeURIComponent('Hello JKCORP')}" target="_blank" rel="noopener noreferrer">${button}</a>`;
  }

  const dateInput = $('#booking-date');
  if (dateInput) {
    const now = new Date();
    dateInput.min = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  }
})();
