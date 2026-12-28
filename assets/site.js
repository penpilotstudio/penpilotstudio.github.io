// PenPilot Studio – shared script for every page
(function () {
  // ==== Only these values need to change ====
  const CONFIG = {
    brand: 'PenPilot Studio',
    whatsapp: '918059131128'    // with country code, without +
  };
  // ==========================================

  const waLink = text => `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(text)}`;
  const topic = document.body.dataset.topic || '';

  const MSG = {
    en: {
      hi: `Hi ${CONFIG.brand} 👋 I'd like a free quote for handwritten work.\n\n• *Name:* \n• *Work (practical file / notes / assignment / fair copy):* \n• *Course & subject:* \n• *Approx. pages:* \n• *Needed by:* \n• *Delivery city:* \n\n(I'll attach photos of my content)`,
      job: c => `Hi ${CONFIG.brand} 👋 I want to apply as a handwriting writer${c ? ' in ' + c : ''}.\n\n• *Name:* \n• *${c ? 'Area in ' + c : 'City & area'}:* \n• *Age:* \n• *Languages I can write:* \n• *Part-time / full-time:* \n\n(I'll attach a photo of one page of my handwriting)`,
      sample: `Hi ${CONFIG.brand}, before ordering I'd like to see handwriting samples from your other writers.

My course / subject:`,
      order: t => `Hi ${CONFIG.brand}, I'd like to place an order.\n\n• Name: \n• Type of work: ${t}\n• Pages (one side / both sides): \n• Plan (writing only / all-inclusive): \n• Needed by: \n• Delivery city: \n\n(Attaching photos of my content)`,
      digi: t => `Hi ${CONFIG.brand} 👋 I'd like a free quote for ${t}.\n\n• *Name:* \n• *Course & subject:* \n• *Pages / slides:* \n• *Needed by:* \n\n(I'll attach my content and any format / guidelines)`
    },
    hi: {
      hi: `नमस्ते ${CONFIG.brand} 👋 मुझे हाथ से लिखाई के काम का फ्री कोटेशन चाहिए।\n\n• *नाम:* \n• *काम (प्रैक्टिकल फाइल / नोट्स / असाइनमेंट / फेयर कॉपी):* \n• *कोर्स और विषय:* \n• *लगभग पेज:* \n• *कब तक चाहिए:* \n• *डिलीवरी शहर:* \n\n(कंटेंट की फोटो साथ में भेज रहे हैं)`,
      sample: `नमस्ते ${CONFIG.brand}, ऑर्डर से पहले मुझे आपके दूसरे राइटर्स की लिखाई के सैंपल देखने हैं।

मेरा कोर्स / विषय:`,
      order: t => `नमस्ते ${CONFIG.brand}, मुझे ऑर्डर देना है।\n\n• नाम: \n• काम का प्रकार: ${t}\n• पेज (एक तरफ / दोनों तरफ): \n• प्लान (सिर्फ़ लिखाई / सब कुछ शामिल): \n• कब तक चाहिए: \n• डिलीवरी शहर: \n\n(कंटेंट की फोटो साथ में भेज रहे हैं)`,
      digi: t => `नमस्ते ${CONFIG.brand} 👋 मुझे ${t} का फ्री कोटेशन चाहिए।\n\n• *नाम:* \n• *कोर्स और विषय:* \n• *पेज / स्लाइड:* \n• *कब तक चाहिए:* \n\n(कंटेंट और फॉर्मेट / गाइडलाइन साथ में भेज रहे हैं)`
    }
  };

  function setOrderLinks(lang) {
    const m = MSG[lang] || MSG.en;
    const jobCity = topic.startsWith('Writer job – ') ? topic.slice(13).replace('India', '') : null;
    // typed / digital services (no handwriting, no delivery) get their own message
    const digi = ['PPT / presentation', 'Typing (Word / PDF)', 'Assignment / report typing & formatting'].includes(topic);
    const greet = topic.startsWith('Writer job') ? MSG.en.job(jobCity) : digi ? m.digi(topic) : m.hi;
    // While the "Hiring closed" note is on the page, the floating button's message starts with it too
    const closed = document.querySelector('.wa-note')
      ? '*Hiring closed.* If you are a writer, please don’t message.\n*भर्ती बंद है।* अगर आप राइटर हैं तो कृपया मैसेज न करें।\n\n' : '';
    document.querySelectorAll('[data-wa]').forEach(el => { el.href = waLink(closed + greet); });
    document.querySelectorAll('[data-sample]').forEach(el => { el.href = waLink(m.sample); });
    document.querySelectorAll('[data-order]').forEach(el => { el.href = waLink(digi && !el.dataset.order ? m.digi(topic) : m.order(el.dataset.order || topic)); });
  }
  setOrderLinks(document.documentElement.lang === 'hi' ? 'hi' : 'en');
  window.PP = { CONFIG, waLink, setOrderLinks };

  document.querySelectorAll('[data-brand]').forEach(el => { el.textContent = CONFIG.brand; });
  document.querySelectorAll('.year').forEach(el => { el.textContent = new Date().getFullYear(); });

  // Mobile menu
  const header = document.querySelector('.site-header');
  const menuBtn = document.querySelector('.menu-toggle');
  if (menuBtn) {
    const setMenu = open => {
      header.classList.toggle('menu-open', open);
      menuBtn.setAttribute('aria-expanded', open);
    };
    menuBtn.addEventListener('click', () => setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'));
    document.querySelectorAll('.mobile-menu a').forEach(a => a.addEventListener('click', () => setMenu(false)));
    document.addEventListener('click', e => { if (!e.target.closest('.site-header')) setMenu(false); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
  }

  // Header shadow once scrolled
  const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 10);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // WhatsApp quick-quote form: answers become a pre-typed WhatsApp message (nothing is stored or sent anywhere else)
  const form = document.querySelector('[data-enquiry]');
  if (form) {
    const isHi = () => document.documentElement.lang === 'hi';
    const F = {
      en: {
        head: `Hi ${CONFIG.brand}, I'd like a quote.`, name: 'Name', work: 'Work', course: 'Course / subject', pages: 'Pages',
        date: 'Needed by', plan: 'Plan', city: 'Delivery city', note: 'Note',
        one: 'one side', both: 'both sides', writing: 'Writing only', all: 'All-inclusive', unsure: 'Not sure – please suggest',
        photos: '(Attaching photos of my content)',
        done: 'WhatsApp opened ✓ Now attach photos of your content and press send.', again: 'Didn’t open? Tap here'
      },
      hi: {
        head: `नमस्ते ${CONFIG.brand}, मुझे कोटेशन चाहिए।`, name: 'नाम', work: 'काम', course: 'कोर्स / विषय', pages: 'पेज',
        date: 'कब तक चाहिए', plan: 'प्लान', city: 'डिलीवरी शहर', note: 'नोट',
        one: 'एक तरफ', both: 'दोनों तरफ', writing: 'सिर्फ़ लिखाई', all: 'सब कुछ शामिल', unsure: 'पता नहीं – आप बताइए',
        photos: '(कंटेंट की फोटो साथ में भेज रहे हैं)',
        done: 'WhatsApp खुल गया ✓ अब कंटेंट की फोटो लगाकर send दबाएँ।', again: 'नहीं खुला? यहाँ दबाएँ'
      }
    };
    const el = n => form.elements[n];
    const val = n => (el(n).value || '').trim();
    const radio = n => (form.querySelector(`input[name="${n}"]:checked`) || {}).value;
    const done = form.querySelector('.enq-done');
    const today = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    el('date').min = today;
    const pageCount = () => Math.max(0, Math.min(999, parseInt(val('pages'), 10) || 0));
    const fmtDate = d => {
      if (!d) return '';
      const [y, m, day] = d.split('-').map(Number);
      return new Date(y, m - 1, day).toLocaleDateString(isHi() ? 'hi-IN' : 'en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
    };
    const message = () => {
      const T = F[isHi() ? 'hi' : 'en'];
      const work = el('work'), plan = radio('plan');
      const rows = [
        [T.name, val('name')],
        [T.work, work.value ? work.options[work.selectedIndex].text : ''],
        [T.course, val('course')],
        [T.pages, pageCount() ? pageCount() + (radio('side') ? ` (${T[radio('side')]})` : '') : ''],
        [T.plan, T[plan]],
        [T.date, fmtDate(val('date'))],
        [form.elements.side ? T.city : (isHi() ? 'शहर' : 'City'), val('city')],
        [T.note, val('note')]
      ].filter(r => r[1]).map(r => `• *${r[0]}:* ${r[1]}`);
      return `${T.head}\n\n${rows.join('\n')}\n\n${T.photos}`;
    };
    form.addEventListener('input', e => {
      if (e.target.name) e.target.dataset.touched = '1';
      done.hidden = true;
    });
    form.addEventListener('submit', e => {
      e.preventDefault();
      el('name').value = val('name');
      el('city').value = val('city');
      if (!form.reportValidity()) return;
      const T = F[isHi() ? 'hi' : 'en'];
      const link = waLink(message());
      const win = window.open(link, '_blank');
      if (win) win.opener = null;
      done.replaceChildren(T.done + ' ');
      const a = document.createElement('a');
      a.href = link; a.target = '_blank'; a.rel = 'noopener'; a.textContent = T.again;
      done.append(a);
      done.hidden = false;
      if (!win) location.href = link;
    });
    // Home page language toggle: swap placeholders
    const enPh = [...form.querySelectorAll('[data-ph-hi]')].map(i => [i, i.placeholder]);
    window.PP.formLang = () => { enPh.forEach(([i, ph]) => { i.placeholder = isHi() ? i.dataset.phHi : ph; }); };
  }

  // Writer application form (We're hiring page): answers become a WhatsApp message, nothing is stored
  const apply = document.querySelector('[data-apply]');
  if (apply) {
    const v = n => (apply.elements[n].value || '').trim();
    const pick = n => (apply.querySelector(`input[name="${n}"]:checked`) || {}).value || '';
    const langs = apply.querySelector('[data-need-one]');
    const boxes = [...langs.querySelectorAll('input[type="checkbox"]')];
    const checkLangs = () => {
      const ok = boxes.some(b => b.checked);
      boxes[0].setCustomValidity(ok ? '' : 'Please choose at least one language.');
      return ok;
    };
    boxes.forEach(b => b.addEventListener('change', checkLangs));
    checkLangs();
    const done = apply.querySelector('.enq-done');
    apply.addEventListener('input', () => { done.hidden = true; });
    apply.addEventListener('submit', e => {
      e.preventDefault();
      apply.elements.name.value = v('name');
      apply.elements.area.value = v('area');
      if (apply.elements.city) apply.elements.city.value = v('city');
      const city = apply.dataset.city || v('city');
      checkLangs();
      if (!apply.reportValidity()) return;
      const rows = [
        ['Name', v('name')], ['Area', v('area') + ', ' + city], ['Age', v('age')],
        ['Languages', boxes.filter(b => b.checked).map(b => b.value).join(', ')],
        ['Time', pick('time')], ['Pages per day', v('pages')], ['Experience', pick('exp')],
        ['Studying / work', v('edu')], ['Note', v('note')]
      ].filter(r => r[1]).map(r => `• *${r[0]}:* ${r[1]}`);
      const link = waLink(`Hi ${CONFIG.brand}, I want to apply as a handwriting writer in ${city}.\n\n${rows.join('\n')}\n\n(Attaching a photo of one page of my handwriting)`);
      const win = window.open(link, '_blank');
      if (win) win.opener = null;
      done.replaceChildren('WhatsApp opened ✓ Now attach a photo of your handwriting and press send. ');
      const a = document.createElement('a');
      a.href = link; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'Didn’t open? Tap here';
      done.append(a);
      done.hidden = false;
      if (!win) location.href = link;
    });
  }

  // Reveal on scroll
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const groups = '.grid-4 > *, .steps > *, .price-card, .why > *, .faq details, .footer-grid > *, .offers > *, .gallery > *, .link-grid > *';
    const targets = document.querySelectorAll('.section-head, .courses, .cta-band, .price-breakdown, .order-info, .order-card, ' + groups);
    targets.forEach(el => {
      const siblings = [...el.parentElement.children].filter(c => c.matches(groups));
      const i = siblings.indexOf(el);
      if (i > 0) el.style.setProperty('--d', Math.min(i, 6) * 0.08 + 's');
      el.classList.add('reveal');
    });
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        el.classList.add('in');
        io.unobserve(el);
        setTimeout(() => { el.classList.remove('reveal', 'in'); el.style.removeProperty('--d'); }, 1400);
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    targets.forEach(el => io.observe(el));
  }

  // FAQ: smooth slide up / down
  document.querySelectorAll('.faq details').forEach(item => {
    const body = item.querySelector('.faq-body');
    item.querySelector('summary').addEventListener('click', e => {
      e.preventDefault();
      if (item.dataset.busy) return;
      item.dataset.busy = '1';
      const opening = !item.open;
      if (opening) item.open = true;
      else item.classList.add('closing');
      const full = body.scrollHeight + 'px';
      body.style.height = opening ? '0px' : full;
      void body.offsetHeight;
      body.style.height = opening ? full : '0px';
      const onEnd = ev => { if (ev.target === body && ev.propertyName === 'height') finish(); };
      const timer = setTimeout(finish, 450);
      function finish() {
        clearTimeout(timer);
        body.removeEventListener('transitionend', onEnd);
        if (!opening) item.open = false;
        item.classList.remove('closing');
        body.style.height = '';
        delete item.dataset.busy;
      }
      body.addEventListener('transitionend', onEnd);
    });
  });
})();
