(function () {
  'use strict';

  /* Progressive enhancement flag — CSS only hides .reveal content once .js is present. */
  document.documentElement.classList.remove('no-js');
  document.documentElement.classList.add('js');

  var prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Mobile navigation ---------- */
  var navToggle = document.getElementById('navToggle');
  var mobileNav = document.getElementById('mobileNav');

  function closeMobileNav() {
    navToggle.setAttribute('aria-expanded', 'false');
    mobileNav.classList.remove('is-open');
    mobileNav.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('nav-open');
  }

  function openMobileNav() {
    navToggle.setAttribute('aria-expanded', 'true');
    mobileNav.classList.add('is-open');
    mobileNav.setAttribute('aria-hidden', 'false');
    document.body.classList.add('nav-open');
    var firstLink = mobileNav.querySelector('a');
    if (firstLink) firstLink.focus();
  }

  if (navToggle && mobileNav) {
    navToggle.addEventListener('click', function () {
      var expanded = navToggle.getAttribute('aria-expanded') === 'true';
      if (expanded) { closeMobileNav(); } else { openMobileNav(); }
    });

    Array.prototype.forEach.call(mobileNav.querySelectorAll('a'), function (a) {
      a.addEventListener('click', closeMobileNav);
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && navToggle.getAttribute('aria-expanded') === 'true') {
        closeMobileNav();
        navToggle.focus();
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth >= 900 && navToggle.getAttribute('aria-expanded') === 'true') {
        closeMobileNav();
      }
    });
  }

  /* ---------- Scroll reveals (IntersectionObserver) ---------- */
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealEls.length) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0, rootMargin: '0px 0px 20% 0px' });

    Array.prototype.forEach.call(revealEls, function (el) { revealObserver.observe(el); });
  } else {
    Array.prototype.forEach.call(revealEls, function (el) { el.classList.add('is-visible'); });
  }

  /* ---------- ECG section dividers (draw on scroll) ---------- */
  var dividers = document.querySelectorAll('.ecg-divider');
  Array.prototype.forEach.call(dividers, function (div) {
    var path = div.querySelector('.ecg-divider__path');
    if (path && path.getTotalLength) {
      path.style.setProperty('--len', path.getTotalLength());
    }
  });

  if ('IntersectionObserver' in window && dividers.length) {
    var dividerObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          dividerObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0, rootMargin: '0px 0px 20% 0px' });

    Array.prototype.forEach.call(dividers, function (div) { dividerObserver.observe(div); });
  } else {
    Array.prototype.forEach.call(dividers, function (div) { div.classList.add('is-visible'); });
  }

  /* ---------- Hero ECG: draw-on load + idle sweep ---------- */
  var heroEcg = document.querySelector('.hero-ecg');
  if (heroEcg) {
    var track = heroEcg.querySelector('.hero-ecg__track');
    var sweep = heroEcg.querySelector('.hero-ecg__sweep');
    if (track && sweep && track.getTotalLength) {
      var len = track.getTotalLength();
      track.style.setProperty('--total-len', len);
      sweep.style.setProperty('--sweep-len', Math.round(len * 0.07));
      sweep.style.setProperty('--sweep-travel', (-len));
      /* double rAF so the browser paints the undrawn state before we transition it */
      requestAnimationFrame(function () {
        requestAnimationFrame(function () { heroEcg.classList.add('is-drawn'); });
      });
    }
  }

  /* ---------- Animated stat numbers ---------- */
  var statsSection = document.querySelector('.stats');
  if (statsSection && !prefersReducedMotion) {
    var statValues = statsSection.querySelectorAll('.stat__value');

    function animateCount(el) {
      var target = parseInt(el.getAttribute('data-target'), 10);
      var suffix = el.getAttribute('data-suffix') || '';
      if (isNaN(target)) return;
      var duration = 1400;
      var start = null;

      function tick(now) {
        if (start === null) start = now;
        var progress = Math.min((now - start) / duration, 1);
        var eased = 1 - Math.pow(1 - progress, 3);
        var current = Math.round(target * eased);
        el.textContent = current.toLocaleString('el-GR') + suffix;
        if (progress < 1) {
          requestAnimationFrame(tick);
        } else {
          el.textContent = target.toLocaleString('el-GR') + suffix;
        }
      }
      requestAnimationFrame(tick);
    }

    if ('IntersectionObserver' in window) {
      var statsObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            Array.prototype.forEach.call(statValues, animateCount);
            statsObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0, rootMargin: '0px 0px 20% 0px' });
      statsObserver.observe(statsSection);
    }
  }

  /* ---------- FAQ accordion ---------- */
  var faqItems = document.querySelectorAll('.faq-item');
  Array.prototype.forEach.call(faqItems, function (item) {
    var trigger = item.querySelector('.faq-trigger');
    if (!trigger) return;
    trigger.addEventListener('click', function () {
      var isOpen = item.classList.contains('is-open');
      Array.prototype.forEach.call(faqItems, function (other) {
        other.classList.remove('is-open');
        var otherTrigger = other.querySelector('.faq-trigger');
        if (otherTrigger) otherTrigger.setAttribute('aria-expanded', 'false');
      });
      if (!isOpen) {
        item.classList.add('is-open');
        trigger.setAttribute('aria-expanded', 'true');
      }
    });
  });

  /* ---------- Appointment form (demo — no backend) ---------- */
  var apptForm = document.getElementById('apptForm');
  var apptSuccess = document.getElementById('apptSuccess');
  if (apptForm && apptSuccess) {
    apptForm.addEventListener('submit', function (e) {
      e.preventDefault();
      if (typeof apptForm.checkValidity === 'function' && !apptForm.checkValidity()) {
        apptForm.reportValidity();
        return;
      }
      apptForm.setAttribute('data-submitted', 'true');
      apptSuccess.hidden = false;
      apptSuccess.focus();
      apptForm.reset();
    });
  }
})();
