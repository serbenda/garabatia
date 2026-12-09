// Garabatia — "El cielo de Lucas". Every rainbow counted by api.garabatia.com is a star over the dedication.
// As the total grows, stars complete constellations everyone draws together: a rainbow, Chispa, the pencil
// and, last, Garabato. The visitor's own stars shine a little brighter.
(function () {
  'use strict';
  var section = document.getElementById('lucas');
  if (!section) return;
  var canvas = document.createElement('canvas');
  canvas.className = 'sky';
  canvas.setAttribute('aria-hidden', 'true');
  section.insertBefore(canvas, section.querySelector('.wrap'));
  var ctx = canvas.getContext('2d');
  var still = window.matchMedia('(prefers-reduced-motion: reduce)');
  var total = 0, dpr = 1, W = 0, H = 0, running = false;

  // shapes in a 0..1 box; place() puts each one in its corner of the sky
  function arc(n) { var p = []; for (var i = 0; i < n; i++) { var a = Math.PI + Math.PI * i / (n - 1); p.push([0.5 + Math.cos(a) * 0.5, 1 + Math.sin(a)]); } return p; }
  var SHAPES = [
    { name: 'arcoiris', from: 1, to: 50, box: [0.33, 0.05, 0.34, 0.2], pts: arc(25), closed: false },
    { name: 'chispa', from: 51, to: 200, box: [0.05, 0.08, 0.16, 0.22], closed: true,
      pts: [[0.05, 0.55], [0.35, 0.45], [0.2, 0.05], [0.55, 0.38], [0.7, 0.2], [0.95, 0.3], [0.8, 0.5], [0.6, 0.62], [0.45, 0.95], [0.38, 0.65]] },
    { name: 'lapiz', from: 201, to: 500, box: [0.8, 0.06, 0.14, 0.24], closed: true,
      pts: [[0.1, 0.95], [0.2, 0.7], [0.75, 0.1], [0.9, 0.05], [0.95, 0.2], [0.4, 0.82], [0.2, 0.9]] },
    { name: 'garabato', from: 501, to: 1500, box: [0.06, 0.48, 0.16, 0.34], closed: false,
      pts: [[0.5, 0.0], [0.68, 0.05], [0.75, 0.2], [0.65, 0.33], [0.5, 0.36], [0.35, 0.33], [0.25, 0.2], [0.32, 0.05], [0.5, 0.0],
            [0.5, 0.36], [0.5, 0.7], [0.2, 0.98], [0.5, 0.7], [0.8, 0.98], [0.5, 0.5], [0.15, 0.45], [0.5, 0.5], [0.9, 0.38], [1.0, 0.2]] }
  ];

  function rnd(seed) {   // the same index always lands in the same place
    var x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
    return x - Math.floor(x);
  }
  function place(s, p) { return [(s.box[0] + p[0] * s.box[2]) * W, (s.box[1] + p[1] * s.box[3]) * H]; }

  // where star number n sits
  function where(n) {
    for (var k = 0; k < SHAPES.length; k++) {
      var s = SHAPES[k];
      if (n >= s.from && n <= s.to) {
        var lit = Math.round((n - s.from) / (s.to - s.from) * (s.pts.length - 1));
        // only some numbers light a constellation point; the rest scatter around it
        if (lit === Math.round((n - 1 - s.from) / (s.to - s.from) * (s.pts.length - 1)) && n !== s.from) break;
        return { pt: place(s, s.pts[lit]), big: true };
      }
    }
    var x = rnd(n), y = rnd(n + 9999);
    return { pt: [x * W, Math.pow(y, 1.6) * H * 0.62], big: false };
  }

  function size() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = canvas.width = Math.round(canvas.clientWidth * dpr);
    H = canvas.height = Math.round(canvas.clientHeight * dpr);
  }

  function star(x, y, r, a, glow) {
    ctx.globalAlpha = a;
    ctx.shadowBlur = glow;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  function draw(t) {
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#fffbe8';
    ctx.shadowColor = '#ffe680';
    var shown = Math.min(total, 2500);
    var mine = window.garabatia ? window.garabatia.mine() : [];
    // constellation lines first, under the stars
    SHAPES.forEach(function (s) {
      if (total < s.from) return;
      var lit = Math.min(s.pts.length, Math.round((Math.min(total, s.to) - s.from) / (s.to - s.from) * (s.pts.length - 1)) + 1);
      ctx.globalAlpha = 0.35;
      ctx.shadowBlur = 0;
      ctx.strokeStyle = '#ffe9a8';
      ctx.lineWidth = 1.4 * dpr;
      ctx.beginPath();
      for (var i = 0; i < lit; i++) { var p = place(s, s.pts[i]); if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); }
      if (s.closed && lit === s.pts.length) ctx.closePath();
      ctx.stroke();
      for (var j = 0; j < lit; j++) { var q = place(s, s.pts[j]); star(q[0], q[1], 2.6 * dpr, 0.95, 10 * dpr); }
    });
    for (var n = 1; n <= shown; n++) {
      var w = where(n);
      if (w.big) continue;
      var tw = still.matches ? 0.8 : 0.55 + 0.45 * Math.sin(t / 900 + n * 1.7);
      star(w.pt[0], w.pt[1], (0.8 + rnd(n + 3) * 1.2) * dpr, tw, 4 * dpr);
    }
    mine.forEach(function (n) {
      if (n > shown) return;
      var w = where(n), pulse = still.matches ? 1 : 0.75 + 0.25 * Math.sin(t / 400);
      ctx.fillStyle = '#ffd34d';
      star(w.pt[0], w.pt[1], 4.2 * dpr * pulse, 1, 22 * dpr);
      ctx.fillStyle = '#fffbe8';
    });
    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;
    if (running && !still.matches) requestAnimationFrame(draw);
  }

  // only animate while the section is on screen
  var io = new IntersectionObserver(function (es) {
    var on = es[0].isIntersecting;
    if (on && !running) { running = true; size(); requestAnimationFrame(draw); }
    if (!on) running = false;
  });
  io.observe(section);
  window.addEventListener('resize', function () { size(); if (still.matches || !running) draw(performance.now()); });
  document.addEventListener('garabatia:total', function (e) {
    total = e.detail || 0;
    if (!running || still.matches) { size(); draw(performance.now()); }
  });
})();
