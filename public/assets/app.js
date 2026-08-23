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
