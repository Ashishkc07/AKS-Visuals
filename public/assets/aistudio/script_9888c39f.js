(() => {
  const DATA = window.AKS_DATA;
  if (!DATA) return;

  const $ = (s, ctx = document) => ctx.querySelector(s);
  const $$ = (s, ctx = document) => [...ctx.querySelectorAll(s)];
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* -------------------- Utilities -------------------- */
  let toastTimer;
  function toast(message) {
    const el = $("#toast");
    el.textContent = message;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
  }

  async function copyText(text, label = "Copied") {
    try {
      await navigator.clipboard.writeText(text);
      toast(`${label} copied to clipboard.`);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
      toast(`${label} copied.`);
    }
  }

  /* -------------------- Navigation & Scroll Progress -------------------- */
  const nav = $("#nav");
  const menu = $("#menu");
  const burger = $("#burger");
  const progress = $("#scrollProgress");
  const navLinks = $$("a[data-nav]");

  const sections = navLinks
    .map(a => $(a.getAttribute("href")))
    .filter(Boolean);

  function onScroll() {
    const y = scrollY;
    nav.classList.toggle("solid", y > 36);
    const max = document.documentElement.scrollHeight - innerHeight;
    progress.style.transform = `scaleX(${max > 0 ? Math.min(y / max, 1) : 0})`;

    let current = "";
    for (const sec of sections) {
      if (y >= sec.offsetTop - 160) current = sec.id;
    }
    navLinks.forEach(a => a.classList.toggle("active", a.getAttribute("href") === `#${current}`));
  }
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  function closeMenu() {
    menu.classList.remove("open");
    nav.classList.remove("open");
    burger.setAttribute("aria-expanded", "false");
  }
  burger.addEventListener("click", () => {
    const open = menu.classList.toggle("open");
    nav.classList.toggle("open", open);
    burger.setAttribute("aria-expanded", String(open));
  });
  $$("#menu a").forEach(a => a.addEventListener("click", closeMenu));

  /* -------------------- Hero Spotlight & Monogram Parallax -------------------- */
  const hero = $("#hero");
  const glow = $("#glow");
  const heroMono = $("#heroMono");
  if (!reducedMotion && hero) {
    hero.addEventListener("pointermove", e => {
      const r = hero.getBoundingClientRect();
      const px = e.clientX - r.left;
      const py = e.clientY - r.top;
      glow.style.left = `${px}px`;
      glow.style.top = `${py}px`;
      const nx = (px / r.width - 0.5) * 2;
      const ny = (py / r.height - 0.5) * 2;
      heroMono.style.transform = `translate3d(${nx * 10}px, ${ny * 6}px, 0)`;
    });
    hero.addEventListener("pointerleave", () => {
      glow.style.left = "50%";
      glow.style.top = "42%";
      heroMono.style.transform = "";
    });
  }

  /* -------------------- Scroll Reveal Observer -------------------- */
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("in");
      revealObserver.unobserve(entry.target);
    });
  }, { threshold: 0.14 });
  $$(".reveal").forEach((el, i) => {
    el.style.transitionDelay = `${Math.min((i % 4) * 55, 180)}ms`;
    revealObserver.observe(el);
  });

  /* -------------------- Dynamic Portfolio Grid & Filter Ink -------------------- */
  const grid = $("#grid");
  const workCount = $("#workCount");
  const filterWrap = $("#filters");
  const filterInk = $("#filterInk");
  const filterButtons = $$("button", filterWrap);
  let activeFilter = "all";
  let visibleProjects = [...DATA.projects];

  function moveFilterInk(btn) {
    if (!btn) return;
    const wr = filterWrap.getBoundingClientRect();
    const br = btn.getBoundingClientRect();
    filterInk.style.width = `${br.width}px`;
    filterInk.style.transform = `translateX(${br.left - wr.left - 4}px)`;
  }

  function bindCardTilt(card) {
    if (reducedMotion) return;
    card.addEventListener("pointermove", e => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = `perspective(900px) rotateX(${(-y * 5).toFixed(2)}deg) rotateY(${(x * 5).toFixed(2)}deg) translateY(-3px)`;
    });
    card.addEventListener("pointerleave", () => {
      card.style.transform = "";
    });
  }

  function renderGrid(filter = "all") {
    activeFilter = filter;
    visibleProjects = filter === "all"
      ? [...DATA.projects]
      : DATA.projects.filter(p => p.category === filter);

    workCount.textContent = String(visibleProjects.length).padStart(2, "0");
    grid.innerHTML = visibleProjects.map((p, idx) => `
      <figure
        class="card ${p.fallbackClass}"
        tabindex="0"
        role="button"
        aria-label="Open case study: ${p.title}"
        data-project-id="${p.id}"
        style="animation-delay:${idx * 55}ms"
      >
        <img class="card-img" src="${p.image}" alt="${p.alt}" loading="lazy" onerror="this.remove()">
        <div class="card-badge">
          <span>${p.categoryLabel}</span>
          <span>${p.year}</span>
        </div>
        <figcaption>
          <b>${p.title}</b>
          <small><span>${p.location}</span><span aria-hidden="true">Inspect →</span></small>
        </figcaption>
      </figure>
    `).join("");

    $$(".card", grid).forEach(card => {
      const open = () => openLightbox(card.dataset.projectId);
      card.addEventListener("click", open);
      card.addEventListener("keydown", e => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          open();
        }
      });
      bindCardTilt(card);
    });
  }

  filterButtons.forEach(btn => {
    btn.addEventListener("click", () => {
      filterButtons.forEach(b => {
        const on = b === btn;
        b.classList.toggle("on", on);
        b.setAttribute("aria-selected", String(on));
      });
      moveFilterInk(btn);
      renderGrid(btn.dataset.f);
    });
  });

  renderGrid("all");
  requestAnimationFrame(() => moveFilterInk($(".on", filterWrap)));
  addEventListener("resize", () => moveFilterInk($(".on", filterWrap)));

  /* -------------------- Case Study Lightbox -------------------- */
  const lb = $("#lightbox");
  const lbImg = $("#lbImg");
  const lbMeta = $("#lbMeta");
  const lbTitle = $("#lbTitle");
  const lbSummary = $("#lbSummary");
  const lbSpecs = $("#lbSpecs");
  const lbStory = $("#lbStory");
  const lbApproach = $("#lbApproach");
  const lbDeliverables = $("#lbDeliverables");
  const lbCounter = $("#lbCounter");
  let currentProjectIdx = 0;

  function populateLightbox(idx) {
    const list = visibleProjects.length ? visibleProjects : DATA.projects;
    currentProjectIdx = (idx + list.length) % list.length;
    const p = list[currentProjectIdx];

    lbImg.src = p.image;
    lbImg.alt = p.alt;
    lbMeta.textContent = `${p.categoryLabel} · ${p.year} · ${p.location}`;
    lbTitle.textContent = p.title;
    lbSummary.textContent = p.summary;
    lbStory.textContent = p.story;
    lbApproach.textContent = p.approach;
    lbSpecs.innerHTML = p.specs.map(s => `<div><small>${s.label}</small><strong>${s.value}</strong></div>`).join("");
    lbDeliverables.innerHTML = p.deliverables.map(d => `<li>${d}</li>`).join("");
    lbCounter.textContent = `${String(currentProjectIdx + 1).padStart(2, "0")} / ${String(list.length).padStart(2, "0")}`;

    history.replaceState(null, "", `#work/${p.id}`);
  }

  function openLightbox(id) {
    let list = visibleProjects;
    let idx = list.findIndex(p => p.id === id);
    if (idx === -1) {
      visibleProjects = [...DATA.projects];
      idx = visibleProjects.findIndex(p => p.id === id);
    }
    if (idx === -1) return;
    populateLightbox(idx);
    document.body.classList.add("modal-open");
    if (typeof lb.showModal === "function") lb.showModal();
    else lb.setAttribute("open", "");
  }

  function closeLightbox() {
    if (typeof lb.close === "function" && lb.open) lb.close();
    else lb.removeAttribute("open");
    document.body.classList.remove("modal-open");
    if (location.hash.startsWith("#work/")) history.replaceState(null, "", "#work");
  }

  $("#lbClose").addEventListener("click", closeLightbox);
  $("#lbPrev").addEventListener("click", () => populateLightbox(currentProjectIdx - 1));
  $("#lbNext").addEventListener("click", () => populateLightbox(currentProjectIdx + 1));
  lb.addEventListener("click", e => {
    if (e.target === lb) closeLightbox();
  });
  lb.addEventListener("close", () => {
    document.body.classList.remove("modal-open");
    if (location.hash.startsWith("#work/")) history.replaceState(null, "", "#work");
  });
  addEventListener("keydown", e => {
    if (!lb.open) return;
    if (e.key === "ArrowLeft") populateLightbox(currentProjectIdx - 1);
    if (e.key === "ArrowRight") populateLightbox(currentProjectIdx + 1);
  });

  $("#lbCommission").addEventListener("click", () => {
    const p = visibleProjects[currentProjectIdx] || DATA.projects[0];
    closeLightbox();
    prefillContact({
      service: p.categoryLabel === "Graphic Design" ? "Graphic Design" : p.categoryLabel,
      message: `Hi Ashish — I’d love to discuss a project inspired by "${p.title}" (${p.categoryLabel}).\n\nProject goal & timeline: `
    });
  });

  // Deep-link support: #work/<project-id>
  if (location.hash.startsWith("#work/")) {
    const deepId = location.hash.slice("#work/".length);
    setTimeout(() => openLightbox(deepId), 200);
  }

  /* -------------------- Before / After Colour Grading Lab -------------------- */
  const grade = DATA.gradeShowcase;
  const compare = $("#compare");
  const cmpBefore = $("#cmpBefore");
  const cmpAfter = $("#cmpAfter");
  const cmpRange = $("#cmpRange");
  const cmpPercent = $("#cmpPercent");
  const cmpAfterBadge = $("#cmpAfterBadge");
  const lutBar = $("#lutBar");
  const lutNote = $("#lutNote");

  cmpBefore.src = grade.image;
  cmpBefore.alt = `Flat log camera preview: ${grade.alt}`;
  cmpAfter.src = grade.image;
  cmpAfter.alt = `Final studio colour grade: ${grade.alt}`;

  function applyPreset(preset) {
    cmpAfter.style.filter = preset.filter;
    cmpAfterBadge.textContent = preset.label;
    lutNote.textContent = `${preset.note} ${grade.caption}`;
    $$(".lut-btn", lutBar).forEach(b => b.classList.toggle("on", b.dataset.lut === preset.id));
  }

  lutBar.innerHTML = grade.presets
    .map((p, i) => `<button type="button" class="lut-btn${i === 0 ? " on" : ""}" data-lut="${p.id}">${p.label}</button>`)
    .join("");
  $$(".lut-btn", lutBar).forEach(btn => {
    btn.addEventListener("click", () => {
      const preset = grade.presets.find(p => p.id === btn.dataset.lut);
      if (preset) applyPreset(preset);
    });
  });
  applyPreset(grade.presets[0]);

  function updateSplit(val) {
    compare.style.setProperty("--split", `${val}%`);
    cmpPercent.textContent = `${Math.round(val)}% split`;
  }
  cmpRange.addEventListener("input", e => updateSplit(e.target.value));
  updateSplit(cmpRange.value);

  /* -------------------- Interactive Process Switcher -------------------- */
  const processTabs = $("#processTabs");
  const processPanel = $("#processPanel");

  function renderProcessStage(key) {
    const stage = DATA.process.find(s => s.key === key) || DATA.process[0];
    $$(".p-tab", processTabs).forEach(b => {
      const on = b.dataset.key === stage.key;
      b.classList.toggle("on", on);
      b.setAttribute("aria-selected", String(on));
    });
    processPanel.innerHTML = `
      <div class="panel-swap">
        <p class="eyebrow">Stage ${stage.num}</p>
        <h3>${stage.title}</h3>
        <p class="process-lead">${stage.lead}</p>
        <p class="process-body">${stage.body}</p>
        <ul class="process-outputs">
          ${stage.outputs.map(o => `<li>${o}</li>`).join("")}
        </ul>
      </div>
    `;
  }

  processTabs.innerHTML = DATA.process
    .map((s, i) => `
      <button type="button" class="p-tab${i === 0 ? " on" : ""}" role="tab" aria-selected="${i === 0}" data-key="${s.key}">
        <span>${s.num}</span>
        <strong>${s.title}</strong>
      </button>
    `).join("");
  $$(".p-tab", processTabs).forEach(btn => {
    btn.addEventListener("click", () => renderProcessStage(btn.dataset.key));
  });
  renderProcessStage(DATA.process[0].key);

  /* -------------------- Count-up Metrics -------------------- */
  const statObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const end = Number(el.dataset.n);
      const suffix = el.dataset.s || "";
      if (reducedMotion) {
        el.textContent = `${end}${suffix}`;
        statObserver.unobserve(el);
        return;
      }
      const start = performance.now();
      const duration = 1100;
      const tick = now => {
        const t = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - t, 3);
        el.textContent = `${Math.round(end * eased)}${suffix}`;
        if (t < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      statObserver.unobserve(el);
    });
  }, { threshold: 0.6 });
  $$("[data-n]").forEach(el => statObserver.observe(el));

  /* -------------------- Interactive Project Scope Estimator -------------------- */
  const est = DATA.estimator;
  const estDisciplines = $("#estDisciplines");
  const estScales = $("#estScales");
  const estTimelines = $("#estTimelines");
  const estPrice = $("#estPrice");
  const estTurnaround = $("#estTurnaround");
  const estList = $("#estList");
  const applyEstimateBtn = $("#applyEstimate");

  const estState = {
    disciplines: new Set(["Photography"]),
    scale: "lean",
    timeline: "standard"
  };

  function renderEstimatorControls() {
    estDisciplines.innerHTML = est.disciplines.map(d => `
      <button type="button" class="est-btn${estState.disciplines.has(d.id) ? " on" : ""}" data-disc="${d.id}" aria-pressed="${estState.disciplines.has(d.id)}">
        <strong>${d.label}</strong>
        <small>From ${est.currency}${d.base}</small>
      </button>
    `).join("");

    estScales.innerHTML = est.scales.map(s => `
      <button type="button" class="est-btn${estState.scale === s.id ? " on" : ""}" data-scale="${s.id}" aria-pressed="${estState.scale === s.id}">
        <strong>${s.label}</strong>
        <small>${s.hint}</small>
      </button>
    `).join("");

    estTimelines.innerHTML = est.timelines.map(t => `
      <button type="button" class="est-btn${estState.timeline === t.id ? " on" : ""}" data-time="${t.id}" aria-pressed="${estState.timeline === t.id}">
        <strong>${t.label}</strong>
        <small>${t.note}</small>
      </button>
    `).join("");

    $$("[data-disc]", estDisciplines).forEach(btn => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.disc;
        if (estState.disciplines.has(id) && estState.disciplines.size > 1) estState.disciplines.delete(id);
        else estState.disciplines.add(id);
        renderEstimatorControls();
        updateEstimate();
      });
    });
    $$("[data-scale]", estScales).forEach(btn => {
      btn.addEventListener("click", () => {
        estState.scale = btn.dataset.scale;
        renderEstimatorControls();
        updateEstimate();
      });
    });
    $$("[data-time]", estTimelines).forEach(btn => {
      btn.addEventListener("click", () => {
        estState.timeline = btn.dataset.time;
        renderEstimatorControls();
        updateEstimate();
      });
    });
  }

  function computeEstimate() {
    const selected = est.disciplines.filter(d => estState.disciplines.has(d.id));
    const scale = est.scales.find(s => s.id === estState.scale);
    const timeline = est.timelines.find(t => t.id === estState.timeline);

    const rawBase = selected.reduce((sum, d) => sum + d.base, 0);
    const bundleDiscount = selected.length >= 2 ? 0.9 : 1;
    const low = Math.round((rawBase * scale.multiplier * timeline.multiplier * bundleDiscount) / 10) * 10;
    const high = Math.round((low * 1.28) / 10) * 10;

    const rawDays = selected.reduce((sum, d) => sum + d.days, 0) + scale.extraDays;
    const estDays = timeline.id === "priority" ? Math.max(4, Math.ceil(rawDays * 0.65)) : rawDays;

    return { selected, scale, timeline, low, high, estDays, bundleDiscount };
  }

  function updateEstimate() {
    const { selected, scale, timeline, low, high, estDays, bundleDiscount } = computeEstimate();
    estPrice.textContent = `${est.currency}${low.toLocaleString()} – ${est.currency}${high.toLocaleString()}`;
    estTurnaround.textContent = `Estimated turnaround: ~${estDays}–${estDays + 3} working days`;

    const rows = [
      `<li><span>Disciplines</span><b>${selected.map(d => d.label).join(", ")}</b></li>`,
      `<li><span>Scale</span><b>${scale.label}</b></li>`,
      `<li><span>Pace</span><b>${timeline.label}</b></li>`
    ];
    if (bundleDiscount < 1) {
      rows.push(`<li><span>Multi-discipline note</span><b style="color:var(--lime)">10% bundle adjustment</b></li>`);
    }
    estList.innerHTML = rows.join("");
  }

  function prefillContact({ service, budget, message }) {
    const form = $("#form");
    if (service) form.elements.service.value = service;
    if (budget) form.elements.budget.value = budget;
    if (message) form.elements.msg.value = message;
    $("#contact").scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });
    setTimeout(() => form.elements.name.focus({ preventScroll: true }), 450);
  }

  applyEstimateBtn.addEventListener("click", () => {
    const { selected, scale, timeline, low, high } = computeEstimate();
    const service = selected.length > 1 ? "Multi-Discipline Package" : selected[0].label;
    const budget = `${est.currency}${low.toLocaleString()} – ${est.currency}${high.toLocaleString()}`;
    const msg = [
      `Hi Ashish, I’d like to scope a ${scale.label.toLowerCase()} project with AKS Visuals.`,
      `Disciplines: ${selected.map(d => d.label).join(", ")}`,
      `Pace: ${timeline.label}`,
      `Estimated range: ${budget}`,
      "",
      "Project context & target launch date: "
    ].join("\n");
    prefillContact({ service, budget, message: msg });
    toast("Project brief carried into the contact form.");
  });

  // Service cards jump straight to estimator with that discipline selected
  $$("[data-jump-estimate]").forEach(btn => {
    btn.addEventListener("click", () => {
      estState.disciplines = new Set([btn.dataset.jumpEstimate]);
      renderEstimatorControls();
      updateEstimate();
      $("#estimator").scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });
    });
  });

  renderEstimatorControls();
  updateEstimate();

  /* -------------------- Contact Copy & Form Handler -------------------- */
  $$(".copy-btn").forEach(btn => {
    btn.addEventListener("click", () => copyText(btn.dataset.copy, btn.dataset.label));
  });

  const form = $("#form");
  const statusEl = $("#status");
  const submitBtn = $("#submitBtn");

  function setFieldError(input, message) {
    input.classList.toggle("bad", Boolean(message));
    const err = input.closest("label")?.querySelector(".field-err");
    if (err) err.textContent = message;
  }

  function validateForm() {
    let ok = true;
    const name = form.elements.name;
    const email = form.elements.email;
    const msg = form.elements.msg;

    if (!name.value.trim()) { setFieldError(name, "Please enter your name."); ok = false; }
    else setFieldError(name, "");

    if (!/^\S+@\S+\.\S+$/.test(email.value.trim())) { setFieldError(email, "Enter a valid email address."); ok = false; }
    else setFieldError(email, "");

    if (msg.value.trim().length < 10) { setFieldError(msg, "Add a short note (at least 10 characters)."); ok = false; }
    else setFieldError(msg, "");

    return ok;
  }

  ["name", "email", "msg"].forEach(field => {
    form.elements[field].addEventListener("input", () => {
      if (form.elements[field].classList.contains("bad")) validateForm();
    });
  });

  function formatBrief() {
    const budget = form.elements.budget.value.trim() || "Not specified";
    return [
      `Name: ${form.elements.name.value.trim()}`,
      `Email: ${form.elements.email.value.trim()}`,
      `Service: ${form.elements.service.value}`,
      `Budget: ${budget}`,
      "",
      form.elements.msg.value.trim()
    ].join("\n");
  }

  $("#copyBriefBtn").addEventListener("click", () => {
    copyText(formatBrief(), "Project brief");
  });

  form.addEventListener("submit", async e => {
    e.preventDefault();
    if (!validateForm()) {
      statusEl.style.color = "var(--danger)";
      statusEl.textContent = "Please review the highlighted fields before sending.";
      return;
    }

    const endpoint = (DATA.studio.formEndpoint || "").trim();
    const subject = `AKS Visuals enquiry: ${form.elements.service.value}`;
    const body = formatBrief();

    if (endpoint) {
      submitBtn.disabled = true;
      submitBtn.textContent = "Sending…";
      statusEl.style.color = "";
      statusEl.textContent = "Sending your brief…";
      try {
        const res = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({
            name: form.elements.name.value.trim(),
            email: form.elements.email.value.trim(),
            service: form.elements.service.value,
            budget: form.elements.budget.value.trim(),
            message: form.elements.msg.value.trim(),
            _subject: subject
          })
        });
        if (!res.ok) throw new Error("Request failed");
        form.reset();
        statusEl.textContent = "Thank you — your brief has been sent. Ashish will reply within 24 hours.";
        toast("Enquiry sent successfully.");
      } catch {
        statusEl.style.color = "var(--danger)";
        statusEl.textContent = "Online send failed — opening your email app as a fallback.";
        location.href = `mailto:${DATA.studio.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = "Send message";
      }
      return;
    }

    // Default zero-backend mailto fallback
    location.href = `mailto:${DATA.studio.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    statusEl.style.color = "";
    statusEl.textContent = "Opening your email app with your brief filled in (or click Copy brief).";
    toast("Ready in your email app.");
  });

  $("#yr").textContent = new Date().getFullYear();
})();
