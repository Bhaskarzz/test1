/* ================================================================
   FINALE.JS — Chapter 6, plus the ambient tap-hearts and magnetic
   hover effects used across the whole page.
================================================================= */
(function () {
  "use strict";
  const { $, $$, prefersReducedMotion, vibrate } = Utils;

  /* ---------------- Finale sequence ---------------- */
  const finaleSequence = $("#finaleSequence");
  [CONFIG.finalSequence[0], CONFIG.name, ...CONFIG.nicknames].forEach((word) => {
    const span = document.createElement("span");
    span.textContent = word;
    finaleSequence.appendChild(span);
  });
  $("#finalText").textContent = CONFIG.finalMessage;
  $("#finalSign").textContent = CONFIG.finalSign;

  const supportsWAAPI = typeof document.createElement("div").animate === "function";

  function spawnFireflies(container, count) {
    if (prefersReducedMotion || !supportsWAAPI) return; // purely decorative — skip cleanly on unsupported webviews rather than throw
    for (let i = 0; i < count; i++) {
      const f = document.createElement("div");
      f.className = "firefly";
      f.style.left = Math.random() * 100 + "%";
      f.style.top = Math.random() * 100 + "%";
      container.appendChild(f);
      f.animate(
        [{ opacity: 0, transform: "translateY(0)" }, { opacity: .9, transform: `translateY(${-20 - Math.random() * 30}px)`, offset: .5 }, { opacity: 0, transform: "translateY(-60px)" }],
        { duration: 3000 + Math.random() * 2000, delay: Math.random() * 1500, iterations: Infinity }
      );
    }
  }
  spawnFireflies($("#ch6"), 14);

  const surpriseBtn = $("#surpriseBtn");
  surpriseBtn.addEventListener("click", () => {
    vibrate([15, 30, 15]);
    let i = 0;
    const spans = $$("span", finaleSequence);
    (function reveal() {
      spans.forEach((s) => s.classList.remove("show"));
      if (i < spans.length) { spans[i].classList.add("show"); i++; setTimeout(reveal, prefersReducedMotion ? 200 : 650); }
      else {
        if (window.confetti && !prefersReducedMotion) {
          confetti({ particleCount: 200, spread: 160, origin: { y: .6 }, disableForReducedMotion: true });
          setTimeout(() => confetti({ particleCount: 120, spread: 180, origin: { y: .5 }, disableForReducedMotion: true, colors: ["#e8a6a1", "#cfa96a", "#ffffff"] }), 350);
          setTimeout(() => confetti({ particleCount: 90, angle: 60, spread: 70, origin: { x: 0 }, disableForReducedMotion: true }), 600);
          setTimeout(() => confetti({ particleCount: 90, angle: 120, spread: 70, origin: { x: 1 }, disableForReducedMotion: true }), 750);
        }
        $("#finalMessage").classList.add("visible");
        Player.setTrack(CONFIG.chapterSoundtrack.ch6, { crossfade: true, autoplay: true });
      }
    })();
  });

  /* ---------------- Ambient tap hearts + magnetic hover ---------------- */
  if (!prefersReducedMotion) {
    document.addEventListener("click", (e) => {
      if (e.target.closest("button, a, .flip-card, .envelope, .wish-star, input")) return;
      const heart = document.createElement("div");
      heart.className = "heart-effect"; heart.textContent = "💛";
      heart.style.left = e.clientX + "px"; heart.style.top = e.clientY + "px"; heart.style.fontSize = "18px";
      document.body.appendChild(heart);
      setTimeout(() => heart.remove(), 800);
    });

    $$(".fav-card, .memory-card, .flip-card, .bucket-item").forEach((el) => {
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        const x = ((e.clientX - r.left) / r.width - 0.5) * 6;
        const y = ((e.clientY - r.top) / r.height - 0.5) * 6;
        el.style.transform = `translate(${x * 0.3}px, ${y * 0.3}px)`;
      });
      el.addEventListener("pointerleave", () => { el.style.transform = ""; });
    });
  }
})();
