/**
 * Doc Ja — Dr. Jaline Sta. Ana Veterinary Clinic
 * Main JavaScript — Production-Ready, Vanilla JS
 *
 * Modules:
 *  1. Navigation (sticky, scroll detection, mobile menu)
 *  2. Intersection Observer (reveal animations, staggered children)
 *  3. Accordion / FAQ
 *  4. Testimonials Carousel (auto-advance, touch/swipe, dots)
 *  5. Tab Components (underline + pill styles)
 *  6. Counter Animation
 *  7. Form Validation
 *  8. Toast / Notification System
 *  9. Image Lazy Loading
 * 10. Utilities & Initialiser
 */

'use strict';

/* ============================================================
   UTILITY HELPERS
   ============================================================ */

/**
 * Shorthand query selectors
 * @param {string} selector
 * @param {Element|Document} [context=document]
 * @returns {Element|null}
 */
const $ = (selector, context = document) => context.querySelector(selector);

/**
 * @param {string} selector
 * @param {Element|Document} [context=document]
 * @returns {NodeList}
 */
const $$ = (selector, context = document) => context.querySelectorAll(selector);

/**
 * Add event listener with optional delegation support
 * @param {Element|string} target - element or CSS selector
 * @param {string} event
 * @param {Function} handler
 * @param {object} [options]
 */
function on(target, event, handler, options = {}) {
  const el = typeof target === 'string' ? $(target) : target;
  if (el) el.addEventListener(event, handler, options);
}

/**
 * Throttle a function to fire at most once per `limit` ms
 * @param {Function} fn
 * @param {number} limit
 * @returns {Function}
 */
function throttle(fn, limit) {
  let lastCall = 0;
  return function (...args) {
    const now = Date.now();
    if (now - lastCall >= limit) {
      lastCall = now;
      fn.apply(this, args);
    }
  };
}

/**
 * Debounce a function
 * @param {Function} fn
 * @param {number} delay
 * @returns {Function}
 */
function debounce(fn, delay) {
  let timer;
  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), delay);
  };
}

/**
 * Trap focus within a given element (for accessibility)
 * @param {Element} container
 * @returns {Function} cleanup function
 */
function trapFocus(container) {
  const focusableSelectors = [
    'a[href]',
    'button:not([disabled])',
    'input:not([disabled])',
    'textarea:not([disabled])',
    'select:not([disabled])',
    '[tabindex]:not([tabindex="-1"])',
  ].join(', ');

  const focusable = Array.from($$(focusableSelectors, container));
  const first = focusable[0];
  const last = focusable[focusable.length - 1];

  function handler(e) {
    if (e.key !== 'Tab') return;
    if (e.shiftKey) {
      if (document.activeElement === first) {
        e.preventDefault();
        last.focus();
      }
    } else {
      if (document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  }

  container.addEventListener('keydown', handler);
  if (first) first.focus();

  return () => container.removeEventListener('keydown', handler);
}

/**
 * Get the current scroll position
 * @returns {number}
 */
function getScrollY() {
  return window.scrollY || window.pageYOffset;
}


/* ============================================================
   1. NAVIGATION
   ============================================================ */

const Navigation = (() => {
  let nav = null;
  let toggle = null;
  let mobileMenu = null;
  let isMenuOpen = false;
  let releaseFocus = null;

  /**
   * Handle scroll: add/remove .scrolled class on nav
   */
  function onScroll() {
    if (!nav) return;
    if (getScrollY() > 20) {
      nav.classList.add('scrolled');
    } else {
      nav.classList.remove('scrolled');
    }
  }

  /**
   * Open the mobile menu
   */
  function openMenu() {
    if (!mobileMenu || !toggle) return;
    isMenuOpen = true;
    mobileMenu.classList.add('open');
    toggle.classList.add('open');
    toggle.setAttribute('aria-expanded', 'true');
    mobileMenu.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    releaseFocus = trapFocus(mobileMenu);
  }

  /**
   * Close the mobile menu
   */
  function closeMenu() {
    if (!mobileMenu || !toggle) return;
    isMenuOpen = false;
    mobileMenu.classList.remove('open');
    toggle.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
    mobileMenu.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (releaseFocus) {
      releaseFocus();
      releaseFocus = null;
    }
    toggle.focus();
  }

  /**
   * Toggle mobile menu
   */
  function toggleMenu() {
    if (isMenuOpen) {
      closeMenu();
    } else {
      openMenu();
    }
  }

  /**
   * Highlight active nav link based on current page URL
   */
  function setActiveLink() {
    const currentPath = window.location.pathname;
    const filename = currentPath.split('/').pop() || 'index.html';

    // Handle all nav link sets (desktop + mobile)
    $$('.nav-links a, .nav-mobile-links a').forEach((link) => {
      const href = link.getAttribute('href');
      if (!href) return;

      const linkFile = href.split('/').pop();
      const isActive =
        href === currentPath ||
        linkFile === filename ||
        (filename === '' && (href === '/' || href === 'index.html')) ||
        (filename === 'index.html' && (href === '/' || href === 'index.html'));

      if (isActive) {
        link.closest('li')?.classList.add('active');
        link.setAttribute('aria-current', 'page');
      } else {
        link.closest('li')?.classList.remove('active');
        link.removeAttribute('aria-current');
      }
    });
  }

  /**
   * Smooth scroll for anchor links within the page
   * @param {Event} e
   */
  function handleAnchorClick(e) {
    const link = e.target.closest('a[href^="#"]');
    if (!link) return;

    const targetId = link.getAttribute('href');
    if (targetId === '#') return;

    const targetEl = $(targetId);
    if (!targetEl) return;

    e.preventDefault();

    // Close mobile menu if open
    if (isMenuOpen) closeMenu();

    const navHeight = nav ? nav.offsetHeight : 0;
    const targetTop = targetEl.getBoundingClientRect().top + getScrollY() - navHeight - 8;

    window.scrollTo({ top: targetTop, behavior: 'smooth' });

    // Update focus for accessibility
    targetEl.setAttribute('tabindex', '-1');
    targetEl.focus({ preventScroll: true });
    targetEl.addEventListener('blur', () => targetEl.removeAttribute('tabindex'), { once: true });
  }

  /**
   * Initialise Navigation module
   */
  function init() {
    nav = $('.nav');
    toggle = $('.nav-toggle');
    mobileMenu = $('.nav-mobile-menu');

    if (!nav) return;

    // Scroll detection
    window.addEventListener('scroll', throttle(onScroll, 80), { passive: true });
    onScroll(); // run once on load

    // Mobile toggle
    if (toggle) {
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-controls', 'nav-mobile-menu');
      if (mobileMenu) mobileMenu.id = mobileMenu.id || 'nav-mobile-menu';
      toggle.addEventListener('click', toggleMenu);
    }

    // Close mobile menu when a link inside it is clicked
    if (mobileMenu) {
      mobileMenu.setAttribute('aria-hidden', 'true');
      on(mobileMenu, 'click', (e) => {
        if (e.target.closest('a')) closeMenu();
      });
    }

    // Close menu on Escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && isMenuOpen) closeMenu();
    });

    // Click outside overlay to close (backdrop area)
    document.addEventListener('click', (e) => {
      if (
        isMenuOpen &&
        mobileMenu &&
        !mobileMenu.contains(e.target) &&
        toggle &&
        !toggle.contains(e.target)
      ) {
        closeMenu();
      }
    });

    // Anchor smooth scroll
    document.addEventListener('click', handleAnchorClick);

    // Active link detection
    setActiveLink();
  }

  return { init, openMenu, closeMenu, toggleMenu };
})();


