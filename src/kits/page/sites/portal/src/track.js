(function () {
  var started = Date.now(), clicks = 0, deepest = 0, last = Date.now();
  function send(why) {
    navigator.sendBeacon('/t/visit', JSON.stringify({ why: why, seconds: Math.round((Date.now() - started) / 1000), clicks: clicks, depth: deepest, screen: screen.width + 'x' + screen.height }));
  }
  document.addEventListener('click', function () { clicks++; last = Date.now(); });
  document.addEventListener('scroll', function () { deepest = Math.max(deepest, Math.round(window.scrollY)); last = Date.now(); });
  setInterval(function () { if (Date.now() - last > 45000) { send('idle'); last = Date.now(); } }, 5000);
  if (navigator.doNotTrack !== '1') { send('open'); }
})();
