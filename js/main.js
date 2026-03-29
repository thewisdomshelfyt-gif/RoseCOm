/**
 * ================================================================
 * ROSECOM MOBILE — Main JavaScript
 * Features:
 *   1. Sticky header scroll effect
 *   2. Mobile hamburger menu toggle
 *   3. Smooth active nav link highlighting
 *   4. Back-to-top button visibility
 *   5. Section fade-in on scroll (IntersectionObserver)
 *   6. Auto-update copyright year
 *   7. Close mobile nav on link click
 * ================================================================
 */

(function () {
  'use strict';

  /* ============================================================
     1. ELEMENT REFERENCES
     ============================================================ */
  const header      = document.getElementById('site-header');
  const hamburger   = document.getElementById('hamburger-btn');
  const mobileNav   = document.getElementById('mobile-nav');
  const backToTop   = document.getElementById('back-to-top-btn');
  const yearEl      = document.getElementById('year');
  const navLinks    = document.querySelectorAll('.nav-link');
  const mobileLinks = document.querySelectorAll('.mobile-nav-link');
  const sections    = document.querySelectorAll('section[id], footer[id]');

  /* ============================================================
     2. SET COPYRIGHT YEAR AUTOMATICALLY
     ============================================================ */
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  /* ============================================================
     3. STICKY HEADER SCROLL EFFECT
     Adds `.scrolled` class after user scrolls past 60px
     ============================================================ */
  function handleHeaderScroll() {
    if (window.scrollY > 60) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  }

  /* ============================================================
     4. BACK-TO-TOP BUTTON VISIBILITY
     Shows the button after user scrolls 400px
     ============================================================ */
  function handleBackToTop() {
    if (window.scrollY > 400) {
      backToTop.classList.add('visible');
    } else {
      backToTop.classList.remove('visible');
    }
  }

  /* Combined scroll handler — runs both functions on scroll */
  window.addEventListener('scroll', function () {
    handleHeaderScroll();
    handleBackToTop();
  }, { passive: true });

  /* Back-to-top click */
  if (backToTop) {
    backToTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ============================================================
     5. MOBILE HAMBURGER MENU TOGGLE
     ============================================================ */
  if (hamburger && mobileNav) {
    hamburger.addEventListener('click', function () {
      const isOpen = hamburger.classList.toggle('open');
      hamburger.setAttribute('aria-expanded', isOpen.toString());

      if (isOpen) {
        mobileNav.classList.add('open');
        mobileNav.setAttribute('aria-hidden', 'false');
      } else {
        mobileNav.classList.remove('open');
        mobileNav.setAttribute('aria-hidden', 'true');
      }
    });
  }

  /* Close mobile nav when a link is clicked */
  mobileLinks.forEach(function (link) {
    link.addEventListener('click', function () {
      hamburger.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
      mobileNav.classList.remove('open');
      mobileNav.setAttribute('aria-hidden', 'true');
    });
  });

  /* ============================================================
     6. ACTIVE NAV LINK ON SCROLL
     Highlights the nav link corresponding to the visible section
     ============================================================ */
  function updateActiveNav() {
    let current = '';

    sections.forEach(function (section) {
      const sectionTop = section.offsetTop - parseInt(getComputedStyle(document.documentElement)
        .getPropertyValue('--header-h')) - 50;
      if (window.scrollY >= sectionTop) {
        current = section.getAttribute('id');
      }
    });

    navLinks.forEach(function (link) {
      link.classList.remove('active');
      const href = link.getAttribute('href');
      if (href === '#' + current) {
        link.classList.add('active');
      }
    });
  }

  window.addEventListener('scroll', updateActiveNav, { passive: true });

  /* ============================================================
     7. SECTION FADE-IN ON SCROLL (IntersectionObserver)
     Adds `.fade-in-section` class to elements so they animate in
     when they enter the viewport
     ============================================================ */
  const fadeElements = document.querySelectorAll(
    '.offer-card, .product-card, .trust-item, .parts-item, .footer-contact-item'
  );

  fadeElements.forEach(function (el) {
    el.classList.add('fade-in-section');
  });

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            // Stagger: delay based on element index within parent
            const siblings = Array.from(entry.target.parentElement.children);
            const index = siblings.indexOf(entry.target);
            entry.target.style.transitionDelay = (index * 80) + 'ms';
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target); // Animate once only
          }
        });
      },
      {
        threshold: 0.1,
        rootMargin: '0px 0px -40px 0px'
      }
    );

    fadeElements.forEach(function (el) {
      observer.observe(el);
    });
  } else {
    /* Fallback for older browsers — show everything immediately */
    fadeElements.forEach(function (el) {
      el.classList.add('is-visible');
    });
  }

  /* ============================================================
     8. SMOOTH SCROLL FOR ANCHOR LINKS
     Ensures all in-page anchor links scroll smoothly, offset by header
     ============================================================ */
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#') return; // Skip empty anchors

      const targetEl = document.querySelector(targetId);
      if (!targetEl) return;

      e.preventDefault();

      const headerH = parseInt(
        getComputedStyle(document.documentElement).getPropertyValue('--header-h')
      ) || 72;

      const annoBar = document.getElementById('announcement-bar');
      const annoH = annoBar ? annoBar.offsetHeight : 0;
      const offset = headerH + annoH;

      const targetY = targetEl.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top: targetY, behavior: 'smooth' });
    });
  });

  /* ============================================================
     9. GA4 / GTM CUSTOM EVENT HELPER
     Fires a GA4 event when CTA buttons are clicked
     Admin: These events will appear in your GA4 dashboard under Events
     ============================================================ */
  function trackClick(eventName, label) {
    if (window.dataLayer) {
      window.dataLayer.push({
        event: eventName,
        event_label: label
      });
    }
  }

  /* Track key CTAs */
  const trackedButtons = [
    { id: 'hero-visit-btn',    label: 'Hero - Quick Visit' },
    { id: 'hero-offers-btn',   label: 'Hero - View Offers' },
    { id: 'header-call-btn',   label: 'Header - Call Now' },
    { id: 'mobile-call-btn',   label: 'Mobile Nav - Call' },
    { id: 'offer-1-btn',       label: 'Offer - Claim Deal 1' },
    { id: 'offer-2-btn',       label: 'Offer - Book Repair' },
    { id: 'offer-3-btn',       label: 'Offer - Bundle Enquiry' },
    { id: 'parts-call-btn',    label: 'Parts - Repair Quote' },
    { id: 'social-instagram',  label: 'Social - Instagram' },
    { id: 'social-facebook',   label: 'Social - Facebook' },
    { id: 'social-email',      label: 'Social - Email' },
    { id: 'social-phone',      label: 'Social - Phone' },
  ];

  trackedButtons.forEach(function (item) {
    const el = document.getElementById(item.id);
    if (el) {
      el.addEventListener('click', function () {
        trackClick('rosecom_cta_click', item.label);
      });
    }
  });

  /* ============================================================
     10. INIT — Run on page load
     ============================================================ */
  handleHeaderScroll();
  handleBackToTop();
  updateActiveNav();

})();
