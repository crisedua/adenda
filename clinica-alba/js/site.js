(function () {
  'use strict';
  var Kit = window.Kit || {};
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* treatments: one photo open at a time (hover on desktop, tap or keyboard anywhere) */
  var treats = $$('.treat');
  function open(t) {
    treats.forEach(function (x) { var on = x === t; x.classList.toggle('is-open', on); x.setAttribute('aria-expanded', String(on)); });
  }
  treats.forEach(function (t) {
    t.addEventListener('click', function () { open(t); });
    t.addEventListener('focus', function () { open(t); });
    if (fine) t.addEventListener('pointerenter', function () { open(t); });
  });

  /* booking: day and hour chips update the button. Nothing is sent anywhere. */
  var en = document.documentElement.lang === 'en';
  var days = { lunes: 'Monday', martes: 'Tuesday', 'miércoles': 'Wednesday', jueves: 'Thursday', viernes: 'Friday' };
  var dayName = function () { return en ? days[pick.day] : pick.day; };
  var pick = { day: 'lunes', hour: '10:30' };
  var btn = $('#bookBtn'), note = $('#bookNote');
  $$('.chips').forEach(function (group) {
    $$('button', group).forEach(function (b) {
      b.addEventListener('click', function () {
        $$('button', group).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        pick[group.dataset.pick] = b.dataset.v;
        btn.textContent = (en ? 'Book ' : 'Reservar ') + dayName() + ', ' + pick.hour;
        note.textContent = 'Av. Providencia 1650, ' + (en ? '4th floor' : 'piso 4') + ' · +56 2 5555 0136';
      });
    });
  });
  btn.addEventListener('click', function () {
    note.textContent = en
      ? 'You picked ' + dayName() + ' at ' + pick.hour + '. This is a demo: on the real site, the booking is confirmed here.'
      : 'Elegiste el ' + pick.day + ' a las ' + pick.hour + '. Esto es una demostración: en el sitio real, aquí se confirma la reserva.';
  });

  if (!Kit.on) return;

  /* hero: load sequence */
  gsap.from('.hero-copy > *', { y: 28, opacity: 0, duration: 0.9, ease: 'power3.out', stagger: 0.08, delay: 0.1 });
  gsap.from('.arch', { clipPath: 'inset(100% 0% 0% 0% round 999px 999px 36px 36px)', duration: 1.3, ease: 'power4.out', delay: 0.15 });
  gsap.from('.arch img', { yPercent: 14, duration: 1.5, ease: 'power3.out', delay: 0.2 });
  gsap.from('.float', { scale: 0.5, opacity: 0, duration: 0.7, ease: 'back.out(2)', stagger: 0.18, delay: 1 });
  gsap.from('.orbit', { scale: 0, duration: 0.8, ease: 'back.out(1.8)', delay: 0.8 });
  gsap.to('.orbit text', { rotation: 360, svgOrigin: '100 100', duration: 18, ease: 'none', repeat: -1 });

  /* hero: gentle depth as you scroll away */
  var heroST = { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 0.6 };
  gsap.to('.arch img', { yPercent: -5, scale: 1.06, ease: 'none', scrollTrigger: heroST });
  gsap.to('.arch-wrap', { yPercent: 10, ease: 'none', scrollTrigger: heroST });
  gsap.to('.hero-copy', { yPercent: -12, opacity: 0.2, ease: 'none', scrollTrigger: heroST });

  /* treatments: rise in */
  gsap.from('.treat', { y: 80, opacity: 0, duration: 0.9, ease: 'power3.out', stagger: 0.1, clearProps: 'transform,opacity', scrollTrigger: { trigger: '.treats', start: 'top 82%' } });

  /* first visit: the line draws itself and each minute wakes up as it is reached */
  var steps = $$('.step');
  steps.forEach(function (s) { s.classList.add('is-wait'); });
  gsap.fromTo('.line i', { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '.steps', start: 'top 62%', end: 'bottom 62%', scrub: 0.4 } });
  steps.forEach(function (s) {
    ScrollTrigger.create({ trigger: s, start: 'top 62%', onEnter: function () { s.classList.remove('is-wait'); }, onLeaveBack: function () { s.classList.add('is-wait'); } });
  });

  /* booking card */
  gsap.from('.book-card', { y: 90, scale: 0.94, opacity: 0, duration: 1.1, ease: 'power3.out', clearProps: 'transform', scrollTrigger: { trigger: '.book-card', start: 'top 85%' } });
})();
