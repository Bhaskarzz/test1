/* ================================================================
   GALLERY.JS — Chapter 2. Horizontal scroll-snap memory strip and
   a fullscreen lightbox (swipe + keyboard + focus-trapped +
   background-scroll-locked). Every photo placeholder self-upgrades
   to a real <img> the moment a matching file exists in
   assets/images/ — see Utils.hydrateImage.
================================================================= */
(function () {
  "use strict";
  const { $, $$, vibrate, setScrollLocked, trapFocus, hydrateImage } = Utils;

  const galleryStrip = $("#galleryStrip");
  CONFIG.memories.forEach((m, i) => {
    const card = document.createElement("button");
    card.className = "memory-card reveal";
    card.setAttribute("aria-label", "Open memory: " + m.title);
    card.innerHTML = `
      <div class="memory-frame" aria-hidden="true">🖼</div>
      <div class="memory-meta">
        <div class="m-date">${m.date}</div>
        <div class="m-title">${m.title}</div>
        <p class="m-desc">${m.description}</p>
      </div>`;
    card.addEventListener("click", () => openLightbox(i));
    galleryStrip.appendChild(card);
    hydrateImage(card.querySelector(".memory-frame"), m.img, m.title);
  });

  const lightbox = $("#lightbox");
  const lbFrame = $("#lbFrame");
  const lbTitle = $("#lbTitle"), lbDate = $("#lbDate"), lbCounter = $("#lbCounter");
  let lbIndex = 0;
  let releaseFocusTrap = null;

  function renderLightbox() {
    const m = CONFIG.memories[lbIndex];
    lbTitle.textContent = m.title;
    lbDate.textContent = m.date;
    lbCounter.textContent = `${lbIndex + 1} / ${CONFIG.memories.length}`;
    lbFrame.classList.remove("hydrated");
    lbFrame.innerHTML = "🖼";
    hydrateImage(lbFrame, m.img, m.title);
    // Preload neighbors so Prev/Next feel instant once real photos exist.
    [lbIndex - 1, lbIndex + 1].forEach((n) => {
      const idx = (n + CONFIG.memories.length) % CONFIG.memories.length;
      const img = new Image(); img.src = CONFIG.memories[idx].img;
    });
  }

  function openLightbox(i) {
    lbIndex = i; renderLightbox();
    lightbox.classList.add("visible");
    setScrollLocked(true);
    releaseFocusTrap = trapFocus(lightbox, galleryStrip.children[i] || galleryStrip);
    $("#lbClose").focus();
    vibrate(8);
  }
  function closeLightbox() {
    lightbox.classList.remove("visible");
    setScrollLocked(false);
    if (releaseFocusTrap) { releaseFocusTrap(); releaseFocusTrap = null; }
  }
  $("#lbClose").addEventListener("click", closeLightbox);
  $("#lbPrev").addEventListener("click", () => { lbIndex = (lbIndex - 1 + CONFIG.memories.length) % CONFIG.memories.length; renderLightbox(); });
  $("#lbNext").addEventListener("click", () => { lbIndex = (lbIndex + 1) % CONFIG.memories.length; renderLightbox(); });
  lightbox.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") $("#lbPrev").click();
    if (e.key === "ArrowRight") $("#lbNext").click();
  });

  // Swipe navigation. A simple two-finger-safe single-touch tracker —
  // deliberately doesn't call preventDefault on touchstart so native
  // pinch-zoom on a hydrated <img> still works.
  let touchStartX = null, touchStartY = null;
  lightbox.addEventListener("touchstart", (e) => {
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
  }, { passive: true });
  lightbox.addEventListener("touchend", (e) => {
    if (touchStartX === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX;
    const dy = e.changedTouches[0].clientY - touchStartY;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
      if (dx > 0) $("#lbPrev").click(); else $("#lbNext").click();
    }
    touchStartX = null; touchStartY = null;
  }, { passive: true });
})();
