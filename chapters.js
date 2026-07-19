/* ================================================================
   CHAPTERS.JS — the chapter pill label, per-chapter soundtrack
   switching, and the generic scroll-reveal used across sections.
   Both are initialized once, from landing.js, after the first tap.
================================================================= */
window.ChapterTracker = (function () {
  "use strict";
  const { $, $$ } = Utils;

  function init() {
    const pill = $("#chapterPill");
    const sections = $$("[data-chapter]");
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting && en.intersectionRatio > 0.35) {
          const id = en.target.dataset.chapter;
          const meta = CONFIG.chapters.find((c) => c.id === id);
          if (meta) {
            pill.innerHTML = `Chapter ${meta.n} <b>&middot;</b> ${meta.title}`;
            pill.classList.add("visible");
          }
          const trackKey = CONFIG.chapterSoundtrack[id];
          if (trackKey) Player.setTrack(trackKey, { crossfade: true, autoplay: !Player.userPaused });
        }
      });
    }, { threshold: [0.35, 0.6] });
    sections.forEach((s) => io.observe(s));
  }

  return { init };
})();

window.RevealObserver = (function () {
  "use strict";
  const { $$ } = Utils;

  function init() {
    const els = $$(".reveal");
    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add("in"); obs.unobserve(en.target); }
      });
    }, { threshold: 0.15 });
    els.forEach((el) => io.observe(el));
  }

  return { init };
})();
