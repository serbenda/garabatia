// Garabatia — colouring pages. Tap a region to fill it; the line art sits on top as a transparent PNG.
// Nothing is sent anywhere: the drawing lives in this page until the visitor saves it.
(function () {
  'use strict';
  var SHEETS = ['garabato', 'dragon', 'torre', 'amigos'];
  var SIZE = 800;
  var WALL = 110;      // line alpha at or above this stops the fill
  var HALO = 235;      // softer line pixels below this get coloured too, so no white rim shows
  var MAX_UNDO = 8;
  var EN = document.documentElement.lang === 'en';
  var COLOURS = [
    ['#E4574B', 'Rojo', 'Red'], ['#F39A3D', 'Naranja', 'Orange'], ['#F5C842', 'Amarillo', 'Yellow'],
    ['#7DBE5C', 'Verde', 'Green'], ['#4D8FD6', 'Azul', 'Blue'], ['#8E5CC2', 'Morado', 'Purple'],
    ['#F49AC1', 'Rosa', 'Pink'], ['#9CD3F0', 'Celeste', 'Sky blue'], ['#BDE39A', 'Verde claro', 'Light green'],
    ['#A0703C', 'Marrón', 'Brown'], ['#F6C9A0', 'Melocotón', 'Peach'], ['#FFFFFF', 'Borrar (blanco)', 'Rubber (white)']
  ];

  var root = new URL(document.querySelector('.logo').getAttribute('href'), location.href);
  var canvas = document.getElementById('fill');
  var ctx = canvas.getContext('2d', { willReadFrequently: true });
  var lines = document.getElementById('lines');
  var wall = null;            // Uint8Array of line alpha per pixel
  var undo = [];
  var colour = COLOURS[0][0];
  var params = new URLSearchParams(location.search);
  var sheet = SHEETS.indexOf(params.get('l')) >= 0 ? params.get('l') : SHEETS[0];

  // palette
  var box = document.querySelector('.swatches');
  COLOURS.forEach(function (c, i) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'swatch';
    b.style.setProperty('--sw', c[0]);
    b.setAttribute('aria-label', EN ? c[2] : c[1]);
    b.setAttribute('aria-pressed', String(i === 0));
    b.addEventListener('click', function () {
      colour = c[0];
      Array.prototype.forEach.call(box.children, function (x) { x.setAttribute('aria-pressed', String(x === b)); });
    });
    box.appendChild(b);
  });

  function blank() {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, SIZE, SIZE);
  }

  function load(name) {
    sheet = name;
    undo = [];
    blank();
    document.getElementById('pdf').href = new URL('colorear/garabatia-colorear-' + name + '.pdf', root).href;
    Array.prototype.forEach.call(document.querySelectorAll('.picker-list a'), function (a) {
      if (a.dataset.sheet === name) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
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
    img.src = new URL('colorear/lineas/' + name + '.png', root).href;
  }

  function hex(c) { return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]; }

  function fill(x, y) {
    if (!wall) return;
    // a tap right on a line: use the nearest open pixel
    if (wall[y * SIZE + x] >= WALL) {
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
    var img = ctx.getImageData(0, 0, SIZE, SIZE);
    undo.push(new ImageData(new Uint8ClampedArray(img.data), SIZE, SIZE));
    if (undo.length > MAX_UNDO) undo.shift();
    var px = img.data;
    var rgb = hex(colour);
    var seen = new Uint8Array(SIZE * SIZE);
    var stack = [y * SIZE + x];
    var region = [];
    seen[y * SIZE + x] = 1;
    while (stack.length) {
      var p = stack.pop();
      region.push(p);
      var px0 = p % SIZE, py0 = (p - px0) / SIZE;
      if (px0 > 0) visit(p - 1);
      if (px0 < SIZE - 1) visit(p + 1);
      if (py0 > 0) visit(p - SIZE);
      if (py0 < SIZE - 1) visit(p + SIZE);
    }
    function visit(q) { if (!seen[q] && wall[q] < WALL) { seen[q] = 1; stack.push(q); } }
    // grow two pixels into the soft edge of the lines
    for (var pass = 0; pass < 2; pass++) {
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

  canvas.addEventListener('pointerdown', function (e) {
    var r = canvas.getBoundingClientRect();
    var x = Math.floor((e.clientX - r.left) / r.width * SIZE);
    var y = Math.floor((e.clientY - r.top) / r.height * SIZE);
    if (x >= 0 && y >= 0 && x < SIZE && y < SIZE) fill(x, y);
  });

  document.querySelector('[data-act=undo]').addEventListener('click', function () {
    var last = undo.pop();
    if (last) ctx.putImageData(last, 0, 0);
  });
  document.querySelector('[data-act=clear]').addEventListener('click', function () {
    undo.push(ctx.getImageData(0, 0, SIZE, SIZE));
    if (undo.length > MAX_UNDO) undo.shift();
    blank();
  });
  document.querySelector('[data-act=save]').addEventListener('click', function () {
    var out = document.createElement('canvas');
    out.width = out.height = SIZE;
    var o = out.getContext('2d');
    o.drawImage(canvas, 0, 0);
    o.drawImage(lines, 0, 0, SIZE, SIZE);
    out.toBlob(function (blob) {
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'garabatia-' + sheet + '.png';
      document.body.appendChild(a);
      a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    }, 'image/png');
  });

  Array.prototype.forEach.call(document.querySelectorAll('.picker-list a'), function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      history.replaceState(null, '', '?l=' + a.dataset.sheet);
      load(a.dataset.sheet);
    });
  });

  load(sheet);
})();
