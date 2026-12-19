(() => {
  const WHATSAPP_NUMBER = '351920050017';
  const EMAIL_TO = 'ashishkc04@gmail.com';
  const waUrl = (msg) => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;

  // Header scroll state, scroll progress bar & mobile navigation drawer
  const header = document.getElementById('siteHeader');
  const scrollProgress = document.getElementById('scrollProgress');
  const menuToggle = document.getElementById('menuToggle');
  const mainNav = document.getElementById('mainNav');

  let ticking = false;
  const syncScroll = () => {
    const y = window.scrollY;
    header.classList.toggle('scrolled', y > 24);
    if (scrollProgress) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
      scrollProgress.style.transform = `scaleX(${ratio})`;
    }
    ticking = false;
  };
  window.addEventListener('scroll', () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(syncScroll);
    }
  }, { passive: true });
  syncScroll();

  // Scroll-reveal choreography
  const revealEls = [...document.querySelectorAll('.reveal')];
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -30px 0px' });
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  const closeMenu = () => {
    mainNav.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Open menu');
  };

  menuToggle.addEventListener('click', () => {
    const isOpen = mainNav.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    menuToggle.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
  });

  mainNav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', closeMenu);
  });

  // Multi-page hash routing (Home, Services, Portfolio, Reviews, Estimator, About, Contact)
  const validPages = new Set(['home', 'services', 'portfolio', 'reviews', 'estimator', 'about', 'contact']);
  const pageViews = [...document.querySelectorAll('.page-view')];
  const navTriggers = [...document.querySelectorAll('[data-nav]')];

  const activatePage = (page, { scroll = true, updateHash = false } = {}) => {
    const target = validPages.has(page) ? page : 'home';
    pageViews.forEach((view) => {
      const match = view.dataset.page === target;
      view.hidden = !match;
      view.classList.toggle('is-active', match);
    });
    navTriggers.forEach((el) => {
      if (el.closest('.main-nav')) {
        el.classList.toggle('is-active', el.dataset.nav === target);
        el.setAttribute('aria-current', el.dataset.nav === target ? 'page' : 'false');
      }
    });
    if (updateHash && location.hash !== `#${target}`) {
      history.pushState(null, '', `#${target}`);
    }
    if (scroll) {
      window.scrollTo({ top: 0, behavior: 'auto' });
      if (scrollProgress) scrollProgress.style.transform = 'scaleX(0)';
    }
  };

  navTriggers.forEach((link) => {
    link.addEventListener('click', (e) => {
      const target = link.dataset.nav;
      if (!validPages.has(target)) return;
      e.preventDefault();
      activatePage(target, { scroll: true, updateHash: true });
      closeMenu();
    });
  });

  window.addEventListener('hashchange', () => {
    const h = location.hash.replace('#', '').toLowerCase();
    if (h === 'location') {
      document.getElementById('location')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    if (h === 'write-review') {
      activatePage('reviews', { scroll: false, updateHash: false });
      document.getElementById('write-review')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    activatePage(validPages.has(h) ? h : 'home', { scroll: true, updateHash: false });
  });

  // Initial route from URL hash
  const initialHash = location.hash.replace('#', '').toLowerCase();
  if (initialHash === 'write-review') {
    activatePage('reviews', { scroll: false, updateHash: false });
    requestAnimationFrame(() => {
      document.getElementById('write-review')?.scrollIntoView({ behavior: 'smooth' });
    });
  } else {
    activatePage(validPages.has(initialHash) ? initialHash : 'home', { scroll: false, updateHash: false });
  }

  // Portfolio filtering (includes featured live website case study)
  const filterBtns = [...document.querySelectorAll('.filter-btn')];
  const workCards = [...document.querySelectorAll('.work-card')];
  const caseStudy = document.querySelector('.work-case-study');

  const applyPortfolioFilter = (target) => {
    filterBtns.forEach((b) => {
      const active = b.dataset.filter === target;
      b.classList.toggle('active', active);
      b.setAttribute('aria-selected', String(active));
    });
    if (caseStudy) {
      caseStudy.classList.toggle('is-hidden', !(target === 'all' || target === 'web'));
    }
    workCards.forEach((card) => {
      card.classList.toggle('is-hidden', !(target === 'all' || card.dataset.category === target));
    });
  };

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => applyPortfolioFilter(btn.dataset.filter));
  });

  // Hero mosaic quick jumps into Portfolio
  document.querySelectorAll('[data-goto-portfolio]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activatePage('portfolio', { scroll: true, updateHash: true });
      applyPortfolioFilter(btn.dataset.gotoPortfolio);
    });
  });

  document.querySelectorAll('[data-open-work]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.openWork);
      activatePage('portfolio', { scroll: true, updateHash: true });
      applyPortfolioFilter('all');
      openLightbox(idx, btn);
    });
  });

  // Portfolio Lightbox Data (all 11 items matching data-index 0–10)
  const works = [
    {
      src: 'assets/salina-portrait.jpg',
      title: 'Garden Editorial Portrait',
      meta: 'Photography · Portrait & Color Grading',
      desc: 'Vibrant outdoor portrait session finished with balanced skin tones and rich crimson-floral color grading for natural warmth and depth.',
      inquiry: 'Hi AKS Visuals, I loved the Garden Editorial Portrait and would like to book an outdoor portrait session.',
    },
    {
      src: 'assets/ashish-executive-portrait.jpg',
      title: 'Studio Headshot — White Knit',
      meta: 'Photography · Executive Studio Portrait',
      desc: 'Clean dark-backdrop studio portrait lit for sharp facial detail and calm executive presence — ideal for profiles, press, and brand websites.',
      inquiry: 'Hi AKS Visuals, I would like to book a clean studio headshot session like the White Knit portrait.',
    },
    {
      src: 'assets/ashish-studio-portrait.jpg',
      title: 'Studio Session — Editorial',
      meta: 'Photography · Studio Lighting & Retouch',
      desc: 'Editorial portrait session photographed against a matte charcoal sweep with crisp key lighting and natural skin retouching.',
      inquiry: 'Hi AKS Visuals, I would like to book a studio portrait session in Lisbon.',
    },
    {
      src: 'assets/ashish-behind-the-scenes.jpg',
      title: 'Creative Director at Work',
      meta: 'Photography · Editorial Lifestyle',
      desc: 'Behind-the-scenes studio lifestyle portrait capturing focused post-production and web design work against a clean dark backdrop.',
      inquiry: 'Hi AKS Visuals, I would like to book a personal brand or workspace portrait session.',
    },
    {
      src: 'assets/wedding-greeting-post.jpg',
      title: 'Wedding Feature Post',
      meta: 'Social & Events · Wedding Graphic',
      desc: 'Custom social media congratulatory design combining cultural wedding photography, clean typography, and balanced framing for instant sharing.',
      inquiry: 'Hi AKS Visuals, I would like a custom wedding or event social media graphic.',
    },
    {
      src: 'assets/ashish-kc-card-front.jpg',
      title: 'Ashish.KC Visuals — Card Front',
      meta: 'Graphic Design · Print Business Card',
      desc: 'Curved split-layout print business card pairing burgundy and obsidian surfaces with the gold aperture monogram and Rua da Graça Lisbon details.',
      inquiry: 'Hi AKS Visuals, I would like to design a custom print business card.',
    },
    {
      src: 'assets/ashish-kc-card-back.jpg',
      title: 'Ashish.KC Aperture Mark',
      meta: 'Brand Identity · Logo & Card Reverse',
      desc: 'Gold metallic shutter-aperture monogram incorporating a subtle play icon, designed for photography and videography branding on matte black.',
      inquiry: 'Hi AKS Visuals, I would like to commission a logo design for my studio or business.',
    },
    {
      src: 'assets/aks-card-front.jpg',
      title: 'AKS Visuals Identity — Front',
      meta: 'Graphic Design · Business Card Front',
      desc: 'Front print card pairing the custom sculpted AKS monogram with wide serif wordmark and slash-separated service hierarchy on matte obsidian.',
      inquiry: 'Hi AKS Visuals, I am interested in a custom business card and brand identity design.',
    },
    {
      src: 'assets/aks-card-back.jpg',
      title: 'AKS Visuals Identity — Back',
      meta: 'Graphic Design · Print Collateral Layout',
      desc: 'Structured two-column reverse card balancing Creative Director contact details, service icons, and the brand tagline.',
      inquiry: 'Hi AKS Visuals, I need print-ready business card and collateral design for my business.',
    },
    {
      src: 'assets/smart-travel-logo.jpg',
      title: 'Smart Travel & Money Transfer',
      meta: 'Brand Identity · Client Logo Design',
      desc: 'Custom vector logo for Smart Travel & Money Transfer (smarttravelandmoneytransfer.com), combining deep navy typography with gold flight arc and globe motif.',
      inquiry: 'Hi AKS Visuals, I saw the Smart Travel & Money Transfer branding and would like a logo for my business.',
    },
    {
      src: 'assets/aks-logo.jpg',
      title: 'AKS Monogram System',
      meta: 'Brand Identity · Logo & Wordmark',
      desc: 'Interlocking serif monogram crafted in silver-white relief over deep charcoal with the signature chartreuse-lime accent rule.',
      inquiry: 'Hi AKS Visuals, I would like to commission a custom logo and monogram identity.',
    },
  ];

  const lightbox = document.getElementById('lightbox');
  const lbImg = document.getElementById('lbImg');
  const lbTitle = document.getElementById('lbTitle');
  const lbMeta = document.getElementById('lbMeta');
  const lbDesc = document.getElementById('lbDesc');
  const lbCount = document.getElementById('lbCount');
  const lbWa = document.getElementById('lbWa');
  const lbClose = document.getElementById('lbClose');
  const lbBackdrop = document.getElementById('lbBackdrop');
  const lbPrev = document.getElementById('lbPrev');
  const lbNext = document.getElementById('lbNext');

  let activeIdx = 0;
  let lastTrigger = null;

  const renderLightbox = (idx) => {
    activeIdx = (idx + works.length) % works.length;
    const item = works[activeIdx];
    lbImg.src = item.src;
    lbImg.alt = item.title;
    lbTitle.textContent = item.title;
    lbMeta.textContent = item.meta;
    lbDesc.textContent = item.desc;
    lbCount.textContent = `${activeIdx + 1} / ${works.length}`;
    lbWa.href = waUrl(item.inquiry);
  };

  const openLightbox = (idx, trigger) => {
    lastTrigger = trigger || null;
    renderLightbox(idx);
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    lbClose.focus();
  };

  const closeLightbox = () => {
    lightbox.hidden = true;
    document.body.style.overflow = '';
    if (lastTrigger) lastTrigger.focus();
  };

  workCards.forEach((card) => {
    card.addEventListener('click', () => {
      openLightbox(Number(card.dataset.index), card);
    });
  });

  lbClose.addEventListener('click', closeLightbox);
  lbBackdrop.addEventListener('click', closeLightbox);
  lbPrev.addEventListener('click', () => renderLightbox(activeIdx - 1));
  lbNext.addEventListener('click', () => renderLightbox(activeIdx + 1));

  document.addEventListener('keydown', (e) => {
    if (lightbox.hidden) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') renderLightbox(activeIdx - 1);
    if (e.key === 'ArrowRight') renderLightbox(activeIdx + 1);
  });

  // Interactive Project Scope & Quote Estimator
  const estServiceBtns = [...document.querySelectorAll('#estService .est-btn')];
  const estScopeBtns = [...document.querySelectorAll('#estScope .est-btn')];
  const estAddonChecks = [...document.querySelectorAll('#estAddons input[type="checkbox"]')];

  const estPrice = document.getElementById('estPrice');
  const estTurnaround = document.getElementById('estTurnaround');
  const sumService = document.getElementById('sumService');
  const sumScope = document.getElementById('sumScope');
  const sumAddons = document.getElementById('sumAddons');
  const estWaLink = document.getElementById('estWaLink');
  const estCopyBtn = document.getElementById('estCopyBtn');
  const estFeedback = document.getElementById('estFeedback');

  let currentEstimateText = '';

  const updateEstimator = () => {
    const svcBtn = estServiceBtns.find((b) => b.classList.contains('active')) || estServiceBtns[0];
    const scopeBtn = estScopeBtns.find((b) => b.classList.contains('active')) || estScopeBtns[0];

    const base = Number(svcBtn.dataset.base);
    const mult = Number(scopeBtn.dataset.mult);
    let days = Number(svcBtn.dataset.days) + Number(scopeBtn.dataset.extraDays);

    let addonTotal = 0;
    const selectedAddons = [];
    estAddonChecks.forEach((chk) => {
      if (chk.checked) {
        addonTotal += Number(chk.value);
        selectedAddons.push(chk.dataset.label);
        if (chk.dataset.days) days += Number(chk.dataset.days);
      }
    });

    days = Math.max(2, days);
    const low = Math.round((base * mult + addonTotal) / 5) * 5;
    const high = Math.round((low * 1.25) / 5) * 5;

    estPrice.textContent = `€${low} – €${high}`;
    estTurnaround.textContent = `Estimated turnaround: ${days} business days`;
    sumService.textContent = svcBtn.dataset.label;
    sumScope.textContent = scopeBtn.dataset.label;
    sumAddons.textContent = selectedAddons.length ? selectedAddons.join(', ') : 'None selected';

    currentEstimateText = [
      'Hello AKS Visuals, I would like to confirm this project estimate:',
      `• Service: ${svcBtn.dataset.label}`,
      `• Scope: ${scopeBtn.dataset.label}`,
      `• Add-ons: ${selectedAddons.length ? selectedAddons.join(', ') : 'None'}`,
      `• Indicative Estimate: €${low} – €${high}`,
      `• Estimated Turnaround: ${days} business days`,
    ].join('\n');

    estWaLink.href = waUrl(currentEstimateText);
  };

  estServiceBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      estServiceBtns.forEach((b) => b.classList.toggle('active', b === btn));
      updateEstimator();
    });
  });

  estScopeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      estScopeBtns.forEach((b) => b.classList.toggle('active', b === btn));
      updateEstimator();
    });
  });

  estAddonChecks.forEach((chk) => chk.addEventListener('change', updateEstimator));

  estCopyBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(currentEstimateText);
      estFeedback.classList.remove('is-error');
      estFeedback.textContent = 'Quote summary copied. Paste it into WhatsApp or email anytime.';
    } catch {
      estFeedback.classList.remove('is-error');
      estFeedback.textContent = 'Use the Send Quote on WhatsApp button to share directly.';
    }
  });

  updateEstimator();

  // Contact form validation + WhatsApp / Email handoff
  const contactForm = document.getElementById('contactForm');
  const formStatus = document.getElementById('formStatus');
  let selectedChannel = 'whatsapp';

  contactForm.querySelectorAll('button[data-channel]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedChannel = btn.dataset.channel;
    });
  });

  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const fields = ['name', 'email', 'msg'];
    let valid = true;

    fields.forEach((key) => {
      const el = contactForm.elements[key];
      const val = el.value.trim();
      const bad = !val || (key === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val));
      el.classList.toggle('is-invalid', bad);
      if (bad) valid = false;
    });

    if (!valid) {
      formStatus.classList.add('is-error');
      formStatus.textContent = 'Please enter your name, a valid email address, and project details.';
      return;
    }

    const name = contactForm.elements.name.value.trim();
    const phone = contactForm.elements.phone.value.trim();
    const email = contactForm.elements.email.value.trim();
    const service = contactForm.elements.service.value;
    const msg = contactForm.elements.msg.value.trim();

    const formatted = [
      `Hello AKS Visuals, I have a ${service} inquiry:`,
      `Name: ${name}`,
      phone ? `Phone/WhatsApp: ${phone}` : null,
      `Email: ${email}`,
      '',
      msg,
    ].filter((line) => line !== null).join('\n');

    formStatus.classList.remove('is-error');

    if (selectedChannel === 'whatsapp') {
      const href = waUrl(formatted);
      formStatus.replaceChildren();
      formStatus.append('Brief ready. ');
      const direct = document.createElement('a');
      direct.href = href;
      direct.target = '_blank';
      direct.rel = 'noopener noreferrer';
      direct.textContent = 'Tap here to open WhatsApp (+351 920 050 017)';
      direct.style.textDecoration = 'underline';
      direct.style.fontWeight = '600';
      formStatus.append(direct);
      direct.click();
    } else {
      const subject = `AKS Visuals inquiry: ${service} — ${name}`;
      location.href = `mailto:${EMAIL_TO}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(formatted)}`;
      formStatus.textContent = `Opening your email app addressed to ${EMAIL_TO}.`;
    }
  });

  // Accessible FAQ accordion
  const faqItems = [...document.querySelectorAll('.faq-item')];
  faqItems.forEach((item) => {
    const btn = item.querySelector('.faq-trigger');
    if (!btn) return;
    btn.addEventListener('click', () => {
      const willOpen = !item.classList.contains('is-open');
      faqItems.forEach((other) => {
        const open = other === item && willOpen;
        other.classList.toggle('is-open', open);
        const otherBtn = other.querySelector('.faq-trigger');
        if (otherBtn) otherBtn.setAttribute('aria-expanded', String(open));
      });
    });
  });

  // Keyless Google Maps Directions builder
  const STUDIO_DEST = 'Rua da Graça 60-1, 1170-170 Lisboa, Portugal';
  const dirForm = document.getElementById('directionsForm');
  const dirOrigin = document.getElementById('dirOrigin');
  const dirStatus = document.getElementById('dirStatus');
  const dirModes = [...document.querySelectorAll('.dir-mode')];
  let travelMode = 'transit';

  dirModes.forEach((btn) => {
    btn.addEventListener('click', () => {
      travelMode = btn.dataset.mode;
      dirModes.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-pressed', String(active));
      });
    });
  });

  if (dirForm) {
    dirForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const origin = dirOrigin ? dirOrigin.value.trim() : '';
      const params = new URLSearchParams({
        api: '1',
        destination: STUDIO_DEST,
        travelmode: travelMode,
      });
      if (origin) params.set('origin', origin);
      const href = `https://www.google.com/maps/dir/?${params.toString()}`;

      if (dirStatus) {
        dirStatus.replaceChildren();
        dirStatus.append(origin ? `Route ready from “${origin}” (${travelMode}). ` : `Route ready (${travelMode}). `);
        const link = document.createElement('a');
        link.href = href;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.textContent = 'Open directions in Google Maps ↗';
        link.style.textDecoration = 'underline';
        link.style.fontWeight = '600';
        dirStatus.append(link);
        link.click();
      }
    });
  }

  // Dynamic year
  const yr = document.getElementById('yr');
  if (yr) yr.textContent = String(new Date().getFullYear());
})();
