/* ================================================================
   PLAYER.JS — the site's one and only <audio> element.

   Deliberately never creates a second Audio() instance: Instagram's
   in-app browser (and some Android WebViews) can behave unpredictably
   with multiple concurrent media elements, so every "crossfade" here
   is really a fade-out → swap src → fade-in on the SAME element.

   Missing/blocked audio never breaks the UI: playback errors are
   caught, the player stays interactive, and a single automatic
   next-track attempt is made (capped, so a folder of missing files
   can't loop forever).
================================================================= */
window.Player = (function () {
  "use strict";
  const { $, $$, prefersReducedMotion } = Utils;

  const audio = new Audio();
  audio.preload = "metadata";
  audio.loop = false;

  let currentKey = null;
  let userPaused = false;
  let fadeInterval = null;
  let consecutiveErrors = 0;
  const MAX_AUTO_SKIPS = Object.keys(CONFIG.songs).length; // never skip more than one full lap

  const order = Object.keys(CONFIG.songs);
  const els = {
    bar: $("#player"),
    vinyl: $("#vinyl"),
    title: $("#playerTitle"),
    artist: $("#playerArtist"),
    wave: $("#waveform"),
    playPause: $("#playPause"),
    mute: $("#muteBtn"),
    next: $("#nextTrack"),
    prev: $("#prevTrack"),
    progress: $("#progressRange"),
    current: $("#timeCurrent"),
    duration: $("#timeDuration"),
    volume: $("#volumeRange"),
    expand: $("#playerExpand"),
    drawer: $("#playerDrawer"),
    playlist: $("#playlistItems")
  };

  // Build the playlist drawer once, from config — never hardcoded.
  order.forEach((key) => {
    const song = CONFIG.songs[key];
    const btn = document.createElement("button");
    btn.className = "playlist-item";
    btn.dataset.key = key;
    btn.innerHTML = `<span class="pl-dot" aria-hidden="true"></span><span>${song.title}</span>`;
    btn.addEventListener("click", () => {
      userPaused = false;
      setTrack(key, { crossfade: true, autoplay: true });
    });
    els.playlist.appendChild(btn);
  });

  function fmtTime(s) {
    if (!isFinite(s)) return "0:00";
    const m = Math.floor(s / 60), sec = Math.floor(s % 60);
    return `${m}:${sec.toString().padStart(2, "0")}`;
  }

  function refreshUI() {
    const song = currentKey ? CONFIG.songs[currentKey] : null;
    els.title.textContent = song ? song.title : "—";
    els.artist.textContent = song ? song.artist : "";
    $$(".playlist-item", els.playlist).forEach((b) => b.classList.toggle("active", b.dataset.key === currentKey));
    const playing = !audio.paused && !audio.ended;
    els.playPause.textContent = playing ? "❚❚" : "▶";
    els.playPause.setAttribute("aria-label", playing ? "Pause music" : "Play music");
    els.vinyl.classList.toggle("spin", playing);
    els.wave.classList.toggle("playing", playing);
  }

  function baseVolume() { return els.volume ? Number(els.volume.value) : 0.8; }

  function fadeTo(targetVol, duration, done) {
    clearInterval(fadeInterval);
    if (prefersReducedMotion || duration <= 0) { audio.volume = targetVol; if (done) done(); return; }
    const steps = 16;
    const startVol = audio.volume;
    const delta = (targetVol - startVol) / steps;
    let n = 0;
    fadeInterval = setInterval(() => {
      n++;
      audio.volume = Math.min(1, Math.max(0, startVol + delta * n));
      if (n >= steps) { clearInterval(fadeInterval); audio.volume = targetVol; if (done) done(); }
    }, duration / steps);
  }

  function setTrack(key, opts) {
    opts = opts || {};
    if (!CONFIG.songs[key]) return;
    if (key === currentKey && !opts.force) { if (opts.autoplay) play(); return; }

    const doSwap = () => {
      currentKey = key;
      consecutiveErrors = 0;
      const wasPlaying = !audio.paused;
      audio.src = CONFIG.songs[key].src;
      audio.load();
      refreshUI();
      if (opts.autoplay || wasPlaying) {
        audio.play().catch(() => { /* still locked, or file missing — UI stays usable either way */ });
      }
      if (opts.crossfade && !prefersReducedMotion) fadeTo(baseVolume(), 500);
      else audio.volume = baseVolume();
    };

    if (opts.crossfade && !audio.paused && !prefersReducedMotion) fadeTo(0, 380, doSwap);
    else doSwap();
  }

  function play() { audio.play().then(refreshUI).catch(() => {}); }
  function pause() { audio.pause(); refreshUI(); }

  function unlockAndPlay(introKey) {
    audio.volume = baseVolume();
    setTrack(introKey, { autoplay: true });
  }

  els.playPause.addEventListener("click", () => {
    Utils.vibrate(8);
    if (audio.paused) { userPaused = false; play(); } else { userPaused = true; pause(); }
  });
  els.mute.addEventListener("click", () => {
    audio.muted = !audio.muted;
    els.mute.textContent = audio.muted ? "🔇" : "🔊";
    els.mute.setAttribute("aria-label", audio.muted ? "Unmute music" : "Mute music");
  });
  els.next.addEventListener("click", () => {
    const i = order.indexOf(currentKey);
    setTrack(order[(i + 1) % order.length], { crossfade: true, autoplay: true });
  });
  els.prev.addEventListener("click", () => {
    const i = order.indexOf(currentKey);
    setTrack(order[(i - 1 + order.length) % order.length], { crossfade: true, autoplay: true });
  });
  els.expand.addEventListener("click", () => {
    const open = els.drawer.classList.toggle("open");
    els.expand.textContent = open ? "▾" : "▸";
    els.expand.setAttribute("aria-expanded", String(open));
  });
  els.progress.addEventListener("input", () => {
    if (audio.duration) audio.currentTime = (els.progress.value / 100) * audio.duration;
  });
  els.volume.addEventListener("input", () => { audio.volume = Number(els.volume.value); });

  audio.addEventListener("timeupdate", () => {
    if (audio.duration) {
      els.progress.value = (audio.currentTime / audio.duration) * 100;
      els.current.textContent = fmtTime(audio.currentTime);
      els.duration.textContent = fmtTime(audio.duration);
    }
  });
  audio.addEventListener("play", refreshUI);
  audio.addEventListener("pause", refreshUI);
  audio.addEventListener("ended", () => {
    const i = order.indexOf(currentKey);
    setTrack(order[(i + 1) % order.length], { crossfade: true, autoplay: true });
  });
  // A missing/corrupt file must never brick the player: try the next
  // track once, but stop after a full lap so a fully-empty /assets/music/
  // folder can't spin forever.
  audio.addEventListener("error", () => {
    refreshUI();
    consecutiveErrors++;
    if (consecutiveErrors <= MAX_AUTO_SKIPS) {
      const i = order.indexOf(currentKey);
      setTimeout(() => setTrack(order[(i + 1) % order.length], { autoplay: true }), 400);
    }
  });

  return {
    setTrack,
    play,
    pause,
    unlockAndPlay,
    get userPaused() { return userPaused; }
  };
})();
