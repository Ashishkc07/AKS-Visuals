(() => {
  const DATA = window.AKS_DATA || {};
  const studio = DATA.studio || {};
  const WHATSAPP_NUMBER = studio.whatsapp || '351920050017';
  const EMAIL_TO = studio.email || 'ashishkc04@gmail.com';
  const waUrl = (msg) => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Toast & clipboard helpers
  const toastEl = document.getElementById('toast');
  let toastTimer = null;
  const toast = (message) => {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2600);
  };

  const copyText = async (text, label = 'Copied') => {
    try {
      await navigator.clipboard.writeText(text);
      toast(`${label} copied to clipboard.`);
      return true;
    } catch {
      try {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
        toast(`${label} copied.`);
        return true;
      } catch {
        return false;
      }
    }
  };

  // Header scroll state, scroll progress bar & mobile navigation drawer
  const header = document.getElementById('siteHeader');
  const scrollProgress = document.getElementById('scrollProgress');
  const menuToggle = document.getElementById('menuToggle');
  const mainNav = document.getElementById('mainNav');

  let ticking = false;
  const syncScroll = () => {
    const y = window.scrollY;
    if (header) header.classList.toggle('scrolled', y > 24);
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

  // Pointer-tracking hero ambient glow
  const hero = document.querySelector('.hero');
  const heroAmbient = document.querySelector('.hero-ambient');
  if (!reducedMotion && hero && heroAmbient) {
    hero.addEventListener('pointermove', (e) => {
      const r = hero.getBoundingClientRect();
      heroAmbient.classList.add('is-tracking');
      heroAmbient.style.left = `${e.clientX - r.left}px`;
      heroAmbient.style.top = `${e.clientY - r.top}px`;
    });
    hero.addEventListener('pointerleave', () => {
      heroAmbient.classList.remove('is-tracking');
      heroAmbient.style.left = '';
      heroAmbient.style.top = '';
    });
  }

  // Scroll-reveal choreography
  const revealEls = [...document.querySelectorAll('.reveal')];
  if ('IntersectionObserver' in window && !reducedMotion) {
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
    if (!mainNav || !menuToggle) return;
    mainNav.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Open menu');
  };

  if (menuToggle && mainNav) {
    menuToggle.addEventListener('click', () => {
      const isOpen = mainNav.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', String(isOpen));
      menuToggle.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
    });
    mainNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });
  }

  // About count-up metrics
  const statEls = [...document.querySelectorAll('[data-n]')];
  let statsAnimated = false;
  const animateStat = (el) => {
    const end = Number(el.dataset.n);
    const suffix = el.dataset.s || '';
    if (reducedMotion || Number.isNaN(end)) {
      el.textContent = `${end}${suffix}`;
      return;
    }
    const start = performance.now();
    const duration = 950;
    const tick = (now) => {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = `${Math.round(end * eased)}${suffix}`;
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  const runStatCounters = () => {
    if (statsAnimated || !statEls.length) return;
    statsAnimated = true;
    statEls.forEach(animateStat);
  };

  // Portfolio filtering + sliding lime ink indicator
  const filterWrap = document.getElementById('portfolioFilters');
  const filterInk = document.getElementById('filterInk');
  const filterBtns = [...document.querySelectorAll('.filter-btn')];
  const workCards = [...document.querySelectorAll('.work-card')];
  const caseStudy = document.querySelector('.work-case-study');
  const portfolioCount = document.getElementById('portfolioCount');

  const moveFilterInk = (btn) => {
    if (!filterWrap || !filterInk || !btn) return;
    const wr = filterWrap.getBoundingClientRect();
    const br = btn.getBoundingClientRect();
    if (!wr.width || !br.width) return;
    filterWrap.classList.add('has-ink');
    filterInk.style.width = `${br.width}px`;
    filterInk.style.height = `${br.height}px`;
    filterInk.style.transform = `translate(${br.left - wr.left - 4}px, ${br.top - wr.top - 4}px)`;
    filterInk.classList.add('is-ready');
  };

  const applyPortfolioFilter = (target) => {
    let activeBtn = filterBtns[0];
    filterBtns.forEach((b) => {
      const active = b.dataset.filter === target;
      b.classList.toggle('active', active);
      b.setAttribute('aria-selected', String(active));
      if (active) activeBtn = b;
    });
    let visible = 0;
    if (caseStudy) {
      const showCase = target === 'all' || target === 'web';
      caseStudy.classList.toggle('is-hidden', !showCase);
      if (showCase) visible += 1;
    }
    workCards.forEach((card) => {
      const cats = (card.dataset.category || '').split(/\s+/);
      const show = target === 'all' || cats.includes(target);
      card.classList.toggle('is-hidden', !show);
      if (show) visible += 1;
    });
    if (portfolioCount) {
      portfolioCount.textContent = `${visible} ${visible === 1 ? 'item' : 'items'}`;
    }
    requestAnimationFrame(() => moveFilterInk(activeBtn));
  };

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => applyPortfolioFilter(btn.dataset.filter));
  });

  window.addEventListener('resize', () => {
    const active = filterBtns.find((b) => b.classList.contains('active'));
    if (active) moveFilterInk(active);
  });

  // Subtle 3D tilt on portfolio cards
  if (!reducedMotion) {
    workCards.forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        if (window.innerWidth < 860) return;
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `perspective(900px) rotateX(${(-y * 4).toFixed(2)}deg) rotateY(${(x * 4).toFixed(2)}deg) translateY(-3px)`;
      });
      card.addEventListener('pointerleave', () => {
        card.style.transform = '';
      });
    });
  }

  // Multi-page hash routing (Home, Services, Portfolio, Blog, Reviews, Estimator, About, Contact + #work/<id> & #blog/<id>)
  const validPages = new Set(['home', 'services', 'portfolio', 'blog', 'reviews', 'estimator', 'about', 'contact']);
  const pageViews = [...document.querySelectorAll('.page-view')];
  const navTriggers = [...document.querySelectorAll('[data-nav]')];

  const activatePage = (page, { scroll = true, updateHash = false } = {}) => {
    const target = validPages.has(page) ? page : 'home';
    document.body.classList.toggle('is-home', target === 'home');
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
    if (target === 'portfolio') {
      requestAnimationFrame(() => {
        const active = filterBtns.find((b) => b.classList.contains('active')) || filterBtns[0];
        moveFilterInk(active);
      });
    }
    if (target === 'about') {
      requestAnimationFrame(runStatCounters);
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

  // Portfolio Case-Study Lightbox Data (from projects-data.js)
  const works = Array.isArray(DATA.projects) ? DATA.projects : [];
  const lightbox = document.getElementById('lightbox');
  const lbImg = document.getElementById('lbImg');
  const lbTitle = document.getElementById('lbTitle');
  const lbMeta = document.getElementById('lbMeta');
  const lbDesc = document.getElementById('lbDesc');
  const lbSpecs = document.getElementById('lbSpecs');
  const lbStory = document.getElementById('lbStory');
  const lbApproach = document.getElementById('lbApproach');
  const lbDeliverables = document.getElementById('lbDeliverables');
  const lbCount = document.getElementById('lbCount');
  const lbWa = document.getElementById('lbWa');
  const lbBriefBtn = document.getElementById('lbBriefBtn');
  const lbClose = document.getElementById('lbClose');
  const lbBackdrop = document.getElementById('lbBackdrop');
  const lbPrev = document.getElementById('lbPrev');
  const lbNext = document.getElementById('lbNext');

  let activeIdx = 0;
  let lastTrigger = null;

  const renderLightbox = (idx, updateDeepHash = true) => {
    if (!works.length || !lightbox) return;
    activeIdx = (idx + works.length) % works.length;
    const item = works[activeIdx];
    lbImg.src = item.src;
    lbImg.alt = item.alt || item.title;
    lbTitle.textContent = item.title;
    lbMeta.textContent = `${item.category} · ${item.year} · ${item.location}`;
    lbDesc.textContent = item.summary || item.desc || '';
    if (lbStory) lbStory.textContent = item.story || '';
    if (lbApproach) lbApproach.textContent = item.approach || '';
    if (lbSpecs) {
      lbSpecs.replaceChildren();
      (item.specs || []).forEach((s) => {
        const cell = document.createElement('div');
        const label = document.createElement('small');
        label.textContent = s.label;
        const val = document.createElement('strong');
        val.textContent = s.value;
        cell.append(label, val);
        lbSpecs.append(cell);
      });
    }
    if (lbDeliverables) {
      lbDeliverables.replaceChildren();
      (item.deliverables || []).forEach((d) => {
        const li = document.createElement('li');
        li.textContent = d;
        lbDeliverables.append(li);
      });
    }
    lbCount.textContent = `${activeIdx + 1} / ${works.length}`;
    lbWa.href = waUrl(item.inquiry);
    if (updateDeepHash && item.id) {
      history.replaceState(null, '', `#work/${item.id}`);
    }
  };

  const openLightbox = (idx, trigger = null) => {
    if (!lightbox || !works.length) return;
    lastTrigger = trigger;
    renderLightbox(idx, true);
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    lbClose.focus();
  };

  const closeLightbox = () => {
    if (!lightbox) return;
    lightbox.hidden = true;
    document.body.style.overflow = '';
    if (location.hash.startsWith('#work/')) {
      history.replaceState(null, '', '#portfolio');
    }
    if (lastTrigger) lastTrigger.focus();
  };

  const openWorkById = (id) => {
    const idx = works.findIndex((w) => w.id === id);
    if (idx === -1) return false;
    activatePage('portfolio', { scroll: false, updateHash: false });
    applyPortfolioFilter('all');
    openLightbox(idx, null);
    return true;
  };

  workCards.forEach((card) => {
    card.addEventListener('click', () => {
      openLightbox(Number(card.dataset.index), card);
    });
  });

  if (lbClose) lbClose.addEventListener('click', closeLightbox);
  if (lbBackdrop) lbBackdrop.addEventListener('click', closeLightbox);
  if (lbPrev) lbPrev.addEventListener('click', () => renderLightbox(activeIdx - 1, true));
  if (lbNext) lbNext.addEventListener('click', () => renderLightbox(activeIdx + 1, true));

  document.addEventListener('keydown', (e) => {
    if (!lightbox || lightbox.hidden) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') renderLightbox(activeIdx - 1, true);
    if (e.key === 'ArrowRight') renderLightbox(activeIdx + 1, true);
  });

  // Contact form prefill helper
  const contactForm = document.getElementById('contactForm');
  const formStatus = document.getElementById('formStatus');
  const prefillContact = ({ service, msg }) => {
    if (!contactForm) return;
    if (service && contactForm.elements.service) {
      contactForm.elements.service.value = service;
    }
    if (msg && contactForm.elements.msg) {
      contactForm.elements.msg.value = msg;
      contactForm.elements.msg.classList.remove('is-invalid');
    }
    activatePage('contact', { scroll: true, updateHash: true });
    setTimeout(() => {
      contactForm.elements.name?.focus({ preventScroll: true });
    }, 120);
  };

  if (lbBriefBtn) {
    lbBriefBtn.addEventListener('click', () => {
      const item = works[activeIdx];
      if (!item) return;
      closeLightbox();
      prefillContact({
        service: item.serviceValue || 'Photography',
        msg: `Hi Ashish — I would like to discuss a project inspired by "${item.title}" (${item.category}).\n\nGoal & preferred timeline: `,
      });
      toast('Project reference carried into the contact form.');
    });
  }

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

  // Interactive Before / After Colour Grade Lab
  const grade = DATA.gradeShowcase;
  const compare = document.getElementById('compare');
  const cmpBefore = document.getElementById('cmpBefore');
  const cmpAfter = document.getElementById('cmpAfter');
  const cmpRange = document.getElementById('cmpRange');
  const cmpPercent = document.getElementById('cmpPercent');
  const cmpAfterBadge = document.getElementById('cmpAfterBadge');
  const gradePhotos = document.getElementById('gradePhotos');
  const lutBar = document.getElementById('lutBar');
  const lutNote = document.getElementById('lutNote');

  if (grade && compare && cmpBefore && cmpAfter && cmpRange) {
    let activePreset = grade.presets[0];

    const applyGradePhoto = (photo) => {
      if (!photo) return;
      cmpBefore.src = photo.src;
      cmpBefore.style.objectPosition = photo.pos || 'center center';
      cmpAfter.src = photo.src;
      cmpAfter.alt = `Final studio colour grade: ${photo.alt}`;
      cmpAfter.style.objectPosition = photo.pos || 'center center';
      if (gradePhotos) {
        gradePhotos.querySelectorAll('.grade-photo-btn').forEach((b) => {
          const on = b.dataset.photo === photo.id;
          b.classList.toggle('on', on);
          b.setAttribute('aria-pressed', String(on));
        });
      }
    };

    const applyPreset = (preset) => {
      if (!preset) return;
      activePreset = preset;
      cmpAfter.style.filter = preset.filter;
      if (cmpAfterBadge) cmpAfterBadge.textContent = preset.label;
      if (lutNote) lutNote.textContent = `${preset.note} ${grade.caption}`;
      if (lutBar) {
        lutBar.querySelectorAll('.lut-btn').forEach((b) => {
          const on = b.dataset.lut === preset.id;
          b.classList.toggle('on', on);
          b.setAttribute('aria-pressed', String(on));
        });
      }
    };

    if (gradePhotos) {
      gradePhotos.replaceChildren();
      grade.photos.forEach((photo, i) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `grade-photo-btn${i === 0 ? ' on' : ''}`;
        btn.dataset.photo = photo.id;
        btn.setAttribute('aria-pressed', String(i === 0));
        btn.textContent = photo.label;
        btn.addEventListener('click', () => {
          applyGradePhoto(photo);
          applyPreset(activePreset);
        });
        gradePhotos.append(btn);
      });
    }

    if (lutBar) {
      lutBar.replaceChildren();
      grade.presets.forEach((preset, i) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `lut-btn${i === 0 ? ' on' : ''}`;
        btn.dataset.lut = preset.id;
        btn.setAttribute('aria-pressed', String(i === 0));
        btn.textContent = preset.label;
        btn.addEventListener('click', () => applyPreset(preset));
        lutBar.append(btn);
      });
    }

    const updateSplit = (val) => {
      const clamped = Math.min(100, Math.max(0, Number(val)));
      compare.style.setProperty('--split', `${clamped}%`);
      if (cmpPercent) cmpPercent.textContent = `${Math.round(clamped)}% split`;
    };

    cmpRange.addEventListener('input', (e) => updateSplit(e.target.value));
    applyGradePhoto(grade.photos[0]);
    applyPreset(grade.presets[0]);
    updateSplit(cmpRange.value);
  }

  // Interactive Process Stage Switcher (#view-services)
  const processStages = Array.isArray(DATA.process) ? DATA.process : [];
  const processTabs = document.getElementById('processTabs');
  const processPanel = document.getElementById('processPanel');

  if (processStages.length && processTabs && processPanel) {
    const renderProcessStage = (key) => {
      const stage = processStages.find((s) => s.key === key) || processStages[0];
      processTabs.querySelectorAll('.p-tab').forEach((btn) => {
        const on = btn.dataset.key === stage.key;
        btn.classList.toggle('on', on);
        btn.setAttribute('aria-selected', String(on));
      });

      const wrap = document.createElement('div');
      wrap.className = 'panel-swap';

      const eyebrow = document.createElement('p');
      eyebrow.className = 'eyebrow';
      eyebrow.textContent = `Stage ${stage.num}`;

      const heading = document.createElement('h3');
      heading.textContent = stage.title;

      const lead = document.createElement('p');
      lead.className = 'process-lead';
      lead.textContent = stage.lead;

      const body = document.createElement('p');
      body.className = 'process-body';
      body.textContent = stage.body;

      const list = document.createElement('ul');
      list.className = 'process-outputs';
      (stage.outputs || []).forEach((out) => {
        const li = document.createElement('li');
        li.textContent = out;
        list.append(li);
      });

      wrap.append(eyebrow, heading, lead, body, list);
      processPanel.replaceChildren(wrap);
    };

    processTabs.replaceChildren();
    processStages.forEach((s, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `p-tab${i === 0 ? ' on' : ''}`;
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', String(i === 0));
      btn.dataset.key = s.key;

      const num = document.createElement('span');
      num.className = 'tabular';
      num.textContent = s.num;

      const title = document.createElement('strong');
      title.textContent = s.title;

      btn.append(num, title);
      btn.addEventListener('click', () => renderProcessStage(s.key));
      processTabs.append(btn);
    });

    renderProcessStage(processStages[0].key);
  }

  // Blog & Journal rendering + Article Reader modal
  const blogPosts = Array.isArray(DATA.blogPosts) ? DATA.blogPosts : [];
  const blogFeatured = document.getElementById('blogFeatured');
  const blogGrid = document.getElementById('blogGrid');
  const blogCount = document.getElementById('blogCount');
  const blogFilterBtns = [...document.querySelectorAll('.blog-filter-btn')];
  const blogReader = document.getElementById('blogReader');
  const brBackdrop = document.getElementById('brBackdrop');
  const brMeta = document.getElementById('brMeta');
  const brTitle = document.getElementById('brTitle');
  const brImg = document.getElementById('brImg');
  const brExcerpt = document.getElementById('brExcerpt');
  const brBody = document.getElementById('brBody');
  const brTags = document.getElementById('brTags');
  const brWa = document.getElementById('brWa');
  const brShareBtn = document.getElementById('brShareBtn');
  const brPrev = document.getElementById('brPrev');
  const brNext = document.getElementById('brNext');
  const brClose = document.getElementById('brClose');

  let activeBlogIdx = 0;
  let lastBlogTrigger = null;

  const buildBlogMetaRow = (post) => {
    const row = document.createElement('div');
    row.className = 'blog-meta-row';
    const cat = document.createElement('span');
    cat.className = 'blog-cat';
    cat.textContent = post.category;
    const sep1 = document.createElement('span');
    sep1.setAttribute('aria-hidden', 'true');
    sep1.textContent = '·';
    const date = document.createElement('span');
    date.textContent = post.date;
    const sep2 = document.createElement('span');
    sep2.setAttribute('aria-hidden', 'true');
    sep2.textContent = '·';
    const rt = document.createElement('span');
    rt.textContent = post.readTime;
    row.append(cat, sep1, date, sep2, rt);
    return row;
  };

  const renderBlogPostModal = (idx, updateDeepHash = true) => {
    if (!blogPosts.length || !blogReader) return;
    activeBlogIdx = (idx + blogPosts.length) % blogPosts.length;
    const post = blogPosts[activeBlogIdx];
    brMeta.textContent = `${post.category} · ${post.date} · ${post.readTime}`;
    brTitle.textContent = post.title;
    brImg.src = post.image;
    brImg.alt = post.alt || post.title;
    brExcerpt.textContent = post.excerpt;

    brBody.replaceChildren();
    (post.body || []).forEach((para) => {
      const p = document.createElement('p');
      p.textContent = para;
      brBody.append(p);
    });

    brTags.replaceChildren();
    (post.tags || []).forEach((tag) => {
      const li = document.createElement('li');
      li.textContent = tag;
      brTags.append(li);
    });

    brWa.href = waUrl(`Hi AKS Visuals, I just read "${post.title}" on your blog and would love to chat.`);
    if (updateDeepHash && post.id) {
      history.replaceState(null, '', `#blog/${post.id}`);
    }
  };

  const openBlogPost = (postId, trigger = null) => {
    const idx = blogPosts.findIndex((p) => p.id === postId);
    if (idx === -1 || !blogReader) return false;
    lastBlogTrigger = trigger;
    renderBlogPostModal(idx, true);
    blogReader.hidden = false;
    document.body.style.overflow = 'hidden';
    brClose?.focus();
    return true;
  };

  const closeBlogReader = () => {
    if (!blogReader) return;
    blogReader.hidden = true;
    document.body.style.overflow = '';
    if (location.hash.startsWith('#blog/')) {
      history.replaceState(null, '', '#blog');
    }
    if (lastBlogTrigger) lastBlogTrigger.focus();
  };

  const buildBlogCard = (post, isFeatured) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = isFeatured ? 'blog-featured-card' : 'blog-card';
    btn.setAttribute('aria-label', `Read article: ${post.title}`);

    const media = document.createElement('div');
    media.className = isFeatured ? 'blog-featured-media media-fallback' : 'blog-card-media media-fallback';
    const img = document.createElement('img');
    img.src = post.image;
    img.alt = post.alt || post.title;
    img.loading = 'lazy';
    img.decoding = 'async';
    img.referrerPolicy = 'no-referrer';
    media.append(img);

    const body = document.createElement('div');
    body.className = isFeatured ? 'blog-featured-body' : 'blog-card-body';

    const title = document.createElement('h3');
    title.textContent = post.title;

    const excerpt = document.createElement('p');
    excerpt.textContent = post.excerpt;

    const cta = document.createElement('span');
    cta.className = 'hub-link';
    cta.append(document.createTextNode('Read Article '));
    const arrow = document.createElement('span');
    arrow.setAttribute('aria-hidden', 'true');
    arrow.textContent = '→';
    cta.append(arrow);

    body.append(buildBlogMetaRow(post), title, excerpt, cta);
    btn.append(media, body);
    btn.addEventListener('click', () => openBlogPost(post.id, btn));
    return btn;
  };

  const renderBlogList = (category = 'all') => {
    if (!blogFeatured || !blogGrid) return;
    const filtered = category === 'all'
      ? blogPosts
      : blogPosts.filter((p) => p.category === category);

    blogFilterBtns.forEach((b) => {
      const on = b.dataset.blogFilter === category;
      b.classList.toggle('active', on);
      b.setAttribute('aria-selected', String(on));
    });

    if (blogCount) {
      blogCount.textContent = `${filtered.length} ${filtered.length === 1 ? 'article' : 'articles'}`;
    }

    blogFeatured.replaceChildren();
    blogGrid.replaceChildren();

    if (!filtered.length) return;
    const lead = filtered[0];
    const rest = filtered.slice(1);
    blogFeatured.append(buildBlogCard(lead, true));
    rest.forEach((post) => blogGrid.append(buildBlogCard(post, false)));
  };

  blogFilterBtns.forEach((btn) => {
    btn.addEventListener('click', () => renderBlogList(btn.dataset.blogFilter));
  });

  if (brClose) brClose.addEventListener('click', closeBlogReader);
  if (brBackdrop) brBackdrop.addEventListener('click', closeBlogReader);
  if (brPrev) brPrev.addEventListener('click', () => renderBlogPostModal(activeBlogIdx - 1, true));
  if (brNext) brNext.addEventListener('click', () => renderBlogPostModal(activeBlogIdx + 1, true));
  if (brShareBtn) {
    brShareBtn.addEventListener('click', () => {
      const post = blogPosts[activeBlogIdx];
      if (!post) return;
      const url = `${location.origin}${location.pathname}#blog/${post.id}`;
      copyText(url, 'Article link');
    });
  }

  document.addEventListener('keydown', (e) => {
    if (!blogReader || blogReader.hidden) return;
    if (e.key === 'Escape') closeBlogReader();
    if (e.key === 'ArrowLeft') renderBlogPostModal(activeBlogIdx - 1, true);
    if (e.key === 'ArrowRight') renderBlogPostModal(activeBlogIdx + 1, true);
  });

  renderBlogList('all');

  // Hashchange & initial route handling (supports #work/<id> & #blog/<id> deep links)
  const handleHash = (hashStr, isInitial = false) => {
    const clean = hashStr.replace('#', '');
    const lower = clean.toLowerCase();
    if (lower === 'location') {
      if (isInitial) activatePage('home', { scroll: false, updateHash: false });
      document.getElementById('location')?.scrollIntoView({ behavior: isInitial ? 'auto' : 'smooth' });
      return;
    }
    if (lower.startsWith('work/')) {
      const deepId = lower.slice('work/'.length);
      if (openWorkById(deepId)) return;
    }
    if (lower.startsWith('blog/')) {
      const deepId = lower.slice('blog/'.length);
      activatePage('blog', { scroll: false, updateHash: false });
      if (openBlogPost(deepId, null)) return;
    }
    activatePage(validPages.has(lower) ? lower : 'home', { scroll: !isInitial, updateHash: false });
  };

  window.addEventListener('hashchange', () => handleHash(location.hash, false));
  handleHash(location.hash, true);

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
  const estToContactBtn = document.getElementById('estToContactBtn');
  const estFeedback = document.getElementById('estFeedback');

  const svcMap = {
    photo: 'Photography',
    video: 'Videography',
    design: 'Graphic Design',
    seo: 'Web Design & SEO',
  };

  let currentEstimateText = '';
  let currentServiceValue = 'Photography';

  const updateEstimator = () => {
    const svcBtn = estServiceBtns.find((b) => b.classList.contains('active')) || estServiceBtns[0];
    const scopeBtn = estScopeBtns.find((b) => b.classList.contains('active')) || estScopeBtns[0];
    if (!svcBtn || !scopeBtn) return;

    currentServiceValue = svcMap[svcBtn.dataset.value] || 'Photography';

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

  if (estCopyBtn) {
    estCopyBtn.addEventListener('click', async () => {
      const ok = await copyText(currentEstimateText, 'Quote summary');
      if (estFeedback) {
        estFeedback.classList.remove('is-error');
        estFeedback.textContent = ok
          ? 'Quote summary copied. Paste it into WhatsApp or email anytime.'
          : 'Use the Send Quote on WhatsApp button to share directly.';
      }
    });
  }

  if (estToContactBtn) {
    estToContactBtn.addEventListener('click', () => {
      prefillContact({
        service: currentServiceValue,
        msg: `${currentEstimateText}\n\nPreferred dates & notes: `,
      });
      toast('Project brief carried into the contact form.');
    });
  }

  updateEstimator();

  // Contact quick-copy buttons
  document.querySelectorAll('.copy-chip').forEach((btn) => {
    btn.addEventListener('click', () => {
      copyText(btn.dataset.copy, btn.dataset.label || 'Contact');
    });
  });

  // Contact form validation + WhatsApp / Email handoff
  if (contactForm && formStatus) {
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
        toast('Opening WhatsApp with your brief.');
      } else {
        const subject = `AKS Visuals inquiry: ${service} — ${name}`;
        location.href = `mailto:${EMAIL_TO}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(formatted)}`;
        formStatus.textContent = `Opening your email app addressed to ${EMAIL_TO}.`;
        toast('Opening your email app.');
      }
    });
  }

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
  const STUDIO_DEST = studio.address || 'Rua da Graça 60-1, 1170-170 Lisboa, Portugal';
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
