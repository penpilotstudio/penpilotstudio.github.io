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

  // WhatsApp quick-quote form: answers become a pre-typed WhatsApp message (nothing is stored or sent anywhere else)
  const form = document.querySelector('[data-enquiry]');
  if (form) {
    const isHi = () => document.documentElement.lang === 'hi';
    const F = {
      en: {
        head: `Hi ${CONFIG.brand}, I'd like a quote.`, name: 'Name', work: 'Work', course: 'Course / subject', pages: 'Pages',
        date: 'Needed by', plan: 'Plan', city: 'Delivery city', note: 'Note', est: 'Website estimate',
        one: 'one side', both: 'both sides', writing: 'Writing only', all: 'All-inclusive', unsure: 'Not sure – please suggest',
        photos: '(Attaching photos of my content)',
        estLine: (p, s, n) => `Estimated ${p === 'all' ? 'total' : 'writing cost'}: ₹${n} – exact price on WhatsApp`,
        min: m => `All-inclusive is for ${m}+ pages – below that, delivery is extra.`,
        done: 'WhatsApp opened ✓ Now attach photos of your content and press send.', again: 'Didn’t open? Tap here'
      },
      hi: {
        head: `नमस्ते ${CONFIG.brand}, मुझे कोटेशन चाहिए।`, name: 'नाम', work: 'काम', course: 'कोर्स / विषय', pages: 'पेज',
        date: 'कब तक चाहिए', plan: 'प्लान', city: 'डिलीवरी शहर', note: 'नोट', est: 'वेबसाइट पर अनुमान',
        one: 'एक तरफ', both: 'दोनों तरफ', writing: 'सिर्फ़ लिखाई', all: 'सब कुछ शामिल', unsure: 'पता नहीं – आप बताइए',
        photos: '(कंटेंट की फोटो साथ में भेज रहे हैं)',
        estLine: (p, s, n) => `अनुमानित ${p === 'all' ? 'कुल खर्च' : 'लिखाई का खर्च'}: ₹${n} – पक्की कीमत WhatsApp पर`,
        min: m => `सब-कुछ-शामिल प्लान ${m}+ पेज पर है – इससे कम पर डिलीवरी अलग से।`,
        done: 'WhatsApp खुल गया ✓ अब कंटेंट की फोटो लगाकर send दबाएँ।', again: 'नहीं खुला? यहाँ दबाएँ'
      }
    };
    const el = n => form.elements[n];
    const val = n => (el(n).value || '').trim();
    const radio = n => (form.querySelector(`input[name="${n}"]:checked`) || {}).value;
    const est = form.querySelector('.enq-est');
    const done = form.querySelector('.enq-done');
    const today = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    el('date').min = today;
    const pageCount = () => Math.max(0, Math.min(999, parseInt(val('pages'), 10) || 0));
    const estimate = () => {
      const plan = radio('plan'), side = radio('side') === 'both' ? 1 : 0, n = pageCount();
      return n && CONFIG.price[plan] ? n * CONFIG.price[plan][side] : 0;
    };
    const showEst = () => {
      const T = F[isHi() ? 'hi' : 'en'], total = estimate(), plan = radio('plan');
      let txt = total ? T.estLine(plan, radio('side'), total.toLocaleString('en-IN')) : '';
      if (plan === 'all' && pageCount() && pageCount() < CONFIG.allMinPages) txt += (txt ? ' · ' : '') + T.min(CONFIG.allMinPages);
      est.textContent = txt;
    };
    const fmtDate = d => {
      if (!d) return '';
      const [y, m, day] = d.split('-').map(Number);
      return new Date(y, m - 1, day).toLocaleDateString(isHi() ? 'hi-IN' : 'en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
    };
    const message = () => {
      const T = F[isHi() ? 'hi' : 'en'];
      const work = el('work'), plan = radio('plan'), total = estimate();
      const rows = [
        [T.name, val('name')],
        [T.work, work.value ? work.options[work.selectedIndex].text : ''],
        [T.course, val('course')],
        [T.pages, pageCount() ? `${pageCount()} (${T[radio('side')]})` : ''],
        [T.plan, T[plan]],
        [T.date, fmtDate(val('date'))],
        [T.city, val('city')],
        [T.note, val('note')],
        [T.est, total ? '₹' + total.toLocaleString('en-IN') : '']
      ].filter(r => r[1]).map(r => `${r[0]}: ${r[1]}`);
      return `${T.head}\n\n${rows.join('\n')}\n\n${T.photos}`;
    };
    form.addEventListener('input', e => {
      if (e.target.name) e.target.dataset.touched = '1';
      done.hidden = true;
      showEst();
    });
    form.addEventListener('change', showEst);
    form.addEventListener('submit', e => {
      e.preventDefault();
      el('name').value = val('name');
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
    // On the pricing page, copy the calculator's choices into the form until the visitor edits those fields
    if (calc) {
      const sync = () => {
        const pages = calc.querySelector('input[type="number"]').value;
        if (!el('pages').dataset.touched) el('pages').value = pages;
        [['plan', 'plan'], ['side', 'side']].forEach(([from, to]) => {
          const v = calc.querySelector(`input[name="${from}"]:checked`).value;
          const target = form.querySelector(`input[name="${to}"][value="${v}"]`);
          if (target && !form.querySelector(`input[name="${to}"][data-touched]`)) target.checked = true;
        });
        showEst();
      };
      calc.addEventListener('input', sync);
      calc.addEventListener('change', sync);
      sync();
    }
    // Home page language toggle: swap placeholders and refresh the estimate text
    const enPh = [...form.querySelectorAll('[data-ph-hi]')].map(i => [i, i.placeholder]);
    window.PP.formLang = () => { enPh.forEach(([i, ph]) => { i.placeholder = isHi() ? i.dataset.phHi : ph; }); showEst(); };
    showEst();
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
