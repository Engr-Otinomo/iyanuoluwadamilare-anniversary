/**
 * Main Application Logic
 * Navigation, Scroll Observers, Web Share API, Clipboard Toasts
 */
document.addEventListener('DOMContentLoaded', () => {
  // 1. Sticky Navigation Scroll Effect
  const header = document.querySelector('.site-header');
  const handleScroll = () => {
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  };
  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  // 2. Mobile Navigation Drawer
  const navToggle = document.querySelector('.nav-toggle');
  const mobileDrawer = document.querySelector('.mobile-nav-drawer');
  const mobileLinks = document.querySelectorAll('.mobile-link');

  if (navToggle && mobileDrawer) {
    const toggleMenu = () => {
      const isOpen = navToggle.classList.toggle('open');
      mobileDrawer.classList.toggle('open', isOpen);
      navToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      document.body.style.overflow = isOpen ? 'hidden' : '';
    };

    navToggle.addEventListener('click', toggleMenu);

    mobileLinks.forEach(link => {
      link.addEventListener('click', () => {
        if (mobileDrawer.classList.contains('open')) {
          toggleMenu();
        }
      });
    });
  }

  // 3. Scroll Reveal Observer
  const revealElements = document.querySelectorAll('.reveal-on-scroll, .reveal-left, .reveal-right, .reveal-scale');
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.12,
    rootMargin: '0px 0px -40px 0px'
  });

  revealElements.forEach(el => revealObserver.observe(el));

  // 4. Toast Notification Utility
  const toast = document.getElementById('toast-notification');
  let toastTimeout = null;

  function showToast(message) {
    if (!toast) return;
    toast.querySelector('.toast-text').textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      toast.classList.remove('show');
    }, 3500);
  }

  // 5. Share Functionality (Web Share API with Clipboard Fallback)
  const shareButtons = document.querySelectorAll('[data-action="share"]');
  const shareData = {
    title: 'Iyanuoluwadamilare — Elijah + Iyanu 6th Anniversary',
    text: 'Celebrate six beautiful years of love, faith and becoming with Elijah & Iyanu ❤️',
    url: window.location.href
  };

  shareButtons.forEach(btn => {
    btn.addEventListener('click', async () => {
      if (navigator.share && navigator.canShare && navigator.canShare(shareData)) {
        try {
          await navigator.share(shareData);
        } catch (err) {
          if (err.name !== 'AbortError') {
            copyToClipboard();
          }
        }
      } else {
        copyToClipboard();
      }
    });
  });

  function copyToClipboard() {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(window.location.href).then(() => {
        showToast('Link copied to clipboard! Share with family & friends.');
      }).catch(() => {
        fallbackCopy();
      });
    } else {
      fallbackCopy();
    }
  }

  function fallbackCopy() {
    const tempInput = document.createElement('input');
    tempInput.value = window.location.href;
    document.body.appendChild(tempInput);
    tempInput.select();
    try {
      document.execCommand('copy');
      showToast('Link copied to clipboard!');
    } catch (e) {
      showToast('Share this link: ' + window.location.href);
    }
    document.body.removeChild(tempInput);
  }

  // 6. Audio Player Toggle Architecture
  const audioToggleBtn = document.getElementById('audio-toggle-btn');
  const bgAudio = document.getElementById('bg-audio');

  if (audioToggleBtn && bgAudio) {
    audioToggleBtn.addEventListener('click', () => {
      if (bgAudio.paused) {
        bgAudio.play().then(() => {
          audioToggleBtn.classList.add('playing');
          audioToggleBtn.setAttribute('aria-label', 'Mute background music');
          showToast('Music playing');
        }).catch(() => {
          showToast('Click again to allow audio playback.');
        });
      } else {
        bgAudio.pause();
        audioToggleBtn.classList.remove('playing');
        audioToggleBtn.setAttribute('aria-label', 'Play background music');
        showToast('Music muted');
      }
    });
  }
});
