/* danwalex.com — année dynamique et partage. Rien d'autre : les animations
   et les états d'interaction sont entièrement en CSS. */
(function () {
  "use strict";

  var yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  var toastEl = document.getElementById("toast");
  var toastTimer;

  function toast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove("is-visible");
    }, 2400);
  }

  function copy(url) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(
        function () { toast("Lien copié"); },
        function () { toast(url); }
      );
      return;
    }
    toast(url);
  }

  var shareBtn = document.getElementById("share");
  if (!shareBtn) return;

  shareBtn.addEventListener("click", function () {
    var url = shareBtn.dataset.url || window.location.href;

    if (navigator.share) {
      navigator.share({ title: document.title, url: url }).catch(function (err) {
        // Annulation par l'utilisateur : on ne signale rien.
        if (err && err.name !== "AbortError") copy(url);
      });
      return;
    }

    copy(url);
  });
})();

/* Le flou directionnel des lettres n'a de sens que pendant leur montée : une
   fois posées, on retire le filtre pour que le texte redevienne parfaitement
   net (un filtre SVG, même à écart-type nul, fait passer le texte par une
   rasterisation). */
(function () {
  "use strict";

  var name = document.querySelector(".hero__name");
  if (!name) return;

  var moving = name.querySelectorAll(".glyph i");
  var last = moving[moving.length - 1];
  if (!last) return;

  function settle() { name.classList.add("is-settled"); }

  last.addEventListener("animationend", settle, { once: true });
  // Filet : si l'animation ne démarre pas (mouvement réduit, onglet en arrière-plan
  // au chargement), le filtre ne doit pas rester en place indéfiniment.
  setTimeout(settle, 2500);
})();

/* Anneau vivant autour de l'avatar : le rayon du cercle est déplacé par un
   bruit octavé échantillonné SUR un cercle, ce qui le rend naturellement
   périodique — le contour se referme donc toujours proprement, tout en
   ondulant sans se répéter. */
(function () {
  "use strict";

  var canvas = document.getElementById("ring");
  if (!canvas || !canvas.getContext) return;
  var ctx = canvas.getContext("2d");
  if (!ctx) return;

  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  var size = 0, mid = 0, radius = 0, time = 0, frame = 0;
  var still = window.matchMedia("(prefers-reduced-motion: reduce)");
  var dark = window.matchMedia("(prefers-color-scheme: dark)");
  var ink = "#2997ff";

  function hash(i, j) {
    var n = (i * 374761393 + j * 668265263) | 0;
    n = (n ^ (n >> 13)) * 1274126177;
    return ((n ^ (n >> 16)) >>> 0) / 4294967295;
  }

  function noise(x, y) {
    var xi = Math.floor(x), yi = Math.floor(y);
    var xf = x - xi, yf = y - yi;
    var u = xf * xf * (3 - 2 * xf);
    var v = yf * yf * (3 - 2 * yf);
    var a = hash(xi, yi), b = hash(xi + 1, yi);
    var c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return (a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + d * u) * v;
  }

  function wobble(angle, t) {
    var amp = 1, freq = 1, sum = 0, norm = 0;
    for (var o = 0; o < 3; o++) {
      sum += (noise(Math.cos(angle) * 1.7 * freq + t, Math.sin(angle) * 1.7 * freq) - 0.5) * amp;
      norm += amp;
      amp *= 0.55;
      freq *= 2.1;
    }
    return sum / norm;
  }

  function readInk() {
    var v = getComputedStyle(document.documentElement).getPropertyValue("--accent");
    if (v) ink = v.trim();
  }

  function resize() {
    var box = canvas.getBoundingClientRect();
    size = Math.max(box.width, 1);
    canvas.width = Math.round(size * dpr);
    canvas.height = Math.round(size * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    mid = size / 2;
    radius = mid - 8;
  }

  function draw() {
    ctx.clearRect(0, 0, size, size);
    var steps = 110;
    ctx.beginPath();
    for (var i = 0; i <= steps; i++) {
      var a = (i / steps) * Math.PI * 2;
      var r = radius + wobble(a, time) * 5;
      var x = mid + Math.cos(a) * r;
      var y = mid + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.strokeStyle = ink;
    ctx.globalAlpha = 0.16;
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.globalAlpha = 0.7;
    ctx.lineWidth = 1.3;
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  function tick() {
    time += 0.0035;
    draw();
    frame = window.requestAnimationFrame(tick);
  }

  function stop() {
    if (frame) { window.cancelAnimationFrame(frame); frame = 0; }
  }

  function play() {
    stop();
    if (still.matches || document.hidden) { draw(); return; }
    frame = window.requestAnimationFrame(tick);
  }

  function reset() { readInk(); resize(); play(); }

  readInk();
  resize();
  play();

  var pending;
  window.addEventListener("resize", function () {
    clearTimeout(pending);
    pending = setTimeout(reset, 180);
  });
  document.addEventListener("visibilitychange", play);
  if (still.addEventListener) still.addEventListener("change", play);
  if (dark.addEventListener) dark.addEventListener("change", reset);
})();
