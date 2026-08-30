/**
 * Main Application Logic
 * Navigation, Scroll Observers, Web Share API, Clipboard Toasts, Gallery Filtering
 */
document.addEventListener('DOMContentLoaded', () => {
  // 1. Sticky Navigation Scroll Effect
  const header = document.querySelector('.site-header');
  const handleScroll = () => {
    if (window.scrollY > 40) {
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

  // 3. Gallery 4-Chapter Filter Tabs
  const filterBtns = document.querySelectorAll('.gallery-filter-btn');
  const galleryItems = document.querySelectorAll('.gallery-item');
  const chapterHeaders = document.querySelectorAll('.gallery-chapter-header');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filterValue = btn.getAttribute('data-filter');

      // Filter gallery items
      galleryItems.forEach(item => {
        const itemCategory = item.getAttribute('data-category');
        if (filterValue === 'all' || itemCategory === filterValue) {
          item.classList.remove('hidden');
        } else {
          item.classList.add('hidden');
        }
      });

      // Filter chapter section headers
      chapterHeaders.forEach(headerEl => {
        const chapterCategory = headerEl.getAttribute('data-category');
        if (filterValue === 'all' || chapterCategory === filterValue) {
          headerEl.classList.remove('hidden');
        } else {
          headerEl.classList.add('hidden');
        }
      });

      // Notify lightbox about visible items change
      window.dispatchEvent(new CustomEvent('galleryFilterChanged'));
    });
  });

  // 4. Scroll Reveal Observer
  const revealElements = document.querySelectorAll('.reveal-on-scroll, .reveal-left, .reveal-right, .reveal-scale');
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.1,
    rootMargin: '0px 0px -30px 0px'
  });

  revealElements.forEach(el => revealObserver.observe(el));

  // 5. Toast Notification Utility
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

  // 6. Share Functionality (Web Share API with Clipboard Fallback)
  const shareButtons = document.querySelectorAll('[data-action="share"]');
  const shareData = {
    title: 'Iyanuoluwadamilare — Oluwadamilare + Iyanu 6th Anniversary',
    text: 'Celebrate six beautiful years of love, faith and becoming with Oluwadamilare & Iyanu ❤️',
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
});
