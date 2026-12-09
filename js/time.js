// Runs in <head>, before anything is drawn, on the visitor's own clock: night from 20:00 to 7:00,
// Christmas from 1 December to 6 January.
(function () {
  var h = new Date().getHours();
  var d = new Date(), m = d.getMonth(), day = d.getDate();
  if (h >= 20 || h < 7) document.documentElement.classList.add('night');
  if ((m === 11 && day >= 1) || (m === 0 && day <= 6)) document.documentElement.classList.add('navidad');
})();
