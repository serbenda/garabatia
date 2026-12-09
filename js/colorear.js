// Garabatia — colouring pages.
// The line art is a transparent PNG laid over a canvas. The paint bucket fills the region between lines;
// the pencil paints freely under the lines. Two fingers (or the +/− buttons, or ctrl + wheel) zoom.
// Nothing is sent anywhere: the drawing lives in this page until the visitor saves or prints it.
(function () {
  'use strict';
  var SIZE = 800;
  var WALL = 110;      // line alpha at or above this stops the fill
  var HALO = 235;      // softer line pixels below this get coloured too, so no white rim shows
  var MAX_UNDO = 10;
  var MAX_ZOOM = 5;
  var EN = document.documentElement.lang === 'en';
  var COLOURS = [
    ['#E4574B', 'Rojo', 'Red'], ['#F39A3D', 'Naranja', 'Orange'], ['#F5C842', 'Amarillo', 'Yellow'],
    ['#7DBE5C', 'Verde', 'Green'], ['#4D8FD6', 'Azul', 'Blue'], ['#8E5CC2', 'Morado', 'Purple'],
    ['#F49AC1', 'Rosa', 'Pink'], ['#9CD3F0', 'Celeste', 'Sky blue'], ['#BDE39A', 'Verde claro', 'Light green'],
    ['#A0703C', 'Marrón', 'Brown'], ['#F6C9A0', 'Melocotón', 'Peach'], ['#FFFFFF', 'Borrar (blanco)', 'Rubber (white)']
  ];

  var root = new URL(document.querySelector('.logo').getAttribute('href'), location.href);
  var board = document.querySelector('.paint-board');
  var stage = document.querySelector('.paint-stage');
  var canvas = document.getElementById('fill');
  var ctx = canvas.getContext('2d', { willReadFrequently: true });
  var lines = document.getElementById('lines');
  var wall = null;            // Uint8Array of line alpha per pixel
  var undo = [];
  var colour = COLOURS[0][0];
  var tool = 'fill';
  var brush = 16;
  var sheets = [];
  var sheet = null;
  var view = { z: 1, x: 0, y: 0 };

  function each(sel, fn) { Array.prototype.forEach.call(document.querySelectorAll(sel), fn); }
  function press(group, el) { each(group, function (b) { b.setAttribute('aria-pressed', String(b === el)); }); }

  // ---- palette and tools ----
  var box = document.querySelector('.swatches');
  COLOURS.forEach(function (c, i) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'swatch';
    b.style.setProperty('--sw', c[0]);
    b.setAttribute('aria-label', EN ? c[2] : c[1]);
    b.setAttribute('aria-pressed', String(i === 0));
    b.addEventListener('click', function () { colour = c[0]; press('.swatch', b); });
    box.appendChild(b);
  });
  each('.tool', function (b) {
    b.addEventListener('click', function () {
      tool = b.dataset.tool;
      press('.tool', b);
      document.querySelector('.sizes').hidden = tool !== 'pencil';
    });
  });
  each('.size', function (b) {
    b.addEventListener('click', function () { brush = +b.dataset.size; press('.size', b); });
  });

  // ---- sheets ----
  function blank() { ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, SIZE, SIZE); }

  function load(id) {
    sheet = id;
    undo = [];
    wall = null;
    blank();
    setView(1, 0, 0);
    document.getElementById('pdf').href = new URL('colorear/garabatia-colorear-' + id + '.pdf', root).href;
    each('.picker-list a', function (a) {
      if (a.dataset.sheet === id) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
    var img = new Image();
    img.onload = function () {
      var c = document.createElement('canvas');
      c.width = c.height = SIZE;
      var x = c.getContext('2d');
      x.drawImage(img, 0, 0, SIZE, SIZE);
      var d = x.getImageData(0, 0, SIZE, SIZE).data;
      wall = new Uint8Array(SIZE * SIZE);
      for (var i = 0; i < wall.length; i++) wall[i] = d[i * 4 + 3];
      lines.src = img.src;
    };
    img.src = new URL('colorear/lineas/' + id + '.png', root).href;
  }

  function picker() {
    var list = document.querySelector('.picker-list');
    sheets.forEach(function (s) {
      var a = document.createElement('a');
      a.href = '?l=' + s.id;
      a.dataset.sheet = s.id;
      var im = document.createElement('img');
      im.src = new URL('img/colorear-' + s.id + '.webp', root).href;
      im.alt = EN ? s.en : s.es;
      a.title = im.alt;
      im.width = im.height = 80;
      a.appendChild(im);
      a.addEventListener('click', function (e) {
        e.preventDefault();
        history.replaceState(null, '', '?l=' + s.id);
        load(s.id);
      });
      list.appendChild(a);
    });
  }

  // ---- painting ----
  function hex(c) { return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]; }
  function snapshot() {
    undo.push(ctx.getImageData(0, 0, SIZE, SIZE));
    if (undo.length > MAX_UNDO) undo.shift();
  }

  function fill(x, y) {
    if (!wall) return;
    if (wall[y * SIZE + x] >= WALL) {          // a tap right on a line: use the nearest open pixel
      var found = false;
      for (var r = 1; r <= 6 && !found; r++) {
        for (var dy = -r; dy <= r && !found; dy++) {
          for (var dx = -r; dx <= r && !found; dx++) {
            var nx = x + dx, ny = y + dy;
            if (nx >= 0 && ny >= 0 && nx < SIZE && ny < SIZE && wall[ny * SIZE + nx] < WALL) { x = nx; y = ny; found = true; }
          }
        }
      }
      if (!found) return;
    }
    snapshot();
    var img = ctx.getImageData(0, 0, SIZE, SIZE);
    var px = img.data;
    var rgb = hex(colour);
    var seen = new Uint8Array(SIZE * SIZE);
    var stack = [y * SIZE + x];
    var region = [];
    seen[y * SIZE + x] = 1;
    function visit(q) { if (!seen[q] && wall[q] < WALL) { seen[q] = 1; stack.push(q); } }
    while (stack.length) {
      var p = stack.pop();
      region.push(p);
      var px0 = p % SIZE, py0 = (p - px0) / SIZE;
      if (px0 > 0) visit(p - 1);
      if (px0 < SIZE - 1) visit(p + 1);
      if (py0 > 0) visit(p - SIZE);
      if (py0 < SIZE - 1) visit(p + SIZE);
    }
    for (var pass = 0; pass < 2; pass++) {    // grow two pixels into the soft edge of the lines
      var edge = [];
      for (var k = 0; k < region.length; k++) {
        var q = region[k], qx = q % SIZE;
        var n = [qx > 0 ? q - 1 : -1, qx < SIZE - 1 ? q + 1 : -1, q - SIZE, q + SIZE];
        for (var m = 0; m < 4; m++) {
          var t = n[m];
          if (t >= 0 && t < SIZE * SIZE && !seen[t] && wall[t] < HALO) { seen[t] = 1; edge.push(t); }
        }
      }
      region = region.concat(edge);
    }
    for (var j = 0; j < region.length; j++) {
      var o = region[j] * 4;
      px[o] = rgb[0]; px[o + 1] = rgb[1]; px[o + 2] = rgb[2]; px[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function dot(a, b) {
    ctx.strokeStyle = colour;
    ctx.lineWidth = brush;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x + 0.01, b.y);
    ctx.stroke();
  }

  // ---- zoom ----
  function clampView() {
    var s = board.clientWidth;
    view.z = Math.max(1, Math.min(MAX_ZOOM, view.z));
    view.x = Math.min(0, Math.max(s - s * view.z, view.x));
    view.y = Math.min(0, Math.max(s - s * view.z, view.y));
  }
  function setView(z, x, y) {
    view.z = z; view.x = x; view.y = y;
    clampView();
    stage.style.transform = 'translate(' + view.x + 'px,' + view.y + 'px) scale(' + view.z + ')';
  }
  function zoomAt(z, cx, cy) {             // cx, cy: point in board pixels that stays put
    var px = (cx - view.x) / view.z, py = (cy - view.y) / view.z;
    setView(z, cx - px * z, cy - py * z);
  }
  each('[data-zoom]', function (b) {
    b.addEventListener('click', function () {
      var c = board.clientWidth / 2;
      if (b.dataset.zoom === 'in') zoomAt(view.z * 1.5, c, c);
      else if (b.dataset.zoom === 'out') zoomAt(view.z / 1.5, c, c);
      else setView(1, 0, 0);
    });
  });
  board.addEventListener('wheel', function (e) {
    if (!e.ctrlKey && !e.metaKey && view.z === 1) return;   // plain scrolling still scrolls the page
    e.preventDefault();
    var r = board.getBoundingClientRect();
    zoomAt(view.z * Math.exp(-e.deltaY / 300), e.clientX - r.left, e.clientY - r.top);
  }, { passive: false });

  // ---- pointer gestures ----
  var pts = new Map();     // pointerId -> {x, y} in client pixels
  var act = null;          // what one finger is doing: {kind, start, last, moved, view}
  var pinch = null;

  function toSheet(e) {
    var r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) / r.width * SIZE, y: (e.clientY - r.top) / r.height * SIZE };
  }
  function boardPt(p) { var r = board.getBoundingClientRect(); return { x: p.x - r.left, y: p.y - r.top }; }

  board.addEventListener('pointerdown', function (e) {
    if (e.target.closest('.zoom')) return;
    board.setPointerCapture(e.pointerId);
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pts.size === 1) {
      act = { kind: tool, start: { x: e.clientX, y: e.clientY }, moved: false, view: { x: view.x, y: view.y } };
      if (tool === 'pencil' && wall) {
        snapshot();
        act.last = toSheet(e);
        dot(act.last, act.last);
      }
    } else if (pts.size === 2) {
      if (act && act.kind === 'pencil' && undo.length) ctx.putImageData(undo.pop(), 0, 0);   // that was a pinch, not a line
      act = null;
      var p = Array.from(pts.values());
      var mid = boardPt({ x: (p[0].x + p[1].x) / 2, y: (p[0].y + p[1].y) / 2 });
      pinch = { d: Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y), z: view.z, mid: mid, x: view.x, y: view.y };
    }
  });

  board.addEventListener('pointermove', function (e) {
    if (!pts.has(e.pointerId)) return;
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinch && pts.size >= 2) {
      var p = Array.from(pts.values());
      var mid = boardPt({ x: (p[0].x + p[1].x) / 2, y: (p[0].y + p[1].y) / 2 });
      var z = pinch.z * Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y) / pinch.d;
      var sx = (pinch.mid.x - pinch.x) / pinch.z, sy = (pinch.mid.y - pinch.y) / pinch.z;
      z = Math.max(1, Math.min(MAX_ZOOM, z));
      setView(z, mid.x - sx * z, mid.y - sy * z);
      return;
    }
    if (!act) return;
    var dx = e.clientX - act.start.x, dy = e.clientY - act.start.y;
    if (Math.abs(dx) + Math.abs(dy) > 8) act.moved = true;
    if (act.kind === 'pencil' && act.last) {
      var q = toSheet(e);
      dot(act.last, q);
      act.last = q;
    } else if (act.kind === 'fill' && act.moved && view.z > 1) {
      setView(view.z, act.view.x + dx, act.view.y + dy);     // drag to move around when zoomed in
    }
  });

  function up(e) {
    if (!pts.has(e.pointerId)) return;
    pts.delete(e.pointerId);
    if (pinch) { if (pts.size === 0) pinch = null; return; }
    if (act && act.kind === 'fill' && !act.moved && e.type === 'pointerup') {
      var s = toSheet(e);
      var x = Math.floor(s.x), y = Math.floor(s.y);
      if (x >= 0 && y >= 0 && x < SIZE && y < SIZE) fill(x, y);
    }
    act = null;
  }
  board.addEventListener('pointerup', up);
  board.addEventListener('pointercancel', up);

  // ---- actions ----
  function composite() {
    var out = document.createElement('canvas');
    out.width = out.height = SIZE;
    var o = out.getContext('2d');
    o.drawImage(canvas, 0, 0);
    o.drawImage(lines, 0, 0, SIZE, SIZE);
    return out;
  }
  document.querySelector('[data-act=undo]').addEventListener('click', function () {
    var last = undo.pop();
    if (last) ctx.putImageData(last, 0, 0);
  });
  document.querySelector('[data-act=clear]').addEventListener('click', function () { snapshot(); blank(); });
  document.querySelector('[data-act=save]').addEventListener('click', function () {
    if (window.garabatia) window.garabatia.rainbow();
    composite().toBlob(function (blob) {
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'garabatia-' + sheet + '.png';
      document.body.appendChild(a);
      a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    }, 'image/png');
  });
  document.querySelector('[data-act=print]').addEventListener('click', function () {
    if (window.garabatia) window.garabatia.rainbow();
    var img = document.getElementById('print-sheet');
    img.onload = function () { img.onload = null; window.print(); };
    img.src = composite().toDataURL('image/png');
  });

  // ---- start ----
  fetch(new URL('colorear/laminas.json', root).href).then(function (r) { return r.json(); }).then(function (list) {
    sheets = list;
    picker();
    var want = new URLSearchParams(location.search).get('l');
    load(sheets.some(function (s) { return s.id === want; }) ? want : sheets[0].id);
  });
  window.addEventListener('resize', function () { setView(view.z, view.x, view.y); });
})();
