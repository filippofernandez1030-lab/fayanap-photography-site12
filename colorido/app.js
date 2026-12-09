// Fayanap Photography — versión colorida
(function () {
  'use strict';
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  var shots = Array.prototype.slice.call(document.querySelectorAll('.shot'));
  var chips = Array.prototype.slice.call(document.querySelectorAll('.chip'));

  chips.forEach(function (b) {
    b.addEventListener('click', function () {
      var cat = b.dataset.filter;
      chips.forEach(function (c) {
        var on = c === b;
        c.classList.toggle('is-active', on);
        c.setAttribute('aria-pressed', String(on));
      });
      shots.forEach(function (s) {
        var show = cat === 'all' || s.dataset.category === cat;
        s.classList.toggle('is-hidden', !show);
        s.classList.remove('is-in');
        if (show) { void s.offsetWidth; s.classList.add('is-in'); }
      });
      var work = document.getElementById('trabajo');
      if (work.getBoundingClientRect().top < 0) work.scrollIntoView({ behavior: 'smooth' });
    });
  });

  // Visor
  var lb = document.getElementById('lightbox');
  var lbImg = document.getElementById('lbImg');
  var lbCap = document.getElementById('lbCaption');
  var visible = [], index = 0, lastFocus = null;

  function show(i) {
    index = (i + visible.length) % visible.length;
    var s = visible[index];
    var thumb = s.querySelector('img');
    lbImg.classList.add('is-loading');
    lbImg.alt = thumb.alt;
    lbImg.src = thumb.currentSrc || thumb.src;
    var full = new Image();
    full.onload = function () {
      if (visible[index] === s) { lbImg.src = full.src; lbImg.classList.remove('is-loading'); }
    };
    full.src = s.dataset.full;
    lbCap.className = s.className.replace(/\b(shot|is-in|is-hidden)\b/g, '');
    lbCap.textContent = s.querySelector('figcaption').textContent + ' · ' + (index + 1) + '/' + visible.length;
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
  var x0 = null;
  lb.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', function (e) {
    if (x0 === null) return;
    var dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 45) show(index + (dx < 0 ? 1 : -1));
    x0 = null;
  });
})();
