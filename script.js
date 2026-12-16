(function () {
  'use strict';

  /* ========================================================================
     1. Sticky Navbar Scroll Border
     ======================================================================== */
  var navbar = document.getElementById('navbar');

  function updateNavbarScrollState() {
    if (!navbar) return;
    if (window.scrollY > 8) {
      navbar.classList.add('is-scrolled');
    } else {
      navbar.classList.remove('is-scrolled');
    }
  }

  updateNavbarScrollState();
  window.addEventListener('scroll', updateNavbarScrollState, { passive: true });

  /* ========================================================================
     2. Mobile Navigation Drawer Toggle
     ======================================================================== */
  var navToggle = document.getElementById('navToggle');
  var mobileMenu = document.getElementById('mobileMenu');
  var mobileLinks = document.querySelectorAll('[data-mobile-link]');

  function setMobileMenuOpen(isOpen) {
    if (!navToggle || !mobileMenu || !navbar) return;
    navToggle.setAttribute('aria-expanded', String(isOpen));
    navToggle.setAttribute('aria-label', isOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi');
    mobileMenu.hidden = !isOpen;
    navbar.classList.toggle('is-menu-open', isOpen);
  }

  if (navToggle && mobileMenu) {
    navToggle.addEventListener('click', function () {
      var isCurrentlyOpen = navToggle.getAttribute('aria-expanded') === 'true';
      setMobileMenuOpen(!isCurrentlyOpen);
    });

    mobileLinks.forEach(function (link) {
      link.addEventListener('click', function () {
        setMobileMenuOpen(false);
      });
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth >= 900 && !mobileMenu.hidden) {
        setMobileMenuOpen(false);
      }
    });
  }

  /* ========================================================================
     3. Interactive Role Tabs (Bagian 4: Kasir, Dapur, Owner)
     ======================================================================== */
  var roleTabs = Array.prototype.slice.call(document.querySelectorAll('[role="tab"]'));
  var rolePanels = Array.prototype.slice.call(document.querySelectorAll('[role="tabpanel"]'));

  function activateRoleTab(selectedTab, moveFocus) {
    var targetId = selectedTab.getAttribute('aria-controls');

    roleTabs.forEach(function (tab) {
      var isSelected = tab === selectedTab;
      tab.setAttribute('aria-selected', String(isSelected));
      tab.setAttribute('tabindex', isSelected ? '0' : '-1');
      tab.classList.toggle('is-active', isSelected);
    });

    rolePanels.forEach(function (panel) {
      var isMatch = panel.id === targetId;
      panel.hidden = !isMatch;
      panel.classList.toggle('is-active', isMatch);
    });

    if (moveFocus) {
      selectedTab.focus();
    }
  }

  roleTabs.forEach(function (tab, index) {
    tab.addEventListener('click', function () {
      activateRoleTab(tab, false);
    });

    tab.addEventListener('keydown', function (event) {
      var nextIndex = null;
      if (event.key === 'ArrowRight') {
        nextIndex = (index + 1) % roleTabs.length;
      } else if (event.key === 'ArrowLeft') {
        nextIndex = (index - 1 + roleTabs.length) % roleTabs.length;
      } else if (event.key === 'Home') {
        nextIndex = 0;
      } else if (event.key === 'End') {
        nextIndex = roleTabs.length - 1;
      }

      if (nextIndex !== null) {
        event.preventDefault();
        activateRoleTab(roleTabs[nextIndex], true);
      }
    });
  });

  /* ========================================================================
     4. Sub-Preview Switcher (Desktop / Mobile & Role Screen Variants)
     ======================================================================== */
  var previewButtons = document.querySelectorAll('[data-preview-btn]');

  previewButtons.forEach(function (button) {
    button.addEventListener('click', function () {
      var group = button.getAttribute('data-preview-btn');
      var targetView = button.getAttribute('data-target-view');

      document
        .querySelectorAll('[data-preview-btn="' + group + '"]')
        .forEach(function (btn) {
          var isActive = btn === button;
          btn.classList.toggle('is-active', isActive);
          btn.setAttribute('aria-pressed', String(isActive));
        });

      document
        .querySelectorAll('[data-preview-panel="' + group + '"]')
        .forEach(function (panel) {
          var isMatch = panel.getAttribute('data-view-id') === targetView;
          panel.hidden = !isMatch;
          panel.classList.toggle('is-active', isMatch);
        });
    });
  });

  /* ========================================================================
     5. Screenshot Lightbox Modal
     ======================================================================== */
  var lightbox = document.getElementById('lightbox');
  var lightboxImage = document.getElementById('lightboxImage');
  var lightboxCaption = document.getElementById('lightboxCaption');
  var lightboxClose = document.getElementById('lightboxClose');
  var lightboxTriggers = document.querySelectorAll('[data-lightbox-src]');
  var lightboxClosers = document.querySelectorAll('[data-lightbox-close]');
  var lastFocusedElement = null;

  function openLightbox(trigger) {
    if (!lightbox || !lightboxImage || !lightboxCaption) return;
    var src = trigger.getAttribute('data-lightbox-src');
    var alt = trigger.getAttribute('data-lightbox-alt') || '';
    var caption = trigger.getAttribute('data-lightbox-caption') || alt;

    lastFocusedElement = trigger;
    lightboxImage.src = src;
    lightboxImage.alt = alt;
    lightboxCaption.textContent = caption;

    lightbox.hidden = false;
    document.body.classList.add('is-locked');

    if (lightboxClose) {
      lightboxClose.focus();
    }
  }

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.classList.remove('is-locked');
    if (lightboxImage) {
      lightboxImage.src = '';
    }
    if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
      lastFocusedElement.focus();
      lastFocusedElement = null;
    }
  }

  lightboxTriggers.forEach(function (trigger) {
    trigger.addEventListener('click', function () {
      openLightbox(trigger);
    });
  });

  if (lightboxClose) {
    lightboxClose.addEventListener('click', closeLightbox);
  }

  lightboxClosers.forEach(function (el) {
    el.addEventListener('click', closeLightbox);
  });

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') {
      if (lightbox && !lightbox.hidden) {
        closeLightbox();
      } else if (mobileMenu && !mobileMenu.hidden) {
        setMobileMenuOpen(false);
        if (navToggle) navToggle.focus();
      }
    }
  });

  /* ========================================================================
     6. Lightweight Progressive Scroll Reveal (Once, GPU-Friendly)
     ======================================================================== */
  var revealElements = document.querySelectorAll('[data-reveal]');
  var prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (revealElements.length > 0 && 'IntersectionObserver' in window && !prefersReducedMotion) {
    document.documentElement.classList.add('js-ready');

    revealElements.forEach(function (el) {
      var delay = el.getAttribute('data-reveal-delay');
      if (delay) {
        el.style.setProperty('--reveal-delay', delay + 'ms');
      }
    });

    var observer = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            obs.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -32px 0px'
      }
    );

    revealElements.forEach(function (el) {
      observer.observe(el);
    });
  }
})();
