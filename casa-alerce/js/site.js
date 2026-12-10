(function () {
  'use strict';
  var Kit = window.Kit || {};
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* day / evening comparison: works with or without motion */
  var compare = $('.compare'), range = $('#compareRange');
  range.addEventListener('input', function () { compare.style.setProperty('--pos', range.value + '%'); });

  if (!Kit.on) return;

  /* hero: load sequence */
  gsap.from('.hero-copy > *', { y: 28, opacity: 0, duration: 0.9, ease: 'power3.out', stagger: 0.09, delay: 0.15 });
  gsap.from('.frame', { clipPath: 'inset(100% 0% 0% 0%)', duration: 1.3, ease: 'power4.out', delay: 0.1 });
  gsap.from('.frame > img', { scale: 1.35, duration: 1.8, ease: 'power3.out' });
  gsap.from('.agent img', { yPercent: 18, opacity: 0, duration: 1.1, ease: 'power3.out', delay: 0.6 });
  gsap.from('.agent-tag', { scale: 0.6, opacity: 0, duration: 0.6, ease: 'back.out(2)', delay: 1.3, transformOrigin: '0% 100%' });

  /* hero: the frame opens to the full screen, then the details appear */
  var root = document.documentElement;
  gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom bottom', scrub: 0.6 } })
    .to('.hero-copy', { opacity: 0, x: -80, duration: 0.25 }, 0)
    .to('.scroll-cue', { opacity: 0, duration: 0.1 }, 0)
    .to('.agent img', { xPercent: -130, duration: 0.4, ease: 'power1.in' }, 0)
    .to('.agent-tag', { opacity: 0, duration: 0.12 }, 0)
    .to(root, { '--ft': '0vh', '--fr': '0vw', '--fb': '0vh', '--fl': '0vw', '--frad': '0px', duration: 0.55, ease: 'power1.inOut' }, 0.05)
    .fromTo('.frame > img', { scale: 1.12 }, { scale: 1, duration: 0.6 }, 0)
    .to('.spots li', { autoAlpha: 1, y: 0, startAt: { y: 20 }, duration: 0.08, stagger: 0.08 }, 0.62);

  /* tour: photos drift inside their frames, the plan lights up the room you are in */
  var slide = Kit.hscroll.recorrido;
  var rooms = $$('.plan .room[data-plan]'), planName = $('#planName');
  var names = { living: 'Living', cocina: 'Cocina', dormitorio: 'Dormitorio', terraza: 'Terraza' };
  function here(id) {
    rooms.forEach(function (r) { r.classList.toggle('is-here', r.dataset.plan === id); });
    planName.textContent = names[id];
  }
  here('living');
  $$('.tour .panel[data-room]').forEach(function (p) {
    gsap.fromTo($('img', p), { xPercent: 0 }, { xPercent: -18, ease: 'none', scrollTrigger: { containerAnimation: slide, trigger: p, start: 'left right', end: 'right left', scrub: true } });
    gsap.from($('.panel-text', p), { y: 36, opacity: 0, duration: 0.7, ease: 'power3.out', scrollTrigger: { containerAnimation: slide, trigger: p, start: 'left 78%' } });
    ScrollTrigger.create({ containerAnimation: slide, trigger: p, start: 'left 55%', end: 'right 55%', onToggle: function (self) { if (self.isActive) here(p.dataset.room); } });
  });
  gsap.from('.plan', { y: 60, opacity: 0, duration: 0.8, ease: 'power3.out', scrollTrigger: { trigger: '.tour', start: 'top 30%' } });

  /* comparison: sweeps once as it arrives, so people see it moves */
  var sweep = { v: 50 };
  gsap.fromTo(sweep, { v: 88 }, {
    v: 50, duration: 1.6, ease: 'power3.inOut', scrollTrigger: { trigger: compare, start: 'top 65%', once: true },
    onUpdate: function () { range.value = sweep.v; compare.style.setProperty('--pos', sweep.v + '%'); }
  });
  gsap.from(compare, { scale: 0.9, borderRadius: 60, ease: 'none', scrollTrigger: { trigger: compare, start: 'top bottom', end: 'top 30%', scrub: 0.6 } });

  gsap.from('.agent-card', { y: 80, opacity: 0, duration: 1, ease: 'power3.out', clearProps: 'transform', scrollTrigger: { trigger: '.agent-card', start: 'top 88%' } });
})();
