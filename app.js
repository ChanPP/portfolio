/* 사진 중심 갤러리 모달 & 인쇄 제어 */
(function () {
  'use strict';

  const printBtn = document.getElementById('printBtn');
  if (printBtn) {
    printBtn.addEventListener('click', function () {
      window.print();
    });
  }

  const modal = document.getElementById('galleryModal');
  const modalTitle = document.getElementById('modalTitle');
  const modalCount = document.getElementById('modalCount');
  const modalStage = document.getElementById('modalStage');
  const modalImg = document.getElementById('modalImg');
  const modalCaption = document.getElementById('modalCaption');
  const modalThumbs = document.getElementById('modalThumbs');
  const modalZoom = document.getElementById('modalZoom');
  const modalPrev = document.getElementById('modalPrev');
  const modalNext = document.getElementById('modalNext');
  const modalClose = document.getElementById('modalClose');

  if (!modal) return;

  let activeShots = [];
  let activeCaseTitle = '';
  let activeIndex = 0;
  let lastTrigger = null;

  function setZoom(zoomed) {
    modalStage.classList.toggle('is-zoomed', zoomed);
    modalZoom.setAttribute('aria-pressed', String(zoomed));
    modalZoom.textContent = zoomed ? '화면에 맞추기' : '원본 확대';
  }

  function renderShot(index) {
    if (activeShots.length === 0) return;
    activeIndex = (index + activeShots.length) % activeShots.length;
    const item = activeShots[activeIndex];
    setZoom(false);
    modalTitle.textContent = activeCaseTitle;
    modalCount.textContent = (activeIndex + 1) + ' / ' + activeShots.length;
    modalImg.src = item.src;
    modalImg.alt = item.caption;
    modalCaption.textContent = item.caption;

    Array.from(modalThumbs.children).forEach(function (el, idx) {
      el.classList.toggle('is-active', idx === activeIndex);
    });
  }

  function buildThumbs() {
    modalThumbs.innerHTML = '';
    activeShots.forEach(function (item, idx) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'modal__thumb' + (idx === activeIndex ? ' is-active' : '');
      btn.setAttribute('aria-label', item.caption);
      const im = document.createElement('img');
      im.src = item.src;
      im.alt = '';
      btn.appendChild(im);
      btn.addEventListener('click', function () {
        renderShot(idx);
      });
      modalThumbs.appendChild(btn);
    });
  }

  function openGallery(caseEl, startIdx, trigger) {
    const titleEl = caseEl.querySelector('.case-box__title');
    activeCaseTitle = titleEl ? titleEl.textContent.trim() : '';
    const raw = caseEl.getAttribute('data-shots') || '[]';
    try {
      activeShots = JSON.parse(raw);
    } catch (e) {
      activeShots = [];
    }
    if (activeShots.length === 0) return;

    lastTrigger = trigger || null;
    activeIndex = startIdx || 0;
    buildThumbs();
    renderShot(activeIndex);
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    modalClose.focus();
  }

  function closeGallery() {
    modal.hidden = true;
    setZoom(false);
    document.body.style.overflow = '';
    if (lastTrigger && typeof lastTrigger.focus === 'function') {
      lastTrigger.focus();
    }
  }

  document.querySelectorAll('.case-box').forEach(function (caseEl) {
    const mainBtn = caseEl.querySelector('.main-shot');
    if (mainBtn) {
      mainBtn.addEventListener('click', function () {
        openGallery(caseEl, 0, mainBtn);
      });
    }
    caseEl.querySelectorAll('.thumb-btn').forEach(function (tBtn) {
      tBtn.addEventListener('click', function () {
        const idx = parseInt(tBtn.getAttribute('data-idx') || '0', 10);
        openGallery(caseEl, idx, tBtn);
      });
    });
  });

  modalZoom.addEventListener('click', function () {
    setZoom(!modalStage.classList.contains('is-zoomed'));
  });
  modalImg.addEventListener('click', function () {
    setZoom(!modalStage.classList.contains('is-zoomed'));
  });
  modalPrev.addEventListener('click', function () { renderShot(activeIndex - 1); });
  modalNext.addEventListener('click', function () { renderShot(activeIndex + 1); });
  modalClose.addEventListener('click', closeGallery);

  modal.addEventListener('click', function (e) {
    if (e.target === modal || e.target === modalStage) closeGallery();
  });

  document.addEventListener('keydown', function (e) {
    if (modal.hidden) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      closeGallery();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      renderShot(activeIndex - 1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      renderShot(activeIndex + 1);
    }
  });
})();
