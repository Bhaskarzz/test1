/* ================================================================
   UTILS.JS — small shared helpers used by every other module.
   Loaded first. Exposes a single `Utils` object (no globals leaked).
================================================================= */
window.Utils = (function () {
  "use strict";

  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function vibrate(ms) {
    try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) { /* unsupported — ignore */ }
  }

  /** Runs `fn` at most once per animation frame, however often it's called. */
  function rafThrottle(fn) {
    let scheduled = false;
    return function throttled(...args) {
      if (scheduled) return;
      scheduled = true;
      requestAnimationFrame(() => { scheduled = false; fn.apply(this, args); });
    };
  }

  /** Runs `fn` only after calls stop arriving for `wait` ms (for resize etc). */
  function debounce(fn, wait) {
    let t;
    return function debounced(...args) {
      clearTimeout(t);
      t = setTimeout(() => fn.apply(this, args), wait);
    };
  }

  /**
   * Attempts to load a real image at `src`. If it loads, swaps it into
   * `container` as an <img>; if it 404s or `src` is falsy, the existing
   * placeholder markup in `container` is left untouched. This is what
   * lets every placeholder in the site "just work" the moment a real
   * asset is dropped into /assets/, with no code changes required.
   */
  function hydrateImage(container, src, alt) {
    if (!container || !src) return;
    const img = new Image();
    img.onload = () => {
      container.innerHTML = "";
      const el = document.createElement("img");
      el.src = src;
      el.alt = alt || "";
      el.loading = "lazy";
      el.decoding = "async";
      container.appendChild(el);
      container.classList.add("hydrated");
    };
    img.onerror = () => { /* placeholder stays visible — no broken-image icon, ever */ };
    img.src = src;
  }

  /** Locks/unlocks background scroll while a fullscreen modal is open. */
  function setScrollLocked(locked) {
    document.documentElement.classList.toggle("scroll-locked", locked);
  }

  /**
   * Minimal focus trap for a modal: keeps Tab/Shift+Tab cycling within
   * `root` while `isOpen()` returns true, and restores focus to
   * `returnFocusEl` when the trap is torn down.
   */
  function trapFocus(root, returnFocusEl) {
    function handleKeydown(e) {
      if (e.key !== "Tab") return;
      const focusable = $$('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])', root)
        .filter((el) => !el.disabled && el.offsetParent !== null);
      if (!focusable.length) return;
      const first = focusable[0], last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
    root.addEventListener("keydown", handleKeydown);
    return function release() {
      root.removeEventListener("keydown", handleKeydown);
      if (returnFocusEl && typeof returnFocusEl.focus === "function") returnFocusEl.focus();
    };
  }

  return { $, $$, prefersReducedMotion, vibrate, rafThrottle, debounce, hydrateImage, setScrollLocked, trapFocus };
})();