/* ============================================================
   2. INTERSECTION OBSERVER — REVEAL ANIMATIONS
   ============================================================ */

const RevealObserver = (() => {
  let observer = null;

  /**
   * Create an IntersectionObserver for .reveal elements
   */
  function init() {
    // Respect prefers-reduced-motion
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      $$('.reveal, .reveal-left, .reveal-right').forEach((el) => {
        el.classList.add('visible');
      });
      return;
    }

    observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;

          const el = entry.target;
          const delay = el.dataset.delay ? parseFloat(el.dataset.delay) : 0;

          setTimeout(() => {
            el.classList.add('visible');
          }, delay);

          // Reveal staggered children if marked
          const staggerChildren = el.dataset.stagger;
          if (staggerChildren) {
            const children = $$(staggerChildren, el);
            children.forEach((child, index) => {
              const childDelay = delay + index * (parseInt(el.dataset.staggerDelay, 10) || 100);
              setTimeout(() => {
                child.classList.add('visible');
              }, childDelay);
            });
          }

          // Unobserve after triggering
          observer.unobserve(el);
        });
      },
      {
        threshold: 0.1,
        rootMargin: '0px 0px -40px 0px',
      }
    );

    $$('.reveal, .reveal-left, .reveal-right').forEach((el) => {
      observer.observe(el);
    });
  }

  /**
   * Observe a dynamically added element
   * @param {Element} el
   */
  function observe(el) {
    if (observer) observer.observe(el);
  }

  return { init, observe };
})();


/* ============================================================
   3. ACCORDION / FAQ
   ============================================================ */

