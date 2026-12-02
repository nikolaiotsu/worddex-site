/* WordDex — App Store screenshot carousel (hero).
   Native scroll-snap does the swiping; this script adds the centred
   "active" state, dots, arrows, keyboard and a gentle autoplay that
   stops for good once the visitor interacts. Without JS it is still a
   swipeable strip. */
(function () {
  var root = document.querySelector('[data-shots]');
  if (!root) return;

  var track = root.querySelector('.shots__track');
  var slides = Array.prototype.slice.call(root.querySelectorAll('.shots__slide'));
  var dotsWrap = root.querySelector('.shots__dots');
  var prev = root.querySelector('[data-shots-prev]');
  var next = root.querySelector('[data-shots-next]');
  if (!track || !slides.length) return;

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var active = -1;
  var timer = null;
  var userTookOver = false;
  var paused = false;
  var INTERVAL = 3800;

  // Dots
  var dots = slides.map(function (slide, i) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'shots__dot';
    b.setAttribute('aria-label', (root.getAttribute('data-dot-label') || 'Screenshot') + ' ' + (i + 1));
    b.addEventListener('click', function () { takeOver(); go(i); });
    dotsWrap && dotsWrap.appendChild(b);
    return b;
  });

  function centreOf(el) { return el.offsetLeft + el.offsetWidth / 2; }

  function go(i, instant) {
    i = (i + slides.length) % slides.length;
    var left = centreOf(slides[i]) - track.clientWidth / 2;
    track.scrollTo({ left: left, behavior: instant || reduceMotion ? 'auto' : 'smooth' });
    setActive(i);
  }

  function setActive(i) {
    if (i === active) return;
    active = i;
    slides.forEach(function (s, n) {
      var on = n === i;
      s.classList.toggle('is-active', on);
      s.setAttribute('aria-hidden', on ? 'false' : 'true');
      var img = s.querySelector('img');
      if (img && !on && img.loading === 'lazy' && Math.abs(n - i) === 1) img.loading = 'eager';
    });
    dots.forEach(function (d, n) { d.setAttribute('aria-current', n === i ? 'true' : 'false'); });
    root.setAttribute('data-tone', slides[i].getAttribute('data-tone') || '');
  }

  function nearest() {
    var mid = track.scrollLeft + track.clientWidth / 2;
    var best = 0, bestD = Infinity;
    slides.forEach(function (s, n) {
      var d = Math.abs(centreOf(s) - mid);
      if (d < bestD) { bestD = d; best = n; }
    });
    return best;
  }

  var raf = 0;
  track.addEventListener('scroll', function () {
    if (raf) return;
    raf = requestAnimationFrame(function () { raf = 0; setActive(nearest()); });
  }, { passive: true });

  function takeOver() { userTookOver = true; stop(); }
  function stop() { if (timer) { clearInterval(timer); timer = null; } }
  function start() {
    if (reduceMotion || userTookOver || paused || timer || document.hidden) return;
    timer = setInterval(function () { go(active + 1); }, INTERVAL);
  }

  prev && prev.addEventListener('click', function () { takeOver(); go(active - 1); });
  next && next.addEventListener('click', function () { takeOver(); go(active + 1); });

  ['pointerdown', 'wheel', 'touchstart'].forEach(function (ev) {
    track.addEventListener(ev, takeOver, { passive: true });
  });

  track.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') { e.preventDefault(); takeOver(); go(active + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); takeOver(); go(active - 1); }
  });

  root.addEventListener('mouseenter', function () { paused = true; stop(); });
  root.addEventListener('mouseleave', function () { paused = false; start(); });
  root.addEventListener('focusin', function () { paused = true; stop(); });
  root.addEventListener('focusout', function () { paused = false; start(); });
  document.addEventListener('visibilitychange', function () { document.hidden ? stop() : start(); });

  // Only autoplay while the carousel is on screen.
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) start(); else stop(); });
    }, { threshold: 0.4 }).observe(root);
  } else {
    start();
  }

  window.addEventListener('resize', function () { if (active >= 0) go(active, true); });

  root.classList.add('is-ready');
  go(0, true);
})();
