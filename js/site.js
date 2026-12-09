// Garabatia — language choice and the rainbow you can draw over the hero.
(function () {
  'use strict';
  var KEY = 'garabatos-lang';   // shared with the game at /game, same origin
  var lang = document.documentElement.lang === 'en' ? 'en' : 'es';

  function get() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function set(v) { try { localStorage.setItem(KEY, v); } catch (e) { /* storage blocked */ } }

  // First visit to the Spanish page from a non-Spanish browser: go to /en/ once. Crawlers stay put.
  var en = document.querySelector('.lang a[data-lang=en]');
  var bot = /bot|crawl|spider|slurp|preview|facebookexternalhit|whatsapp/i.test(navigator.userAgent) || navigator.webdriver;
  var pref = get();
  if (!pref && !bot && lang === 'es' && en) {
    var first = ((navigator.languages && navigator.languages[0]) || navigator.language || 'es').toLowerCase();
    if (first.slice(0, 2) !== 'es' && ['ca', 'eu', 'gl'].indexOf(first.slice(0, 2)) < 0) {
      set('en');
      location.replace(en.href + location.search + location.hash);
      return;
    }
  }
  // The page you are on is the language you chose; the game opens in it too.
  set(lang);

  Array.prototype.forEach.call(document.querySelectorAll('.lang a'), function (a) {
    a.addEventListener('click', function (e) {
      set(a.dataset.lang);
      if (a.hasAttribute('data-keep-query') && location.search) {
        e.preventDefault();
        location.href = a.href + location.search;
      }
    });
  });

  // Offline support: the site keeps working without a connection once visited.
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    var logo = document.querySelector('.logo');
    var root = new URL(logo ? logo.getAttribute('href') : './', location.href);
    window.addEventListener('load', function () {
      navigator.serviceWorker.register(new URL('sw.js', root).href, { scope: root.pathname }).catch(function () { /* offline mode is optional */ });
    });
  }

  // ---- rainbow sketch over the hero ----
  var hero = document.querySelector('.hero');
  var canvas = hero && hero.querySelector('.sketch');
  if (!canvas || !canvas.getContext) return;
  var ctx = canvas.getContext('2d');
  var toggle = hero.querySelector('.draw-toggle');
  var still = window.matchMedia('(prefers-reduced-motion: reduce)');
  var HOLD = 1400, FADE = 2200;          // ms a line stays, then fades
  var strokes = [], current = null, running = false, dpr = 1;

  function size() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(canvas.clientWidth * dpr);
    canvas.height = Math.round(canvas.clientHeight * dpr);
  }
  size();
  window.addEventListener('resize', size);

  function point(e) {
    var r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) * dpr, y: (e.clientY - r.top) * dpr, t: performance.now() };
  }

  function draw(now) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.globalCompositeOperation = document.documentElement.classList.contains('night') ? 'lighter' : 'source-over';
    var w = 12 * dpr;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (var s = strokes.length - 1; s >= 0; s--) {
      var pts = strokes[s].pts;
      var age = now - strokes[s].end;
      if (strokes[s] !== current && age > HOLD + FADE) { strokes.splice(s, 1); continue; }
      var alpha = strokes[s] === current || age < HOLD ? 1 : 1 - (age - HOLD) / FADE;
      if (still.matches && strokes[s] !== current) alpha = age < HOLD + FADE ? 1 : 0;
      ctx.globalAlpha = Math.max(0, alpha);
      for (var i = 1; i < pts.length; i++) {
        var hue = (i * 5 + (still.matches ? 0 : now / 12)) % 360;
        ctx.strokeStyle = 'hsl(' + hue + ',90%,62%)';
        ctx.shadowColor = 'hsl(' + hue + ',95%,70%)';
        ctx.shadowBlur = still.matches ? 0 : 14 * dpr;
        ctx.lineWidth = w;
        ctx.beginPath();
        ctx.moveTo(pts[i - 1].x, pts[i - 1].y);
        ctx.lineTo(pts[i].x, pts[i].y);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
    if (strokes.length) requestAnimationFrame(draw); else running = false;
  }
  function kick() { if (!running) { running = true; requestAnimationFrame(draw); } }

  function canDraw(e) { return e.pointerType !== 'touch' || hero.classList.contains('drawing'); }

  canvas.addEventListener('pointerdown', function (e) {
    if (!canDraw(e)) return;
    current = { pts: [point(e)], end: 0 };
    strokes.push(current);
    canvas.setPointerCapture(e.pointerId);
    kick();
  });
  canvas.addEventListener('pointermove', function (e) {
    if (!current) return;
    var p = point(e), last = current.pts[current.pts.length - 1];
    if (Math.abs(p.x - last.x) + Math.abs(p.y - last.y) > 2 * dpr) current.pts.push(p);
  });
  function end() {
    if (!current) return;
    current.end = performance.now();
    if (current.pts.length >= 8 && window.garabatia) window.garabatia.rainbow();   // a real stroke, not a tap
    current = null;
  }
  canvas.addEventListener('pointerup', end);
  canvas.addEventListener('pointercancel', end);

  var drawNow = document.querySelector('#secretos .secret-link[href="#"]');
  if (drawNow) {
    drawNow.addEventListener('click', function (e) {
      e.preventDefault();
      hero.scrollIntoView({ behavior: still.matches ? 'auto' : 'smooth' });
      if (toggle && !hero.classList.contains('drawing')) toggle.click();
    });
  }
  if (toggle) {
    toggle.addEventListener('click', function () {
      var on = !hero.classList.contains('drawing');
      hero.classList.toggle('drawing', on);
      toggle.setAttribute('aria-pressed', String(on));
    });
  }
})();
