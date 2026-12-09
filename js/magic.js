// Garabatia — the little bits of magic: the "rainbows for Lucas" counter, Chispa flying past,
// and the seven hidden paper stars that unlock the drawing licence (carne.html).
(function () {
  'use strict';
  var EN = document.documentElement.lang === 'en';
  var API = 'https://api.garabatia.com/arcoiris';
  var SHOW_FROM = 100;          // below this the counter invites instead of counting
  var STARS = 7;
  var KEY = 'garabatia-estrellas';
  var T = EN ? {
    many: function (n) { return n.toLocaleString('en-GB') + ' rainbows drawn for Lucas so far'; },
    few: 'Draw a rainbow for Lucas: every one counts',
    found: function (n) { return 'Paper star ' + n + ' of ' + STARS + '!'; },
    again: 'You already found this star',
    all: 'You found all seven stars!',
    card: 'Get your drawing licence',
    chispa: 'Catch Chispa',
    progress: function (n) { return n + ' of ' + STARS + ' found'; },
    yours: 'Your rainbow is now a star in Lucas’s sky ✦',
    skyMany: function (n) { return n.toLocaleString('en-GB') + ' stars are shining in Lucas’s sky'; },
    skyFew: 'Every rainbow you draw lights a star in Lucas’s sky'
  } : {
    many: function (n) { return 'Ya hay ' + n.toLocaleString('es-ES') + ' arcoíris dibujados para Lucas'; },
    few: 'Dibuja un arcoíris para Lucas: cada uno cuenta',
    found: function (n) { return '¡Estrella de papel ' + n + ' de ' + STARS + '!'; },
    again: 'Esta estrella ya la tenías',
    all: '¡Has encontrado las siete estrellas!',
    card: 'Consigue tu carné de dibujante',
    chispa: 'Atrapa a Chispa',
    progress: function (n) { return 'llevas ' + n + ' de ' + STARS; },
    yours: 'Tu arcoíris ya es una estrella en el cielo de Lucas ✦',
    skyMany: function (n) { return 'Ya brillan ' + n.toLocaleString('es-ES') + ' estrellas en el cielo de Lucas'; },
    skyFew: 'Cada arcoíris que dibujas enciende una estrella en el cielo de Lucas'
  };
  var root = new URL((document.querySelector('.logo') || { getAttribute: function () { return './'; } }).getAttribute('href'), location.href);
  var still = window.matchMedia('(prefers-reduced-motion: reduce)');

  // ---- counter ----
  var counts = document.querySelectorAll('.rainbow-count');
  function show(total) {
    Array.prototype.forEach.call(counts, function (el) {
      var sky = el.classList.contains('lucas-count');
      el.textContent = total >= SHOW_FROM ? (sky ? T.skyMany(total) : T.many(total)) : (sky ? T.skyFew : T.few);
      el.hidden = false;
    });
    document.dispatchEvent(new CustomEvent('garabatia:total', { detail: total }));
  }
  function mine() { try { return JSON.parse(localStorage.getItem('garabatia-mis-estrellas') || '[]'); } catch (e) { return []; } }
  if (counts.length) {
    show(0);
    fetch(API, { mode: 'cors' }).then(function (r) { return r.json(); }).then(function (d) { show(d.total || 0); }).catch(function () { /* offline: keep the invitation */ });
  }
  var last = 0;
  function rainbow() {
    var now = Date.now();
    if (now - last < 4000) return;            // one per few seconds is plenty
    last = now;
    fetch(API, { method: 'POST', mode: 'cors' }).then(function (r) { return r.json(); }).then(function (d) {
      if (!d.total) return;
      if (!d.limited) {
        var list = mine();
        list.push(d.total);
        try { localStorage.setItem('garabatia-mis-estrellas', JSON.stringify(list.slice(-50))); } catch (e) { /* storage blocked */ }
        if (list.length === 1) setTimeout(function () { toast(T.yours); }, 3600);
      }
      show(d.total);
    }).catch(function () {});
  }

  // ---- toast ----
  var toastEl = null, toastTimer = 0;
  function toast(text, link) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'toast';
      toastEl.setAttribute('role', 'status');
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = text;
    if (link) {
      var a = document.createElement('a');
      a.href = new URL('carne.html', location.href.indexOf('/en/') >= 0 ? new URL('en/', root) : root).href;
      a.textContent = link;
      toastEl.appendChild(document.createTextNode(' '));
      toastEl.appendChild(a);
    }
    toastEl.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('on'); }, link ? 9000 : 3200);
  }

  // ---- stars ----
  function found() { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { return []; } }
  function keep(list) { try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) { /* storage blocked */ } }
  function collect(n, el) {
    var list = found();
    if (list.indexOf(n) >= 0) { toast(T.again); return; }
    list.push(n);
    keep(list);
    if (el) el.classList.add('got');
    if (list.length >= STARS) toast(T.all, T.card);
    else toast(T.found(list.length));
    progress();
  }
  function progress() {
    var n = found().length;
    Array.prototype.forEach.call(document.querySelectorAll('.secret-progress'), function (el) {
      el.textContent = '★'.repeat(n) + '☆'.repeat(STARS - n) + '  ' + T.progress(n);
    });
  }
  progress();
  Array.prototype.forEach.call(document.querySelectorAll('.star[data-star]'), function (b) {
    var n = +b.dataset.star;
    if (found().indexOf(n) >= 0) b.classList.add('got');
    b.addEventListener('click', function () { collect(n, b); });
  });

  // ---- Chispa flies past now and then; catching her is star 7 ----
  function fly() {
    if (document.hidden) { schedule(); return; }
    var c = document.createElement('button');
    c.type = 'button';
    c.className = 'chispa-fly';
    c.setAttribute('aria-label', T.chispa);
    var img = document.createElement('img');
    img.src = new URL('img/chispa.webp', root).href;
    img.alt = '';
    c.appendChild(img);
    c.style.top = (8 + Math.random() * 40) + 'vh';
    c.addEventListener('click', function () { c.classList.add('caught'); collect(7, null); });
    c.addEventListener('animationend', function () { c.remove(); });
    document.body.appendChild(c);
    schedule();
  }
  function schedule() { setTimeout(fly, 45000 + Math.random() * 45000); }
  if (!still.matches && document.querySelector('.hero, .paint')) setTimeout(fly, 12000);
  if (still.matches && document.querySelector('.hero, .paint')) {
    // no animation: Chispa waits quietly in the footer instead
    var f = document.querySelector('footer .wrap > div');
    if (f) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'chispa-still';
      b.setAttribute('aria-label', T.chispa);
      b.innerHTML = '<img alt="" src="' + new URL('img/chispa.webp', root).href + '">';
      b.addEventListener('click', function () { collect(7, b); });
      f.appendChild(b);
    }
  }

  // ---- Christmas: paper stars fall over the cover (1 December to 6 January) ----
  var hero = document.querySelector('.hero');
  if (hero && document.documentElement.classList.contains('navidad') && !still.matches) {
    var snow = document.createElement('div');
    snow.className = 'snow';
    snow.setAttribute('aria-hidden', 'true');
    for (var i = 0; i < 18; i++) {
      var f = document.createElement('i');
      f.style.left = (Math.random() * 100) + '%';
      f.style.animationDelay = (-Math.random() * 14) + 's';
      f.style.animationDuration = (10 + Math.random() * 8) + 's';
      f.style.setProperty('--s', (0.5 + Math.random() * 0.8).toFixed(2));
      f.style.setProperty('--c', ['#fff7c2', '#ffffff', '#f5c842', '#f49ac1', '#9cd3f0'][i % 5]);
      snow.appendChild(f);
    }
    hero.insertBefore(snow, hero.querySelector('.wrap'));
  }

  window.garabatia = { rainbow: rainbow, stars: found, total: STARS, toast: toast, fly: function () { if (!still.matches) fly(); }, mine: mine };
})();
