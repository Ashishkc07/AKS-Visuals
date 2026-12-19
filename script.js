(() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const nav = $('#nav'), menu = $('#menu'), burger = $('#burger');

  addEventListener('scroll', () => nav.classList.toggle('solid', scrollY > 40), { passive: true });
  burger.addEventListener('click', () => {
    const open = menu.classList.toggle('open');
    nav.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open);
  });
  $$('#menu a').forEach(a => a.addEventListener('click', () => {
    menu.classList.remove('open'); nav.classList.remove('open'); burger.setAttribute('aria-expanded', false);
  }));

  // Lime glow follows the pointer in the hero
  const hero = $('#hero'), glow = $('#glow');
  hero.addEventListener('pointermove', e => {
    const r = hero.getBoundingClientRect();
    glow.style.left = (e.clientX - r.left) + 'px';
    glow.style.top = (e.clientY - r.top) + 'px';
  });

  // Portfolio filter
  $$('.filters button').forEach(b => b.addEventListener('click', () => {
    $$('.filters button').forEach(x => x.classList.toggle('on', x === b));
    $$('#grid figure').forEach(f => f.classList.toggle('hide', b.dataset.f !== 'all' && f.dataset.c !== b.dataset.f));
  }));

  // Count-up stats when visible
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target, end = +el.dataset.n, s = el.dataset.s || '', t0 = performance.now();
    const tick = t => { const p = Math.min((t - t0) / 1200, 1); el.textContent = Math.round(end * p) + s; if (p < 1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick); io.unobserve(el);
  }), { threshold: .6 });
  $$('[data-n]').forEach(el => io.observe(el));

  // Contact form opens the visitor's email app with the message filled in
  $('#form').addEventListener('submit', e => {
    e.preventDefault();
    const f = e.target, st = $('#status'); let ok = true;
    ['name', 'email', 'msg'].forEach(n => {
      const i = f.elements[n], bad = !i.value.trim() || (n === 'email' && !/^\S+@\S+\.\S+$/.test(i.value));
      i.classList.toggle('bad', bad); if (bad) ok = false;
    });
    if (!ok) { st.style.color = '#ff6b5b'; st.textContent = 'Please fill in your name, a valid email and your project.'; return; }
    const body = `Name: ${f.name.value}\nEmail: ${f.email.value}\nService: ${f.service.value}\n\n${f.msg.value}`;
    location.href = `mailto:ashishkc04@gmail.com?subject=${encodeURIComponent('AKS Visuals enquiry: ' + f.service.value)}&body=${encodeURIComponent(body)}`;
    st.style.color = ''; st.textContent = 'Opening your email app to send the message.';
  });

  $('#yr').textContent = new Date().getFullYear();
})();
