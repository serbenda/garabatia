// Garabatia — drawing licence. Unlocked by the seven paper stars; the name is only drawn on the canvas.
(function () {
  'use strict';
  var EN = document.documentElement.lang === 'en';
  var g = window.garabatia;
  var have = g ? g.stars().length : 0;
  var total = g ? g.total : 7;
  var root = new URL(document.querySelector('.logo').getAttribute('href'), location.href);
  var T = EN ? {
    count: function (n) { return 'Stars found: ' + n + ' of ' + total; },
    title: 'Garabatia drawing licence',
    sub: 'is an official drawer of Garabatia',
    date: function (d) { return 'Issued in Garabatia on ' + d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }); }
  } : {
    count: function (n) { return 'Estrellas encontradas: ' + n + ' de ' + total; },
    title: 'Carné de dibujante de Garabatia',
    sub: 'es dibujante oficial de Garabatia',
    date: function (d) { return 'Expedido en Garabatia el ' + d.toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' }); }
  };

  var stars = document.querySelector('.card-stars');
  stars.textContent = '★'.repeat(have) + '☆'.repeat(Math.max(0, total - have)) + '  ' + T.count(have);
  if (have < total) return;
  document.querySelector('.card-locked').hidden = true;
  document.querySelector('.card-make').hidden = false;

  var canvas = document.getElementById('card');
  var ctx = canvas.getContext('2d');
  function load(src) {
    return new Promise(function (ok, ko) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = ko; i.src = new URL(src, root).href; });
  }
  var art = Promise.all([load('img/logo-440.webp'), load('img/pj-garabato.webp'), document.fonts.ready]);

  function star(x, y, r, fill) {
    ctx.beginPath();
    for (var i = 0; i < 10; i++) {
      var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r;
      ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    }
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
  }

  function draw(name, imgs) {
    var W = 1000, H = 630, colours = ['#E4574B', '#F39A3D', '#F5C842', '#7DBE5C', '#4D8FD6', '#8E5CC2'];
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#F6F1FA';
    ctx.beginPath(); ctx.roundRect(0, 0, W, H, 36); ctx.fill();
    colours.forEach(function (c, i) { ctx.fillStyle = c; ctx.fillRect(i * W / 6, H - 26, W / 6 + 1, 26); });
    ctx.fillStyle = '#5B2E74';
    ctx.beginPath(); ctx.roundRect(0, 0, W, 150, [36, 36, 0, 0]); ctx.fill();
    ctx.drawImage(imgs[0], 40, 18, 310, 114);
    ctx.fillStyle = '#ffffff';
    ctx.font = '34px "Young Serif", Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText(T.title, W - 40, 90);

    ctx.save();
    ctx.beginPath(); ctx.arc(200, 360, 130, 0, Math.PI * 2); ctx.closePath();
    ctx.fillStyle = '#fff'; ctx.fill(); ctx.clip();
    ctx.drawImage(imgs[1], 70, 230, 260, 260);
    ctx.restore();
    ctx.lineWidth = 10; ctx.strokeStyle = '#8E5CC2';
    ctx.beginPath(); ctx.arc(200, 360, 130, 0, Math.PI * 2); ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = '#35223F';
    var size = 64;
    do { ctx.font = size + 'px "Young Serif", Georgia, serif'; size -= 2; } while (ctx.measureText(name).width > 560 && size > 30);
    ctx.fillText(name, 380, 320);
    ctx.font = '700 28px "Comic Relief", "Comic Sans MS", sans-serif';
    ctx.fillStyle = '#5B2E74';
    ctx.fillText(T.sub, 380, 370);
    for (var i = 0; i < 7; i++) star(400 + i * 62, 440, 24, colours[i % 6]);
    ctx.font = '22px "Comic Relief", "Comic Sans MS", sans-serif';
    ctx.fillStyle = '#6A5677';
    ctx.fillText(T.date(new Date()), 380, 530);
  }

  document.querySelector('.card-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var name = document.getElementById('card-name').value.trim().slice(0, 24);
    if (!name) return;
    art.then(function (imgs) {
      draw(name, imgs);
      canvas.hidden = false;
      document.querySelector('.card-actions').hidden = false;
      if (g) g.rainbow();
    });
  });
  document.querySelector('[data-act=save]').addEventListener('click', function () {
    canvas.toBlob(function (blob) {
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = EN ? 'garabatia-drawing-licence.png' : 'garabatia-carne-de-dibujante.png';
      document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    }, 'image/png');
  });
  document.querySelector('[data-act=print]').addEventListener('click', function () {
    var img = document.getElementById('print-sheet');
    img.onload = function () { img.onload = null; window.print(); };
    img.src = canvas.toDataURL('image/png');
  });
})();