const Accordion = (() => {
  /**
   * Open an accordion item with height animation
   * @param {Element} item
   */
  function openItem(item) {
    const body = item.querySelector('.accordion-body');
    if (!body) return;

    item.classList.add('open');
    body.style.display = 'block';

    // Animate height
    const height = body.scrollHeight;
    body.style.maxHeight = '0';
    body.style.overflow = 'hidden';
    body.style.transition = 'max-height 300ms cubic-bezier(0.4, 0, 0.2, 1)';

    // Force reflow
    body.offsetHeight; // eslint-disable-line no-unused-expressions
    body.style.maxHeight = height + 'px';

    const header = item.querySelector('.accordion-header');
    if (header) header.setAttribute('aria-expanded', 'true');

    body.addEventListener(
      'transitionend',
      () => {
        body.style.maxHeight = '';
        body.style.overflow = '';
        body.style.transition = '';
      },
      { once: true }
    );
  }

  /**
   * Close an accordion item with height animation
   * @param {Element} item
   */
  function closeItem(item) {
    const body = item.querySelector('.accordion-body');
    if (!body) return;

    const height = body.scrollHeight;
    body.style.maxHeight = height + 'px';
    body.style.overflow = 'hidden';
    body.style.transition = 'max-height 300ms cubic-bezier(0.4, 0, 0.2, 1)';

    // Force reflow
    body.offsetHeight; // eslint-disable-line no-unused-expressions
    body.style.maxHeight = '0';

    const header = item.querySelector('.accordion-header');
    if (header) header.setAttribute('aria-expanded', 'false');

    body.addEventListener(
      'transitionend',
      () => {
        item.classList.remove('open');
        body.style.display = 'none';
        body.style.maxHeight = '';
        body.style.overflow = '';
        body.style.transition = '';
      },
      { once: true }
    );
  }

  /**
   * Handle click on an accordion header
   * @param {Event} e
   * @param {Element} accordion
   */
  function handleClick(e, accordion) {
    const header = e.target.closest('.accordion-header');
    if (!header) return;

    const item = header.closest('.accordion-item');
    if (!item) return;

    const isExclusive = accordion.dataset.exclusive !== undefined;
    const isOpen = item.classList.contains('open');

    // Close all sibling items if exclusive
    if (isExclusive && !isOpen) {
      $$('.accordion-item.open', accordion).forEach((openItem) => {
        if (openItem !== item) closeItem(openItem);
      });
    }

    if (isOpen) {
      closeItem(item);
    } else {
      openItem(item);
    }
  }

  /**
   * Initialise all accordions on the page
   */
  function init() {
    $$('.accordion').forEach((accordion) => {
      // Set initial ARIA attributes
      $$('.accordion-item', accordion).forEach((item) => {
        const header = item.querySelector('.accordion-header');
        const body = item.querySelector('.accordion-body');
        const isOpen = item.classList.contains('open');

        if (header) {
          header.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
          if (body) {
            const bodyId = body.id || `accordion-body-${Math.random().toString(36).slice(2, 7)}`;
            body.id = bodyId;
            header.setAttribute('aria-controls', bodyId);
          }
        }

        // Hide closed items without animation on init
        if (!isOpen && body) {
          body.style.display = 'none';
        }
      });

      // Keyboard support
      accordion.addEventListener('keydown', (e) => {
        const header = e.target.closest('.accordion-header');
        if (!header) return;

        const items = Array.from($$('.accordion-item', accordion));
        const headers = items.map((i) => i.querySelector('.accordion-header')).filter(Boolean);
        const currentIndex = headers.indexOf(header);

        if (e.key === 'ArrowDown') {
          e.preventDefault();
          const next = headers[(currentIndex + 1) % headers.length];
          if (next) next.focus();
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          const prev = headers[(currentIndex - 1 + headers.length) % headers.length];
          if (prev) prev.focus();
        } else if (e.key === 'Home') {
          e.preventDefault();
          if (headers[0]) headers[0].focus();
        } else if (e.key === 'End') {
          e.preventDefault();
          if (headers[headers.length - 1]) headers[headers.length - 1].focus();
        }
      });

      accordion.addEventListener('click', (e) => handleClick(e, accordion));
    });
  }

  return { init, openItem, closeItem };
})();


/* ============================================================
   4. TESTIMONIALS CAROUSEL
   ============================================================ */

