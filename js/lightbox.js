/**
 * Accessible Photo Lightbox Modal
 * Keyboard navigation, touch swipe support, and image counter
 */
(function() {
  const modal = document.getElementById('photo-lightbox');
  if (!modal) return;

  const lightboxImg = modal.querySelector('.lightbox-img');
  const lightboxCaption = modal.querySelector('.lightbox-caption');
  const lightboxCounter = modal.querySelector('.lightbox-counter');
  const closeBtn = modal.querySelector('.lightbox-btn-close');
  const prevBtn = modal.querySelector('.lightbox-btn-prev');
  const nextBtn = modal.querySelector('.lightbox-btn-next');
  
  const galleryItems = Array.from(document.querySelectorAll('[data-lightbox-src]'));
  if (!galleryItems.length) return;

  let currentIndex = 0;
  let touchStartX = 0;
  let touchEndX = 0;
  let previousActiveElement = null;

  function openLightbox(index) {
    currentIndex = index;
    previousActiveElement = document.activeElement;
    updateLightbox();
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    if (closeBtn) closeBtn.focus();
  }

  function closeLightbox() {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (previousActiveElement) previousActiveElement.focus();
  }

  function updateLightbox() {
    const item = galleryItems[currentIndex];
    if (!item) return;

    const fullSrc = item.getAttribute('data-lightbox-src');
    const caption = item.getAttribute('data-lightbox-caption') || '';

    lightboxImg.src = fullSrc;
    lightboxImg.alt = caption;
    lightboxCaption.textContent = caption;
    lightboxCounter.textContent = `${currentIndex + 1} / ${galleryItems.length}`;
  }

  function nextImage() {
    currentIndex = (currentIndex + 1) % galleryItems.length;
    updateLightbox();
  }

  function prevImage() {
    currentIndex = (currentIndex - 1 + galleryItems.length) % galleryItems.length;
    updateLightbox();
  }

  // Bind gallery triggers
  galleryItems.forEach((item, index) => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      openLightbox(index);
    });

    item.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openLightbox(index);
      }
    });
  });

  // Modal controls
  if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
  if (nextBtn) nextBtn.addEventListener('click', nextImage);
  if (prevBtn) prevBtn.addEventListener('click', prevImage);

  // Close on backdrop click
  modal.addEventListener('click', (e) => {
    if (e.target === modal || e.target.classList.contains('lightbox-dialog')) {
      closeLightbox();
    }
  });

  // Keyboard navigation
  document.addEventListener('keydown', (e) => {
    if (!modal.classList.contains('open')) return;

    if (e.key === 'Escape') {
      closeLightbox();
    } else if (e.key === 'ArrowRight') {
      nextImage();
    } else if (e.key === 'ArrowLeft') {
      prevImage();
    }
  });

  // Touch Swipe for Mobile
  modal.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
  }, { passive: true });

  modal.addEventListener('touchend', (e) => {
    touchEndX = e.changedTouches[0].screenX;
    handleSwipe();
  }, { passive: true });

  function handleSwipe() {
    const swipeThreshold = 50;
    if (touchEndX < touchStartX - swipeThreshold) {
      nextImage(); // Swipe Left -> Next
    }
    if (touchEndX > touchStartX + swipeThreshold) {
      prevImage(); // Swipe Right -> Prev
    }
  }
})();
