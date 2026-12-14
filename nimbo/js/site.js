(function () {
  'use strict';
  /* the morning: works with or without motion */
  (function () {
    var q = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
    var hours = q('.hour'), moments = q('.moment');
    hours.forEach(function (h) {
      h.addEventListener('click', function () {
        hours.forEach(function (o) { var on = o === h; o.classList.toggle('is-on', on); o.setAttribute('aria-pressed', on); });
        moments.forEach(function (m) { m.classList.toggle('is-on', m.dataset.hour === h.dataset.hour); });
      });
    });
  })();

  if (!window.gsap || !window.ScrollTrigger) return; // page stays fully readable without motion

  gsap.registerPlugin(ScrollTrigger);
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- smooth scrolling ---------- */
  var lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new Lenis({ lerp: 0.1 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
  }
  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var target = $(a.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      if (a.getAttribute('href') === '#top') { if (lenis) lenis.scrollTo(0, { duration: 1.2 }); else window.scrollTo(0, 0); return; }
      if (lenis) lenis.scrollTo(target, { duration: 1.6 });
      else target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
    });
  });

  /* ---------- light picker (works with or without motion) ---------- */
  var en = document.documentElement.lang === 'en';
  var scene = $('.scene');
  var notes = {
    first: en ? "Pink volcanoes and long blue shadows. It's the coldest slot and the one photographers ask for." : 'Volcanes rosados y sombras largas y azules. Es el horario más frío y el que piden los fotógrafos.',
    gold: en ? "The sun comes up over Licancabur and the whole valley turns honey-colored. It's the slot people ask for most." : 'El sol asoma sobre el Licancabur y todo el valle se pone color miel. Es la hora que más nos piden.',
    clear: en ? 'Warm hands, a sharp horizon and the salt flat in view, sixty kilometers away.' : 'Manos tibias, horizonte nítido y el salar a la vista, a sesenta kilómetros.'
  };
  $$('.light-picker button').forEach(function (btn) {
    btn.addEventListener('click', function () {
      $$('.light-picker button').forEach(function (b) { b.setAttribute('aria-pressed', String(b === btn)); });
      scene.setAttribute('data-light', btn.dataset.set);
      $('#lightNote').textContent = notes[btn.dataset.set];
    });
  });

  /* ---------- altimeter: page progress as metres climbed ---------- */
  var altValue = $('#altValue'), altMark = $('.alt-mark'), altRule = $('.alt-rule');
  ScrollTrigger.create({
    start: 0, end: 'max',
    onUpdate: function (self) {
      var m = Math.round(self.progress * 1200);
      altValue.textContent = ('000' + m).slice(-4);
      altMark.style.transform = 'translateY(' + (-self.progress * (altRule.offsetHeight - 3)) + 'px)';
    }
  });

  if (reduce) return;

  /* ---------- hero: load sequence ---------- */
  gsap.from('.l-word span', { yPercent: 60, opacity: 0, duration: 1.2, ease: 'power4.out', stagger: 0.07, delay: 0.1 });
  gsap.from('.l-person img', { yPercent: 12, opacity: 0, duration: 1.4, ease: 'power3.out', delay: 0.35 });
  gsap.from('.l-clouds > .in', { yPercent: 30, duration: 1.8, ease: 'power3.out' });
  gsap.from('.hero-copy > *', { y: 26, opacity: 0, duration: 0.9, ease: 'power3.out', stagger: 0.09, delay: 0.7 });
  gsap.from('.chips li', { x: 30, opacity: 0, duration: 0.7, ease: 'power3.out', stagger: 0.1, delay: 1.1 });

  /* ---------- hero: climb through the clouds on scroll ---------- */
  gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom bottom', scrub: 0.6 }
  })
    .to('.l-sky', { yPercent: 5, scale: 1.08 }, 0)
    .to('.l-far', { yPercent: -38 }, 0)
    .to('.l-word', { yPercent: -16, scale: 1.3 }, 0)
    .to('.l-mid', { yPercent: -75 }, 0)
    .to('.l-person', { yPercent: 9, scale: 1.1, transformOrigin: '80% 100%' }, 0)
    .to('.l-clouds', { scale: 3.6, transformOrigin: '50% 100%' }, 0)
    .to('.hero-copy, .chips, .scroll-cue', { opacity: 0, y: -50, duration: 0.3 }, 0)
    .to('.hero-white', { opacity: 1, duration: 0.34 }, 0.6);

  /* ---------- hero: pointer parallax, deeper layers move more ---------- */
  if (finePointer) {
    var stage = $('.hero-stage');
    var movers = $$('.hero-stage .layer > .in').map(function (el) {
      var d = parseFloat(el.parentNode.dataset.depth);
      return { d: d, x: gsap.quickTo(el, 'x', { duration: 0.9, ease: 'power3.out' }), y: gsap.quickTo(el, 'y', { duration: 0.9, ease: 'power3.out' }) };
    });
    stage.addEventListener('pointermove', function (e) {
      var r = stage.getBoundingClientRect();
      var nx = (e.clientX - r.left) / r.width - 0.5, ny = (e.clientY - r.top) / r.height - 0.5;
      movers.forEach(function (m) { m.x(-nx * m.d * 46); m.y(-ny * m.d * 26); });
    });
  }

  /* ---------- statement: words light up ---------- */
  var reveal = $('.reveal');
  (function split(node) {
    Array.prototype.slice.call(node.childNodes).forEach(function (n) {
      if (n.nodeType === 3) {
        var frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(function (part) {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
          var s = document.createElement('span'); s.className = 'w'; s.textContent = part; frag.appendChild(s);
        });
        node.replaceChild(frag, n);
      } else if (n.nodeType === 1) split(n);
    });
  })(reveal);
  gsap.from('.reveal .w', {
    opacity: 0.14, y: 8, stagger: 0.08, ease: 'none',
    scrollTrigger: { trigger: reveal, start: 'top 82%', end: 'bottom 45%', scrub: 0.5 }
  });

  $$('[data-count]').forEach(function (el) {
    var end = +el.dataset.count, o = { v: 0 };
    gsap.to(o, {
      v: end, duration: 1.8, ease: 'power2.out',
      scrollTrigger: { trigger: el, start: 'top 88%', once: true },
      onStart: function () { el.textContent = '0'; },
      onUpdate: function () { el.textContent = Math.round(o.v).toLocaleString(document.documentElement.lang === 'en' ? 'en-US' : 'de-DE'); }
    });
  });
  gsap.from('.stats > div', { y: 40, opacity: 0, duration: 0.9, ease: 'power3.out', stagger: 0.12, scrollTrigger: { trigger: '.stats', start: 'top 88%' } });

  /* ---------- marquee: speed and direction follow the scroll ---------- */
  var track = $('.marquee-track');
  var loop = gsap.to(track, { xPercent: -50, duration: 22, ease: 'none', repeat: -1 });
  ScrollTrigger.create({
    start: 0, end: 'max',
    onUpdate: function (self) {
      var dir = self.direction >= 0 ? 1 : -1;
      loop.timeScale(dir * gsap.utils.clamp(1, 9, 1 + Math.abs(self.getVelocity()) / 260));
      gsap.to(loop, { timeScale: dir, duration: 0.9, ease: 'power2.out', overwrite: true });
    }
  });

  /* ---------- the morning: pick an hour, that moment comes forward ---------- */
  gsap.from('.morning-side > *', { y: 40, opacity: 0, duration: 0.8, ease: 'power3.out', stagger: 0.08, scrollTrigger: { trigger: '.morning', start: 'top 72%' } });
  gsap.from('.moments', { y: 80, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: '.morning', start: 'top 72%' } });

  /* ---------- the light: type passes behind and in front of her ---------- */
  var lightST = { trigger: '.scene', start: 'top bottom', end: 'bottom top', scrub: 0.6 };
  gsap.fromTo('.s-back span', { xPercent: 0 }, { xPercent: -28, ease: 'none', scrollTrigger: lightST });
  gsap.fromTo('.s-front span', { xPercent: -32 }, { xPercent: 0, ease: 'none', scrollTrigger: lightST });
  gsap.fromTo('.s-person', { yPercent: 10 }, { yPercent: -3, ease: 'none', scrollTrigger: lightST });
  gsap.fromTo('.s-clouds', { yPercent: 22 }, { yPercent: -6, ease: 'none', scrollTrigger: lightST });
  gsap.from('.scene-inner', { scale: 0.86, borderRadius: 80, ease: 'none', scrollTrigger: { trigger: '.scene', start: 'top bottom', end: 'top 25%', scrub: 0.6 } });

  if (finePointer) {
    var inner = $('.scene-inner');
    var rx = gsap.quickTo(inner, 'rotationX', { duration: 0.8, ease: 'power3.out' });
    var ry = gsap.quickTo(inner, 'rotationY', { duration: 0.8, ease: 'power3.out' });
    var depth = [['.s-sun', 14], ['.s-back', 10], ['.s-balloon', 26], ['.s-person', -22], ['.s-front', -44], ['.s-clouds', -60]].map(function (d) {
      var el = $(d[0], inner);
      return { k: d[1], x: gsap.quickTo(el, 'x', { duration: 0.9, ease: 'power3.out' }), y: gsap.quickTo(el, 'y', { duration: 0.9, ease: 'power3.out' }) };
    });
    scene.addEventListener('pointermove', function (e) {
      var r = scene.getBoundingClientRect();
      var nx = (e.clientX - r.left) / r.width - 0.5, ny = (e.clientY - r.top) / r.height - 0.5;
      rx(-ny * 7); ry(nx * 9);
      depth.forEach(function (d) { d.x(nx * d.k); d.y(ny * d.k * 0.6); });
    });
    scene.addEventListener('pointerleave', function () {
      rx(0); ry(0); depth.forEach(function (d) { d.x(0); d.y(0); });
    });
  }

  /* ---------- section heads ---------- */
  $$('.section-head').forEach(function (h) {
    gsap.from(h.children, { y: 36, opacity: 0, duration: 0.9, ease: 'power3.out', stagger: 0.1, scrollTrigger: { trigger: h, start: 'top 85%' } });
  });

  /* ---------- flights: cards rise, then tilt under the pointer ---------- */
  gsap.from('.card', { y: 90, opacity: 0, duration: 1, ease: 'power3.out', stagger: 0.14, clearProps: 'transform', scrollTrigger: { trigger: '.cards', start: 'top 82%' } });
  if (finePointer) {
    $$('.card').forEach(function (card) {
      card.addEventListener('pointermove', function (e) {
        var r = card.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        card.classList.add('is-tilting');
        card.style.setProperty('--rx', ((0.5 - py) * 14).toFixed(2) + 'deg');
        card.style.setProperty('--ry', ((px - 0.5) * 16).toFixed(2) + 'deg');
        card.style.setProperty('--gx', (px * 100).toFixed(1) + '%');
        card.style.setProperty('--gy', (py * 100).toFixed(1) + '%');
      });
      card.addEventListener('pointerleave', function () {
        card.classList.remove('is-tilting');
        card.style.setProperty('--rx', '0deg'); card.style.setProperty('--ry', '0deg');
      });
    });
  }

  /* ---------- book: balloons drift up at three depths, magnetic button ---------- */
  var bookST = { trigger: '.book', start: 'top bottom', end: 'bottom bottom', scrub: 0.8 };
  gsap.fromTo('.b1', { yPercent: 70, rotation: -4 }, { yPercent: -8, rotation: 3, ease: 'none', scrollTrigger: bookST });
  gsap.fromTo('.b2', { yPercent: 260 }, { yPercent: 0, ease: 'none', scrollTrigger: bookST });
  gsap.fromTo('.b3', { yPercent: 420 }, { yPercent: 0, ease: 'none', scrollTrigger: bookST });
  gsap.from('.book-copy > *', { y: 60, opacity: 0, duration: 1, ease: 'power3.out', stagger: 0.12, scrollTrigger: { trigger: '.book-copy', start: 'top 70%' } });

  if (finePointer) {
    var mag = $('.magnetic'), label = $('span', mag);
    var mx = gsap.quickTo(mag, 'x', { duration: 0.5, ease: 'power3.out' }), my = gsap.quickTo(mag, 'y', { duration: 0.5, ease: 'power3.out' });
    var lx = gsap.quickTo(label, 'x', { duration: 0.5, ease: 'power3.out' }), ly = gsap.quickTo(label, 'y', { duration: 0.5, ease: 'power3.out' });
    $('.book').addEventListener('pointermove', function (e) {
      var r = mag.getBoundingClientRect();
      var dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      var near = Math.hypot(dx, dy) < 190;
      mx(near ? dx * 0.35 : 0); my(near ? dy * 0.35 : 0); lx(near ? dx * 0.15 : 0); ly(near ? dy * 0.15 : 0);
    });
  }

  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
})();