const Carousel = (() => {
  /**
   * Initialise a single carousel element
   * @param {Element} carousel
   */
  function initCarousel(carousel) {
    const track = carousel.querySelector('.carousel-track');
    const slides = carousel.querySelectorAll('.carousel-slide');
    const prevBtn = carousel.querySelector('.carousel-btn-prev');
    const nextBtn = carousel.querySelector('.carousel-btn-next');
    const dotsContainer = carousel.querySelector('.carousel-dots');

    if (!track || slides.length === 0) return;

    let currentIndex = 0;
    let autoAdvanceTimer = null;
    let isHovered = false;
    let touchStartX = 0;
    let touchStartY = 0;
    let isDragging = false;

    const totalSlides = slides.length;
    const autoDelay = parseInt(carousel.dataset.delay, 10) || 5000;
    const isAutoplay = carousel.dataset.autoplay !== 'false';

    // Build dot indicators dynamically if dotsContainer exists
    const dots = [];
    if (dotsContainer) {
      dotsContainer.innerHTML = '';
      slides.forEach((_, i) => {
        const dot = document.createElement('button');
        dot.className = 'carousel-dot';
        dot.setAttribute('aria-label', `Go to slide ${i + 1}`);
        dot.addEventListener('click', () => goTo(i));
        dotsContainer.appendChild(dot);
        dots.push(dot);
      });
    }

    /**
     * Move to a specific slide index
     * @param {number} index
     */
    function goTo(index) {
      // Clamp index
      let next = index;
      if (next < 0) next = totalSlides - 1;
      if (next >= totalSlides) next = 0;

      currentIndex = next;

      // Slide track
      track.style.transform = `translateX(-${currentIndex * 100}%)`;

      // Update dots
      dots.forEach((dot, i) => {
        dot.classList.toggle('active', i === currentIndex);
        dot.setAttribute('aria-pressed', i === currentIndex ? 'true' : 'false');
      });

      // Update slide aria-hidden
      slides.forEach((slide, i) => {
        slide.setAttribute('aria-hidden', i !== currentIndex ? 'true' : 'false');
      });

      // Update button states
      if (prevBtn) prevBtn.disabled = false;
      if (nextBtn) nextBtn.disabled = false;
    }

    function goNext() {
      goTo(currentIndex + 1);
    }

    function goPrev() {
      goTo(currentIndex - 1);
    }

    // Auto-advance
    function startAutoAdvance() {
      if (!isAutoplay) return;
      clearInterval(autoAdvanceTimer);
      autoAdvanceTimer = setInterval(() => {
        if (!isHovered) goNext();
      }, autoDelay);
    }

    function stopAutoAdvance() {
      clearInterval(autoAdvanceTimer);
    }

    // Button events
    if (nextBtn) nextBtn.addEventListener('click', () => { goNext(); startAutoAdvance(); });
    if (prevBtn) prevBtn.addEventListener('click', () => { goPrev(); startAutoAdvance(); });

    // Pause on hover
    carousel.addEventListener('mouseenter', () => { isHovered = true; });
    carousel.addEventListener('mouseleave', () => { isHovered = false; });

    // Touch / swipe support
    carousel.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].clientX;
      touchStartY = e.changedTouches[0].clientY;
      isDragging = false;
    }, { passive: true });

    carousel.addEventListener('touchmove', (e) => {
      const dx = Math.abs(e.changedTouches[0].clientX - touchStartX);
      const dy = Math.abs(e.changedTouches[0].clientY - touchStartY);
      if (dx > dy && dx > 8) {
        isDragging = true;
      }
    }, { passive: true });

    carousel.addEventListener('touchend', (e) => {
      if (!isDragging) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      const threshold = 50;
      if (dx < -threshold) {
        goNext();
      } else if (dx > threshold) {
        goPrev();
      }
      startAutoAdvance();
    }, { passive: true });

    // Keyboard support
    carousel.setAttribute('tabindex', '0');
    carousel.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') { goPrev(); startAutoAdvance(); }
      if (e.key === 'ArrowRight') { goNext(); startAutoAdvance(); }
    });

    // Pause autoplay when carousel is not visible (Intersection Observer)
    const visibilityObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            startAutoAdvance();
          } else {
            stopAutoAdvance();
          }
        });
      },
      { threshold: 0.3 }
    );
    visibilityObserver.observe(carousel);

    // Initialise
    goTo(0);
    startAutoAdvance();
  }

  /**
   * Initialise all carousels on page
   */
  function init() {
    $$('.carousel').forEach(initCarousel);
  }

  return { init, initCarousel };
})();


/* ============================================================
   5. TAB COMPONENTS
   ============================================================ */

const Tabs = (() => {
  /**
   * Initialise a single tab group
   * @param {Element} tabContainer
   */
  function initTabGroup(tabContainer) {
    const buttons = Array.from($$('.tab-btn', tabContainer));
    const panels = Array.from($$('.tab-panel', tabContainer));

    if (!buttons.length || !panels.length) return;

    /**
     * Activate tab at index
     * @param {number} index
     */
    function activate(index) {
      buttons.forEach((btn, i) => {
        const isActive = i === index;
        btn.classList.toggle('active', isActive);
        btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
        btn.setAttribute('tabindex', isActive ? '0' : '-1');
      });

      panels.forEach((panel, i) => {
        const isActive = i === index;
        panel.classList.toggle('active', isActive);
        panel.setAttribute('aria-hidden', isActive ? 'false' : 'true');
      });
    }

    // Wire up ARIA
    buttons.forEach((btn, i) => {
      const panelId = panels[i]?.id || `tab-panel-${Math.random().toString(36).slice(2, 7)}`;
      const btnId = btn.id || `tab-btn-${Math.random().toString(36).slice(2, 7)}`;

      if (panels[i]) panels[i].id = panelId;
      btn.id = btnId;
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-controls', panelId);
      if (panels[i]) {
        panels[i].setAttribute('role', 'tabpanel');
        panels[i].setAttribute('aria-labelledby', btnId);
      }

      btn.addEventListener('click', () => activate(i));
    });

    // Tablist role
    const tabList = tabContainer.querySelector('.tab-list, .tab-list-pill');
    if (tabList) tabList.setAttribute('role', 'tablist');

    // Keyboard navigation
    tabContainer.addEventListener('keydown', (e) => {
      const focused = document.activeElement;
      const idx = buttons.indexOf(focused);
      if (idx === -1) return;

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        const next = (idx + 1) % buttons.length;
        buttons[next].focus();
        activate(next);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        const prev = (idx - 1 + buttons.length) % buttons.length;
        buttons[prev].focus();
        activate(prev);
      } else if (e.key === 'Home') {
        e.preventDefault();
        buttons[0].focus();
        activate(0);
      } else if (e.key === 'End') {
        e.preventDefault();
        buttons[buttons.length - 1].focus();
        activate(buttons.length - 1);
      }
    });

    // Set initial active tab
    const preActiveIndex = buttons.findIndex((btn) => btn.classList.contains('active'));
    activate(preActiveIndex >= 0 ? preActiveIndex : 0);
  }

  /**
   * Blog/service category filter tabs
   * These filter card grids rather than switching panels
   * @param {Element} filterContainer
   */
  function initFilterTabs(filterContainer) {
    const buttons = Array.from($$('.tab-btn', filterContainer));
    const targetSelector = filterContainer.dataset.filterTarget;
    if (!targetSelector) return;

    const allItems = Array.from($$(targetSelector));

    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        buttons.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');

        const filter = btn.dataset.filter || 'all';

        allItems.forEach((item) => {
          if (filter === 'all' || item.dataset.category === filter) {
            item.style.display = '';
            item.classList.add('animate-fade-in');
          } else {
            item.style.display = 'none';
          }
        });
      });
    });
  }

  /**
   * Initialise all tab groups
   */
  function init() {
    $$('.tabs:not([data-filter])').forEach(initTabGroup);
    $$('.tabs[data-filter]').forEach(initFilterTabs);
  }

  return { init, initTabGroup, initFilterTabs };
})();


