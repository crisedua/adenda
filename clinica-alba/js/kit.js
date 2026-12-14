/* Shared motion kit: smooth scroll, pointer depth, word reveal, counters, rises, tilt, magnetic, marquee, sideways track.
   Everything is opt-in through classes and data attributes; without it the page stays fully readable. */
(function () {
  'use strict';
  var Kit = window.Kit = { on: false };
  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);

  var reduce = Kit.reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = Kit.fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var $ = Kit.$ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = Kit.$$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  var lenis = null;
  if (!reduce && window.Lenis) {
    lenis = Kit.lenis = new Lenis({ lerp: 0.1 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
  }
  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var target = $(a.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      /* #top is the fixed header, which has no place in the page to scroll to: go to the very top */
      if (a.getAttribute('href') === '#top') {
        if (lenis) lenis.scrollTo(0, { duration: 1.2 });
        else window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
        return;
      }
      if (lenis) lenis.scrollTo(target, { duration: 1.6 });
      else target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
    });
  });

  if (reduce) return;
  Kit.on = true;

  /* pointer depth: [data-stage] holds [data-depth] layers; deeper numbers move more */
  if (fine) {
    $$('[data-stage]').forEach(function (stage) {
      var amp = parseFloat(stage.dataset.stage) || 40;
      var layers = $$('[data-depth]', stage).map(function (el) {
        return { d: parseFloat(el.dataset.depth), x: gsap.quickTo(el, 'x', { duration: 0.9, ease: 'power3.out' }), y: gsap.quickTo(el, 'y', { duration: 0.9, ease: 'power3.out' }) };
      });
      stage.addEventListener('pointermove', function (e) {
        var r = stage.getBoundingClientRect();
        var nx = (e.clientX - r.left) / r.width - 0.5, ny = (e.clientY - r.top) / r.height - 0.5;
        layers.forEach(function (l) { l.x(-nx * l.d * amp); l.y(-ny * l.d * amp * 0.6); });
      });
      stage.addEventListener('pointerleave', function () { layers.forEach(function (l) { l.x(0); l.y(0); }); });
    });
  }

  /* .reveal: words light up as the paragraph crosses the screen */
  $$('.reveal').forEach(function (el) {
    (function split(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            var s = document.createElement('span'); s.className = 'w'; s.style.display = 'inline-block'; s.textContent = part; frag.appendChild(s);
          });
          node.replaceChild(frag, n);
        } else if (n.nodeType === 1) split(n);
      });
    })(el);
    gsap.from($$('.w', el), { opacity: 0.14, y: 8, stagger: 0.08, ease: 'none', scrollTrigger: { trigger: el, start: 'top 82%', end: 'bottom 45%', scrub: 0.5 } });
  });

  /* [data-count]: numbers run up once */
  $$('[data-count]').forEach(function (el) {
    var end = +el.dataset.count, o = { v: 0 };
    gsap.to(o, {
      v: end, duration: 1.8, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 90%', once: true },
      onStart: function () { el.textContent = '0'; },
      onUpdate: function () { el.textContent = Math.round(o.v).toLocaleString(document.documentElement.lang === 'en' ? 'en-US' : 'de-DE'); }
    });
  });

  /* [data-rise]: children rise in, one after another */
  $$('[data-rise]').forEach(function (el) {
    gsap.from(el.children, { y: 44, opacity: 0, duration: 0.9, ease: 'power3.out', stagger: 0.1, clearProps: 'transform,opacity', scrollTrigger: { trigger: el, start: 'top 86%' } });
  });

  /* [data-speed]: drifts against the scroll; 1 is a gentle drift, negative goes the other way */
  $$('[data-speed]').forEach(function (el) {
    var s = parseFloat(el.dataset.speed);
    gsap.fromTo(el, { yPercent: s * 14 }, { yPercent: -s * 14, ease: 'none', scrollTrigger: { trigger: el.closest('[data-speed-box]') || el.parentNode, start: 'top bottom', end: 'bottom top', scrub: 0.5 } });
  });

  if (fine) {
    /* .tilt: card leans toward the pointer and catches a glare (--rx --ry --gx --gy) */
    $$('.tilt').forEach(function (card) {
      card.addEventListener('pointermove', function (e) {
        var r = card.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        card.classList.add('is-tilting');
        card.style.setProperty('--rx', ((0.5 - py) * 13).toFixed(2) + 'deg');
        card.style.setProperty('--ry', ((px - 0.5) * 15).toFixed(2) + 'deg');
        card.style.setProperty('--gx', (px * 100).toFixed(1) + '%');
        card.style.setProperty('--gy', (py * 100).toFixed(1) + '%');
      });
      card.addEventListener('pointerleave', function () {
        card.classList.remove('is-tilting');
        card.style.setProperty('--rx', '0deg'); card.style.setProperty('--ry', '0deg');
      });
    });

    /* .magnetic: pulled toward the pointer when it comes near */
    $$('.magnetic').forEach(function (mag) {
      var mx = gsap.quickTo(mag, 'x', { duration: 0.5, ease: 'power3.out' }), my = gsap.quickTo(mag, 'y', { duration: 0.5, ease: 'power3.out' });
      (mag.closest('section') || document.body).addEventListener('pointermove', function (e) {
        var r = mag.getBoundingClientRect();
        var dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
        var near = Math.hypot(dx, dy) < 180;
        mx(near ? dx * 0.35 : 0); my(near ? dy * 0.35 : 0);
      });
    });
  }

  /* .marquee-track: loops, and speeds up or reverses with the scroll */
  $$('.marquee-track').forEach(function (track) {
    var loop = gsap.to(track, { xPercent: -50, duration: +track.dataset.duration || 24, ease: 'none', repeat: -1 });
    ScrollTrigger.create({
      start: 0, end: 'max',
      onUpdate: function (self) {
        var dir = self.direction >= 0 ? 1 : -1;
        loop.timeScale(dir * gsap.utils.clamp(1, 9, 1 + Math.abs(self.getVelocity()) / 260));
        gsap.to(loop, { timeScale: dir, duration: 0.9, ease: 'power2.out', overwrite: true });
      }
    });
  });

  /* [data-hscroll]: tall section, sticky stage, .h-track slides sideways. Kit.hscroll[id] is the tween for containerAnimation. */
  Kit.hscroll = {};
  $$('[data-hscroll]').forEach(function (sec) {
    var track = $('.h-track', sec);
    var tween = gsap.to(track, {
      x: function () { return -Math.max(0, track.scrollWidth - window.innerWidth); }, ease: 'none',
      scrollTrigger: { trigger: sec, start: 'top top', end: 'bottom bottom', scrub: 0.5, invalidateOnRefresh: true }
    });
    Kit.hscroll[sec.id] = tween;
    var bar = $('.h-bar i', sec);
    if (bar) gsap.to(bar, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: sec, start: 'top top', end: 'bottom bottom', scrub: 0.3 } });
  });

  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
})();
