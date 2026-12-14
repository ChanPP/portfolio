/* 미니멀 2열 카드 포트폴리오 상세 모달 & 인쇄 제어 */
(function () {
  'use strict';

  const printBtn = document.getElementById('printBtn');
  if (printBtn) {
    printBtn.addEventListener('click', function () {
      window.print();
    });
  }

  const cards = Array.from(document.querySelectorAll('.work-card'));
  const modal = document.getElementById('caseModal');
  const modalTitle = document.getElementById('modalTitle');
  const modalStage = document.getElementById('modalStage');
  const modalImg = document.getElementById('modalImg');
  const modalProblem = document.getElementById('modalProblem');
  const modalSolution = document.getElementById('modalSolution');
  const modalEffect = document.getElementById('modalEffect');
  const modalZoom = document.getElementById('modalZoom');
  const modalPrev = document.getElementById('modalPrev');
  const modalNext = document.getElementById('modalNext');
  const modalClose = document.getElementById('modalClose');

  if (!modal || cards.length === 0) return;

  let currentIdx = 0;
  let lastTrigger = null;

  function setZoom(zoomed) {
    if (!modalStage || !modalZoom) return;
    modalStage.classList.toggle('is-zoomed', zoomed);
    modalZoom.setAttribute('aria-pressed', String(zoomed));
    modalZoom.textContent = zoomed ? '맞추기' : '확대';
  }

  function renderModal(idx) {
    currentIdx = (idx + cards.length) % cards.length;
    const card = cards[currentIdx];
    const num = card.getAttribute('data-num') || '';
    const title = card.getAttribute('data-title') || '';
    const img = card.getAttribute('data-img') || '';

    setZoom(false);
    modalTitle.textContent = num + '. ' + title;
    modalImg.src = img;
    modalImg.alt = title + ' 예시 화면';
    modalProblem.textContent = card.getAttribute('data-problem') || '';
    modalSolution.textContent = card.getAttribute('data-solution') || '';
    modalEffect.textContent = card.getAttribute('data-effect') || '';
  }

  function openModal(idx, trigger) {
    lastTrigger = trigger || null;
    renderModal(idx);
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    if (modalClose) modalClose.focus();
  }

  function closeModal() {
    modal.hidden = true;
    setZoom(false);
    document.body.style.overflow = '';
    if (lastTrigger && typeof lastTrigger.focus === 'function') {
      lastTrigger.focus();
    }
  }

  cards.forEach(function (card, idx) {
    card.addEventListener('click', function () {
      openModal(idx, card);
    });
  });

  if (modalZoom) {
    modalZoom.addEventListener('click', function () {
      setZoom(!modalStage.classList.contains('is-zoomed'));
    });
  }
  if (modalImg) {
    modalImg.addEventListener('click', function () {
      setZoom(!modalStage.classList.contains('is-zoomed'));
    });
  }
  if (modalPrev) modalPrev.addEventListener('click', function () { renderModal(currentIdx - 1); });
  if (modalNext) modalNext.addEventListener('click', function () { renderModal(currentIdx + 1); });
  if (modalClose) modalClose.addEventListener('click', closeModal);

  modal.addEventListener('click', function (e) {
    if (e.target === modal) closeModal();
  });

  const focusables = [modalZoom, modalPrev, modalNext, modalClose].filter(Boolean);
  document.addEventListener('keydown', function (e) {
    if (modal.hidden) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      closeModal();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      renderModal(currentIdx - 1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      renderModal(currentIdx + 1);
    } else if (e.key === 'Tab' && focusables.length > 0) {
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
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