/* ============================================================
   6. COUNTER ANIMATION
   ============================================================ */

const CounterAnimation = (() => {
  /**
   * Animate a counter element from 0 to its data-target value
   * @param {Element} el
   */
  function animateCounter(el) {
    const target = parseFloat(el.dataset.target);
    const duration = parseInt(el.dataset.duration, 10) || 2000;
    const suffix = el.dataset.suffix || '';
    const prefix = el.dataset.prefix || '';
    const decimals = el.dataset.decimals ? parseInt(el.dataset.decimals, 10) : 0;

    if (isNaN(target)) return;

    const start = performance.now();

    function easeOutCubic(t) {
      return 1 - Math.pow(1 - t, 3);
    }

    function step(timestamp) {
      const elapsed = timestamp - start;
      const progress = Math.min(elapsed / duration, 1);
      const easedProgress = easeOutCubic(progress);
      const current = easedProgress * target;

      el.textContent = prefix + current.toFixed(decimals) + suffix;

      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = prefix + target.toFixed(decimals) + suffix;
      }
    }

    requestAnimationFrame(step);
  }

  /**
   * Observe counter elements and trigger on viewport entry
   */
  function init() {
    const counters = $$('[data-target]');
    if (!counters.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5 }
    );

    counters.forEach((counter) => observer.observe(counter));
  }

  return { init, animateCounter };
})();


/* ============================================================
   7. FORM VALIDATION
   ============================================================ */

