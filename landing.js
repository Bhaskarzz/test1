/* ================================================================
   LANDING.JS — loading screen, starfield/nebula landing, the
   "Click to Begin" gesture that unlocks audio, and the hero
   (Chapter 1) typing + parallax.
================================================================= */
(function () {
  "use strict";
  const { $, prefersReducedMotion, vibrate, rafThrottle, debounce, hydrateImage } = Utils;

  /* ---------------- 0. Loading screen ---------------- */
  const loadingScreen = $("#loadingScreen");
  const loadText = $("#loadText");

  function preload() {
    const tasks = [];
    if (document.fonts && document.fonts.ready) tasks.push(document.fonts.ready.catch(() => {}));
    tasks.push(new Promise((res) => {
      const img = new Image();
      img.onload = img.onerror = res;
      img.src = CONFIG.heroImage;
    }));
    tasks.push(new Promise((res) => {
      const introKey = CONFIG.chapterSoundtrack.landing;
      const a = new Audio();
      a.oncanplaythrough = a.onerror = res;
      a.src = CONFIG.songs[introKey].src;
      setTimeout(res, 1800); // never block the reveal for long on slow/blocked media
    }));
    return Promise.race([Promise.all(tasks), new Promise((res) => setTimeout(res, 2600))]);
  }

  function playLoadSequence() {
    const lines = [`Made with love for ${CONFIG.name} ❤️`, ...CONFIG.nicknames];
    let i = 0;
    return new Promise((resolve) => {
      function step() {
        if (i >= lines.length) { resolve(); return; }
        loadText.textContent = lines[i];
        loadText.style.opacity = 0;
        requestAnimationFrame(() => { loadText.style.transition = "opacity .5s ease"; loadText.style.opacity = 1; });
        i++;
        setTimeout(step, prefersReducedMotion ? 250 : 900);
      }
      step();
    });
  }

  preload().then(playLoadSequence).then(() => {
    loadingScreen.classList.add("hide");
    initLanding();
  });

  /* ---------------- 1. Landing scene: starfield + nebula + hearts ---------------- */
  const landing = $("#landing");
  const starCanvas = $("#starfield");
  const nebulaCanvas = $("#nebula");
  const sctx = starCanvas.getContext("2d");
  const nctx = nebulaCanvas.getContext("2d");
  let stars = [], landingRAF, heartsIntervalId;

  function resizeLandingCanvasesImpl() {
    [starCanvas, nebulaCanvas].forEach((c) => { c.width = window.innerWidth; c.height = window.innerHeight; });
    const count = prefersReducedMotion ? 46 : 130;
    stars = Array.from({ length: count }, () => ({
      x: Math.random() * starCanvas.width,
      y: Math.random() * starCanvas.height,
      r: Math.random() * 1.4 + 0.3,
      tw: Math.random() * Math.PI * 2,
      speed: Math.random() * 0.02 + 0.006
    }));
    drawNebula();
  }
  // Debounced: mobile browsers fire `resize` repeatedly while the
  // address bar shows/hides during scroll — rebuilding the whole star
  // field on every one of those would be wasted work and visible jank.
  const resizeLandingCanvases = debounce(resizeLandingCanvasesImpl, 150);

  function drawNebula() {
    nctx.clearRect(0, 0, nebulaCanvas.width, nebulaCanvas.height);
    const blobs = [
      { x: .25, y: .3, c: "rgba(232,166,161,.10)" },
      { x: .75, y: .25, c: "rgba(207,169,106,.08)" },
      { x: .5, y: .8, c: "rgba(120,110,220,.09)" }
    ];
    blobs.forEach((b) => {
      const g = nctx.createRadialGradient(
        nebulaCanvas.width * b.x, nebulaCanvas.height * b.y, 0,
        nebulaCanvas.width * b.x, nebulaCanvas.height * b.y, nebulaCanvas.width * 0.5
      );
      g.addColorStop(0, b.c);
      g.addColorStop(1, "transparent");
      nctx.fillStyle = g;
      nctx.fillRect(0, 0, nebulaCanvas.width, nebulaCanvas.height);
    });
  }

  // Signature moment: stars periodically trace a heart-shaped constellation.
  function heartPoints(scale) {
    const pts = [];
    for (let t = 0; t < Math.PI * 2; t += Math.PI / 10) {
      const x = 16 * Math.pow(Math.sin(t), 3);
      const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
      pts.push({ x: x * scale, y: y * scale });
    }
    return pts;
  }
  let heartProgress = 0, heartActive = false, heartTimer = 0;

  function drawLanding() {
    sctx.clearRect(0, 0, starCanvas.width, starCanvas.height);
    sctx.fillStyle = "#fff";
    stars.forEach((s) => {
      s.tw += s.speed;
      sctx.globalAlpha = 0.3 + Math.abs(Math.sin(s.tw)) * 0.7;
      sctx.beginPath();
      sctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      sctx.fill();
    });
    sctx.globalAlpha = 1;

    if (!prefersReducedMotion) {
      heartTimer++;
      if (!heartActive && heartTimer > 240) { heartActive = true; heartProgress = 0; heartTimer = 0; }
      if (heartActive) {
        const cx = starCanvas.width / 2, cy = starCanvas.height * 0.4;
        const scale = Math.min(starCanvas.width, 340) / 34;
        const pts = heartPoints(scale);
        const n = Math.floor(heartProgress * pts.length);
        sctx.strokeStyle = "rgba(232,166,161,0.55)";
        sctx.lineWidth = 1.4;
        sctx.beginPath();
        for (let i = 0; i <= n && i < pts.length; i++) {
          const x = cx + pts[i].x, y = cy + pts[i].y;
          if (i === 0) sctx.moveTo(x, y); else sctx.lineTo(x, y);
        }
        sctx.stroke();
        heartProgress += 0.012;
        if (heartProgress >= 1.15) heartActive = false;
      }
    }
    landingRAF = requestAnimationFrame(drawLanding);
  }

  function spawnFloatingHearts() {
    if (prefersReducedMotion) return;
    heartsIntervalId = setInterval(() => {
      const h = document.createElement("div");
      h.className = "floating-heart";
      h.textContent = "♡";
      h.style.left = Math.random() * 100 + "%";
      h.style.setProperty("--dx", (Math.random() * 60 - 30) + "px");
      h.style.animationDuration = (8 + Math.random() * 6) + "s";
      landing.appendChild(h);
      setTimeout(() => h.remove(), 15000);
    }, 900);
  }

  function initLanding() {
    resizeLandingCanvasesImpl(); // run once immediately, unthrottled
    window.addEventListener("resize", resizeLandingCanvases);
    drawLanding();
    spawnFloatingHearts();
  }

  /* ---------------- 2. Start button: ripple + unlock + reveal ---------------- */
  const startBtn = $("#startBtn");
  let experienceStarted = false;

  function beginExperience() {
    if (experienceStarted) return;
    experienceStarted = true;
    landing.classList.add("hide");
    cancelAnimationFrame(landingRAF);
    clearInterval(heartsIntervalId); // the ambient landing hearts have no reason to keep ticking once we've left the scene
    window.removeEventListener("resize", resizeLandingCanvases);

    Player.unlockAndPlay(CONFIG.chapterSoundtrack.landing);
    $("#player").classList.remove("hidden-init");
    startTyping();
    ChapterTracker.init();
    RevealObserver.init();
  }

  startBtn.addEventListener("click", (e) => {
    const r = document.createElement("span");
    r.className = "ripple";
    const rect = startBtn.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    r.style.width = r.style.height = size + "px";
    r.style.left = (e.clientX - rect.left - size / 2) + "px";
    r.style.top = (e.clientY - rect.top - size / 2) + "px";
    startBtn.appendChild(r);
    setTimeout(() => r.remove(), 650);
    vibrate(12);
    beginExperience();
  });
  startBtn.addEventListener("keydown", (e) => { if (e.key === "Enter") beginExperience(); });

  /* ---------------- 3. Hero: typing + parallax + image hydration ---------------- */
  const greetingEl = $("#greeting");
  function startTyping() {
    if (prefersReducedMotion) { greetingEl.textContent = CONFIG.greetingLines[0]; return; }
    let lineIdx = 0, charIdx = 0, deleting = false;
    function tick() {
      const line = CONFIG.greetingLines[lineIdx];
      if (!deleting) {
        charIdx++;
        greetingEl.textContent = line.slice(0, charIdx);
        if (charIdx === line.length) {
          if (lineIdx === CONFIG.greetingLines.length - 1) return;
          deleting = true; setTimeout(tick, 1500); return;
        }
      } else {
        charIdx--;
        greetingEl.textContent = line.slice(0, charIdx);
        if (charIdx === 0) { deleting = false; lineIdx++; }
      }
      setTimeout(tick, deleting ? 18 : 42);
    }
    tick();
  }

  $("#heroSub").textContent = CONFIG.heroSubtitle;
  hydrateImage($("#hero-image-wrap"), CONFIG.heroImage, `${CONFIG.name}`);

  const heroBg = $("#hero-bg");
  if (!prefersReducedMotion) {
    // rAF-throttled: writing a transform on every raw scroll event can
    // cause visible jank on mid-range Android devices.
    window.addEventListener("scroll", rafThrottle(() => {
      heroBg.style.transform = `translateY(${window.scrollY * 0.22}px)`;
    }), { passive: true });
  }
})();
