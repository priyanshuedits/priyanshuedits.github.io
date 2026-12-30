(function () {
  'use strict';
  var d = document, root = d.documentElement;
  root.classList.add('js');

  var year = d.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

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

  /* one sample video at a time */
  d.addEventListener('play', function (e) {
    d.querySelectorAll('video').forEach(function (v) { if (v !== e.target) v.pause(); });
  }, true);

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

/* ===== 3D + motion upgrade ===== */
(function () {
  'use strict';
  var d = document, reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* split hero name into letters (accessible copy kept) */
  var name = d.querySelector('.h1-name');
  if (name && !reduce) {
    var txt = name.textContent.trim();
    name.innerHTML = '<span class="sr">' + txt + '</span><span aria-hidden="true">' +
      txt.split('').map(function (c, i) { return '<span class="ch" style="--i:' + i + '">' + c + '</span>'; }).join('') + '</span>';
  }

  /* scroll progress + light parallax */
  var bar = d.querySelector('.progress'), par = d.querySelectorAll('[data-par]'), ticking = false;
  function onScroll() {
    var y = window.scrollY, max = d.documentElement.scrollHeight - window.innerHeight;
    if (bar) bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(y / max, 1) : 0) + ')';
    if (!reduce) par.forEach(function (el) { el.style.transform = 'translate3d(0,' + (y * parseFloat(el.dataset.par)).toFixed(1) + 'px,0)'; });
    ticking = false;
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* pause the 3D ring when off-screen or tab hidden */
  var rw = d.querySelector('.ring-wrap');
  if (rw && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (e) { rw.classList.toggle('paused', !e[0].isIntersecting); }).observe(rw);
  }
  d.addEventListener('visibilitychange', function () { if (rw) rw.classList.toggle('paused', d.hidden); });

  /* phones: finger drag tilts the ring, like the mouse on PC */
  var th = d.querySelector('.hero'), tr = d.querySelector('.ring-tilt');
  if (th && tr && !fine && !reduce) {
    th.addEventListener('touchmove', function (e) {
      var r = th.getBoundingClientRect(), t = e.touches[0];
      tr.style.setProperty('--ry', (((t.clientX - r.left) / r.width - .5) * 40) + 'deg');
      tr.style.setProperty('--rx', ((.5 - (t.clientY - r.top) / r.height) * 14) + 'deg');
    }, { passive: true });
    th.addEventListener('touchend', function () { tr.style.setProperty('--ry', '0deg'); tr.style.setProperty('--rx', '0deg'); });
  }

  if (!fine || reduce) return;

  /* hero: cursor spotlight + ring parallax tilt */
  var hero = d.querySelector('.hero'), spot = d.querySelector('.spot'), tilt = d.querySelector('.ring-tilt');
  if (hero) hero.addEventListener('pointermove', function (e) {
    var r = hero.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    if (spot) { spot.style.setProperty('--mx', (x * 100) + '%'); spot.style.setProperty('--my', (y * 100) + '%'); }
    if (tilt) { tilt.style.setProperty('--ry', ((x - .5) * 22) + 'deg'); tilt.style.setProperty('--rx', ((.5 - y) * 12) + 'deg'); }
  });
  if (hero) hero.addEventListener('pointerleave', function () { if (tilt) { tilt.style.setProperty('--ry', '0deg'); tilt.style.setProperty('--rx', '0deg'); } });

  /* 3D tilt + glare on cards */
  d.querySelectorAll('.tilt').forEach(function (el) {
    el.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      var r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      el.classList.add('hot');
      el.style.setProperty('--gx', (x * 100) + '%'); el.style.setProperty('--gy', (y * 100) + '%');
      el.style.transform = 'perspective(900px) rotateX(' + ((.5 - y) * 9) + 'deg) rotateY(' + ((x - .5) * 11) + 'deg) translateZ(6px)';
    });
    el.addEventListener('pointerleave', function () { el.classList.remove('hot'); el.style.transform = ''; });
  });

  /* magnetic buttons */
  d.querySelectorAll('.hero .btn, .contact .btn').forEach(function (b) {
    b.addEventListener('pointermove', function (e) {
      var r = b.getBoundingClientRect();
      b.style.transform = 'translate(' + ((e.clientX - r.left - r.width / 2) * .14) + 'px,' + ((e.clientY - r.top - r.height / 2) * .22) + 'px)';
    });
    b.addEventListener('pointerleave', function () { b.style.transform = ''; });
  });
})();

