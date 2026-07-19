/* ================================================================
   CONTENT.JS — Chapters 3, 4 & 5: reasons, favorites, long-distance
   clocks, secret letters, the relationship timer, the bucket list,
   and the wish sky.
================================================================= */
(function () {
  "use strict";
  const { $, $$, vibrate, prefersReducedMotion, setScrollLocked, trapFocus } = Utils;

  /* ---------------- Chapter quotes (optional, per config.chapters[].quote) ---------------- */
  CONFIG.chapters.forEach((c) => {
    if (!c.quote) return;
    $$(`[data-chapter-quote="${c.id}"]`).forEach((el) => { el.textContent = c.quote; });
  });

  /* ---------------- Reasons — flip cards ---------------- */
  const cardsGrid = $("#cardsGrid");
  CONFIG.reasons.forEach((r) => {
    const card = document.createElement("div");
    card.className = "flip-card reveal"; card.tabIndex = 0; card.setAttribute("role", "button");
    card.setAttribute("aria-label", "Reason: " + r.front + ". Tap to flip.");
    card.innerHTML = `<div class="flip-card-inner">
        <div class="flip-front">${r.front}</div>
        <div class="flip-back">${r.back}</div>
      </div>`;
    const toggle = () => { card.classList.toggle("flipped"); vibrate(6); };
    card.addEventListener("click", toggle);
    card.addEventListener("keydown", (e) => { if (e.key === "Enter") toggle(); });
    cardsGrid.appendChild(card);
  });

  /* ---------------- Favorites ---------------- */
  const favGrid = $("#favGrid");
  CONFIG.favorites.forEach((f) => {
    const card = document.createElement("div");
    card.className = "fav-card reveal"; card.tabIndex = 0;
    card.innerHTML = `<span class="fav-icon" aria-hidden="true">${f.icon}</span>
      <div class="fav-title">${f.title}</div>
      <p class="fav-desc">${f.description}</p>`;
    favGrid.appendChild(card);
  });

  /* ---------------- Long distance — clocks + animated route ---------------- */
  function fmtClock(tz) {
    try {
      return new Intl.DateTimeFormat("en-US", { hour: "2-digit", minute: "2-digit", timeZone: tz }).format(new Date());
    } catch (e) { return "--:--"; } // invalid/unsupported IANA zone in config — fail quietly, never crash
  }
  function updateClocks() {
    $("#clockYou").textContent = fmtClock(CONFIG.timezones.you.tz);
    $("#clockHer").textContent = fmtClock(CONFIG.timezones.her.tz);
  }
  $("#clockYouLabel").textContent = CONFIG.timezones.you.label;
  $("#clockHerLabel").textContent = CONFIG.timezones.her.label;
  $("#distanceKm").textContent = CONFIG.distanceKm.toLocaleString();
  $("#distanceMsg").textContent = CONFIG.distanceMessage;
  updateClocks();
  setInterval(updateClocks, 30000);

  if (!prefersReducedMotion) {
    const plane = $("#planeIcon");
    const path = $("#routePath");
    let flightT = 0;
    setInterval(() => {
      flightT = (flightT + 0.01) % 1;
      if (path && path.getPointAtLength) {
        const len = path.getTotalLength();
        const pt = path.getPointAtLength(flightT * len);
        plane.setAttribute("x", pt.x - 8);
        plane.setAttribute("y", pt.y - 8);
      }
    }, 60);
  }

  /* ---------------- Secret letters ---------------- */
  const envelopeGrid = $("#envelopeGrid");
  CONFIG.letters.forEach((l) => {
    const env = document.createElement("div");
    env.className = "envelope reveal"; env.tabIndex = 0; env.setAttribute("role", "button");
    env.setAttribute("aria-expanded", "false");
    env.setAttribute("aria-label", "Open letter: " + l.label);
    env.innerHTML = `<span class="seal" aria-hidden="true">💌</span><span class="env-label">${l.label}</span><div class="env-letter"></div>`;
    const open = () => {
      if (env.classList.contains("open")) return;
      env.classList.add("open");
      env.setAttribute("aria-expanded", "true");
      vibrate(10);
      typeLetter(env.querySelector(".env-letter"), l.body);
    };
    env.addEventListener("click", open);
    env.addEventListener("keydown", (e) => { if (e.key === "Enter") open(); });
    envelopeGrid.appendChild(env);
  });
  function typeLetter(el, text) {
    if (prefersReducedMotion) { el.textContent = text; return; }
    let i = 0;
    (function step() {
      el.textContent = text.slice(0, i);
      i++;
      if (i <= text.length) setTimeout(step, 16);
    })();
  }

  /* ---------------- Relationship timer ---------------- */
  const start = new Date(CONFIG.relationshipStart);
  function updateTimer() {
    const now = new Date();
    const diffMs = Math.max(0, now - start);
    const totalSeconds = Math.floor(diffMs / 1000);
    const years = now.getFullYear() - start.getFullYear() - (now < new Date(now.getFullYear(), start.getMonth(), start.getDate()) ? 1 : 0);
    const months = (now.getFullYear() - start.getFullYear()) * 12 + (now.getMonth() - start.getMonth()) - (now.getDate() < start.getDate() ? 1 : 0);
    const totalDays = Math.floor(diffMs / 86400000);
    const weeks = Math.floor(totalDays / 7);
    const hours = Math.floor(diffMs / 3600000) % 24;
    const minutes = Math.floor(diffMs / 60000) % 60;
    const seconds = totalSeconds % 60;
    const set = (id, v) => { const el = $(id); if (el) el.textContent = v.toLocaleString(); };
    set("#tYears", Math.max(0, years));
    set("#tMonths", Math.max(0, months));
    set("#tWeeks", weeks);
    set("#tDays", totalDays);
    set("#tHours", hours);
    set("#tMinutes", minutes);
    set("#tSeconds", seconds);
  }
  updateTimer();
  setInterval(updateTimer, 1000);

  /* ---------------- Bucket list ---------------- */
  const bucketListEl = $("#bucketList");
  let doneState = {};
  try { doneState = JSON.parse(localStorage.getItem("gfday_bucket") || "{}"); } catch (e) { doneState = {}; }
  CONFIG.bucketList.forEach((item, i) => {
    const li = document.createElement("li");
    li.className = "bucket-item reveal" + (doneState[i] ? " done" : "");
    li.tabIndex = 0; li.setAttribute("role", "checkbox");
    li.setAttribute("aria-checked", doneState[i] ? "true" : "false");
    li.setAttribute("aria-label", item.label);
    li.innerHTML = `<span class="b-icon" aria-hidden="true">${item.icon}</span><span class="b-label">${item.label}</span><span class="b-check" aria-hidden="true">${doneState[i] ? "✓" : ""}</span>`;
    const toggle = () => {
      const nowDone = !li.classList.contains("done");
      li.classList.toggle("done", nowDone);
      li.setAttribute("aria-checked", String(nowDone));
      li.querySelector(".b-check").textContent = nowDone ? "✓" : "";
      doneState[i] = nowDone;
      try { localStorage.setItem("gfday_bucket", JSON.stringify(doneState)); } catch (e) { /* private-browsing / quota — non-fatal, just won't persist */ }
      vibrate(nowDone ? 15 : 6);
      if (nowDone && window.confetti && !prefersReducedMotion) {
        const rect = li.getBoundingClientRect();
        confetti({ particleCount: 26, spread: 50, startVelocity: 22, origin: { x: (rect.left + rect.width / 2) / window.innerWidth, y: rect.top / window.innerHeight } });
      }
    };
    li.addEventListener("click", toggle);
    li.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(); } });
    bucketListEl.appendChild(li);
  });

  /* ---------------- Wish sky ---------------- */
  const wrap = $("#wishtree-canvas-wrap");
  const svg = $("#wishConstellation");
  const wishPopup = $("#wishPopup");
  const wishText = $("#wishText");
  let wishPositions = [];
  const usedStars = new Set();
  let releaseWishFocusTrap = null;
  let lastFocusedStar = null;

  function layoutWishStars() {
    $$(".wish-star", wrap).forEach((el) => el.remove());
    const w = wrap.clientWidth, h = wrap.clientHeight;
    if (!w || !h) return;
    wishPositions = CONFIG.wishes.map((_, i) => {
      const angle = (i / CONFIG.wishes.length) * Math.PI * 2;
      const rx = w * 0.32, ry = h * 0.32;
      return { x: w / 2 + Math.cos(angle) * rx * (0.7 + Math.random() * 0.3), y: h / 2 + Math.sin(angle) * ry * (0.7 + Math.random() * 0.3) };
    });
    CONFIG.wishes.forEach((wtext, i) => {
      const btn = document.createElement("button");
      btn.className = "wish-star"; btn.textContent = "★";
      btn.style.left = (wishPositions[i].x - 10) + "px";
      btn.style.top = (wishPositions[i].y - 10) + "px";
      btn.setAttribute("aria-label", "Reveal a wish");
      btn.addEventListener("click", () => revealWish(i, btn));
      wrap.appendChild(btn);
    });
    svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
    if (usedStars.size) drawConstellationLines();
  }
  function revealWish(i, btn) {
    wishText.textContent = CONFIG.wishes[i];
    wishPopup.classList.add("visible");
    wishPopup.setAttribute("aria-hidden", "false");
    setScrollLocked(true);
    lastFocusedStar = btn;
    releaseWishFocusTrap = trapFocus(wishPopup, lastFocusedStar);
    $("#closePopup").focus();
    vibrate(10);
    if (!usedStars.has(i)) { usedStars.add(i); btn.classList.add("used"); drawConstellationLines(); }
  }
  function drawConstellationLines() {
    const used = [...usedStars];
    svg.innerHTML = "";
    for (let k = 0; k < used.length - 1; k++) {
      const a = wishPositions[used[k]], b = wishPositions[used[k + 1]];
      const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
      line.setAttribute("x1", a.x); line.setAttribute("y1", a.y);
      line.setAttribute("x2", b.x); line.setAttribute("y2", b.y);
      line.setAttribute("stroke", "rgba(207,169,106,0.55)");
      line.setAttribute("stroke-width", "1.4");
      svg.appendChild(line);
    }
  }
  function closeWishPopup() {
    wishPopup.classList.remove("visible");
    wishPopup.setAttribute("aria-hidden", "true");
    setScrollLocked(false);
    if (releaseWishFocusTrap) { releaseWishFocusTrap(); releaseWishFocusTrap = null; }
  }
  $("#closePopup").addEventListener("click", closeWishPopup);
  wishPopup.addEventListener("keydown", (e) => { if (e.key === "Escape") closeWishPopup(); });
  window.addEventListener("resize", Utils.debounce(layoutWishStars, 150));
  new IntersectionObserver((entries, obs) => {
    entries.forEach((en) => { if (en.isIntersecting) { layoutWishStars(); obs.disconnect(); } });
  }).observe(wrap);

  const supportsWAAPI = typeof document.createElement("div").animate === "function";

  function spawnShootingStar() {
    if (prefersReducedMotion || !supportsWAAPI || !wrap.isConnected || wrap.clientWidth === 0) return;
    const s = document.createElement("div");
    s.className = "shooting-star";
    const startX = Math.random() * wrap.clientWidth * 0.6;
    s.style.left = startX + "px";
    s.style.top = "0px";
    wrap.appendChild(s);
    s.animate(
      [{ transform: "translate(0,0)", opacity: 0 }, { transform: "translate(120px,160px)", opacity: 1, offset: .15 }, { transform: "translate(260px,320px)", opacity: 0 }],
      { duration: 1100, easing: "ease-out" }
    );
    setTimeout(() => s.remove(), 1200);
  }
  setInterval(spawnShootingStar, 3500);
})();