const FormValidation = (() => {
  // Validation rules
  const rules = {
    required: (value) => value.trim() !== '',
    email: (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()),
    phone: (value) => {
      // Accepts PH format: 09xxxxxxxxx, +639xxxxxxxxx, international formats
      const cleaned = value.replace(/[\s\-().+]/g, '');
      return /^(\+?63|0)9\d{9}$|^\+?[\d]{7,15}$/.test(cleaned);
    },
    minLength: (value, min) => value.trim().length >= parseInt(min, 10),
    maxLength: (value, max) => value.trim().length <= parseInt(max, 10),
    pattern: (value, pattern) => new RegExp(pattern).test(value.trim()),
  };

  // Error messages
  const messages = {
    required: 'This field is required.',
    email: 'Please enter a valid email address.',
    phone: 'Please enter a valid phone number.',
    minLength: (min) => `Must be at least ${min} characters.`,
    maxLength: (max) => `Must not exceed ${max} characters.`,
    pattern: 'Please match the required format.',
  };

  /**
   * Get the error message element for a field
   * @param {Element} field
   * @returns {Element|null}
   */
  function getErrorEl(field) {
    const formGroup = field.closest('.form-group');
    return formGroup ? formGroup.querySelector('.form-error') : null;
  }

  /**
   * Show validation error for a field
   * @param {Element} field
   * @param {string} message
   */
  function showError(field, message) {
    field.classList.add('is-error');
    field.classList.remove('is-success');
    field.setAttribute('aria-invalid', 'true');

    const errorEl = getErrorEl(field);
    if (errorEl) {
      errorEl.textContent = message;
      errorEl.classList.add('visible');

      // Link error to field for accessibility
      const errorId = errorEl.id || `error-${Math.random().toString(36).slice(2, 7)}`;
      errorEl.id = errorId;
      field.setAttribute('aria-describedby', errorId);
    }
  }

  /**
   * Clear validation error for a field
   * @param {Element} field
   */
  function clearError(field) {
    field.classList.remove('is-error');
    field.setAttribute('aria-invalid', 'false');

    const errorEl = getErrorEl(field);
    if (errorEl) {
      errorEl.textContent = '';
      errorEl.classList.remove('visible');
    }
  }

  /**
   * Show success state for a field
   * @param {Element} field
   */
  function showSuccess(field) {
    field.classList.remove('is-error');
    field.classList.add('is-success');
    field.setAttribute('aria-invalid', 'false');
    clearError(field);
  }

  /**
   * Validate a single field
   * @param {Element} field
   * @returns {boolean} whether the field is valid
   */
  function validateField(field) {
    const value = field.value;
    const type = field.type;

    // Check required
    if (field.required || field.dataset.required) {
      if (!rules.required(value)) {
        showError(field, field.dataset.errorRequired || messages.required);
        return false;
      }
    }

    // Skip further validation if empty and not required
    if (value.trim() === '') {
      clearError(field);
      return true;
    }

    // Email validation
    if (type === 'email' || field.dataset.validate === 'email') {
      if (!rules.email(value)) {
        showError(field, field.dataset.errorEmail || messages.email);
        return false;
      }
    }

    // Phone validation
    if (type === 'tel' || field.dataset.validate === 'phone') {
      if (!rules.phone(value)) {
        showError(field, field.dataset.errorPhone || messages.phone);
        return false;
      }
    }

    // Min length
    if (field.dataset.minLength) {
      const min = field.dataset.minLength;
      if (!rules.minLength(value, min)) {
        showError(field, field.dataset.errorMinLength || messages.minLength(min));
        return false;
      }
    }

    // Max length
    if (field.dataset.maxLength) {
      const max = field.dataset.maxLength;
      if (!rules.maxLength(value, max)) {
        showError(field, field.dataset.errorMaxLength || messages.maxLength(max));
        return false;
      }
    }

    // Custom pattern
    if (field.dataset.pattern) {
      if (!rules.pattern(value, field.dataset.pattern)) {
        showError(field, field.dataset.errorPattern || messages.pattern);
        return false;
      }
    }

    showSuccess(field);
    return true;
  }

  /**
   * Validate all fields in a form
   * @param {HTMLFormElement} form
   * @returns {boolean}
   */
  function validateForm(form) {
    const fields = Array.from($$('.form-control', form)).filter(
      (f) => f.type !== 'hidden' && !f.disabled
    );
    let isFormValid = true;
    let firstInvalidField = null;

    fields.forEach((field) => {
      const isValid = validateField(field);
      if (!isValid) {
        isFormValid = false;
        if (!firstInvalidField) firstInvalidField = field;
      }
    });

    // Focus first invalid field for accessibility
    if (firstInvalidField) {
      firstInvalidField.focus();
    }

    return isFormValid;
  }

  /**
   * Show form success UI
   * @param {HTMLFormElement} form
   */
  function showFormSuccess(form) {
    const successMsg = form.querySelector('.form-success-message');
    if (successMsg) {
      form.style.display = 'none';
      successMsg.classList.add('visible');
    }
  }

  /**
   * Reset a form to initial state
   * @param {HTMLFormElement} form
   */
  function resetForm(form) {
    form.reset();
    $$('.form-control', form).forEach((field) => {
      field.classList.remove('is-error', 'is-success');
      field.removeAttribute('aria-invalid');
    });
    $$('.form-error', form).forEach((el) => {
      el.textContent = '';
      el.classList.remove('visible');
    });
    const successMsg = form.querySelector('.form-success-message');
    if (successMsg) {
      successMsg.classList.remove('visible');
      form.style.display = '';
    }
  }

  /**
   * Initialise validation on all forms with data-validate attribute
   */
  function init() {
    $$('form[data-validate]').forEach((form) => {
      const fields = $$('.form-control', form);

      // Real-time validation on blur
      fields.forEach((field) => {
        field.addEventListener('blur', () => validateField(field));
        field.addEventListener('input', debounce(() => {
          if (field.classList.contains('is-error')) validateField(field);
        }, 400));
      });

      // Form submit
      form.addEventListener('submit', async (e) => {
        e.preventDefault();

        if (!validateForm(form)) return;

        const submitBtn = form.querySelector('[type="submit"]');
        const originalText = submitBtn ? submitBtn.textContent : '';

        // Show loading state
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.textContent = 'Sending...';
        }

        // Custom submit handler if provided
        const onSubmit = form.dataset.onSubmit;
        if (onSubmit && typeof window[onSubmit] === 'function') {
          try {
            await window[onSubmit](form);
          } catch (err) {
            console.error('Form submit handler error:', err);
            if (submitBtn) {
              submitBtn.disabled = false;
              submitBtn.textContent = originalText;
            }
          }
          return;
        }

        // Default: fetch POST if action attribute present
        const action = form.getAttribute('action');
        if (action) {
          try {
            const formData = new FormData(form);
            const response = await fetch(action, {
              method: form.method || 'POST',
              body: formData,
            });

            if (response.ok) {
              showFormSuccess(form);
              Toast.show('Message sent successfully!', 'success');
            } else {
              throw new Error(`Server returned ${response.status}`);
            }
          } catch (err) {
            console.error('Form submission error:', err);
            Toast.show('Something went wrong. Please try again.', 'error');
          } finally {
            if (submitBtn) {
              submitBtn.disabled = false;
              submitBtn.textContent = originalText;
            }
          }
        } else {
          // No action: just show success
          showFormSuccess(form);
          Toast.show('Form submitted successfully!', 'success');
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = originalText;
          }
        }
      });
    });
  }

  return { init, validateForm, validateField, showError, clearError, showSuccess, showFormSuccess, resetForm };
})();


/* ============================================================
   8. TOAST / NOTIFICATION SYSTEM
   ============================================================ */

