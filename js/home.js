(function () {
  'use strict';
  var Kit = window.Kit || {};
  if (!Kit.on) return;
  var $ = Kit.$, $$ = Kit.$$;

  /* hero: headline first, then the three service cards land one by one */
  gsap.from('.hero-copy h1 span', { yPercent: 70, opacity: 0, duration: 1, ease: 'power4.out', stagger: 0.12, delay: 0.1 });
  gsap.from('.hero-copy .eyebrow, .hero-copy .lede', { y: 24, opacity: 0, duration: 0.8, ease: 'power3.out', stagger: 0.1, delay: 0.4 });
  gsap.from('.hero .svc', { y: 120, opacity: 0, rotation: function (i) { return [-6, 3, 7][i]; }, duration: 1.1, ease: 'back.out(1.3)', stagger: 0.14, delay: 0.5, clearProps: 'transform,opacity' });

  /* works: preview rises and settles, the person lifts out of the frame as it passes */
  $$('.work').forEach(function (w) {
    var shot = $('.shot', w), main = $('.p-main', w), bg = $('.shot-bg > img', w), word = $('.shot-word', w);
    gsap.from(shot, { y: 110, opacity: 0, duration: 1.1, ease: 'power3.out', clearProps: 'transform,opacity', scrollTrigger: { trigger: w, start: 'top 82%' } });
    var st = { trigger: shot, start: 'top bottom', end: 'bottom top', scrub: 0.6 };
    gsap.fromTo(main, { yPercent: 9 }, { yPercent: -4, ease: 'none', scrollTrigger: st });
    if (bg) gsap.fromTo(bg, { yPercent: -4 }, { yPercent: 4, ease: 'none', scrollTrigger: st });
    if (word) gsap.fromTo(word, { xPercent: 6 }, { xPercent: -6, ease: 'none', scrollTrigger: st });
  });
  gsap.fromTo('.w-mar .p-cev', { rotation: -90 }, { rotation: 30, ease: 'none', scrollTrigger: { trigger: '.w-mar .shot', start: 'top bottom', end: 'bottom top', scrub: 0.6 } });
  gsap.fromTo('.w-mar .p-plate', { rotation: 60 }, { rotation: -20, ease: 'none', scrollTrigger: { trigger: '.w-mar .shot', start: 'top bottom', end: 'bottom top', scrub: 0.6 } });

  /* outro: the four pills fall into place */
  gsap.from('.outro-links a', { y: -120, rotation: function (i) { return [-18, 12, -9, 15][i]; }, opacity: 0, duration: 1, ease: 'bounce.out', stagger: 0.12, clearProps: 'transform,opacity', scrollTrigger: { trigger: '.outro-links', start: 'top 88%' } });
})();
