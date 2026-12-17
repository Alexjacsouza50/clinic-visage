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

  /* ---------- procedimentos: listas compactas no mobile ---------- */
  var procCards = d.querySelectorAll('.pcard');
  var procMobile = W.matchMedia('(max-width: 980px)');
  function syncProcCard(card) {
    var button = card.querySelector('[data-proc-more]');
    if (!button) return;
    var expanded = button.getAttribute('aria-expanded') === 'true';
    var items = card.querySelectorAll('.pcard__list details');
    items.forEach(function (item, i) { item.hidden = procMobile.matches && !expanded && i >= 3; });
    button.textContent = expanded ? 'Mostrar menos' : 'Ver todos os ' + button.dataset.total + ' procedimentos';
    if (W.ScrollTrigger) W.ScrollTrigger.refresh();
  }
  procCards.forEach(function (card) {
    var button = card.querySelector('[data-proc-more]');
    if (!button) return;
    button.addEventListener('click', function () {
      var expanded = button.getAttribute('aria-expanded') === 'true';
      button.setAttribute('aria-expanded', String(!expanded));
      if (expanded) card.querySelectorAll('.pcard__list details').forEach(function (item, i) { if (i >= 3) item.open = false; });
      syncProcCard(card);
      if (expanded) card.querySelector('.pcard__top').scrollIntoView({block:'nearest',behavior:'auto'});
    });
    syncProcCard(card);
  });
  function syncProcLayout() { procCards.forEach(syncProcCard); }
  if (procMobile.addEventListener) procMobile.addEventListener('change',syncProcLayout);
  else if (procMobile.addListener) procMobile.addListener(syncProcLayout);

  /* ---------- barra fixa mobile: não cobre áreas de interação ---------- */
  var mbar = d.querySelector('[data-mbar]');
  if (mbar) {
    var mbarTargets = Array.prototype.slice.call(d.querySelectorAll('.hero, .sim__card, .cuidados, .contato__card, .foot'));
    var mbarFrame = false;
    function updateMbar() {
      mbarFrame = false;
      var h = W.innerHeight;
      var obstruct = mbarTargets.some(function (el) {
        var r = el.getBoundingClientRect();
        return r.top < h * .82 && r.bottom > h * .42;
      });
      var hide = obstruct || (W.scrollY || 0) < 300 || burger.getAttribute('aria-expanded') === 'true';
      mbar.classList.toggle('is-hidden', hide);
      mbar.querySelectorAll('a').forEach(function (a) { a.tabIndex = hide ? -1 : 0; });
    }
    function queueMbar() { if (!mbarFrame) { mbarFrame = true; W.requestAnimationFrame(updateMbar); } }
    W.addEventListener('scroll', queueMbar, { passive: true });
    W.addEventListener('resize', queueMbar, { passive: true });
    burger.addEventListener('click', queueMbar);
    updateMbar();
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
  /* regiões sobre a foto (viewBox 400x500, mesmo formato 4:5 da imagem).
     a: ponto de ligação das linhas; l: posição da etiqueta */
  var ZONES = [
    { k: 'testa', sn: 'testa', n: 'Testa / linhas de expressão', m: 'da testa', a: [200, 66], l: [200, 46],
      s: '<path d="M120 98 Q122 54 200 34 Q276 42 288 102 Q250 90 204 90 Q156 90 120 98Z"/>',
      e: 'as linhas de expressão da testa e a posição das sobrancelhas',
      i: ['Linhas na testa', 'Sobrancelhas caídas', 'Marcas ao franzir'],
      c: ['olhar'], f: 'A testa sustenta o olhar. Por isso, as duas são avaliadas juntas.' },
    { k: 'olhar', sn: 'olhar', n: 'Olhar / olheiras', m: 'do olhar', a: [150, 141], l: [92, 112],
      s: '<ellipse cx="150" cy="141" rx="35" ry="17" transform="rotate(6 150 141)"/><ellipse cx="264" cy="149" rx="28" ry="15" transform="rotate(8 264 149)"/>',
      e: 'olheiras, pálpebras e as linhas ao redor dos olhos',
      i: ['Olheiras', 'Pálpebras pesadas', 'Pés de galinha'],
      c: ['testa', 'malar'], f: 'O olhar conversa com a testa e com as maçãs do rosto.' },
    { k: 'malar', sn: 'maçãs do rosto', n: 'Maçãs do rosto', m: 'das maçãs do rosto', a: [110, 198], l: [66, 236],
      s: '<ellipse cx="110" cy="198" rx="27" ry="33"/><ellipse cx="282" cy="190" rx="17" ry="27"/>',
      e: 'volume, sustentação e luz no meio do rosto',
      i: ['Perda de volume', 'Ar de cansaço', 'Flacidez'],
      c: ['olhar', 'contorno'], f: 'As maçãs do rosto sustentam o olhar e o contorno. Quando elas mudam, o rosto todo muda.' },
    { k: 'nariz', sn: 'nariz', n: 'Nariz', m: 'do nariz', a: [212, 188], l: [266, 172],
      s: '<path d="M201 142 Q195 176 186 199 Q199 219 214 214 Q231 218 240 203 Q227 176 219 142Z"/>',
      e: 'formato, perfil e proporção com o resto do rosto',
      i: ['Formato', 'Perfil', 'Ponta do nariz'],
      c: ['labios', 'queixo'], f: 'Nariz, lábios e queixo formam o perfil. Um define como o outro aparece.' },
    { k: 'labios', sn: 'lábios', n: 'Lábios e sorriso / sorriso triste', m: 'dos lábios', a: [201, 260], l: [302, 258],
      s: '<path d="M145 250 Q174 230 201 238 Q229 231 257 247 Q241 284 201 286 Q160 284 145 250Z"/>',
      e: 'volume, contorno e a estética do sorriso',
      i: ['Volume', 'Contorno dos lábios', 'Estética do sorriso', 'Sorriso triste'],
      c: ['nariz', 'queixo'], f: 'Os lábios ficam entre o nariz e o queixo. O equilíbrio entre os três deixa o sorriso harmônico.' },
    { k: 'contorno', sn: 'contorno', n: 'Contorno e papada', m: 'do contorno do rosto', a: [118, 312], l: [70, 300],
      s: '<path class="is-line" d="M84 232 Q90 290 132 323 Q160 344 186 349"/><path class="is-line" d="M300 232 Q298 268 286 292"/>',
      e: 'a definição da mandíbula e a papada',
      i: ['Papada', 'Contorno pouco definido', 'Flacidez'],
      c: ['queixo', 'malar'], f: 'Contorno, queixo e maçãs do rosto desenham o formato do rosto.' },
    { k: 'queixo', sn: 'queixo', n: 'Queixo', m: 'do queixo', a: [206, 321], l: [206, 356],
      s: '<ellipse cx="206" cy="321" rx="36" ry="22"/>',
      e: 'a projeção e a proporção do queixo no perfil',
      i: ['Queixo pouco projetado', 'Proporção do perfil', 'Marcas no queixo'],
      c: ['contorno', 'labios'], f: 'O queixo equilibra o perfil junto com os lábios e o contorno.' }
    ,{ k: 'bigode', sn: 'bigode chinês', n: 'Bigode chinês', m: 'do bigode chinês', a: [150, 294], l: [90, 305], s: '', e: 'os sulcos nasolabiais e as proporções do terço médio do rosto', i: ['Bigode chinês', 'Sulcos marcados'], c: ['malar', 'labios'], f: 'A avaliação considera também a sustentação das maçãs do rosto e o equilíbrio do sorriso.' }
  ];
  var GENERAL = ['Sinais de cansaço', 'Linhas de expressão', 'Flacidez', 'Perda de volume', 'Harmonia entre as partes do rosto', 'Bigode chinês', 'Sorriso triste'];
  var FACE_GEOMETRY = {"feminino":[[[200,118],[200,65],"<path d=\"M118 151 Q121 95 200 73 Q278 95 282 151 Q200 140 118 151Z\"/>"],[[145,211],[91,182],"<ellipse cx=\"147\" cy=\"207\" rx=\"36\" ry=\"20\"/><ellipse cx=\"261\" cy=\"207\" rx=\"36\" ry=\"20\"/>"],[[126,260],[78,253],"<ellipse cx=\"126\" cy=\"263\" rx=\"35\" ry=\"30\"/><ellipse cx=\"281\" cy=\"263\" rx=\"35\" ry=\"30\"/>"],[[204,252],[276,232],"<path d=\"M191 202 Q181 241 178 272 Q188 293 204 291 Q220 293 233 272 Q223 239 217 202Z\"/>"],[[204,329],[298,340],"<path d=\"M151 323 Q180 310 204 314 Q226 310 258 323 Q249 350 204 354 Q162 350 151 323Z\"/>"],[[103,350],[77,392],"<path class=\"is-line\" d=\"M86 289 Q92 356 134 382 Q167 412 204 413 Q244 412 278 382 Q310 353 322 290\"/>"],[[204,390],[204,436],"<ellipse cx=\"204\" cy=\"388\" rx=\"37\" ry=\"22\"/>"],[[151,294],[89,307],"<path class=\"is-line\" d=\"M174 281 Q150 298 144 324\"/><path class=\"is-line\" d=\"M235 281 Q259 298 265 324\"/>"]],"masculino":[[[203,121],[203,66],"<path d=\"M111 153 Q118 100 201 78 Q281 100 296 153 Q201 141 111 153Z\"/>"],[[144,204],[91,179],"<ellipse cx=\"145\" cy=\"200\" rx=\"37\" ry=\"19\"/><ellipse cx=\"260\" cy=\"200\" rx=\"37\" ry=\"19\"/>"],[[120,251],[74,245],"<ellipse cx=\"122\" cy=\"253\" rx=\"35\" ry=\"31\"/><ellipse cx=\"284\" cy=\"253\" rx=\"35\" ry=\"31\"/>"],[[204,247],[281,230],"<path d=\"M192 195 Q180 239 176 264 Q183 284 204 285 Q224 284 233 264 Q224 237 217 195Z\"/>"],[[204,323],[300,339],"<path d=\"M154 319 Q179 303 204 307 Q230 303 257 318 Q245 345 204 347 Q164 345 154 319Z\"/>"],[[100,349],[74,390],"<path class=\"is-line\" d=\"M83 286 Q86 351 129 387 Q166 418 204 419 Q245 419 281 386 Q317 352 322 286\"/>"],[[204,390],[204,439],"<ellipse cx=\"204\" cy=\"388\" rx=\"40\" ry=\"25\"/>"],[[151,286],[86,302],"<path class=\"is-line\" d=\"M174 273 Q150 292 144 320\"/><path class=\"is-line\" d=\"M235 273 Q259 292 265 320\"/>"]]};
  function setGeometry(model) {
    ZONES.forEach(function (z, i) { var v = FACE_GEOMETRY[model][i]; z.a = v[0]; z.l = v[1]; z.s = v[2]; });
  }
  setGeometry('feminino');
  var STEPS = 4;
  var sim = d.querySelector('[data-sim]');
  if (sim) (function () {
    var face = sim.querySelector('[data-face]');
    var model = 'feminino', portrait = sim.querySelector('[data-model-image]');
    var modelButtons = sim.querySelectorAll('[data-model-choice]');
    function portraitSrc() { return 'img/rosto-' + model + '.webp'; }
    var zoneBox = sim.querySelector('[data-zones]'), empty = sim.querySelector('[data-empty]'), allBtn = sim.querySelector('[data-all]');
    var insight = sim.querySelector('[data-insight]'), issuesBox = sim.querySelector('[data-issues]');
    var bars = sim.querySelectorAll('.sim__bars i'), count = sim.querySelector('[data-sim-count]');
    var steps = sim.querySelectorAll('[data-step]'), live = sim.querySelector('.sim__live');
    var nameIn = sim.querySelector('[data-name]'), prefBox = sim.querySelector('[data-pref]');
    var sel = {}, issues = {}, pref = '', step = 1, last = null, shot = null;
    var byKey = {}; ZONES.forEach(function (z) { byKey[z.k] = z; });
    var svgNS = 'http://www.w3.org/2000/svg';

    /* desenho das regiões, linhas e etiquetas */
    var map = d.createElementNS(svgNS, 'svg');
    map.setAttribute('viewBox', '0 0 400 500'); map.setAttribute('class', 'zmap'); map.setAttribute('aria-hidden', 'true');
    var links = d.createElementNS(svgNS, 'g'); links.setAttribute('class', 'zlinks');
    function drawRegion(g, z) {
      g.innerHTML = z.s;
      g.querySelectorAll('.is-line').forEach(function (l) { var h = l.cloneNode(); h.setAttribute('class', 'hit'); g.appendChild(h); });
    }
    var groups = ZONES.map(function (z, i) {
      var g = d.createElementNS(svgNS, 'g');
      g.setAttribute('class', 'zg'); g.style.setProperty('--i', i);
      drawRegion(g, z);
      g.addEventListener('click', function () { toggle(z.k); });
      map.appendChild(g); return g;
    });
    map.appendChild(links);
    face.appendChild(map);
    var labs = d.createElement('div'); labs.className = 'zlabs'; labs.setAttribute('aria-hidden', 'true');
    var labels = ZONES.map(function (z) {
      var t = d.createElement('span'); t.className = 'zlab'; t.textContent = z.n.split(' / ')[0];
      t.style.left = (z.l[0] / 4) + '%'; t.style.top = (z.l[1] / 5) + '%';
      labs.appendChild(t); return t;
    });
    face.appendChild(labs);

    var rows = ZONES.map(function (z, i) {
      var r = d.createElement('button');
      r.type = 'button'; r.className = 'zone'; r.setAttribute('aria-pressed', 'false');
      var parts = z.n.split(' / '), copy = d.createElement('span'), title = d.createElement('span');
      copy.className = 'zone__copy'; title.className = 'zone__title'; title.textContent = parts[0]; copy.appendChild(title);
      if (parts.length > 1) { var sub = d.createElement('small'); sub.className = 'zone__sub'; sub.textContent = parts[1].charAt(0).toUpperCase() + parts[1].slice(1); copy.appendChild(sub); }
      r.appendChild(copy);
      r.addEventListener('click', function () { toggle(z.k); });
      ['mouseenter', 'focus'].forEach(function (e) { r.addEventListener(e, function () { groups[i].classList.add('is-hint'); }); });
      ['mouseleave', 'blur'].forEach(function (e) { r.addEventListener(e, function () { groups[i].classList.remove('is-hint'); }); });
      zoneBox.appendChild(r); return r;
    });

    ['testa','olhar','malar','nariz','bigode','labios','contorno','queixo'].forEach(function (k) { zoneBox.appendChild(rows[ZONES.findIndex(function (z) { return z.k === k; })]); });

    function chooseModel(next) {
      if (!FACE_GEOMETRY[next] || next === model) return;
      model = next; sim.dataset.model = model; setGeometry(model);
      portrait.src = portraitSrc();
      portrait.alt = 'Modelo facial ' + model + ' ilustrativo, gerado por inteligência artificial';
      modelButtons.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.modelChoice === model)); });
      ZONES.forEach(function (z, i) {
        drawRegion(groups[i], z);
        labels[i].style.left = (z.l[0] / 4) + '%'; labels[i].style.top = (z.l[1] / 5) + '%';
      });
      paint(); shot = null; finish();
    }
    modelButtons.forEach(function (b) { b.addEventListener('click', function () { chooseModel(b.dataset.modelChoice); }); });
    function picked() { return ZONES.filter(function (z) { return sel[z.k]; }); }
    function toggle(k) {
      sel[k] = !sel[k];
      if (sel[k]) last = k; else if (last === k) { var p = picked(); last = p.length ? p[p.length - 1].k : null; }
      if (step !== 1) show(1);
      paint(); shot = null;
    }
    function drawLinks() {
      while (links.firstChild) links.removeChild(links.firstChild);
      groups.forEach(function (g) { g.classList.remove('is-link'); });
      var on = picked();
      if (!last || on.length === ZONES.length) return;
      var z = byKey[last];
      z.c.forEach(function (ck) {
        var t = byKey[ck], ln = d.createElementNS(svgNS, 'line');
        ln.setAttribute('x1', z.a[0]); ln.setAttribute('y1', z.a[1]); ln.setAttribute('x2', t.a[0]); ln.setAttribute('y2', t.a[1]);
        ln.setAttribute('class', 'zlink'); links.appendChild(ln);
        var dot = d.createElementNS(svgNS, 'circle');
        dot.setAttribute('cx', t.a[0]); dot.setAttribute('cy', t.a[1]); dot.setAttribute('r', 3.2); dot.setAttribute('class', 'zdot');
        links.appendChild(dot);
        groups[ZONES.indexOf(t)].classList.add('is-link');
      });
      var d0 = d.createElementNS(svgNS, 'circle');
      d0.setAttribute('cx', z.a[0]); d0.setAttribute('cy', z.a[1]); d0.setAttribute('r', 4); d0.setAttribute('class', 'zdot zdot--main');
      links.appendChild(d0);
    }
    function paint() {
      var on = picked();
      ZONES.forEach(function (z, i) {
        var v = !!sel[z.k];
        groups[i].classList.toggle('is-on', v); rows[i].setAttribute('aria-pressed', String(v)); labels[i].classList.toggle('is-on', v);
      });
      face.classList.toggle('many', on.length > 3);
      drawLinks();
      if (last && on.length < ZONES.length) {
        var z = byKey[last];
        insight.innerHTML = '<p class="ins__t"></p><p class="ins__e"></p><p class="ins__f"></p>';
        insight.children[0].textContent = z.n;
        insight.children[1].textContent = 'A Dra. Sabrina avalia ' + z.e + '.';
        insight.children[2].textContent = z.f;
        insight.hidden = false;
      } else if (on.length === ZONES.length) {
        insight.innerHTML = '<p class="ins__t">Full Face</p><p class="ins__f">É assim que a Dra. Sabrina trabalha: o rosto inteiro, cada parte em equilíbrio com as outras.</p>';
        insight.hidden = false;
      } else insight.hidden = true;
      empty.textContent = !on.length ? 'Nenhuma área marcada ainda.' : on.length === ZONES.length ? 'O rosto todo marcado.' : on.length === 1 ? '1 área marcada.' : on.length + ' áreas marcadas.';
      empty.classList.toggle('is-on', on.length > 0);
      allBtn.textContent = on.length === ZONES.length ? 'Desmarcar tudo' : 'Selecionar rosto inteiro';
    }

    /* passo 2: incômodos, por região ou gerais */
    function chip(label, cls) {
      var b = d.createElement('button'); b.type = 'button'; b.className = 'zone zone--sm' + (cls || '');
      b.textContent = label; b.setAttribute('aria-pressed', String(!!issues[label]));
      b.addEventListener('click', function () {
        issues[label] = !issues[label]; b.setAttribute('aria-pressed', String(!!issues[label])); nextLabel(); shot = null;
      });
      return b;
    }
    function buildIssues() {
      issuesBox.innerHTML = '';
      var on = picked(), valid = {};
      if (!on.length || on.length > 3) {
        var w = d.createElement('div'); w.className = 'sim__chips';
        GENERAL.forEach(function (t) { w.appendChild(chip(t)); valid[t] = 1; });
        issuesBox.appendChild(w);
      } else on.forEach(function (z) {
        var grp = d.createElement('div'); grp.className = 'iss';
        var h = d.createElement('p'); h.className = 'iss__h'; h.textContent = z.n; grp.appendChild(h);
        var w = d.createElement('div'); w.className = 'sim__chips';
        z.i.forEach(function (t) { w.appendChild(chip(t)); valid[t] = 1; });
        grp.appendChild(w); issuesBox.appendChild(grp);
      });
      Object.keys(issues).forEach(function (k) { if (!valid[k]) delete issues[k]; });
      nextLabel();
    }
    function chosenIssues() { return Object.keys(issues).filter(function (k) { return issues[k]; }); }
    function nextLabel() {
      var b = sim.querySelector('[data-next-label]');
      if (b) b.textContent = chosenIssues().length ? 'Continuar' : 'Pular esta etapa';
    }

    /* troca de passo com transição suave */
    var RMs = W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function show(n, dir) {
      var h0 = live.offsetHeight;
      step = n;
      steps.forEach(function (s) {
        var on = Number(s.dataset.step) === n;
        s.hidden = !on;
        s.classList.remove('from-r', 'from-l');
        if (on && dir) { void s.offsetWidth; s.classList.add(dir > 0 ? 'from-r' : 'from-l'); }
      });
      bars.forEach(function (b, i) { b.classList.toggle('is-on', i < n); });
      count.textContent = 'Passo ' + n + ' de ' + STEPS;
      if (dir && !RMs && live.animate) {
        var h1 = live.offsetHeight;
        if (Math.abs(h1 - h0) > 4) live.animate([{ height: h0 + 'px' }, { height: h1 + 'px' }], { duration: 480, easing: 'cubic-bezier(.22,1,.36,1)' });
      }
      if (dir && W.innerWidth <= 900) {
        var top = sim.querySelector('.sim__panel').getBoundingClientRect().top;
        if (top < 0 || top > W.innerHeight * 0.6) W.scrollTo({ top: top + W.scrollY - 76, behavior: RMs ? 'auto' : 'smooth' });
      }
    }

    function lst(arr) { return arr.length === 1 ? arr[0] : arr.slice(0, -1).join(', ') + ' e ' + arr[arr.length - 1]; }
    function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
    function data() {
      var on = picked(), all = !on.length || on.length === ZONES.length;
      return {
        all: all, on: on,
        areas: all ? 'o rosto todo' : lst(on.map(function (z) { return z.sn; })),
        areasMsg: all ? 'do rosto todo' : lst(on.map(function (z) { return z.m; })),
        issues: chosenIssues(),
        keep: (sim.querySelector('input[name="keep"]:checked') || {}).value || 'um resultado natural',
        name: (nameIn.value || '').trim().replace(/\s+/g, ' ')
      };
    }
    function finish() {
      var x = data();
      sim.querySelector('[data-sum-areas]').textContent = cap(x.areas);
      sim.querySelector('[data-sum-keep]').textContent = cap(x.keep);
      var row = sim.querySelector('[data-sum-issues-row]');
      row.hidden = !x.issues.length;
      sim.querySelector('[data-sum-issues]').textContent = x.issues.length ? cap(lst(x.issues.map(function (t) { return t.toLowerCase(); }))) : '';
      var msg = 'Olá, Dra. Sabrina! ' + (x.name ? 'Sou ' + x.name + '. ' : '') + 'Fiz a simulação Full Face no site (modelo ' + model + '). Gostaria de avaliar ' + x.areas + ', mantendo ' + x.keep + '.' +
        (x.issues.length ? ' O que mais me incomoda: ' + lst(x.issues.map(function (t) { return t.toLowerCase(); })) + '.' : '') +
        (pref ? ' Prefiro um horário ' + pref + '.' : '') + ' Gostaria de agendar uma avaliação.';
      sim.querySelector('[data-send]').href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(msg);
    }
    nameIn.addEventListener('input', finish);
    prefBox.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      var v = b.dataset.v; pref = pref === v ? '' : v;
      prefBox.querySelectorAll('button').forEach(function (o) { o.setAttribute('aria-pressed', String(o.dataset.v === pref)); });
      finish();
    });

    /* imagem de resumo: gerada no próprio navegador, nada sai do aparelho */
    function loadImg(src) { return new Promise(function (ok, bad) { var im = new Image(); im.onload = function () { ok(im); }; im.onerror = bad; im.src = src; }); }
    function wrap(ctx, text, x, y, maxW, lh) {
      var words = text.split(' '), line = '', lines = [];
      words.forEach(function (w) { var t = line ? line + ' ' + w : w; if (ctx.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t; });
      if (line) lines.push(line);
      lines.slice(0, 3).forEach(function (l, i) { ctx.fillText(l, x, y + i * lh); });
    }
    function makeShot() {
      var x = data(), Wc = 1080, Hc = 1350;
      var shapes = (x.all ? ZONES : x.on).map(function (z) { return z.s.replace(/class="is-line"/g, 'fill="none"'); }).join('');
      var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500" width="' + Wc + '" height="' + Hc + '"><g fill="rgba(231,204,142,0.2)" stroke="#E7CC8E" stroke-width="1.6">' + shapes + '</g></svg>';
      var fontsReady = d.fonts && d.fonts.load ? Promise.all([d.fonts.load('60px "Gilda Display"'), d.fonts.load('30px "Hanken Grotesk"')]).catch(function () {}) : Promise.resolve();
      return Promise.all([loadImg(portraitSrc()), loadImg('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)), loadImg('img/logo-mark.svg'), fontsReady]).then(function (r) {
        var c = d.createElement('canvas'); c.width = Wc; c.height = Hc;
        var ctx = c.getContext('2d');
        ctx.drawImage(r[0], 0, 0, Wc, Hc);
        ctx.drawImage(r[1], 0, 0, Wc, Hc);
        var g = ctx.createLinearGradient(0, 760, 0, Hc);
        g.addColorStop(0, 'rgba(43,36,32,0)'); g.addColorStop(0.45, 'rgba(43,36,32,.82)'); g.addColorStop(1, 'rgba(43,36,32,.96)');
        ctx.fillStyle = g; ctx.fillRect(0, 760, Wc, Hc - 760);
        ctx.drawImage(r[2], 64, 64, 104, 96);
        ctx.fillStyle = '#FFFFFF'; ctx.font = '64px "Gilda Display", Georgia, serif';
        ctx.fillText('Minha simulação Full Face', 72, 1104);
        ctx.fillStyle = '#E7CC8E'; ctx.font = '500 34px "Hanken Grotesk", sans-serif';
        wrap(ctx, cap(x.areas) + ', mantendo ' + x.keep + '.', 72, 1166, Wc - 144, 46);
        ctx.fillStyle = 'rgba(220,202,188,.85)'; ctx.font = '26px "Hanken Grotesk", sans-serif';
        ctx.fillText('Clinic Visage, Dra. Sabrina Alves. Barra da Tijuca, Rio de Janeiro', 72, 1290);
        return new Promise(function (ok) { c.toBlob(function (b) { ok(b); }, 'image/jpeg', 0.9); });
      });
    }
    function prepShot() { shot = makeShot().catch(function () { return null; }); }
    sim.querySelector('[data-save]').addEventListener('click', function () {
      var btn = this; if (!shot) prepShot();
      shot.then(function (blob) {
        if (!blob) return;
        var file = W.File ? new File([blob], 'simulacao-full-face.jpg', { type: 'image/jpeg' }) : null;
        if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
          navigator.share({ files: [file], title: 'Minha simulação Full Face' }).catch(function () {});
        } else {
          var a = d.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'simulacao-full-face.jpg';
          d.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
        }
        btn.textContent = 'Imagem pronta';
        setTimeout(function () { btn.textContent = 'Salvar imagem'; }, 2200);
      });
    });

    allBtn.addEventListener('click', function () {
      var all = picked().length === ZONES.length; sel = {};
      if (!all) ZONES.forEach(function (z) { sel[z.k] = true; });
      last = null; paint(); shot = null;
    });
    sim.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      var target = null, dir = 0;
      if (b.hasAttribute('data-next')) {
        target = Math.min(STEPS, step + 1); dir = 1;
        if (target === 2) buildIssues();
        if (target === STEPS) { finish(); prepShot(); }
      } else if (b.hasAttribute('data-back')) { target = Math.max(1, step - 1); dir = -1; }
      else if (b.hasAttribute('data-restart')) {
        sel = {}; issues = {}; pref = ''; last = null; nameIn.value = ''; shot = null;
        prefBox.querySelectorAll('button').forEach(function (o) { o.setAttribute('aria-pressed', 'false'); });
        paint(); target = 1; dir = -1;
      }
      if (target) { show(target, dir); var h = sim.querySelector('[data-step="' + target + '"] h3'); if (h) h.focus({ preventScroll: true }); }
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
