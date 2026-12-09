/* Clinic Visage: interações e animações.
   Tudo funciona sem as bibliotecas; GSAP, ScrollTrigger, SplitText e Lenis
   entram só como camada de movimento. */
(function () {
  'use strict';
  var d = document, root = d.documentElement, W = window;
  var WA = '5521995703382';
  var RM = root.classList.contains('rm');
  var hasGsap = typeof W.gsap !== 'undefined' && typeof W.ScrollTrigger !== 'undefined';
  W.__cvReady = true;
  if (!hasGsap || RM) root.classList.add('no-anim');
  var lenis = null;

  /* ---------- cabeçalho ---------- */
  var top = d.querySelector('[data-top]');
  var lastY = 0;
  function onScroll() {
    var y = W.scrollY || 0;
    var open = burger.getAttribute('aria-expanded') === 'true';
    if (!open && y > 600 && y > lastY + 4) top.classList.add('is-away');
    else if (y < lastY - 4 || y < 200) top.classList.remove('is-away');
    lastY = y;
  }
  var burger = d.querySelector('[data-burger]');
  var mmenu = d.querySelector('[data-mmenu]');
  function setMenu(open) {
    burger.setAttribute('aria-expanded', String(open));
    burger.querySelector('.sr').textContent = open ? 'Fechar menu' : 'Abrir menu';
    if (open) { mmenu.hidden = false; requestAnimationFrame(function () { mmenu.classList.add('is-open'); }); }
    else { mmenu.classList.remove('is-open'); setTimeout(function () { if (!mmenu.classList.contains('is-open')) mmenu.hidden = true; }, 450); }
    root.style.overflow = open ? 'hidden' : '';
    if (lenis) { open ? lenis.stop() : lenis.start(); }
  }
  burger.addEventListener('click', function () { setMenu(burger.getAttribute('aria-expanded') !== 'true'); });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && mmenu.classList.contains('is-open')) { setMenu(false); burger.focus(); } });
  W.addEventListener('scroll', onScroll, { passive: true });


  /* âncoras */
  d.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute('href');
    if (id.length < 2) return;
    var t = d.querySelector(id);
    if (!t) return;
    if (mmenu.classList.contains('is-open')) setMenu(false);
    if (lenis) {
      e.preventDefault();
      var y = id === '#inicio' ? 0 : t.getBoundingClientRect().top + W.scrollY - 90;
      lenis.scrollTo(y, { duration: 1.3, force: true });
      history.replaceState(null, '', id);
    }
  });

  /* item do menu da seção atual */
  var navLinks = Array.prototype.slice.call(d.querySelectorAll('.nav > a[href^="#"]:not(.btn)'));
  if ('IntersectionObserver' in W) {
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (x) {
        if (x.isIntersecting) navLinks.forEach(function (l) { l.classList.toggle('is-current', l.getAttribute('href') === '#' + x.target.id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    navLinks.forEach(function (l) { var s = d.querySelector(l.getAttribute('href')); if (s) io.observe(s); });
  }

  /* ---------- aberto agora (horário de Brasília) ---------- */
  var HOURS = { 0: null, 1: [9, 18], 2: [9, 18], 3: [9, 18], 4: [9, 18], 5: [9, 18], 6: [9, 14] };
  var DAYS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
  (function () {
    var day, h;
    try {
      var p = {}; new Intl.DateTimeFormat('en-US', { timeZone: 'America/Sao_Paulo', weekday: 'short', hour: 'numeric', minute: 'numeric', hour12: false }).formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; });
      day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday); h = (parseInt(p.hour, 10) % 24) + parseInt(p.minute, 10) / 60;
    } catch (e) { var n = new Date(); day = n.getDay(); h = n.getHours() + n.getMinutes() / 60; }
    var t = HOURS[day], open = !!(t && h >= t[0] && h < t[1]), word, line;
    if (open) { word = 'Aberto agora'; line = 'Hoje até às ' + t[1] + 'h'; }
    else {
      word = 'Fechado agora';
      if (t && h < t[0]) line = 'Abre hoje às ' + t[0] + 'h';
      else { var k = day, add = 0; do { k = (k + 1) % 7; add++; } while (!HOURS[k] && add < 8); line = 'Abre ' + (add === 1 ? 'amanhã' : DAYS[k]) + ' às ' + HOURS[k][0] + 'h'; }
    }
    d.querySelectorAll('[data-open-word]').forEach(function (el) { el.textContent = word; });
    d.querySelectorAll('[data-status]').forEach(function (el) { el.textContent = el.closest('.facts') ? line : word + '. ' + line; });
    d.querySelectorAll('[data-dot]').forEach(function (el) { el.classList.toggle('is-open', open); });
    var row = d.querySelector('.hours tr[data-day="' + day + '"]'); if (row) row.classList.add('is-today');
  })();

  /* ---------- abas ---------- */
  var tabs = Array.prototype.slice.call(d.querySelectorAll('[role="tab"]'));
  function selectTab(t, focus) {
    tabs.forEach(function (b) {
      var on = b === t;
      b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1;
      d.getElementById(b.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) t.focus();
    if (W.ScrollTrigger) W.ScrollTrigger.refresh();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { selectTab(t); });
    t.addEventListener('keydown', function (e) {
      var n = null, k = e.key;
      if (k === 'ArrowDown' || k === 'ArrowRight') n = tabs[(i + 1) % tabs.length];
      else if (k === 'ArrowUp' || k === 'ArrowLeft') n = tabs[(i - 1 + tabs.length) % tabs.length];
      else if (k === 'Home') n = tabs[0]; else if (k === 'End') n = tabs[tabs.length - 1];
      if (n) { e.preventDefault(); selectTab(n, true); }
    });
  });
  d.querySelectorAll('details').forEach(function (x) { x.addEventListener('toggle', function () { if (W.ScrollTrigger) W.ScrollTrigger.refresh(); }); });

  /* ---------- barra fixa do celular: some sobre a simulação, o contato e o rodapé ---------- */
  var mbar = d.querySelector('[data-mbar]');
  if (mbar && 'IntersectionObserver' in W) {
    var vis = {};
    var mio = new IntersectionObserver(function (en) {
      en.forEach(function (x) { vis[x.target.className] = x.isIntersecting; });
      mbar.classList.toggle('is-hidden', Object.keys(vis).some(function (k) { return vis[k]; }) || (W.scrollY || 0) < 300);
    }, { threshold: 0.15 });
    ['.sim__card', '.contato__card', '.foot'].forEach(function (s) { var el = d.querySelector(s); if (el) mio.observe(el); });
    W.addEventListener('scroll', function () { if ((W.scrollY || 0) < 300) mbar.classList.add('is-hidden'); }, { passive: true });
    mbar.classList.add('is-hidden');
  }

  /* ---------- desenhos que se traçam ao aparecer ---------- */
  var draws = d.querySelectorAll('[data-draw]');
  if ('IntersectionObserver' in W) {
    var dio = new IntersectionObserver(function (en) {
      en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('is-in'); dio.unobserve(x.target); } });
    }, { rootMargin: '0px 0px -12% 0px' });
    draws.forEach(function (el) { dio.observe(el); });
  } else draws.forEach(function (el) { el.classList.add('is-in'); });

  /* ---------- vídeos do Instagram: carregam e tocam só quando aparecem ---------- */
  var reelVids = d.querySelectorAll('[data-reels] video');
  var rmQuery = W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reelVids.length && 'IntersectionObserver' in W && !rmQuery) {
    var rio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var v = e.target;
        if (e.isIntersecting) {
          if (!v.src) { v.src = v.dataset.src; }
          var pr = v.play(); if (pr && pr.catch) pr.catch(function () {});
        } else if (!v.paused) v.pause();
      });
    }, { rootMargin: '200px 0px' });
    reelVids.forEach(function (v) { rio.observe(v); });
  }

  var yr = d.querySelector('[data-year]'); if (yr) yr.textContent = new Date().getFullYear();

  /* ---------- carrossel de avaliações ---------- */
  var revList = d.querySelector('[data-revs]');
  if (revList) (function () {
    var prev = d.querySelector('[data-rev-prev]'), next = d.querySelector('[data-rev-next]');
    function step() { var c = revList.querySelector('.rev'); return c ? c.getBoundingClientRect().width + 20 : 300; }
    function upd() {
      prev.disabled = revList.scrollLeft < 8;
      next.disabled = revList.scrollLeft + revList.clientWidth > revList.scrollWidth - 8;
    }
    prev.addEventListener('click', function () { revList.scrollBy({ left: -step(), behavior: 'smooth' }); });
    next.addEventListener('click', function () { revList.scrollBy({ left: step(), behavior: 'smooth' }); });
    revList.addEventListener('scroll', upd, { passive: true }); W.addEventListener('resize', upd); upd();
  })();

  /* ---------- simulação Full Face ---------- */
  /* regiões desenhadas sobre a foto (viewBox 400x500, mesmo formato 4:5 da imagem) */
  var ZONES = [
    ['testa', 'Testa', 'da testa', '<path d="M120 98 Q122 54 200 34 Q276 42 288 102 Q250 90 204 90 Q156 90 120 98Z"/>'],
    ['olhar', 'Olhar', 'do olhar', '<ellipse cx="150" cy="141" rx="35" ry="17" transform="rotate(6 150 141)"/><ellipse cx="264" cy="149" rx="28" ry="15" transform="rotate(8 264 149)"/>'],
    ['malar', 'Maçãs do rosto', 'das maçãs do rosto', '<ellipse cx="110" cy="198" rx="27" ry="33"/><ellipse cx="282" cy="190" rx="17" ry="27"/>'],
    ['nariz', 'Nariz', 'do nariz', '<path d="M201 142 Q195 176 186 199 Q199 219 214 214 Q231 218 240 203 Q227 176 219 142Z"/>'],
    ['labios', 'Lábios e sorriso', 'dos lábios', '<path d="M145 250 Q174 230 201 238 Q229 231 257 247 Q241 284 201 286 Q160 284 145 250Z"/>'],
    ['contorno', 'Contorno e papada', 'do contorno do rosto', '<path class="is-line" d="M84 232 Q90 290 132 323 Q160 344 186 349"/><path class="is-line" d="M300 232 Q298 268 286 292"/>'],
    ['queixo', 'Queixo', 'do queixo', '<ellipse cx="206" cy="321" rx="36" ry="22"/>']
  ];
  var sim = d.querySelector('[data-sim]');
  if (sim) (function () {
    var face = sim.querySelector('[data-face]');
    var zoneBox = sim.querySelector('[data-zones]'), empty = sim.querySelector('[data-empty]'), allBtn = sim.querySelector('[data-all]');
    var bars = sim.querySelectorAll('.sim__bars i'), count = sim.querySelector('[data-sim-count]');
    var steps = sim.querySelectorAll('[data-step]');
    var sel = {}, step = 1;
    var svgNS = 'http://www.w3.org/2000/svg';
    var map = d.createElementNS(svgNS, 'svg');
    map.setAttribute('viewBox', '0 0 400 500'); map.setAttribute('class', 'zmap'); map.setAttribute('aria-hidden', 'true');
    var pts = ZONES.map(function (z, i) {
      var g = d.createElementNS(svgNS, 'g');
      g.setAttribute('class', 'zg'); g.style.setProperty('--i', i);
      g.innerHTML = z[3];
      g.querySelectorAll('.is-line').forEach(function (l) { var h = l.cloneNode(); h.setAttribute('class', 'hit'); g.appendChild(h); });
      g.addEventListener('click', function () { toggle(z[0]); });
      map.appendChild(g); return g;
    });
    face.appendChild(map);
    var rows = ZONES.map(function (z, i) {
      var r = d.createElement('button');
      r.type = 'button'; r.className = 'zone'; r.setAttribute('aria-pressed', 'false');
      r.textContent = z[1];
      r.addEventListener('click', function () { toggle(z[0]); });
      ['mouseenter', 'focus'].forEach(function (e) { r.addEventListener(e, function () { pts[i].classList.add('is-hint'); }); });
      ['mouseleave', 'blur'].forEach(function (e) { r.addEventListener(e, function () { pts[i].classList.remove('is-hint'); }); });
      zoneBox.appendChild(r); return r;
    });
    function toggle(k) { sel[k] = !sel[k]; if (step !== 1) show(1); paint(); }
    function picked() { return ZONES.filter(function (z) { return sel[z[0]]; }); }
    function paint() {
      ZONES.forEach(function (z, i) {
        var v = String(!!sel[z[0]]);
        pts[i].classList.toggle('is-on', v === 'true'); rows[i].setAttribute('aria-pressed', v);
      });
      var on = picked();
      empty.textContent = !on.length ? 'Nenhuma área marcada ainda.' : on.length === ZONES.length ? 'O rosto todo marcado.' : on.length === 1 ? '1 área marcada.' : on.length + ' áreas marcadas.';
      empty.classList.toggle('is-on', on.length > 0);
      allBtn.textContent = on.length === ZONES.length ? 'Desmarcar tudo' : 'Quero o rosto todo';
    }
    function show(n) {
      step = n;
      steps.forEach(function (s) { s.hidden = Number(s.dataset.step) !== n; });
      bars.forEach(function (b, i) { b.classList.toggle('is-on', i < n); });
      count.textContent = 'Passo ' + n + ' de 3';
    }
    function lst(arr) { return arr.length === 1 ? arr[0] : arr.slice(0, -1).join(', ') + ' e ' + arr[arr.length - 1]; }
    function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
    function finish() {
      var on = picked(), all = !on.length || on.length === ZONES.length;
      var areas = all ? 'o rosto todo' : lst(on.map(function (z) { return z[1].toLowerCase(); }));
      var areasMsg = all ? 'do rosto todo' : lst(on.map(function (z) { return z[2]; }));
      var keep = (sim.querySelector('input[name="keep"]:checked') || {}).value || 'um resultado natural';
      sim.querySelector('[data-sum-areas]').textContent = cap(areas);
      sim.querySelector('[data-sum-keep]').textContent = cap(keep);
      var msg = 'Olá, Dra. Sabrina! Fiz a simulação Full Face no site. Quero cuidar ' + areasMsg + ', mantendo ' + keep + '. Gostaria de agendar uma avaliação.';
      sim.querySelector('[data-send]').href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(msg);
    }
    allBtn.addEventListener('click', function () {
      var all = picked().length === ZONES.length; sel = {};
      if (!all) ZONES.forEach(function (z) { sel[z[0]] = true; });
      paint();
    });
    sim.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      var target = null;
      if (b.hasAttribute('data-next')) { target = Math.min(3, step + 1); if (target === 3) finish(); }
      else if (b.hasAttribute('data-back')) target = Math.max(1, step - 1);
      else if (b.hasAttribute('data-restart')) { sel = {}; paint(); target = 1; }
      if (target) { show(target); var h = sim.querySelector('[data-step="' + target + '"] h3'); if (h) h.focus({ preventScroll: true }); }
    });
    paint(); show(1); finish();
  })();

  /* ---------- abertura ---------- */
  var loader = d.querySelector('[data-loader]');
  var loaderOn = loader && getComputedStyle(loader).display !== 'none';
  function afterLoader(cb) {
    if (!loaderOn) { cb(); return; }
    var t0 = performance.now(), done = false;
    function end() {
      if (done) return; done = true;
      setTimeout(function () { loader.classList.add('is-done'); setTimeout(cb, 380); setTimeout(function () { loader.style.display = 'none'; }, 1200); }, Math.max(0, 1850 - (performance.now() - t0)));
    }
    if (d.readyState === 'complete') end(); else W.addEventListener('load', end, { once: true });
    setTimeout(end, 2300);
  }

  if (!hasGsap || RM) { afterLoader(function () {}); return; }

  /* ================= movimento ================= */
  var gsap = W.gsap, ST = W.ScrollTrigger;
  gsap.registerPlugin(ST); if (W.SplitText) gsap.registerPlugin(W.SplitText);
  if (typeof W.Lenis !== 'undefined') {
    lenis = new W.Lenis({ lerp: 0.1, smoothWheel: true });
    lenis.on('scroll', ST.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
  }
  var fonts = (d.fonts && d.fonts.ready) ? Promise.race([d.fonts.ready, new Promise(function (r) { setTimeout(r, 1200); })]) : Promise.resolve();

  var heroIn = d.querySelectorAll('[data-in]');
  var title = d.querySelector('[data-split]');
  gsap.set(heroIn, { y: 18 });
  fonts.then(function () {
    var split = null;
    if (W.SplitText && title) { split = new W.SplitText(title, { type: 'lines', linesClass: 'line', mask: 'lines' }); gsap.set(split.lines, { yPercent: 105 }); }
    afterLoader(function () {
      var tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
      tl.to('.hero__photo', { clipPath: 'inset(0 0 0 0%)', duration: 1.5, ease: 'expo.inOut' }, 0)
        .fromTo('.hero__photo img', { scale: 1.12 }, { scale: 1, duration: 2 }, 0.1);
      if (split) tl.to(split.lines, { yPercent: 0, duration: 1.2, stagger: 0.1 }, 0.25);
      tl.to(heroIn, { opacity: 1, y: 0, duration: 1, stagger: 0.08 }, 0.45);
    });

    d.querySelectorAll('h2[data-reveal]').forEach(function (h) {
      if (!W.SplitText) return;
      var sp = new W.SplitText(h, { type: 'lines', linesClass: 'line', mask: 'lines' });
      gsap.from(sp.lines, { yPercent: 105, duration: 1.1, stagger: 0.08, ease: 'expo.out', scrollTrigger: { trigger: h, start: 'top 88%', once: true } });
    });
    gsap.utils.toArray('.xcard, .pcard').forEach(function (el, i) {
      gsap.from(el, { opacity: 0, y: 40, duration: 1.1, delay: (i % 4) * 0.09, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 90%', once: true } });
    });
    var q = d.querySelector('[data-reveal-words]');
    if (q) {
      q.innerHTML = q.textContent.trim().split(/\s+/).map(function (w) { return '<span class="w">' + w + '</span>'; }).join(' ');
      gsap.fromTo(q.querySelectorAll('.w'), { opacity: 0.15 }, { opacity: 1, stagger: 0.08, ease: 'none', scrollTrigger: { trigger: q, start: 'top 80%', end: 'bottom 50%', scrub: true } });
    }
    gsap.from('.sim__card', { opacity: 0, y: 40, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: '.sim__card', start: 'top 85%', once: true } });
    ScrollTrigger.create({ trigger: '.sim__card', start: 'top 70%', once: true, onEnter: function () { var m = d.querySelector('.zmap'); if (m) m.classList.add('is-scan'); } });
    ST.refresh();
  });
  d.querySelectorAll('[data-parallax]').forEach(function (img) {
    gsap.fromTo(img, { yPercent: -8 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: img.parentNode, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  W.addEventListener('load', function () { ST.refresh(); });
})();
