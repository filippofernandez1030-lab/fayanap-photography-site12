// Fayanap Photography — móvil primero, con historias por categoría
(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var year = $('#year');
  if (year) year.textContent = new Date().getFullYear();

  // Palabras que cambian en el titular
  var swap = $('#swap');
  var frases = ['cuentan historias', 'se sienten', 'tienen color', 'no se olvidan'];
  var f = 0;
  if (swap && !reduce) {
    setInterval(function () {
      swap.classList.remove('is-in');
      swap.classList.add('is-out');
      setTimeout(function () {
        f = (f + 1) % frases.length;
        swap.textContent = frases[f];
        swap.classList.remove('is-out');
        swap.classList.add('is-in');
      }, 260);
    }, 2800);
  }

  // Botón fijo de WhatsApp: aparece al pasar la portada
  var dock = $('#dock');
  var hero = $('#inicio');
  function onScroll() {
    var past = hero.getBoundingClientRect().bottom < 80;
    var nearEnd = window.innerHeight + window.scrollY > document.body.scrollHeight - 320;
    dock.classList.toggle('is-on', past && !nearEnd && story.hidden);
  }

  // Filtros
  var cards = $$('.card');
  var chips = $$('.chip');
  function filtrar(cat) {
    chips.forEach(function (c) {
      var on = c.dataset.filter === cat;
      c.classList.toggle('is-on', on);
      c.setAttribute('aria-pressed', String(on));
      if (on) c.scrollIntoView({ block: 'nearest', inline: 'center', behavior: reduce ? 'auto' : 'smooth' });
    });
    cards.forEach(function (c) {
      var show = cat === 'all' || c.dataset.category === cat;
      c.classList.toggle('is-hidden', !show);
      c.classList.remove('is-in');
      if (show) { void c.offsetWidth; c.classList.add('is-in'); }
    });
  }
  chips.forEach(function (c) { c.addEventListener('click', function () { filtrar(c.dataset.filter); }); });

  // ---------- Historias ----------
  var story = $('#story');
  var sImg = $('#storyImg'), sBars = $('#storyBars'), sName = $('#storyName'), sCount = $('#storyCount');
  var sRing = $('#storyRing'), sAvatar = $('#storyAvatar');
  var lista = [], i = 0, t0 = 0, dur = 5000, pausa = false, pausadoEn = 0, raf = 0, ultimoFoco = null;
  var portadas = {};
  $$('.ring').forEach(function (r) { portadas[r.dataset.story] = r.querySelector('img').src; });

  function barras() {
    sBars.innerHTML = '';
    var n = lista.length > 15 ? 1 : lista.length;
    for (var k = 0; k < n; k++) sBars.appendChild(document.createElement('span')).appendChild(document.createElement('i'));
  }
  function pintarBarras(p) {
    var spans = sBars.children;
    if (spans.length === 1) { spans[0].firstChild.style.width = ((i + p) / lista.length * 100) + '%'; return; }
    for (var k = 0; k < spans.length; k++) {
      spans[k].classList.toggle('done', k < i);
      spans[k].firstChild.style.width = k === i ? (p * 100) + '%' : (k < i ? '100%' : '0');
    }
  }
  function mostrar(n) {
    if (n < 0) n = 0;
    if (n >= lista.length) { cerrar(); return; }
    i = n;
    var c = lista[i];
    var thumb = c.querySelector('img');
    sImg.classList.add('is-loading');
    sImg.alt = thumb.alt;
    sImg.src = thumb.currentSrc || thumb.src;
    var full = new Image();
    full.onload = function () { if (lista[i] === c) { sImg.src = full.src; sImg.classList.remove('is-loading'); } };
    full.src = c.dataset.full;
    if (lista[i + 1]) { var pre = new Image(); pre.src = lista[i + 1].dataset.full; }
    var cat = c.dataset.category;
    sRing.className = 'story-ring g-' + cat;
    sAvatar.src = portadas[cat];
    sName.textContent = c.dataset.name;
    sCount.textContent = (i + 1) + ' de ' + lista.length + ' · Fayanap';
    t0 = performance.now();
    pintarBarras(0);
  }
  function tick(now) {
    if (story.hidden) return;
    if (!pausa && !reduce) {
      var p = (now - t0) / dur;
      if (p >= 1) { mostrar(i + 1); } else { pintarBarras(p); }
    }
    raf = requestAnimationFrame(tick);
  }
  function abrir(items, desde) {
    lista = items; ultimoFoco = document.activeElement;
    story.hidden = false;
    document.body.style.overflow = 'hidden';
    barras(); mostrar(desde || 0);
    cancelAnimationFrame(raf); raf = requestAnimationFrame(tick);
    $('#storyClose').focus();
    onScroll();
  }
  function cerrar() {
    story.hidden = true;
    document.body.style.overflow = '';
    cancelAnimationFrame(raf);
    sImg.removeAttribute('src');
    if (ultimoFoco) ultimoFoco.focus();
    onScroll();
  }

  $$('.ring').forEach(function (r) {
    r.addEventListener('click', function () {
      abrir(cards.filter(function (c) { return c.dataset.category === r.dataset.story; }), 0);
    });
  });
  cards.forEach(function (c) {
    c.tabIndex = 0;
    c.setAttribute('role', 'button');
    var go = function () {
      var vis = cards.filter(function (x) { return !x.classList.contains('is-hidden'); });
      abrir(vis, vis.indexOf(c));
    };
    c.addEventListener('click', go);
    c.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
  });

  $('#storyClose').addEventListener('click', cerrar);
  $('#storyPrev').addEventListener('click', function () { mostrar(i - 1); });
  $('#storyNext').addEventListener('click', function () { mostrar(i + 1); });
  document.addEventListener('keydown', function (e) {
    if (story.hidden) return;
    if (e.key === 'Escape') cerrar();
    else if (e.key === 'ArrowRight') mostrar(i + 1);
    else if (e.key === 'ArrowLeft') mostrar(i - 1);
    else if (e.key === ' ') { e.preventDefault(); pausa = !pausa; if (!pausa) t0 = performance.now() - pausadoEn; }
  });

  // Mantener presionado = pausa; deslizar hacia abajo = cerrar
  var y0 = null, x0 = null, holdTimer = 0, held = false;
  story.addEventListener('pointerdown', function (e) {
    if (e.target.closest('.story-x, .story-cta')) return;
    y0 = e.clientY; x0 = e.clientX; held = false;
    holdTimer = setTimeout(function () { held = true; pausa = true; pausadoEn = performance.now() - t0; }, 220);
  });
  story.addEventListener('pointerup', function (e) {
    clearTimeout(holdTimer);
    if (y0 !== null && e.clientY - y0 > 90 && Math.abs(e.clientX - x0) < 80) { cerrar(); }
    if (held) { pausa = false; t0 = performance.now() - pausadoEn; }
    y0 = null;
  });
  // Si fue mantener presionado, no avanzar
  ['storyPrev', 'storyNext'].forEach(function (id) {
    $('#' + id).addEventListener('click', function (e) { if (held) { e.stopImmediatePropagation(); held = false; } }, true);
  });

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();
