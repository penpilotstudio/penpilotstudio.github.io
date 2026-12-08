// PenPilot Studio – shared script for every page
(function () {
  // ==== Only these values need to change ====
  const CONFIG = {
    brand: 'PenPilot Studio',
    whatsapp: '918059131128',   // with country code, without +
    // Price per page: [one side, both sides]
    price: { writing: [20, 30], all: [30, 40] },
    allMinPages: 20
  };
  // ==========================================

  const waLink = text => `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(text)}`;
  const topic = document.body.dataset.topic || '';

  const MSG = {
    en: {
      hi: 'Hi',
      sample: `Hi ${CONFIG.brand}, before ordering I'd like to see handwriting samples from your other writers.

My course / subject:`,
      order: t => `Hi ${CONFIG.brand}, I'd like to place an order.\n\nName:\nType of work: ${t}\nPages (one side / both sides):\nPlan (writing only / all-inclusive):\nNeeded by:\nDelivery city:\n\n(Attaching photos of my content)`
    },
    hi: {
      hi: 'नमस्ते',
      sample: `नमस्ते ${CONFIG.brand}, ऑर्डर से पहले मुझे आपके दूसरे राइटर्स की लिखाई के सैंपल देखने हैं।

मेरा कोर्स / विषय:`,
      order: t => `नमस्ते ${CONFIG.brand}, मुझे ऑर्डर देना है।\n\nनाम:\nकाम का प्रकार: ${t}\nपेज (एक तरफ / दोनों तरफ):\nप्लान (सिर्फ़ लिखाई / सब कुछ शामिल):\nकब तक चाहिए:\nडिलीवरी शहर:\n\n(कंटेंट की फोटो साथ में भेज रहे हैं)`
    }
  };

  function setOrderLinks(lang) {
    const m = MSG[lang] || MSG.en;
    document.querySelectorAll('[data-wa]').forEach(el => { el.href = waLink(m.hi); });
    document.querySelectorAll('[data-sample]').forEach(el => { el.href = waLink(m.sample); });
    document.querySelectorAll('[data-order]').forEach(el => { el.href = waLink(m.order(el.dataset.order || topic)); });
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

  // Price calculator
  const calc = document.querySelector('[data-calc]');
  if (calc) {
    const pagesIn = calc.querySelector('input[type="number"]');
    const out = calc.querySelector('.calc-out');
    const label = calc.querySelector('.calc-label');
    const hint = calc.querySelector('.calc-hint');
    const warn = calc.querySelector('.calc-warn');
    const TT = {
      hi: {
      writing: 'लिखाई का खर्च', all: 'कुल (सब कुछ शामिल)',
      hw: '+ रजिस्टर/फाइल (असली कीमत) + डिलीवरी', ha: 'पेन, रजिस्टर/फाइल और डिलीवरी शामिल',
      min: n => `सब-कुछ-शामिल प्लान ${n}+ पेज पर है। इससे कम पेज पर डिलीवरी अलग से लगेगी।`
      },
      en: {
      writing: 'Writing cost', all: 'Total – everything included',
      hw: '+ register or file (actual price) + delivery', ha: 'Pen, register or file, and delivery included',
      min: n => `All-inclusive is for ${n}+ pages. Below that, delivery is charged separately.`
      }
    };
    const update = bump => {
      const T = TT[document.documentElement.lang === 'hi' ? 'hi' : 'en'];
      const plan = calc.querySelector('input[name="plan"]:checked').value;
      const side = calc.querySelector('input[name="side"]:checked').value === 'both' ? 1 : 0;
      const pages = Math.max(0, Math.min(999, parseInt(pagesIn.value, 10) || 0));
      out.textContent = '₹' + (pages * CONFIG.price[plan][side]).toLocaleString('en-IN');
      label.textContent = plan === 'all' ? T.all : T.writing;
      hint.textContent = plan === 'all' ? T.ha : T.hw;
      warn.textContent = plan === 'all' && pages > 0 && pages < CONFIG.allMinPages ? T.min(CONFIG.allMinPages) : '';
      if (bump) { out.classList.remove('bump'); void out.offsetWidth; out.classList.add('bump'); }
    };
    calc.addEventListener('input', () => update(true));
    calc.addEventListener('change', () => update(true));
    update(false);
    window.PP.calcUpdate = () => update(false);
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
