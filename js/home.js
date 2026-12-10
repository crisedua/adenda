(function () {
  'use strict';
  var Kit = window.Kit || {};
  if (!Kit.on) return;
  var $ = Kit.$, $$ = Kit.$$;

  /* hero: load sequence, pieces arrive from their own side */
  gsap.from('.hero-copy h1 span', { yPercent: 70, opacity: 0, duration: 1.1, ease: 'power4.out', stagger: 0.12, delay: 0.1 });
  gsap.from('.hero-copy .eyebrow, .hero-copy .lede, .hero-copy .btn', { y: 24, opacity: 0, duration: 0.9, ease: 'power3.out', stagger: 0.1, delay: 0.5 });
  gsap.from('.fc img', { scale: 0.4, opacity: 0, duration: 1.1, ease: 'back.out(1.5)', stagger: 0.1, delay: 0.25 });
  gsap.from('.chef img', { xPercent: -50, opacity: 0, duration: 1.2, ease: 'power3.out', delay: 0.4 });
  gsap.from('.woman img', { xPercent: 50, opacity: 0, duration: 1.2, ease: 'power3.out', delay: 0.5 });
  gsap.from('.aji img', { scale: 0, rotation: -120, duration: 0.9, ease: 'back.out(2)', delay: 0.9 });

  /* hero: on scroll everything opens outward, like parting a curtain */
  var out = [
    ['.fc1', { x: '-34vw', y: '-30vh', rotation: -24 }], ['.fc2', { x: '36vw', y: '-34vh', rotation: 22 }],
    ['.fc3', { x: '-30vw', y: '46vh', rotation: 26 }], ['.fc4', { x: '30vw', y: '48vh', rotation: -20 }],
    ['.balloon', { y: '-70vh' }], ['.chef', { x: '-46vw', y: '10vh' }], ['.woman', { x: '48vw', y: '10vh' }],
    ['.lemon', { x: '-40vw', y: '-50vh', scale: 2.4 }], ['.aji', { x: '40vw', y: '-46vh', rotation: 140, scale: 1.8 }]
  ];
  var tl = gsap.timeline({ defaults: { ease: 'power1.in' }, scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom bottom', scrub: 0.7 } });
  out.forEach(function (o) {
    // each wrapper carries pointer depth, so the scroll movement goes on a second wrapper created here
    var el = $(o[0]), shell = document.createElement('div');
    shell.style.cssText = 'will-change:transform';
    while (el.firstChild) shell.appendChild(el.firstChild);
    el.appendChild(shell);
    var vars = Object.assign({ duration: 1 }, o[1]);
    tl.to(shell, vars, 0);
  });
  tl.to('.hero-copy', { scale: 0.86, opacity: 0, duration: 0.55, ease: 'none' }, 0.4)
    .to('.scroll-cue', { opacity: 0, duration: 0.1 }, 0)
    .to('.glow', { scale: 1.6, opacity: 0.25, duration: 1, ease: 'none' }, 0);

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
