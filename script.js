// ===========================
// FAYANAP PHOTOGRAPHY — SCRIPT
// ===========================

document.addEventListener('DOMContentLoaded', () => {

  /* Mobile nav toggle */
  const navToggle = document.getElementById('navToggle');
  const mainNav = document.getElementById('mainNav');

  navToggle?.addEventListener('click', () => {
    mainNav.classList.toggle('open');
  });

  // Close mobile nav when a link is clicked
  mainNav?.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', (e) => {
      // allow dropdown caret link to toggle submenu on mobile instead of navigating away
      if (window.innerWidth <= 960 && link.parentElement.classList.contains('nav-dropdown')) {
        e.preventDefault();
        link.parentElement.classList.toggle('open');
        return;
      }
      mainNav.classList.remove('open');
    });
  });

  /* Testimonial slider (mobile: 1 per view via scroll snap fallback, desktop: shows all 3) */
  const dots = document.querySelectorAll('.slider-dots .dot');
  const track = document.getElementById('testimonialTrack');
  const cards = track ? Array.from(track.children) : [];
  const prevBtn = document.getElementById('prevTestimonial');
  const nextBtn = document.getElementById('nextTestimonial');
  let current = 0;

  function isMobile(){ return window.innerWidth <= 960; }

  function updateSlider() {
    if (!isMobile()) {
      cards.forEach(c => c.style.display = '');
      return;
    }
    cards.forEach((c, i) => {
      c.style.display = i === current ? 'block' : 'none';
    });
    dots.forEach((d, i) => d.classList.toggle('active', i === current));
  }

  function goTo(index) {
    current = (index + cards.length) % cards.length;
    updateSlider();
  }

  prevBtn?.addEventListener('click', () => goTo(current - 1));
  nextBtn?.addEventListener('click', () => goTo(current + 1));
  dots.forEach(dot => {
    dot.addEventListener('click', () => goTo(parseInt(dot.dataset.index, 10)));
  });

  window.addEventListener('resize', updateSlider);
  updateSlider();

  // Auto-advance testimonials every 6s on mobile
  setInterval(() => {
    if (isMobile()) goTo(current + 1);
  }, 6000);

  /* Scroll-to-top button */
  const scrollTopBtn = document.getElementById('scrollTop');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 500) {
      scrollTopBtn.classList.add('visible');
    } else {
      scrollTopBtn.classList.remove('visible');
    }
  });
  scrollTopBtn?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* Active nav link highlight on scroll */
  const sections = document.querySelectorAll('section[id], header[id]');
  const navLinks = document.querySelectorAll('.main-nav > a');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navLinks.forEach(link => {
          link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
        });
      }
    });
  }, { rootMargin: '-40% 0px -50% 0px' });

  sections.forEach(section => observer.observe(section));

  /* ===========================
     GALERÍA — filtros + lightbox
  =========================== */
  const filterBtns = document.querySelectorAll('.filter-btn');
  const galleryItems = Array.from(document.querySelectorAll('.gallery-item'));

  function applyFilter(filter) {
    galleryItems.forEach(item => {
      const show = filter === 'all' || item.dataset.category === filter;
      item.classList.toggle('is-hidden', !show);
    });
  }

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      applyFilter(btn.dataset.filter);
    });
  });

  // Lightbox
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxClose = document.getElementById('lightboxClose');
  const lightboxPrev = document.getElementById('lightboxPrev');
  const lightboxNext = document.getElementById('lightboxNext');
  const lightboxCounter = document.getElementById('lightboxCounter');
  let visibleItems = [];
  let lightboxIndex = 0;

  function getVisibleItems() {
    return galleryItems.filter(item => !item.classList.contains('is-hidden'));
  }

  function openLightbox(item) {
    visibleItems = getVisibleItems();
    lightboxIndex = visibleItems.indexOf(item);
    updateLightbox();
    lightbox.classList.add('open');
  }

  function updateLightbox() {
    const item = visibleItems[lightboxIndex];
    if (!item) return;
    const img = item.querySelector('img');
    lightboxImg.src = img.src;
    lightboxImg.alt = img.alt;
    lightboxCounter.textContent = `${lightboxIndex + 1} / ${visibleItems.length}`;
  }

  function closeLightbox() {
    lightbox.classList.remove('open');
  }

  galleryItems.forEach(item => {
    item.addEventListener('click', () => openLightbox(item));
  });

  lightboxClose?.addEventListener('click', closeLightbox);
  lightbox?.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });
  lightboxPrev?.addEventListener('click', () => {
    lightboxIndex = (lightboxIndex - 1 + visibleItems.length) % visibleItems.length;
    updateLightbox();
  });
  lightboxNext?.addEventListener('click', () => {
    lightboxIndex = (lightboxIndex + 1) % visibleItems.length;
    updateLightbox();
  });
  document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') lightboxPrev?.click();
    if (e.key === 'ArrowRight') lightboxNext?.click();
  });

  /* ===========================
     Hero background carousel
  =========================== */
  const heroSlides = document.querySelectorAll('.hero-slide');
  const heroDots = document.querySelectorAll('.hero-dot');
  let heroIndex = 0;
  let heroTimer;

  function showHeroSlide(index) {
    heroSlides.forEach((s, i) => s.classList.toggle('active', i === index));
    heroDots.forEach((d, i) => d.classList.toggle('active', i === index));
    heroIndex = index;
  }

  function nextHeroSlide() {
    showHeroSlide((heroIndex + 1) % heroSlides.length);
  }

  function startHeroTimer() {
    clearInterval(heroTimer);
    heroTimer = setInterval(nextHeroSlide, 6000);
  }

  if (heroSlides.length > 1) {
    heroDots.forEach(dot => {
      dot.addEventListener('click', () => {
        showHeroSlide(parseInt(dot.dataset.slide, 10));
        startHeroTimer();
      });
    });
    startHeroTimer();
  }

  // Dropdown links jump to the gallery and pre-apply a category filter
  document.querySelectorAll('.dropdown-menu a[data-filter]').forEach(link => {
    link.addEventListener('click', () => {
      const filter = link.dataset.filter;
      const targetBtn = document.querySelector(`.filter-btn[data-filter="${filter}"]`);
      targetBtn?.click();
    });
  });

  /* ===========================
     Scroll reveal animations
  =========================== */
  const revealEls = document.querySelectorAll('.reveal');
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  revealEls.forEach(el => {
    const siblings = el.parentElement ? Array.from(el.parentElement.children).filter(c => c.classList.contains('reveal') && c.parentElement === el.parentElement) : [];
    const idx = siblings.indexOf(el);
    if (idx > 0) el.style.transitionDelay = `${Math.min(idx * 90, 360)}ms`;
    revealObserver.observe(el);
  });
});