/* price calculator */
(function () {
  var sel = document.getElementById('calc-len');
  if (!sel) return;
  function update() {
    var v = sel.value.split('|'), price = +v[0] ? '\u20B9' + v[0] : 'WhatsApp par poochhein';
    document.getElementById('calc-price').textContent = price;
    document.getElementById('calc-wa').href = 'https://wa.me/919817357347?text=' +
      encodeURIComponent('Hi Priyanshu, I want a video edited. Length: ' + v[1] + (+v[0] ? '. Estimate: ' + price + '.' : '. Please share the price.'));
  }
  sel.addEventListener('change', update);
  update();
})();

/* visitor count (GoatCounter) */
fetch('https://priyanshuedits.goatcounter.com/counter/TOTAL.json')
  .then(function (r) { if (!r.ok) throw 0; return r.json(); })
  .then(function (j) {
    var p = document.getElementById('visits');
    if (p && j.count) { p.querySelector('strong').textContent = j.count; p.hidden = false; }
  })
  .catch(function () {});

/* extra animations */
(function () {
  var a = document.createElement('a');
  a.className = 'fx-wa'; a.target = '_blank'; a.rel = 'noopener';
  a.href = 'https://wa.me/919817357347?text=Hi%20Priyanshu%2C%20I%20need%20a%20video%20edited.';
  a.setAttribute('aria-label', 'Message on WhatsApp');
  a.innerHTML = '<svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true"><path fill="none" stroke="#fff" stroke-width="2" stroke-linejoin="round" d="M4 4h16v12H9l-5 4V4z"/></svg>';
  document.body.appendChild(a);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var box = document.createElement('div');
  box.id = 'fx-dots'; box.setAttribute('aria-hidden', 'true');
  for (var i = 0; i < (innerWidth < 700 ? 8 : 18); i++) {
    var p = document.createElement('i'), s = 2 + Math.random() * 4;
    p.style.cssText = 'left:' + Math.random() * 100 + '%;width:' + s + 'px;height:' + s + 'px;animation-duration:' + (9 + Math.random() * 10) + 's;animation-delay:-' + Math.random() * 15 + 's';
    box.appendChild(p);
  }
  document.body.appendChild(box);

  /* name arrives letter by letter */
  var h = document.querySelector('.hero h1');
  if (!h) return;
  var w = document.createTreeWalker(h, NodeFilter.SHOW_TEXT), t;
  while ((t = w.nextNode())) if (t.nodeValue.trim() === 'PRIYANSHU' || t.nodeValue.trim() === 'Priyanshu') break;
  if (!t) return;
  var f = document.createDocumentFragment();
  t.nodeValue.trim().split('').forEach(function (c, n) {
    var sp = document.createElement('span');
    sp.className = 'fx-l'; sp.textContent = c; sp.style.animationDelay = n * 0.08 + 's';
    f.appendChild(sp);
  });
  t.parentNode.replaceChild(f, t);
})();

