(function () {
  'use strict';
  var d = document, root = d.documentElement;
  root.classList.add('js');

  var year = d.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* mobile menu */
  var burger = d.querySelector('.burger'), menu = d.getElementById('menu');
  function setMenu(open) {
    menu.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  burger.addEventListener('click', function () { setMenu(!menu.classList.contains('open')); });
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });

  /* reveal on scroll */
  var items = d.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }

  /* active nav link */
  var links = {}; d.querySelectorAll('.links a[href^="#"]').forEach(function (a) { links[a.getAttribute('href').slice(1)] = a; });
  if ('IntersectionObserver' in window) {
    var so = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting && links[en.target.id]) {
          Object.keys(links).forEach(function (k) { links[k].removeAttribute('aria-current'); });
          links[en.target.id].setAttribute('aria-current', 'true');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    d.querySelectorAll('main section[id]').forEach(function (s) { so.observe(s); });
  }

  /* YouTube: load the real player only when tapped */
  d.querySelectorAll('.yt').forEach(function (box) {
    var btn = box.querySelector('.yt-btn'), img = btn && btn.querySelector('img');
    if (img) img.addEventListener('error', function () { img.style.display = 'none'; });
    if (!btn) return;
    btn.addEventListener('click', function () {
      var f = d.createElement('iframe');
      f.src = 'https://www.youtube-nocookie.com/embed/' + box.dataset.id + '?autoplay=1&rel=0&playsinline=1';
      f.title = box.dataset.title || 'YouTube video';
      f.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
      f.allowFullscreen = true;
      box.replaceChild(f, btn);
    });
  });

  /* count-up on the headline price, once, when it scrolls into view */
  var amt = d.getElementById('amt');
  if (amt) {
    var to = parseInt(amt.dataset.to, 10) || 0;
    if (reduceMotion || !('IntersectionObserver' in window)) {
      amt.textContent = '\u20B9' + to;
    } else {
      var counted = false;
      var ao = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting && !counted) {
            counted = true; ao.unobserve(en.target);
            var start = null, dur = 900;
            function step(ts) {
              if (!start) start = ts;
              var p = Math.min((ts - start) / dur, 1);
              var eased = 1 - Math.pow(1 - p, 3);
              amt.textContent = '\u20B9' + Math.round(eased * to);
              if (p < 1) requestAnimationFrame(step);
            }
            requestAnimationFrame(step);
          }
        });
      }, { threshold: 0.6 });
      ao.observe(amt);
    }
  }

  /* 3D tilt-on-hover for cards — CSS-only transform, no library.
     Skipped on touch/coarse pointers, where hover doesn't apply anyway. */
  if (!reduceMotion && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    d.querySelectorAll('.svc a, .work, .channel').forEach(function (card) {
      card.classList.add('tilt');
      card.addEventListener('pointermove', function (e) {
        var r = card.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - 0.5;
        var py = (e.clientY - r.top) / r.height - 0.5;
        card.style.setProperty('--rx', (-py * 10).toFixed(2) + 'deg');
        card.style.setProperty('--ry', (px * 12).toFixed(2) + 'deg');
      });
      card.addEventListener('pointerleave', function () {
        card.style.setProperty('--rx', '0deg'); card.style.setProperty('--ry', '0deg');
      });
    });
  }

  /* subtle scroll parallax on the hero glows — depth cue, not a library */
  if (!reduceMotion) {
    var glows = d.querySelectorAll('.glow');
    if (glows.length) {
      var ticking = false;
      window.addEventListener('scroll', function () {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(function () {
          var y = window.scrollY;
          glows.forEach(function (g, i) { g.style.transform = 'translateY(' + (y * (0.08 + i * 0.05)) + 'px)'; });
          ticking = false;
        });
      }, { passive: true });
    }
  }

  /* inquiry form -> WhatsApp message */
  var form = d.getElementById('inquiry');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = d.getElementById('f-name'), type = d.getElementById('f-type'), text = d.getElementById('f-text'), hint = d.getElementById('f-hint');
      if (!name.value.trim()) {
        name.setAttribute('aria-invalid', 'true'); hint.textContent = 'Please enter your name.'; hint.className = 'hint err'; name.focus(); return;
      }
      name.removeAttribute('aria-invalid'); hint.className = 'hint'; hint.textContent = 'Opening WhatsApp...';
      var need = {'Instagram Reel':'an Instagram Reel edited','YouTube Short':'a YouTube Short edited','Anime edit':'an anime edit','Gaming edit':'a gaming edit','Cinematic edit':'a cinematic edit'}[type.value] || 'a video edited';
      var msg = 'Hi Priyanshu, I\'m ' + name.value.trim() + '. I need ' + need + '.' + (text.value.trim() ? '\n\nDetails: ' + text.value.trim() : '');
      var url = 'https://wa.me/919817357347?text=' + encodeURIComponent(msg);
      var w = window.open(url, '_blank', 'noopener');
      if (!w) window.location.href = url;
    });
  }
})();
