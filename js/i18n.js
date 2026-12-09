// Garabatia — ES/EN switch. Shares the 'garabatos-lang' key with the game at /game,
// so the language picked here is the one the game opens in (same origin).
(function () {
  'use strict';
  var KEY = 'garabatos-lang';
  var EN = {
    'skip': 'Skip to content',
    'nav.play': 'Play', 'nav.videos': 'Videos', 'nav.book': 'Book', 'nav.friends': 'Characters',
    'nav.colour': 'Colouring', 'nav.lucas': 'For Lucas',
    'hero.text': 'A world where everything you draw comes to life. Play, watch its stories and colour in with its friends.',
    'hero.play': 'Play now', 'hero.watch': 'Watch the film',
    'game.title': 'The game: Scribbles',
    'game.text': 'Draw bridges, clouds and ladders so Scribble can reach the top of the tower and bring the colours back to Garabatia.',
    'game.f1': 'Free, no ads, no sign-up', 'game.f2': 'Phone, tablet or computer',
    'game.f3': 'Play alone or together', 'game.f4': 'In Spanish and English',
    'game.cta': 'Start playing', 'game.aria': 'Play Scribbles', 'game.alt': 'Title screen of the Scribbles game',
    'videos.title': 'Videos', 'videos.text': 'Stories from Garabatia to watch as a family.',
    'soon': 'Coming soon',
    'videos.v1': 'The film · 5 min', 'videos.v1t': 'Scribble climbs the tower with friends to bring the colours back.',
    'videos.v2': 'Before the tower · 2 min', 'videos.v2t': 'How Garabatia began: the first scribble and the first rainbow.',
    'videos.v3': 'Bedtime stories · 3 min', 'videos.v3t': 'Quiet stories for closing your eyes under the paper stars.',
    'videos.next': 'Coming next: Tales of Garabatia, a series of short episodes.',
    'book.title': 'The picture book',
    'book.text': 'Scribble’s story in a 32-page book to read together at bedtime. In Spanish and English.',
    'book.soon': 'Coming soon in paperback', 'book.alt': 'Cover of the Garabatia book',
    'friends.title': 'The friends of Garabatia',
    'pj.garabato.n': 'Scribble',
    'pj.garabato': 'Fills everything with colour. Today he is the guardian of Garabatia.',
    'pj.valiente.n': 'The brave one', 'pj.valiente': 'Always out in front.',
    'pj.coleta.n': 'The one with the ponytail', 'pj.coleta': 'With her, even the mushrooms laugh.',
    'pj.sonadora.n': 'The dreamer', 'pj.sonadora': 'Knows the name of every star.',
    'pj.farolillo.n': 'The lantern boy', 'pj.farolillo': 'With him, the night fills with stars.',
    'pj.hermano.n': 'The brother', 'pj.hermano': 'The dinosaur one. Together, as always.',
    'pj.pequena.n': 'The little one', 'pj.pequena': 'Makes the paper dragon purr.',
    'pj.bebe.n': 'The baby', 'pj.bebe': 'The first to point at the stars.',
    'pj.chispa': 'A little paper bird born from a rainbow.',
    'colour.title': 'Colouring pages', 'colour.text': 'Download them, print them on A4 and fill them with colour.',
    'colour.dragon': 'The paper dragon', 'colour.tower': 'The tower', 'colour.friends': 'All the friends',
    'print': 'Print',
    'lucas.text': 'Lucas, every time we see a rainbow we’ll know you are drawing. We love you.',
    'lucas.sign': 'Your family friends',
    'footer.made': 'Made with love by his family friends · © 2026'
  };
  var ES = {};
  function each(sel, fn) { Array.prototype.forEach.call(document.querySelectorAll(sel), fn); }
  // Remember the Spanish text already in the page, so switching back needs no second dictionary.
  each('[data-i18n]', function (el) { ES[el.dataset.i18n] = el.textContent; });
  each('[data-i18n-alt]', function (el) { ES[el.dataset.i18nAlt] = el.alt; });
  each('[data-i18n-aria]', function (el) { ES[el.dataset.i18nAria] = el.getAttribute('aria-label'); });
  each('[data-src-en]', function (el) { el.dataset.srcEs = el.getAttribute('src'); });

  function apply(lang) {
    var d = lang === 'en' ? EN : ES;
    document.documentElement.lang = lang;
    each('[data-i18n]', function (el) { if (d[el.dataset.i18n]) el.textContent = d[el.dataset.i18n]; });
    each('[data-i18n-alt]', function (el) { if (d[el.dataset.i18nAlt]) el.alt = d[el.dataset.i18nAlt]; });
    each('[data-i18n-aria]', function (el) { if (d[el.dataset.i18nAria]) el.setAttribute('aria-label', d[el.dataset.i18nAria]); });
    each('[data-src-en]', function (el) { el.src = lang === 'en' ? el.dataset.srcEn : el.dataset.srcEs; });
    each('.lang button', function (b) { b.setAttribute('aria-pressed', String(b.dataset.lang === lang)); });
  }
  function stored() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function save(lang) { try { localStorage.setItem(KEY, lang); } catch (e) { /* private mode */ } }

  var lang = stored() || ((navigator.language || 'es').slice(0, 2) === 'es' ? 'es' : 'en');
  apply(lang);
  each('.lang button', function (b) {
    b.addEventListener('click', function () { save(b.dataset.lang); apply(b.dataset.lang); });
  });
})();