const Toast = (() => {
  let container = null;
  let toastCount = 0;

  const ICONS = {
    success: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>`,
    error:   `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>`,
    info:    `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`,
    warning: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
  };

  const TITLES = {
    success: 'Success',
    error:   'Error',
    info:    'Info',
    warning: 'Warning',
  };

  /**
   * Ensure the toast container exists in the DOM
   */
  function ensureContainer() {
    if (!container) {
      container = document.createElement('div');
      container.className = 'toast-container';
      container.setAttribute('aria-live', 'polite');
      container.setAttribute('aria-atomic', 'false');
      container.setAttribute('role', 'region');
      container.setAttribute('aria-label', 'Notifications');
      document.body.appendChild(container);
    }
    return container;
  }

  /**
   * Dismiss and remove a toast element
   * @param {Element} toast
   */
  function dismiss(toast) {
    if (toast._dismissed) return;
    toast._dismissed = true;

    toast.classList.add('dismissing');
    toast.addEventListener(
      'animationend',
      () => {
        toast.remove();
        // Remove container if empty
        if (container && container.children.length === 0) {
          container.remove();
          container = null;
        }
      },
      { once: true }
    );
  }

  /**
   * Show a toast notification
   * @param {string} message - The message body
   * @param {('success'|'error'|'info'|'warning')} [type='info'] - Toast type
   * @param {object} [options]
   * @param {string} [options.title] - Override default title
   * @param {number} [options.duration=4000] - Auto-dismiss duration in ms (0 = no auto dismiss)
   * @returns {Element} The toast element
   */
  function show(message, type = 'info', options = {}) {
    const c = ensureContainer();
    const duration = options.duration !== undefined ? options.duration : 4000;
    const title = options.title || TITLES[type] || 'Notification';
    const id = `toast-${++toastCount}`;

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.id = id;
    toast.setAttribute('role', 'alert');
    toast.setAttribute('aria-live', 'assertive');
    toast._dismissed = false;

    toast.innerHTML = `
      <span class="toast-icon">${ICONS[type] || ICONS.info}</span>
      <div class="toast-content">
        <span class="toast-title">${title}</span>
        <span class="toast-message">${message}</span>
      </div>
      <button class="toast-close" aria-label="Dismiss notification">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true">
          <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
        </svg>
      </button>
      ${duration > 0 ? `<div class="toast-progress" style="animation-duration: ${duration}ms;"></div>` : ''}
    `;

    // Close button
    toast.querySelector('.toast-close').addEventListener('click', () => dismiss(toast));

    // Auto-dismiss
    let autoDismissTimer;
    if (duration > 0) {
      autoDismissTimer = setTimeout(() => dismiss(toast), duration);
    }

    // Pause timer on hover
    toast.addEventListener('mouseenter', () => clearTimeout(autoDismissTimer));
    toast.addEventListener('mouseleave', () => {
      if (duration > 0) {
        autoDismissTimer = setTimeout(() => dismiss(toast), 1000); // grace period after hover
      }
    });

    c.appendChild(toast);
    return toast;
  }

  /**
   * Dismiss all visible toasts
   */
  function dismissAll() {
    if (!container) return;
    Array.from(container.children).forEach(dismiss);
  }

  return { show, dismiss, dismissAll };
})();

// Alias for convenience
function showToast(message, type = 'info', options = {}) {
  return Toast.show(message, type, options);
}


/* ============================================================
   9. IMAGE LAZY LOADING
   ============================================================ */

const LazyLoad = (() => {
  /**
   * Load an image element by swapping data-src -> src
   * @param {Element} el
   */
  function loadImage(el) {
    const src = el.dataset.src;
    const srcset = el.dataset.srcset;

    if (!src && !srcset) return;

    if (el.tagName === 'IMG') {
      if (srcset) el.srcset = srcset;
      if (src) el.src = src;

      el.addEventListener('load', () => {
        el.classList.add('loaded');
        el.removeAttribute('data-src');
        el.removeAttribute('data-srcset');
      }, { once: true });

      el.addEventListener('error', () => {
        el.classList.add('load-error');
      }, { once: true });
    } else {
      // Background image for non-img elements
      el.style.backgroundImage = `url(${src})`;
      el.classList.add('loaded');
      el.removeAttribute('data-src');
    }
  }

  /**
   * Initialise lazy loading with IntersectionObserver
   */
  function init() {
    const lazyImages = $$('[data-src], [data-srcset]');
    if (!lazyImages.length) return;

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              loadImage(entry.target);
              observer.unobserve(entry.target);
            }
          });
        },
        {
          rootMargin: '200px 0px', // start loading 200px before visible
          threshold: 0,
        }
      );

      lazyImages.forEach((img) => observer.observe(img));
    } else {
      // Fallback: load all immediately
      lazyImages.forEach(loadImage);
    }
  }

  return { init, loadImage };
})();


/* ============================================================
   10. BOOKING STEPPER UI
   ============================================================ */

const BookingStepper = (() => {
  /**
   * Initialise a booking stepper
   * @param {Element} container
   */
  function initStepper(container) {
    const steps = Array.from($$('.booking-step', container));
    const connectors = Array.from($$('.booking-step-connector', container));
    const panels = Array.from($$('.booking-step-panel', container));
    const nextBtns = Array.from($$('[data-step-next]', container));
    const prevBtns = Array.from($$('[data-step-prev]', container));

    if (!steps.length) return;

    let currentStep = 0;

    /**
     * Update stepper visual state
     * @param {number} index
     */
    function goToStep(index) {
      if (index < 0 || index >= steps.length) return;
      currentStep = index;

      steps.forEach((step, i) => {
        step.classList.toggle('active', i === currentStep);
        step.classList.toggle('completed', i < currentStep);
      });

      connectors.forEach((connector, i) => {
        connector.classList.toggle('completed', i < currentStep);
      });

      panels.forEach((panel, i) => {
        panel.style.display = i === currentStep ? '' : 'none';
        panel.setAttribute('aria-hidden', i !== currentStep ? 'true' : 'false');
      });

      // Scroll stepper into view on mobile
      if (window.innerWidth < 768) {
        container.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }

    nextBtns.forEach((btn) => {
      btn.addEventListener('click', () => goToStep(currentStep + 1));
    });

    prevBtns.forEach((btn) => {
      btn.addEventListener('click', () => goToStep(currentStep - 1));
    });

    // Allow clicking on completed steps
    steps.forEach((step, i) => {
      step.addEventListener('click', () => {
        if (i <= currentStep) goToStep(i);
      });
    });

    goToStep(0);
  }

  function init() {
    $$('.booking-stepper-container').forEach(initStepper);
  }

  return { init, initStepper };
})();


/* ============================================================
   MOBILE OVERLAY BODY SCROLL LOCK
   ============================================================ */

const ScrollLock = (() => {
  let scrollY = 0;

  function lock() {
    scrollY = getScrollY();
    document.body.style.position = 'fixed';
    document.body.style.top = `-${scrollY}px`;
    document.body.style.width = '100%';
    document.body.style.overflow = 'hidden';
  }

  function unlock() {
    document.body.style.position = '';
    document.body.style.top = '';
    document.body.style.width = '';
    document.body.style.overflow = '';
    window.scrollTo(0, scrollY);
  }

  return { lock, unlock };
})();


/* ============================================================
   ACTIVE NAV ON SCROLL (single-page sections)
   ============================================================ */

const ActiveSectionObserver = (() => {
  function init() {
    const sections = $$('section[id]');
    const navLinks = $$('.nav-links a[href^="#"], .nav-mobile-links a[href^="#"]');

    if (!sections.length || !navLinks.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            navLinks.forEach((link) => {
              const isActive = link.getAttribute('href') === `#${id}`;
              link.closest('li')?.classList.toggle('active', isActive);
              if (isActive) link.setAttribute('aria-current', 'true');
              else link.removeAttribute('aria-current');
            });
          }
        });
      },
      {
        rootMargin: '-30% 0px -65% 0px',
        threshold: 0,
      }
    );

    sections.forEach((section) => observer.observe(section));
  }

  return { init };
})();


