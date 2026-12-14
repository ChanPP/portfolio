/* 측정·품질 자동화 면접 포트폴리오 인터랙션 */
(function () {
  'use strict';

  // 1. 인쇄 전 모든 지연 로드 이미지를 즉시 로드
  function ensureAllImagesLoaded() {
    const imgs = Array.from(document.querySelectorAll('img[loading="lazy"]'));
    const waits = imgs.map(function (img) {
      img.loading = 'eager';
      if (img.complete) return Promise.resolve();
      return new Promise(function (resolve) {
        img.addEventListener('load', resolve, { once: true });
        img.addEventListener('error', resolve, { once: true });
      });
    });
    return Promise.all(waits);
  }

  window.addEventListener('beforeprint', function () {
    document.querySelectorAll('img[loading="lazy"]').forEach(function (img) {
      img.loading = 'eager';
    });
  });

  const printBtn = document.getElementById('printBtn');
  if (printBtn) {
    printBtn.addEventListener('click', function () {
      ensureAllImagesLoaded().then(function () {
        window.print();
      });
    });
  }

  // 2. 모바일 내비게이션 토글 (외부 클릭·ESC 닫기 포함)
  const navToggle = document.getElementById('navToggle');
  const mainNav = document.getElementById('mainNav');
  function setNavOpen(opened) {
    if (!navToggle || !mainNav) return;
    mainNav.classList.toggle('is-open', opened);
    navToggle.setAttribute('aria-expanded', String(opened));
    navToggle.setAttribute('aria-label', opened ? '메뉴 닫기' : '메뉴 열기');
  }

  if (navToggle && mainNav) {
    navToggle.addEventListener('click', function (e) {
      e.stopPropagation();
      setNavOpen(!mainNav.classList.contains('is-open'));
    });
    mainNav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        setNavOpen(false);
      });
    });
    document.addEventListener('click', function (e) {
      if (!mainNav.classList.contains('is-open')) return;
      if (!mainNav.contains(e.target) && !navToggle.contains(e.target)) {
        setNavOpen(false);
      }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && mainNav.classList.contains('is-open')) {
        setNavOpen(false);
        navToggle.focus();
      }
    });
  }

  // 3. 스크롤 위치에 따른 상단 메뉴 활성화 (페이지 최하단 섹션 보정 포함)
  const navLinks = Array.from(document.querySelectorAll('.nav__link'));
  const observedSections = navLinks
    .map(function (link) {
      const id = link.getAttribute('href');
      if (!id || !id.startsWith('#')) return null;
      const el = document.querySelector(id);
      return el ? { link: link, el: el } : null;
    })
    .filter(Boolean);

  function setActiveLink(targetEl) {
    observedSections.forEach(function (item) {
      item.link.classList.toggle('is-active', item.el === targetEl);
    });
  }

  if ('IntersectionObserver' in window && observedSections.length > 0) {
    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          setActiveLink(entry.target);
        });
      },
      { rootMargin: '-25% 0px -65% 0px', threshold: 0 }
    );
    observedSections.forEach(function (item) {
      observer.observe(item.el);
    });

    window.addEventListener(
      'scroll',
      function () {
        const nearBottom =
          window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 24;
        if (nearBottom) {
          setActiveLink(observedSections[observedSections.length - 1].el);
        }
      },
      { passive: true }
    );
  }

  // 4. 스크린샷 원본 확대 라이트박스 (원본 100% 줌 토글 + 포커스 트랩)
  const lightbox = document.getElementById('lightbox');
  const lbStage = document.getElementById('lbStage');
  const lbImg = document.getElementById('lbImg');
  const lbCaption = document.getElementById('lbCaption');
  const lbCount = document.getElementById('lbCount');
  const lbZoom = document.getElementById('lbZoom');
  const lbPrev = document.getElementById('lbPrev');
  const lbNext = document.getElementById('lbNext');
  const lbClose = document.getElementById('lbClose');
  const shotButtons = Array.from(document.querySelectorAll('.shot-btn'));

  if (!lightbox || !lbImg || shotButtons.length === 0) return;

  let activeIndex = 0;
  let lastTrigger = null;

  function setZoomed(zoomed) {
    if (!lbStage || !lbZoom) return;
    lbStage.classList.toggle('is-zoomed', zoomed);
    lbZoom.setAttribute('aria-pressed', String(zoomed));
    lbZoom.textContent = zoomed ? '화면에 맞추기' : '원본 크기';
  }

  function renderLightbox(index) {
    activeIndex = (index + shotButtons.length) % shotButtons.length;
    const btn = shotButtons[activeIndex];
    const imgEl = btn.querySelector('img');
    const fullSrc = btn.getAttribute('data-full') || (imgEl ? imgEl.getAttribute('src') : '');
    const caption = btn.getAttribute('data-caption') || (imgEl ? imgEl.getAttribute('alt') : '');

    setZoomed(false);
    lbImg.removeAttribute('src');
    lbImg.alt = caption;
    lbImg.src = fullSrc;
    if (lbCaption) lbCaption.textContent = caption;
    if (lbCount) lbCount.textContent = (activeIndex + 1) + ' / ' + shotButtons.length;
  }

  function openLightbox(index, triggerEl) {
    lastTrigger = triggerEl || null;
    renderLightbox(index);
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    if (lbClose) lbClose.focus();
  }

  function closeLightbox() {
    lightbox.hidden = true;
    setZoomed(false);
    lbImg.removeAttribute('src');
    document.body.style.overflow = '';
    if (lastTrigger && typeof lastTrigger.focus === 'function') {
      lastTrigger.focus();
    }
  }

  shotButtons.forEach(function (btn, idx) {
    btn.addEventListener('click', function () {
      openLightbox(idx, btn);
    });
  });

  if (lbZoom && lbStage) {
    lbZoom.addEventListener('click', function () {
      setZoomed(!lbStage.classList.contains('is-zoomed'));
    });
    lbImg.addEventListener('click', function () {
      setZoomed(!lbStage.classList.contains('is-zoomed'));
    });
  }

  if (lbPrev) {
    lbPrev.addEventListener('click', function () {
      renderLightbox(activeIndex - 1);
    });
  }
  if (lbNext) {
    lbNext.addEventListener('click', function () {
      renderLightbox(activeIndex + 1);
    });
  }
  if (lbClose) {
    lbClose.addEventListener('click', closeLightbox);
  }

  lightbox.addEventListener('click', function (e) {
    if (e.target === lightbox || e.target === lbStage) {
      closeLightbox();
    }
  });

  const focusableInModal = [lbZoom, lbPrev, lbNext, lbClose].filter(Boolean);
  document.addEventListener('keydown', function (e) {
    if (lightbox.hidden) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      closeLightbox();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      renderLightbox(activeIndex - 1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      renderLightbox(activeIndex + 1);
    } else if (e.key === 'Tab' && focusableInModal.length > 0) {
      const first = focusableInModal[0];
      const last = focusableInModal[focusableInModal.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });
})();