/* chat bot: ready-made answers */
(function () {
  var qa = [
    ['Price?', '10 minute tak \u20B9100, 10-20 minute \u20B9300, 20-30 minute \u20B9700. Isse lambi video ka price WhatsApp par poochhein.'],
    ['Kya edit karte ho?', 'Anime, gaming, Reels, YouTube Shorts aur cinematic videos.'],
    ['Kitna time?', 'Time video par depend karta hai. Order se pehle WhatsApp par poochh lein.'],
    ['Samples?', '"Selected work" section mein mere edits dekhein.'],
    ['Order kaise?', '"order" likhein, ya WhatsApp par apni clips, video length aur style bhejein.']
  ];
  var btn = document.createElement('button'), box = document.createElement('div');
  btn.type = 'button'; btn.className = 'bot-btn'; btn.textContent = '\uD83E\uDD16';
  btn.setAttribute('aria-label', 'Open chat bot');
  box.className = 'bot-box'; box.hidden = true;
  box.innerHTML = '<div class="bot-log" aria-live="polite"></div><div class="bot-q"></div>';
  var log = box.firstChild, q = box.lastChild;
  function say(text, me) {
    var m = document.createElement('div');
    if (me) m.className = 'me';
    m.textContent = text; log.appendChild(m); log.scrollTop = log.scrollHeight;
  }
  qa.forEach(function (x) {
    var b = document.createElement('button');
    b.type = 'button'; b.textContent = x[0];
    b.onclick = function () { say(x[0], true); say(x[1]); };
    q.appendChild(b);
  });
  var a = document.createElement('a');
  a.textContent = 'WhatsApp'; a.target = '_blank'; a.rel = 'noopener';
  a.href = 'https://wa.me/919817357347?text=Hi%20Priyanshu%2C%20I%20need%20a%20video%20edited.';
  q.appendChild(a);
  say('Hi! Sawaal likhein ya button dabayein. "sample" ya "order" likh kar dekhein.');

  var row = document.createElement('div'), inp = document.createElement('input'), send = document.createElement('button');
  row.className = 'bot-in';
  inp.placeholder = 'Yahan likhein...'; inp.setAttribute('aria-label', 'Your message');
  send.type = 'button'; send.textContent = '\u27A4'; send.setAttribute('aria-label', 'Send');
  row.appendChild(inp); row.appendChild(send); box.appendChild(row);
  var step = 0, name = '';
  function go(id) {
    var el = document.getElementById(id);
    if (!el) return;
    setTimeout(function () { box.hidden = true; el.scrollIntoView({ behavior: 'smooth' }); }, 700);
  }
  function wa(label, text) {
    var l = document.createElement('a'), m = document.createElement('div');
    l.href = 'https://wa.me/919817357347?text=' + encodeURIComponent(text);
    l.target = '_blank'; l.rel = 'noopener'; l.textContent = label;
    m.appendChild(l); log.appendChild(m); log.scrollTop = log.scrollHeight;
  }
  function reply(text) {
    var t = text.toLowerCase();
    if (/cancel/.test(t)) { step = 0; say('Order cancel ho gaya.'); return; }
    if (step === 1) { name = text; step = 2; say('Thanks ' + name + '! Final video kitne minute ki chahiye?'); return; }
    if (step === 2) {
      var n = parseFloat(t);
      if (!(n > 0)) { say('Sirf number likhein, jaise 5.'); return; }
      var price = n <= 10 ? '\u20B9100' : n <= 20 ? '\u20B9300' : n <= 30 ? '\u20B9700' : '';
      step = 0; say(price ? 'Andaazan price: ' + price : 'Is length ka price WhatsApp par poochhein.');
      wa('WhatsApp par order bhejein', 'Hi Priyanshu, I am ' + name + '. I want a ' + n + ' minute video edited.' + (price ? ' Estimate: ' + price + '.' : ''));
      return;
    }
    if (/sample|work|video dikha|example/.test(t)) { say('Chaliye samples dikhata hoon.'); go('work'); }
    else if (/order|book|edit karwa|edit krwa|edit krva/.test(t)) { step = 1; say('Badhiya! Aapka naam? (rokne ke liye "cancel" likhein)'); }
    else if (/price|rate|cost|paisa|kitne|charge/.test(t)) { say(qa[0][1]); go('pricing'); }
    else if (/contact|number|whatsapp|call/.test(t)) { say('Contact section par le chalta hoon.'); go('contact'); }
    else if (/time|deliver|din|kab/.test(t)) say(qa[2][1]);
    else if (/^(hi|hello|hey|hlo)\b/.test(t)) say('Hello! Samples, price ya order ke baare mein poochhein.');
    else { say('Ye samajh nahi aaya. Seedha Priyanshu se poochhein:'); wa('Ask on WhatsApp', 'Hi Priyanshu, ' + text); }
  }
  function submit() { var v = inp.value.trim(); if (!v) return; inp.value = ''; say(v, true); reply(v); }
  send.onclick = submit;
  inp.onkeydown = function (e) { if (e.key === 'Enter') submit(); };
  q.children[3].onclick = function () { say('Samples?', true); reply('sample'); };
  btn.onclick = function () { box.hidden = !box.hidden; };
  document.body.appendChild(box); document.body.appendChild(btn);
})();

/* work filter */
(function () {
  var grid = document.querySelector('.work-grid');
  if (!grid) return;
  var bar = document.createElement('div');
  bar.className = 'filter'; bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', 'Filter videos');
  ['All', 'Anime', 'Phone'].forEach(function (name, i) {
    var b = document.createElement('button');
    b.type = 'button'; b.textContent = name; b.setAttribute('aria-pressed', i === 0);
    b.onclick = function () {
      bar.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
      Array.prototype.forEach.call(grid.children, function (c) {
        var v = c.querySelector('video'), phone = !!v && /iphone|camera/.test(v.getAttribute('src'));
        var show = name === 'All' || (c.classList.contains('work') && phone === (name === 'Phone'));
        c.style.display = show ? '' : 'none';
        if (show) c.classList.add('in', 'visible');
        else if (v) v.pause();
      });
    };
    bar.appendChild(b);
  });
  grid.parentNode.insertBefore(bar, grid);
})();
