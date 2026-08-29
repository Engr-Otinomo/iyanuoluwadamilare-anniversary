/**
 * Our Story in Motion — Cinematic Photo-Story Reel
 * Cycles through curated photo moments with Ken Burns crossfades & progress bar
 */
(function() {
  const container = document.getElementById('motion-story-reel');
  if (!container) return;

  const slides = container.querySelectorAll('.motion-slide');
  const progressBar = container.querySelector('.motion-progress-bar');
  const prevBtn = container.querySelector('.motion-btn-prev');
  const nextBtn = container.querySelector('.motion-btn-next');
  const playPauseBtn = container.querySelector('.motion-btn-toggle');
  
  if (!slides.length) return;

  let currentIndex = 0;
  let isPlaying = true;
  let slideDuration = 6000; // 6 seconds per scene
  let startTime = null;
  let animationFrameId = null;

  function showSlide(index) {
    slides.forEach((slide, i) => {
      slide.classList.toggle('active', i === index);
    });
    currentIndex = index;
    startTime = performance.now();
  }

  function nextSlide() {
    const nextIndex = (currentIndex + 1) % slides.length;
    showSlide(nextIndex);
  }

  function prevSlide() {
    const prevIndex = (currentIndex - 1 + slides.length) % slides.length;
    showSlide(prevIndex);
  }

  function tick(now) {
    if (!isPlaying) return;

    if (!startTime) startTime = now;
    const elapsed = now - startTime;
    const progress = Math.min(elapsed / slideDuration, 1);

    if (progressBar) {
      progressBar.style.width = (progress * 100) + '%';
    }

    if (elapsed >= slideDuration) {
      nextSlide();
    }

    animationFrameId = requestAnimationFrame(tick);
  }

  function togglePlay() {
    isPlaying = !isPlaying;
    if (playPauseBtn) {
      playPauseBtn.setAttribute('aria-label', isPlaying ? 'Pause story reel' : 'Play story reel');
      playPauseBtn.innerHTML = isPlaying 
        ? '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>'
        : '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg>';
    }
    if (isPlaying) {
      startTime = performance.now();
      animationFrameId = requestAnimationFrame(tick);
    } else {
      cancelAnimationFrame(animationFrameId);
    }
  }

  if (nextBtn) nextBtn.addEventListener('click', () => { nextSlide(); });
  if (prevBtn) prevBtn.addEventListener('click', () => { prevSlide(); });
  if (playPauseBtn) playPauseBtn.addEventListener('click', togglePlay);

  // Pause when offscreen
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        if (isPlaying && !animationFrameId) {
          startTime = performance.now();
          animationFrameId = requestAnimationFrame(tick);
        }
      } else {
        cancelAnimationFrame(animationFrameId);
        animationFrameId = null;
      }
    });
  }, { threshold: 0.2 });

  observer.observe(container);
  showSlide(0);
  animationFrameId = requestAnimationFrame(tick);
})();
