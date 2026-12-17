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
    var model = 'feminino', portrait = sim.querySelector('[data-model-image]'), ownPhoto = null;
    var modelButtons = sim.querySelectorAll('[data-model-choice]');
    function portraitSrc() { return model === 'foto' ? ownPhoto : 'img/rosto-' + model + '.webp'; }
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

    function chooseModel(next, refresh) {
      if (!FACE_GEOMETRY[next] || (next === 'foto' && !ownPhoto) || (next === model && !refresh)) return;
      model = next; sim.dataset.model = model; setGeometry(model);
      portrait.src = portraitSrc();
      portrait.alt = model === 'foto' ? 'Sua foto com mapa facial ilustrativo' : 'Modelo facial ' + model + ' ilustrativo, gerado por inteligência artificial';
      modelButtons.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.modelChoice === model)); });
      sim.querySelector('[data-camera-open]').setAttribute('aria-pressed',String(model === 'foto'));
      sim.querySelector('[data-camera-label]').textContent = model === 'foto' ? 'Tirar outra foto' : 'Usar minha câmera';
      if (model !== 'foto') { ownPhoto = null; delete FACE_GEOMETRY.foto; sim.querySelector('[data-photo-notice]').hidden = true; }
      ZONES.forEach(function (z, i) {
        drawRegion(groups[i], z);
        labels[i].style.left = (z.l[0] / 4) + '%'; labels[i].style.top = (z.l[1] / 5) + '%';
      });
      paint(); shot = null; finish();
    }
    modelButtons.forEach(function (b) { b.addEventListener('click', function () { chooseModel(b.dataset.modelChoice); }); });

    /* Foto própria: lógica de enquadramento e Face Landmarker adaptada do site Dra. Jane. */
    var dialog = d.querySelector('[data-camera-dialog]'), cam = dialog.querySelector('[data-camera-video]');
    var view = dialog.querySelector('[data-camera-view]'), oval = dialog.querySelector('[data-camera-oval]');
    var hint = dialog.querySelector('[data-camera-status]'), shutter = dialog.querySelector('[data-camera-capture]');
    var file = dialog.querySelector('[data-camera-file]'), openButton = sim.querySelector('[data-camera-open]');
    var detector = null, detectorPromise = null, stream = null, tick = null, token = 0, busy = false, stable = 0, prev = null, lastTs = 0, peak = 0;
    var MP = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14';
    var LM = 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';
    var sharpCanvas = d.createElement('canvas'); sharpCanvas.width = sharpCanvas.height = 96;
    var sharpCtx = sharpCanvas.getContext('2d',{willReadFrequently:true});
    function say(t) { if(hint.textContent !== t) hint.textContent = t; }
    function loadDetector() {
      if (detectorPromise) return detectorPromise;
      detectorPromise = import(MP+'/vision_bundle.mjs').then(async function(v) {
        var fs = await v.FilesetResolver.forVisionTasks(MP+'/wasm');
        function opts(delegate) { return {baseOptions:{modelAssetPath:LM,delegate:delegate},runningMode:'VIDEO',numFaces:1}; }
        try { detector = await v.FaceLandmarker.createFromOptions(fs,opts('GPU')); } catch(e) { detector = await v.FaceLandmarker.createFromOptions(fs,opts('CPU')); }
        return detector;
      }).catch(function(){detectorPromise=null;return null;});
      return detectorPromise;
    }
    function detect(input) {
      if(!detector) return null;
      try { lastTs = Math.max(lastTs+1,performance.now()); var r = detector.detectForVideo(input,lastTs); return r.faceLandmarks && r.faceLandmarks[0] || null; } catch(e) { return null; }
    }
    function stopCamera() {
      clearInterval(tick); tick=null;
      if(stream) {stream.getTracks().forEach(function(t){t.stop();});stream=null;}
      cam.srcObject=null; shutter.disabled=true;
    }
    function closeCamera() {
      token++; busy=false; stopCamera();
      if(dialog.open) dialog.close();
    }
    dialog.querySelector('[data-camera-close]').addEventListener('click',closeCamera);
    dialog.addEventListener('cancel',function(e){e.preventDefault();closeCamera();});
    dialog.addEventListener('close',function(){stopCamera();root.classList.remove('camera-open'); if(lenis) lenis.start();openButton.focus({preventScroll:true});});
    W.addEventListener('pagehide',function(){token++;stopCamera();});
    d.addEventListener('visibilitychange',function(){if(d.hidden && dialog.open) closeCamera();});
    function sharpness(L) {
      if(!sharpCtx) return 0;
      var vw=cam.videoWidth,vh=cam.videoHeight, left=Math.min(L[234].x,L[454].x)*vw, top=L[10].y*vh;
      var width=Math.abs(L[454].x-L[234].x)*vw, height=(L[152].y-L[10].y)*vh;
      if(width<8||height<8) return 0;
      try {
        sharpCtx.drawImage(cam,left,top,width,height,0,0,96,96);
        var data=sharpCtx.getImageData(0,0,96,96).data,g=new Float32Array(9216),mean=0,acc=0,n=0;
        for(var i=0;i<g.length;i++){g[i]=.299*data[i*4]+.587*data[i*4+1]+.114*data[i*4+2];mean+=g[i];}
        mean/=g.length;if(mean<12)return 0;
        for(var y=1;y<95;y++)for(var x=1;x<95;x++){var p=y*96+x,v=4*g[p]-g[p-1]-g[p+1]-g[p-96]-g[p+96];acc+=v*v;n++;}
        return acc/n/(mean*mean)*100;
      } catch(e){return 0;}
    }
    function checkFrame() {
      if(busy||!cam.videoWidth||!detector)return;
      var L=detect(cam);if(!L){stable=0;prev=null;oval.classList.remove('ok');shutter.disabled=true;say('Centralize o rosto no oval.');return;}
      var r=view.getBoundingClientRect(),o=oval.getBoundingClientRect(),vw=cam.videoWidth,vh=cam.videoHeight,s=Math.max(r.width/vw,r.height/vh),dx=(r.width-vw*s)/2,dy=(r.height-vh*s)/2;
      var X=function(i){return r.width-(L[i].x*vw*s+dx);},Y=function(i){return L[i].y*vh*s+dy;};
      var top=Y(10),bot=Y(152),fh=bot-top,cx=(X(234)+X(454))/2,cy=(top+bot)/2;
      var ratio=fh/o.height,angle=Math.abs(Math.atan2(Y(263)-Y(33),X(263)-X(33))*180/Math.PI);angle=Math.min(angle,180-angle);
      var centerX=o.left-r.left+o.width/2,centerY=o.top-r.top+o.height/2;
      var still=prev&&Math.abs(cx-prev.cx)<o.width*.035&&Math.abs(cy-prev.cy)<o.height*.035&&Math.abs(fh-prev.fh)<o.height*.035;
      prev={cx:cx,cy:cy,fh:fh};var sp=sharpness(L);peak=Math.max(sp,peak*.99);
      var msg='',good=false;
      if(ratio<.58)msg='Aproxime um pouco o rosto.';
      else if(ratio>1.01)msg='Afaste um pouco o rosto.';
      else if(Math.abs(cx-centerX)>o.width*.17||Math.abs(cy-centerY)>o.height*.15)msg='Centralize seu rosto no oval.';
      else if(angle>8)msg='Mantenha a cabeça reta.';
      else if(!still)msg='Mantenha o aparelho firme.';
      else if(sp<.12||sp<peak*.6)msg='Ajustando o foco…';
      else {good=true;msg='Perfeito! Mantenha a posição.';}
      shutter.disabled=!good;oval.classList.toggle('ok',good);stable=good?stable+1:0;
      say(good?'Captura automática em '+Math.max(1,Math.ceil((10-stable)*.16))+' s…':msg);
      if(stable>=10)capture();
    }
    async function openCamera() {
      if(dialog.open)return;
      var id=++token;busy=false;stable=0;prev=null;peak=0;shutter.disabled=true;oval.classList.remove('ok');
      dialog.showModal();root.classList.add('camera-open');if(lenis)lenis.stop();say('Abrindo a câmera e preparando o mapa facial…');
      var lm=loadDetector();
      if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){say('Câmera indisponível. Escolha uma foto da galeria.');return;}
      try {
        var nextStream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:1280},height:{ideal:1280}},audio:false});
        if(id!==token||!dialog.open){nextStream.getTracks().forEach(function(t){t.stop();});return;}
        stream=nextStream;cam.srcObject=stream;await cam.play();
        if(id!==token)return;
        say('Preparando a detecção facial…');
        var tr=stream.getVideoTracks()[0];try{var cp=tr.getCapabilities&&tr.getCapabilities();if(cp&&cp.focusMode&&cp.focusMode.indexOf('continuous')>=0)await tr.applyConstraints({advanced:[{focusMode:'continuous'}]});}catch(e){}
        if(!await lm){if(id===token)say('Detecção indisponível. Tente novamente ou use um modelo ilustrativo.');return;}
        if(id!==token)return;
        say('Encaixe seu rosto no oval.');tick=setInterval(checkFrame,160);
      }catch(e){if(id===token){stopCamera();say('Não foi possível acessar a câmera. Libere a permissão ou escolha uma foto.');}}
    }
    openButton.addEventListener('click',openCamera);
    function capture() {
      if(busy||shutter.disabled||!cam.videoWidth)return;
      var canvas=d.createElement('canvas');canvas.width=cam.videoWidth;canvas.height=cam.videoHeight;
      var ctx=canvas.getContext('2d');ctx.translate(canvas.width,0);ctx.scale(-1,1);ctx.drawImage(cam,0,0);
      stopCamera();processPhoto(canvas);
    }
    shutter.addEventListener('click',capture);
    file.addEventListener('change',function(){
      var f=file.files&&file.files[0];file.value='';if(!f||busy)return;
      stopCamera();var id=token,url=URL.createObjectURL(f),im=new Image();
      im.onload=function(){URL.revokeObjectURL(url);if(id!==token)return;var k=Math.min(1,1800/Math.max(im.width,im.height));var cv=d.createElement('canvas');cv.width=Math.round(im.width*k);cv.height=Math.round(im.height*k);cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);processPhoto(cv);};
      im.onerror=function(){URL.revokeObjectURL(url);if(id===token)say('Não consegui abrir a imagem. Escolha outra foto.');};im.src=url;
    });
    function clamp(v,a,b){return Math.max(a,Math.min(v,b));}
    function geometry(L,srcW,srcH,left,top,cw,ch) {
      var P=function(i){return [(L[i].x*srcW-left)/cw*400,(L[i].y*srcH-top)/ch*500];};
      var F=P(10),B=P(152),C1=P(234),C2=P(454),fw=Math.abs(C1[0]-C2[0]),fh=B[1]-F[1],cx=(C1[0]+C2[0])/2;
      function mix(a,b,t){return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];}
      function avg(a,b){return mix(a,b,.5);}
      function pt(p){return p.map(function(v){return +v.toFixed(1);}).join(' ');}
      function ellipse(p,rx,ry){return '<ellipse cx="'+p[0].toFixed(1)+'" cy="'+p[1].toFixed(1)+'" rx="'+Math.max(4,rx).toFixed(1)+'" ry="'+Math.max(4,ry).toFixed(1)+'"/>';}
      function line(ps){return '<path class="is-line" d="M'+ps.map(pt).join(' L')+'"/>';}
      function poly(ps){return '<path d="M'+ps.map(pt).join(' L')+' Z"/>';}
      function anchor(p,dx,dy,shape){return [p,[clamp(p[0]+dx,45,355),clamp(p[1]+dy,20,475)],shape];}
      var eye1=avg(P(33),P(133)),eye2=avg(P(362),P(263));
      var cheeks=[P(205),P(425)],lip=avg(P(0),P(17)),chin=mix(B,P(17),.32),nose=avg(P(6),P(4)),forehead=mix(F,P(9),.46);
      return [
        anchor(forehead,0,-fh*.13,poly([P(103),P(67),F,P(297),P(332),P(334),P(9),P(105)])),
        anchor(eye1,-fw*.2,-fh*.08,ellipse(eye1,fw*.125,fh*.075)+ellipse(eye2,fw*.125,fh*.075)),
        anchor(cheeks[0],-fw*.17,0,ellipse(cheeks[0],fw*.115,fh*.10)+ellipse(cheeks[1],fw*.115,fh*.10)),
        anchor(nose,fw*.20,-fh*.035,poly([P(168),P(98),P(2),P(327)])),
        anchor(lip,fw*.22,fh*.06,poly([61,185,40,39,37,0,267,269,270,409,291,375,321,405,314,17,84,181,91,146].map(P))),
        anchor(P(136),-fw*.12,fh*.13,line([234,93,132,58,172,136,150,149,176,148,152,377,400,378,379,365,397,288,361,323,454].map(P))),
        anchor(chin,0,fh*.13,ellipse(chin,fw*.13,fh*.065)),
        anchor(mix(P(98),P(61),.6),-fw*.20,fh*.02,line([P(98),P(206),P(57)])+line([P(327),P(426),P(287)]))
      ];
    }
    async function processPhoto(canvas) {
      var id=token;busy=true;say('Ajustando as marcações ao seu rosto…');
      try {
        if(!await loadDetector())throw Error('model');
        if(id!==token)return;
        var L=detect(canvas);if(!L){say('Não encontramos um rosto nítido. Escolha outra foto frontal ou feche para usar um modelo.');return;}
        var w=canvas.width,hh=canvas.height,fw=Math.abs(L[234].x-L[454].x)*w,fh=(L[152].y-L[10].y)*hh;
        if(fw<20||fh<30)throw Error('face');
        var ch=Math.max(fh/.69,fw*1.35/.8),cw=ch*.8,k=Math.min(1,w/cw,hh/ch);cw*=k;ch*=k;
        var left=clamp((L[234].x+L[454].x)*w/2-cw/2,0,w-cw),top=clamp(L[10].y*hh-(ch-fh)*.45,0,hh-ch);
        var out=d.createElement('canvas');out.width=800;out.height=1000;out.getContext('2d').drawImage(canvas,left,top,cw,ch,0,0,800,1000);
        var L2=detect(out);
        FACE_GEOMETRY.foto=L2?geometry(L2,800,1000,0,0,800,1000):geometry(L,w,hh,left,top,cw,ch);
        ownPhoto=out.toDataURL('image/jpeg',.9);
        chooseModel('foto',true);
        if(step!==1)show(1);
        var notice=sim.querySelector('[data-photo-notice]');notice.textContent='Mapa facial ajustado à sua foto. Selecione as regiões que deseja avaliar.';notice.hidden=false;
        closeCamera();sim.querySelector('[data-face]').scrollIntoView({block:'nearest',behavior:'auto'});
      }catch(e){if(id===token)say('Não foi possível ajustar o mapa. Tente outra foto ou use um modelo ilustrativo.');}
      finally{if(id===token)busy=false;}
    }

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
      var msg = 'Olá, Dra. Sabrina! ' + (x.name ? 'Sou ' + x.name + '. ' : '') + 'Fiz a simulação Full Face no site' + (model === 'foto' ? ' com minha foto' : ' (modelo ' + model + ')') + '. Gostaria de avaliar ' + x.areas + ', mantendo ' + x.keep + '.' +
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
        sel = {}; issues = {}; pref = ''; last = null; nameIn.value = ''; shot = null; if(model === 'foto') chooseModel('feminino');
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
