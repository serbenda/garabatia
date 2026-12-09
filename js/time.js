// Runs in <head>, before anything is drawn: night from 20:00 to 7:00 on the visitor's own clock.
(function () {
  var h = new Date().getHours();
  if (h >= 20 || h < 7) document.documentElement.classList.add('night');
})();
