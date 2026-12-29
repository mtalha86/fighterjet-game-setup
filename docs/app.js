/* Fighter Jet: Monster Strike landing page - small progressive enhancements. The page works without this file. */
(function () {
  'use strict';
  var root = document.documentElement;
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Release details from <html data-version data-size>
  var version = (root.getAttribute('data-version') || '').trim();
  var size = (root.getAttribute('data-size') || '').trim();
  if (version) document.querySelectorAll('.js-version').forEach(function (el) { el.textContent = 'Version ' + version; });
  if (size) document.querySelectorAll('.js-size').forEach(function (el) { el.textContent = size; });

  // Top bar turns solid after the hero starts to scroll away
  var top = document.querySelector('.top');
  function onScroll() { top.classList.toggle('solid', window.scrollY > 40); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Reveal on scroll
  var items = document.querySelectorAll('.reveal');
  if (calm || !('IntersectionObserver' in window)) {
    items.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    items.forEach(function (el) { io.observe(el); });
  }

  // Two-worlds split
  var split = document.getElementById('split');
  if (split) {
    var range = split.querySelector('.split-range');
    var touched = false;
    var set = function (v) { split.style.setProperty('--pos', v + '%'); };
    range.addEventListener('input', function () { touched = true; set(range.value); });
    if (!calm && 'IntersectionObserver' in window) {
      var once = new IntersectionObserver(function (entries) {
        if (!entries[0].isIntersecting) return;
        once.disconnect();
        var t0 = null;
        var step = function (t) {
          if (touched) return;
          if (t0 === null) t0 = t;
          var p = Math.min(1, (t - t0) / 2600);
          var v = 50 + 24 * Math.sin(p * Math.PI * 2) * (1 - p * 0.35);
          if (p >= 1) v = 50;
          range.value = v; set(v);
          if (p < 1) requestAnimationFrame(step);
        };
        setTimeout(function () { requestAnimationFrame(step); }, 500);
      }, { threshold: 0.6 });
      once.observe(split);
    }
  }

  // Gallery lightbox
  var box = document.getElementById('lightbox');
  var links = Array.prototype.slice.call(document.querySelectorAll('#shots a'));
  if (box && box.showModal && links.length) {
    var img = document.getElementById('lb-img');
    var cap = document.getElementById('lb-cap');
    var at = 0;
    var show = function (i) {
      at = (i + links.length) % links.length;
      var a = links[at];
      img.src = a.getAttribute('href');
      img.alt = a.querySelector('img').alt;
      cap.textContent = a.getAttribute('data-cap') + '  ' + (at + 1) + ' / ' + links.length;
    };
    links.forEach(function (a, i) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        show(i);
        box.showModal();
      });
    });
    box.querySelector('.lb-close').addEventListener('click', function () { box.close(); });
    box.querySelector('.lb-prev').addEventListener('click', function () { show(at - 1); });
    box.querySelector('.lb-next').addEventListener('click', function () { show(at + 1); });
    box.addEventListener('click', function (e) { if (e.target === box || e.target.tagName === 'FIGURE') box.close(); });
    box.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') show(at - 1);
      if (e.key === 'ArrowRight') show(at + 1);
    });
    box.addEventListener('close', function () { links[at].focus(); });
  }
})();
