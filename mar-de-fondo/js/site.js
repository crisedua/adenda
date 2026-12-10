(function () {
  'use strict';
  var Kit = window.Kit || {};
  if (!Kit.on) return; // without motion the ceviche simply sits assembled on the plate
  var $ = Kit.$, $$ = Kit.$$;
  var small = window.matchMedia('(max-width: 820px)').matches;

  /* hero: ingredients start scattered around the screen and land on the plate as you scroll */
  var scatter = small ? {
    '.i-ceviche img': { x: '-70vw', y: '6vh', rotation: -70, scale: 0.7 },
    '.i-lim1 img': { x: '-24vw', y: '12vh', rotation: 140, scale: 1.2 },
    '.i-lim2 img': { x: '22vw', y: '4vh', rotation: -120, scale: 1.3 },
    '.i-cil1 img': { x: '22vw', y: '12vh', rotation: 80, scale: 1.2 },
    '.i-cil2 img': { x: '-40vw', y: '-14vh', rotation: -60, scale: 1.3 },
    '.i-aji img': { x: '56vw', y: '-4vh', rotation: 110, scale: 1.1 }
  } : {
    '.i-ceviche img': { x: '-22vw', y: '52vh', rotation: -80, scale: 0.75 },
    '.i-lim1 img': { x: '-20vw', y: '-58vh', rotation: 160, scale: 1.5 },
    '.i-lim2 img': { x: '15vw', y: '-22vh', rotation: -140, scale: 1.7 },
    '.i-cil1 img': { x: '17vw', y: '26vh', rotation: 90, scale: 1.5 },
    '.i-cil2 img': { x: '4vw', y: '-52vh', rotation: -70, scale: 1.4 },
    '.i-aji img': { x: '30vw', y: '58vh', rotation: 130, scale: 1.2 }
  };
  var tl = gsap.timeline({ defaults: { ease: 'power2.inOut' }, scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom bottom', scrub: 0.7 } });
  var at = 0;
  Object.keys(scatter).forEach(function (sel) {
    tl.fromTo(sel, scatter[sel], { x: 0, y: 0, rotation: 0, scale: 1, duration: 0.34 }, at);
    at += 0.045;
  });
  tl.fromTo('.i-plate img', { rotation: -50 }, { rotation: 0, duration: 0.6, ease: 'none' }, 0)
    .to('.hero-copy', { opacity: 0, x: -60, duration: 0.2, ease: 'none' }, 0.36)
    .to('.scroll-cue', { opacity: 0, duration: 0.1 }, 0)
    .fromTo('.note', { opacity: 0, x: 30 }, { opacity: 1, x: 0, duration: 0.1 }, 0.56)
    .to('.plate-box', small ? { scale: 1.12, duration: 0.2 } : { x: '-18vw', scale: 1.15, duration: 0.24 }, 0.5)
    .to('.hero-lemon', { clipPath: small ? 'circle(160% at 50% 72%)' : 'circle(150% at 52% 52%)', duration: 0.22, ease: 'power2.in' }, 0.78);

  /* hero: load sequence */
  gsap.from('.hero-copy > *', { y: 30, opacity: 0, duration: 0.9, ease: 'power3.out', stagger: 0.09, delay: 0.15 });
  gsap.from('.plate-box', { scale: 0.7, opacity: 0, duration: 1.2, ease: 'power3.out', delay: 0.1 });

  /* cook: the ring of text turns with the scroll, behind him */
  gsap.to('.ring text', { rotation: 150, svgOrigin: '250 250', ease: 'none', scrollTrigger: { trigger: '.cook', start: 'top bottom', end: 'bottom top', scrub: 0.6 } });
  gsap.from('.sun', { scale: 0.3, duration: 1.2, ease: 'back.out(1.6)', scrollTrigger: { trigger: '.cook-scene', start: 'top 75%' } });
  gsap.from('.cook-person img', { yPercent: 22, opacity: 0, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: '.cook-scene', start: 'top 65%' } });
  $$('.scribble').forEach(function (n, i) {
    gsap.from(n, { scale: 0, opacity: 0, duration: 0.6, ease: 'back.out(2.4)', delay: 0.2 + i * 0.2, scrollTrigger: { trigger: '.cook-scene', start: 'top 50%' } });
  });

  /* board: each card shrinks back a little as the next one slides over it */
  var dishes = $$('.dish');
  dishes.forEach(function (d, i) {
    var next = dishes[i + 1];
    if (!next) return;
    gsap.to(d, { scale: 0.93 - (dishes.length - i) * 0.008, ease: 'none', scrollTrigger: { trigger: next, start: 'top bottom', end: 'top 20%', scrub: 0.4 } });
  });
  dishes.forEach(function (d) {
    gsap.from($('figure img', d), { scale: 1.3, ease: 'none', scrollTrigger: { trigger: d, start: 'top bottom', end: 'top 20%', scrub: 0.4 } });
  });

  /* terrace: the round badge spins with the scroll */
  gsap.to('.badge', { rotation: 360, ease: 'none', scrollTrigger: { trigger: '.terrace-photo', start: 'top bottom', end: 'bottom top', scrub: 0.6 } });
  gsap.from('.terrace-photo', { scale: 0.88, borderRadius: 90, ease: 'none', scrollTrigger: { trigger: '.terrace-photo', start: 'top bottom', end: 'top 25%', scrub: 0.6 } });
})();