/* ============================================================
   ACCESSIBILITY: SKIP TO MAIN CONTENT
   ============================================================ */

function initSkipLink() {
  const skipLink = $('.skip-link');
  if (!skipLink) return;

  skipLink.addEventListener('click', (e) => {
    const targetId = skipLink.getAttribute('href');
    const target = $(targetId);
    if (target) {
      e.preventDefault();
      target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: false });
      target.addEventListener('blur', () => target.removeAttribute('tabindex'), { once: true });
    }
  });
}


/* ============================================================
   PAGE-SPECIFIC INITIALISATION HELPERS
   ============================================================ */

/**
 * Check if element is in the current DOM
 * @param {string} selector
 * @returns {boolean}
 */
function pageHas(selector) {
  return document.querySelector(selector) !== null;
}


/* ============================================================
   MAIN INITIALISER
   ============================================================ */

function init() {
  // Core features — always run
  Navigation.init();
  RevealObserver.init();
  LazyLoad.init();
  initSkipLink();

  // Conditional — only if relevant elements exist
  if (pageHas('.accordion')) {
    Accordion.init();
  }

  if (pageHas('.carousel')) {
    Carousel.init();
  }

  if (pageHas('.tabs')) {
    Tabs.init();
  }

  if (pageHas('[data-target]')) {
    CounterAnimation.init();
  }

  if (pageHas('form[data-validate]')) {
    FormValidation.init();
  }

  if (pageHas('.booking-stepper-container')) {
    BookingStepper.init();
  }

  if (pageHas('section[id]')) {
    ActiveSectionObserver.init();
  }
}

// Initialise after DOM is fully parsed
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  // DOMContentLoaded already fired (e.g., script loaded async/defer)
  init();
}


/* ============================================================
   PUBLIC API — expose on window for HTML inline usage
   ============================================================ */

window.DocJa = {
  // Toast
  Toast,
  showToast,

  // Navigation
  Navigation,

  // Accordion
  Accordion,

  // Carousel
  Carousel,

  // Tabs
  Tabs,

  // Form Validation
  FormValidation,

  // Counter
  CounterAnimation,

  // Lazy Load
  LazyLoad,

  // Booking Stepper
  BookingStepper,

  // Reveal Observer
  RevealObserver,

  // Scroll lock
  ScrollLock,

  // Utilities
  utils: {
    $,
    $$,
    on,
    throttle,
    debounce,
    trapFocus,
    pageHas,
    getScrollY,
  },
};
