// Garabatia — "Devuelve los colores". On the first visit the cover shows up in pencil, as if the Blot had
// eaten its colours; wherever the visitor draws, the colour comes back. Once most of it is back, Chispa
// says thanks and the rest of the colour returns on its own. Later visits start in colour.
(function () {
  'use strict';
  var KEY = 'garabatia-colores';
  var hero = document.querySelector('.hero');
  if (!hero) return;
  try { if (localStorage.getItem(KEY) === '1') return; } catch (e) { return; }

  var EN = document.documentElement.lang === 'en';
  var T = EN ? {
    hint: 'The Blot has eaten the colours! Draw over the picture to bring them back',
    skip: 'Show in colour',
    thanks: 'Thank you for bringing the colours back to Garabatia!'
  } : {
    hint: '¡El Borrón se ha comido los colores! Pasa el dedo por el dibujo para devolverlos',
    skip: 'Verlo en color',
    thanks: '¡Gracias por devolver los colores a Garabatia!'
  };
  var root = new URL(document.querySelector('.logo').getAttribute('href'), location.href);
  var night = document.documentElement.classList.contains('night');
  var wide = window.innerWidth > 1000;
  var src = 'img/lapiz-' + (night ? 'noche' : 'dia') + '-' + (wide ? 1280 : 960) + '.webp';

  var canvas = document.createElement('canvas');
  canvas.className = 'reveal';
  canvas.setAttribute('aria-hidden', 'true');
  hero.insertBefore(canvas, hero.querySelector('.wrap'));
  var ctx = canvas.getContext('2d', { willReadFrequently: true });

  var bar = document.createElement('div');
  bar.className = 'reveal-hint';
  bar.innerHTML = '<span></span><button type="button" class="reveal-skip"></button>';
  bar.firstChild.textContent = T.hint;
  bar.lastChild.textContent = T.skip;
  hero.querySelector('.wrap').appendChild(bar);
  hero.classList.add('revealing');

  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  var done = false, drawing = false, last = null, checkAt = 0;
  var img = new Image();
  img.onload = function () {
    canvas.width = Math.round(canvas.clientWidth * dpr);
    canvas.height = Math.round(canvas.clientHeight * dpr);
    // same framing as the photo underneath (object-fit: cover)
    var s = Math.max(canvas.width / img.width, canvas.height / img.height);
    var w = img.width * s, h = img.height * s;
    ctx.drawImage(img, (canvas.width - w) / 2, (canvas.height - h) / 2, w, h);
    canvas.classList.add('ready');
  };
  img.src = new URL(src, root).href;

  function brush(a, b) {
    var r = Math.max(34, Math.min(canvas.width, canvas.height) * 0.06);
    var dx = b.x - a.x, dy = b.y - a.y, steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) / (r / 3)));
    ctx.globalCompositeOperation = 'destination-out';
    for (var i = 0; i <= steps; i++) {
      var x = a.x + dx * i / steps, y = a.y + dy * i / steps;
      var g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, 'rgba(0,0,0,1)');
      g.addColorStop(0.6, 'rgba(0,0,0,.85)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';
  }

  // share of the picture that is back in colour, leaving out the part hidden behind the card
  function progress() {
    var card = hero.querySelector('.hero-card').getBoundingClientRect();
    var box = canvas.getBoundingClientRect();
    var data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    var step = Math.round(18 * dpr), seen = 0, clear = 0;
    for (var y = step / 2; y < canvas.height; y += step) {
      for (var x = step / 2; x < canvas.width; x += step) {
        var cx = box.left + x / dpr, cy = box.top + y / dpr;
        if (cx > card.left && cx < card.right && cy > card.top && cy < card.bottom) continue;
        seen++;
        if (data[(Math.floor(y) * canvas.width + Math.floor(x)) * 4 + 3] < 60) clear++;
      }
    }
    return seen ? clear / seen : 1;
  }

  function finish(thanked) {
    if (done) return;
    done = true;
    try { localStorage.setItem(KEY, '1'); } catch (e) { /* storage blocked */ }
    canvas.classList.add('gone');
    bar.remove();
    hero.classList.remove('revealing');
    setTimeout(function () { canvas.remove(); }, 1600);
    if (thanked && window.garabatia) {
      window.garabatia.toast(T.thanks);
      window.garabatia.rainbow();
      window.garabatia.fly();
    }
  }

  function point(e) {
    var r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) * dpr, y: (e.clientY - r.top) * dpr };
  }
  canvas.addEventListener('pointerdown', function (e) {
    drawing = true; last = point(e); brush(last, last);
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', function (e) {
    if (!drawing) return;
    var p = point(e); brush(last, p); last = p;
    var now = performance.now();
    if (now > checkAt) { checkAt = now + 350; if (progress() > 0.42) finish(true); }
  });
  function up() { drawing = false; if (!done && progress() > 0.42) finish(true); }
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', up);
  bar.lastChild.addEventListener('click', function () { finish(false); });
})();
