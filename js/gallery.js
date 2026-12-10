// Garabatia — "Drawings for Lucas": the drawings families send to hola@garabatia.com.
// The list lives in galeria/dibujos.json (written by tools/add_drawing.py).
// The invitation to send a drawing is always shown; the list appears once there is a drawing.
(function () {
  var section = document.getElementById('galeria');
  if (!section || !window.fetch) return;
  var EN = document.documentElement.lang === 'en';
  var base = EN ? '../' : '';
  fetch(base + 'galeria/dibujos.json').then(function (r) { return r.ok ? r.json() : []; }).then(function (items) {
    if (!items || !items.length) return;
    var list = section.querySelector('.gallery');
    items.forEach(function (d) {
      var caption = EN ? d.en : d.es;
      var li = document.createElement('li');
      var a = document.createElement('a');
      a.href = base + 'galeria/' + d.id + '.webp';
      var img = document.createElement('img');
      img.src = base + 'galeria/' + d.id + '-400.webp';
      img.alt = caption; img.width = d.w; img.height = d.h; img.loading = 'lazy';
      var p = document.createElement('p');
      p.textContent = caption;
      a.appendChild(img); li.appendChild(a); li.appendChild(p); list.appendChild(li);
    });
    list.hidden = false;
  }).catch(function () { /* offline: the section stays hidden */ });
})();
