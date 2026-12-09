// Fayanap Photography — rediseño 2026
(function () {
  'use strict';

  // Encabezado: fondo al bajar
  var header = document.getElementById('siteHeader');
  function onScroll() { header.classList.toggle('is-scrolled', window.scrollY > 40); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Menú móvil
  var nav = document.getElementById('nav');
  var toggle = document.getElementById('navToggle');
  function setMenu(open) {
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    document.body.style.overflow = open ? 'hidden' : '';
  }
  toggle.addEventListener('click', function () { setMenu(!nav.classList.contains('is-open')); });
  nav.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });

  // Año del pie
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  // Filtros del portafolio
  var shots = Array.prototype.slice.call(document.querySelectorAll('.shot'));
  var filters = Array.prototype.slice.call(document.querySelectorAll('.filter'));
  var current = 'all';

  function applyFilter(cat) {
    current = cat;
    filters.forEach(function (b) {
      var on = b.dataset.filter === cat;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', String(on));
    });
    shots.forEach(function (s) {
      var show = cat === 'all' || s.dataset.category === cat;
      if (show && s.classList.contains('is-hidden')) {
        s.classList.remove('is-hidden');
        s.classList.add('is-entering');
        requestAnimationFrame(function () { requestAnimationFrame(function () { s.classList.remove('is-entering'); }); });
      } else if (!show) {
        s.classList.add('is-hidden');
      }
    });
  }
  filters.forEach(function (b) { b.addEventListener('click', function () { applyFilter(b.dataset.filter); }); });

  // Los capítulos abren el portafolio ya filtrado
  document.querySelectorAll('.chapter').forEach(function (c) {
    c.addEventListener('click', function () { applyFilter(c.dataset.filter); });
  });

  // Visor a pantalla completa
  var lb = document.getElementById('lightbox');
  var lbImg = document.getElementById('lbImg');
  var lbCap = document.getElementById('lbCaption');
  var visible = [];
  var index = 0;
  var lastFocus = null;

  function show(i) {
    index = (i + visible.length) % visible.length;
    var s = visible[index];
    var thumb = s.querySelector('img');
    lbImg.classList.add('is-loading');
    lbImg.alt = thumb.alt;
    lbImg.src = thumb.currentSrc || thumb.src; // se ve al instante
    var full = new Image();
    full.onload = function () {
      if (visible[index] === s) { lbImg.src = full.src; lbImg.classList.remove('is-loading'); }
    };
    full.src = s.dataset.full;
    var num = s.querySelector('.shot-num').textContent;
    var cat = s.querySelector('figcaption span:last-child').textContent;
    lbCap.innerHTML = '<b>' + num + '</b>' + cat + ' · ' + (index + 1) + ' de ' + visible.length;
    // Precarga la siguiente
    var next = visible[(index + 1) % visible.length];
    if (next) { var pre = new Image(); pre.src = next.dataset.full; }
  }
  function open(s) {
    visible = shots.filter(function (x) { return !x.classList.contains('is-hidden'); });
    lastFocus = document.activeElement;
    lb.hidden = false;
    document.body.style.overflow = 'hidden';
    show(visible.indexOf(s));
    document.getElementById('lbClose').focus();
  }
  function close() {
    lb.hidden = true;
    document.body.style.overflow = '';
    lbImg.removeAttribute('src');
    if (lastFocus) lastFocus.focus();
  }

  shots.forEach(function (s) {
    s.tabIndex = 0;
    s.setAttribute('role', 'button');
    s.addEventListener('click', function () { open(s); });
    s.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(s); }
    });
  });
  document.getElementById('lbClose').addEventListener('click', close);
  document.getElementById('lbPrev').addEventListener('click', function () { show(index - 1); });
  document.getElementById('lbNext').addEventListener('click', function () { show(index + 1); });
  lb.addEventListener('click', function (e) { if (e.target === lb) close(); });
  document.addEventListener('keydown', function (e) {
    if (lb.hidden) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowRight') show(index + 1);
    else if (e.key === 'ArrowLeft') show(index - 1);
  });

  // Deslizar con el dedo
  var x0 = null;
  lb.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', function (e) {
    if (x0 === null) return;
    var dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 45) show(index + (dx < 0 ? 1 : -1));
    x0 = null;
  });

  // Aparición suave al hacer scroll
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var targets = document.querySelectorAll('.section-head, .chapter, .about-photo, .about-copy, .contact-inner');
  if (!reduce && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-visible'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    targets.forEach(function (t) { t.classList.add('reveal'); io.observe(t); });
  }
})();
