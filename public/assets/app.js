/* danwalex.com — année dynamique, partage, et réactions au pointeur. */
(function () {
  "use strict";

  var yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* ---------- Toast ---------- */

  var toastEl = document.getElementById("toast");
  var toastTimer;

  function toast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove("is-visible");
    }, 2600);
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

  /* ---------- Partage ---------- */

  var shareBtn = document.getElementById("share");
  if (shareBtn) {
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
  }

  /* ---------- Pointeur : lueur ambiante, spotlight et inclinaison ----------
     Réservé aux pointeurs fins (souris) : sur écran tactile ça n'a pas de sens,
     et on respecte prefers-reduced-motion. Tout passe par des variables CSS,
     jamais par des styles calculés en JS : une seule écriture par frame. */

  var fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!fine || still) return;

  var glow = document.getElementById("glow");
  var cards = document.querySelectorAll(".link");
  var pointer = null;
  var active = null;
  var frame = 0;

  function schedule() {
    if (!frame) frame = window.requestAnimationFrame(paint);
  }

  function paint() {
    frame = 0;

    if (glow && pointer) {
      glow.style.setProperty("--gx", pointer.x + "px");
      glow.style.setProperty("--gy", pointer.y + "px");
    }

    if (active) {
      var box = active.card.getBoundingClientRect();
      var x = (active.x - box.left) / box.width;
      var y = (active.y - box.top) / box.height;
      active.card.style.setProperty("--mx", (x * 100).toFixed(1) + "%");
      active.card.style.setProperty("--my", (y * 100).toFixed(1) + "%");
      active.card.style.setProperty("--rx", ((0.5 - y) * 5).toFixed(2) + "deg");
      active.card.style.setProperty("--ry", ((x - 0.5) * 7).toFixed(2) + "deg");
    }
  }

  window.addEventListener("pointermove", function (event) {
    if (event.pointerType !== "mouse") return;
    pointer = { x: event.clientX, y: event.clientY };
    schedule();
  }, { passive: true });

  Array.prototype.forEach.call(cards, function (card) {
    card.addEventListener("pointermove", function (event) {
      if (event.pointerType !== "mouse") return;
      active = { card: card, x: event.clientX, y: event.clientY };
      schedule();
    }, { passive: true });

    card.addEventListener("pointerleave", function () {
      if (active && active.card === card) active = null;
      card.style.setProperty("--rx", "0deg");
      card.style.setProperty("--ry", "0deg");
    });
  });
})();
