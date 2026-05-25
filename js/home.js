/* ============================================================
   FIRSTDRIVE — home.js
   GSAP scroll animations · spotlight cards · hero search

   Key rules (Emil Kowalski / impeccable):
   - Never animate CSS layout properties
   - ease-out on enter, ease-in-out on movement
   - Stagger 50–100ms between siblings
   - NO clearProps on elements whose CSS default is opacity:0
     (clearProps removes the inline opacity:1 GSAP just set,
     letting the CSS opacity:0 snap them back — that's the glitch)
   ============================================================ */

(function () {
  'use strict';

  /* ── 1. Immediate sync hide ─────────────────────────────────
     Runs the instant home.js is parsed — before DOMContentLoaded.
     GSAP is already loaded (listed before this script).
     This closes the small window between first paint and the
     DOMContentLoaded handler firing.                          */
  if (typeof gsap !== 'undefined') {
    gsap.set([
      '#main-hero-h1',
      '#main-hero-sub',
      '#main-hero-ctas',
    ], { opacity: 0, y: 30 });
  }

  /* ── 2. Main setup ──────────────────────────────────────────*/
  document.addEventListener('DOMContentLoaded', function () {

    if (typeof gsap === 'undefined') {
      /* GSAP failed to load — reveal everything immediately */
      document.querySelectorAll(
        '#main-hero-h1,#main-hero-sub,#main-hero-ctas,[data-reveal]'
      ).forEach(function (el) {
        el.style.opacity = '1';
        el.style.transform = 'none';
      });
      return;
    }

    gsap.registerPlugin(ScrollTrigger);

    /* ── Hero text stagger ────────────────────────────────────
       CSS + gsap.set() already hid these; animate TO visible.
       No clearProps — inline opacity:1 must stay so the
       CSS opacity:0 rule doesn't snap them back.             */
    gsap.to([
      '#main-hero-h1',
      '#main-hero-sub',
      '#main-hero-ctas',
    ], {
      opacity: 1,
      y: 0,
      duration: 0.72,
      ease: 'power3.out',
      stagger: 0.11,
      delay: 0.25,
    });

    /* ── Scroll-triggered reveals ─────────────────────────────
       fromTo() owns both start and end state.
       After the tween completes, inline opacity:1 / y:0 stay,
       overriding CSS opacity:0 permanently. No clearProps.   */
    gsap.utils.toArray('[data-reveal]').forEach(function (el) {
      var siblings = el.parentElement
        ? Array.from(el.parentElement.querySelectorAll('[data-reveal]'))
        : [];
      var idx = Math.max(siblings.indexOf(el), 0);

      gsap.fromTo(
        el,
        { opacity: 0, y: 26, scale: 0.97, filter: 'blur(4px)' },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          filter: 'blur(0px)',
          duration: 0.75,
          ease: 'power3.out',
          delay: idx * 0.1,
          scrollTrigger: {
            trigger: el,
            start: 'top 88%',
            toggleActions: 'play none none none',
          },
        }
      );
    });

    /* ── Spotlight on bento cards ─────────────────────────────*/
    document.querySelectorAll('.bento-card').forEach(function (card) {
      card.addEventListener('mousemove', function (e) {
        var rect = card.getBoundingClientRect();
        card.style.setProperty('--mouse-x', ((e.clientX - rect.left) / rect.width  * 100) + '%');
        card.style.setProperty('--mouse-y', ((e.clientY - rect.top)  / rect.height * 100) + '%');
      });
    });

    /* ── Hero search ──────────────────────────────────────────*/
    var heroInput = document.getElementById('hero-input');
    var heroBtn   = document.getElementById('hero-search-btn');

    function doSearch() {
      var q = heroInput ? heroInput.value.trim() : '';
      window.location.href = 'manual-search.html' + (q ? '?q=' + encodeURIComponent(q) : '');
    }

    if (heroBtn)   heroBtn.addEventListener('click', doSearch);
    if (heroInput) heroInput.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') doSearch();
    });

  });

})();
