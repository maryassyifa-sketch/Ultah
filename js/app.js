/* ==========================================================================
   JANNAH WRAPPED — Navigation & Interactive Logic (ES2020, Zero Libraries)
   Required functions per 03_BLUEPRINT.md:
   showScreen(id), burst(element), typeLetter(), countDays(),
   renderGallery(), blowCandle()
   ========================================================================== */

const state = {
  currentScreen: "amplop",
  isTransitioning: false,
  letterTimer: null,
  letterDone: false,
  daysFrame: null,
  candleBlown: false,
  audioPlaying: false,
  userPausedAudio: false,
  pausedForYoutube: false,
  autoplayUnlockBound: false,
};

const prefersReducedMotion = () =>
  window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* --------------------------------------------------------------------------
   HELPERS: IMAGE FALLBACK & DOM BINDING
   -------------------------------------------------------------------------- */
function attachImageFallback(img) {
  if (!img || img.dataset.fallbackBound === "1") return;
  img.dataset.fallbackBound = "1";

  const showFallback = () => {
    const parent = img.parentElement;
    if (!parent || parent.querySelector(".photo-fallback")) return;
    img.hidden = true;
    const box = document.createElement("div");
    box.className = "photo-fallback";
    box.setAttribute("role", "img");
    box.setAttribute("aria-label", img.alt || "Foto kenangan");
    box.innerHTML = `
      <svg viewBox="0 0 32 32" class="photo-fallback-heart" aria-hidden="true">
        <path d="M16 28 C15 27 3 19 3 11 C3 6.5 6.5 3 10.8 3 C13.2 3 15 4.2 16 6 C17 4.2 18.8 3 21.2 3 C25.5 3 29 6.5 29 11 C29 19 17 27 16 28 Z" />
      </svg>
      <span class="photo-fallback-text">Kenangan Kita</span>
    `;
    parent.appendChild(box);
  };

  img.addEventListener("error", showFallback, { once: true });
  if (img.complete && img.naturalWidth === 0) {
    showFallback();
  }
}

function hydrateFromConfig() {
  if (typeof CONFIG === "undefined") return;

  const setText = (id, value) => {
    const el = document.getElementById(id);
    if (el && typeof value === "string") el.textContent = value;
  };

  /* Layar 1: Amplop */
  setText("amplop-title", CONFIG.amplop.judul);
  setText("amplop-hint", CONFIG.amplop.petunjuk);
  setText("amplop-card-label", CONFIG.amplop.labelKartu);

  /* Layar 2: Ucapan */
  setText("ucapan-line-1", CONFIG.ucapan.barisAtas);
  setText("ucapan-line-2", CONFIG.ucapan.barisBawah);
  setText("ucapan-date", CONFIG.ucapan.tanggal);
  setText("ucapan-subtext", CONFIG.ucapan.subjudul);
  setText("ucapan-cta-text", CONFIG.ucapan.tombol);

  /* Layar 3: Menu */
  setText("menu-title", CONFIG.menu.judul);
  setText("menu-subtitle", CONFIG.menu.subjudul);

  /* Layar 4: Journey */
  setText("journey-title", CONFIG.journey.judul);
  setText("journey-range", CONFIG.journey.rentang);
  setText("journey-days-label", CONFIG.journey.labelHari);
  setText("gallery-title", CONFIG.journey.judulGaleri);
  setText("gallery-hint", CONFIG.journey.petunjukGaleri);

  const cardsWrap = document.getElementById("memory-cards");
  if (cardsWrap) {
    cardsWrap.innerHTML = "";
    CONFIG.journey.kenangan.forEach((item) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "memory-card";
      card.innerHTML = `
        <div class="memory-card-top">
          <span class="memory-card-label">${item.label}</span>
          <span class="memory-card-num">${item.nomor}</span>
        </div>
        <h2 class="memory-card-title">${item.judul}</h2>
        <p class="memory-card-text">${item.isi}</p>
      `;
      card.addEventListener("click", () => burst(card));
      cardsWrap.appendChild(card);
    });
  }

  /* Layar 5: Moment */
  setText("moment-title", CONFIG.moment.judul);
  setText("letter-hint", CONFIG.moment.petunjukSurat);
  setText("moment-music-label", CONFIG.moment.tombolLagu);
  const momentImg = document.getElementById("moment-photo-img");
  if (momentImg) {
    momentImg.src = CONFIG.moment.fotoUtama;
    momentImg.alt = CONFIG.moment.altFotoUtama;
  }

  /* Layar 6: Playlist */
  setText("playlist-title", CONFIG.playlist.judul);
  setText("playlist-song-title", CONFIG.playlist.judulLagu);
  setText("playlist-song-artist", CONFIG.playlist.artis);
  setText("playlist-audio-label", CONFIG.playlist.tombolAudioPutar);
  const playlistImgs = document.querySelectorAll("#playlist-frames img");
  CONFIG.playlist.fotoBingkai.forEach((item, idx) => {
    if (playlistImgs[idx]) {
      playlistImgs[idx].src = item.src;
      playlistImgs[idx].alt = item.alt;
    }
  });

  /* Layar 7: Gift */
  setText("gift-title", CONFIG.gift.judul);
  setText("gift-subtitle", CONFIG.gift.subjudul);
  setText("gift-date-tag", CONFIG.gift.tanggalUltah);
  setText("btn-blow-candle", CONFIG.gift.tombolTiup);
  setText("anniv-badge", CONFIG.gift.penutup.lencana);
  setText("anniv-title", CONFIG.gift.penutup.judul);
  setText("anniv-message", CONFIG.gift.penutup.pesan);
  setText("anniv-sign", CONFIG.gift.penutup.tandaTangan);
  setText("btn-relight", CONFIG.gift.tombolUlang);

  /* Tombol Kembali labels */
  document.querySelectorAll(".btn-back-text").forEach((span) => {
    span.textContent = CONFIG.tombolKembali;
  });

  /* Bind broken-image fallback to all static photos */
  document.querySelectorAll('img[data-fallback="true"]').forEach(attachImageFallback);
}

/* --------------------------------------------------------------------------
   1. burst(element) — Animated SVG Hearts & Sparkles Burst
   -------------------------------------------------------------------------- */
function burst(element) {
  const layer = document.getElementById("burst-layer");
  if (!layer) return;

  let ox = window.innerWidth / 2;
  let oy = window.innerHeight / 2;

  if (element && typeof element.getBoundingClientRect === "function") {
    const rect = element.getBoundingClientRect();
    if (rect.width > 0 || rect.height > 0) {
      ox = rect.left + rect.width / 2;
      oy = rect.top + rect.height / 2;
    }
  }

  const colors = ["#ff7eb6", "#c9a7f5", "#fff6fb", "#ff7eb6", "#6b2a8f"];
  const count = prefersReducedMotion() ? 4 : 14;

  for (let i = 0; i < count; i += 1) {
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
    const dist = 48 + Math.random() * 76;
    const tx = Math.cos(angle) * dist;
    const ty = Math.sin(angle) * dist - 20;
    const size = 12 + Math.random() * 14;
    const color = colors[i % colors.length];
    const isSparkle = i % 4 === 0;

    const el = document.createElement("span");
    el.className = "burst-particle";
    el.style.setProperty("--ox", `${ox}px`);
    el.style.setProperty("--oy", `${oy}px`);
    el.style.setProperty("--tx", `${tx.toFixed(1)}px`);
    el.style.setProperty("--ty", `${ty.toFixed(1)}px`);
    el.style.setProperty("--psize", `${size.toFixed(1)}px`);
    el.style.setProperty("--rot", `${((Math.random() - 0.5) * 90).toFixed(0)}deg`);
    el.style.setProperty("--pdur", `${(640 + Math.random() * 300).toFixed(0)}ms`);

    el.innerHTML = isSparkle
      ? `<svg viewBox="0 0 24 24" width="100%" height="100%"><path d="M12 1 L14.6 9.4 L23 12 L14.6 14.6 L12 23 L9.4 14.6 L1 12 L9.4 9.4 Z" fill="${color}" /></svg>`
      : `<svg viewBox="0 0 24 24" width="100%" height="100%"><path d="M12 21 C11.2 20.2 2 14.2 2 8.2 C2 4.8 4.7 2.2 8 2.2 C9.8 2.2 11.2 3.1 12 4.5 C12.8 3.1 14.2 2.2 16 2.2 C19.3 2.2 22 4.8 22 8.2 C22 14.2 12.8 20.2 12 21 Z" fill="${color}" /></svg>`;

    layer.appendChild(el);
    window.setTimeout(() => el.remove(), 1050);
  }
}

/* Large blurred floating hearts for envelope-to-ucapan transition */
function spawnBlurredTransitionHearts() {
  const container = document.getElementById("transition-hearts");
  if (!container || prefersReducedMotion()) return;

  const specs = [
    { x: "26%", y: "48%", size: 170, blur: 10, dx: -26, dy: -90, color: "#ff7eb6" },
    { x: "72%", y: "44%", size: 140, blur: 12, dx: 34, dy: -115, color: "#c9a7f5" },
    { x: "50%", y: "58%", size: 195, blur: 14, dx: 6, dy: -140, color: "#ff7eb6" },
    { x: "38%", y: "66%", size: 120, blur: 8, dx: -18, dy: -110, color: "#fff6fb" },
  ];

  specs.forEach((s) => {
    const heart = document.createElement("span");
    heart.className = "blurred-float-heart";
    heart.style.setProperty("--x", s.x);
    heart.style.setProperty("--y", s.y);
    heart.style.setProperty("--size", `${s.size}px`);
    heart.style.setProperty("--blur", `${s.blur}px`);
    heart.style.setProperty("--dx", `${s.dx}px`);
    heart.style.setProperty("--dy", `${s.dy}px`);
    heart.style.setProperty("--rot-start", `${s.dx < 0 ? -16 : 14}deg`);
    heart.style.setProperty("--rot-end", `${s.dx < 0 ? 12 : -12}deg`);
    heart.innerHTML = `<svg viewBox="0 0 100 100" width="100%" height="100%"><path d="M50 90 C46 86 8 60 8 33 C8 17 20 7 34 7 C42 7 47 11 50 17 C53 11 58 7 66 7 C80 7 92 17 92 33 C92 60 54 86 50 90 Z" fill="${s.color}" /></svg>`;
    container.appendChild(heart);
    window.setTimeout(() => heart.remove(), 1350);
  });
}

/* --------------------------------------------------------------------------
   2. PLAYLIST VIDEO MANAGEMENT (starts only on tap, stops on leave)
   -------------------------------------------------------------------------- */
function renderPlaylistCover() {
  const slot = document.getElementById("video-slot");
  const stage = document.getElementById("playlist-stage");
  if (!slot) return;

  if (stage) stage.classList.remove("is-playing");
  slot.innerHTML = "";

  const ytId = (CONFIG.youtubeId || "").trim();
  if (!ytId) {
    const empty = document.createElement("div");
    empty.className = "video-empty-state";
    empty.textContent = CONFIG.playlist.pesanKosong;
    slot.appendChild(empty);
    return;
  }

  const coverBtn = document.createElement("button");
  coverBtn.type = "button";
  coverBtn.className = "video-cover-btn";
  coverBtn.id = "playlist-play-btn";
  coverBtn.setAttribute("aria-label", `Putar ${CONFIG.playlist.judulLagu} oleh ${CONFIG.playlist.artis}`);
  coverBtn.innerHTML = `
    <span class="video-play-circle" aria-hidden="true">
      <svg viewBox="0 0 24 24"><polygon points="6,4 20,12 6,20" fill="currentColor" /></svg>
    </span>
    <span class="video-cover-title">${CONFIG.playlist.judulLagu} · ${CONFIG.playlist.artis}</span>
    <span class="video-cover-hint">${CONFIG.playlist.petunjukPutar}</span>
  `;

  coverBtn.addEventListener("click", () => {
    burst(coverBtn);
    startPlaylistVideo(ytId);
  });

  slot.appendChild(coverBtn);
}

function startPlaylistVideo(ytId) {
  const slot = document.getElementById("video-slot");
  const stage = document.getElementById("playlist-stage");
  if (!slot || !ytId) return;

  /* Pause background MP3 so YouTube video and MP3 never overlap */
  if (state.audioPlaying) {
    state.pausedForYoutube = true;
    pauseSongAudio(false);
  }

  slot.innerHTML = "";
  const iframe = document.createElement("iframe");
  iframe.src = `https://www.youtube.com/embed/${encodeURIComponent(ytId)}?autoplay=1&rel=0`;
  iframe.title = `${CONFIG.playlist.judulLagu} - ${CONFIG.playlist.artis}`;
  iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
  iframe.referrerPolicy = "strict-origin-when-cross-origin";
  iframe.allowFullscreen = true;
  slot.appendChild(iframe);

  if (stage) stage.classList.add("is-playing");
}

function stopPlaylistVideo() {
  const slot = document.getElementById("video-slot");
  const stage = document.getElementById("playlist-stage");
  if (stage && !state.audioPlaying) stage.classList.remove("is-playing");
  if (slot && slot.querySelector("iframe")) {
    renderPlaylistCover();
  }
  /* Resume background MP3 if it was playing before YouTube started */
  if (state.pausedForYoutube && !state.userPausedAudio) {
    state.pausedForYoutube = false;
    startSongAudio(false);
  }
}

/* --------------------------------------------------------------------------
   3. CONTINUOUS BACKGROUND MP3 PLAYER — About You (The 1975)
   Auto-starts immediately on open (with seamless first-tap unlock on mobile
   browsers that restrict unmuted autoplay) and stays synced across all screens
   -------------------------------------------------------------------------- */
function formatAudioTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return "";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

function getAudioElement() {
  const audio = document.getElementById("bg-audio");
  if (audio && CONFIG.lagu && !audio.dataset.srcBound) {
    audio.src = CONFIG.lagu;
    audio.loop = true;
    audio.dataset.srcBound = "1";
  }
  return audio;
}

function syncAudioUI(errorText) {
  const audio = document.getElementById("bg-audio");
  const playing = state.audioPlaying;

  const timeStr =
    audio && Number.isFinite(audio.duration) && audio.duration > 0
      ? `${formatAudioTime(audio.currentTime)} / ${formatAudioTime(audio.duration)}`
      : audio && audio.currentTime > 0
        ? formatAudioTime(audio.currentTime)
        : "";

  /* Sync Floating Global Button */
  const floatBtn = document.getElementById("floating-music-btn");
  const floatState = document.getElementById("floating-music-state");
  if (floatBtn) {
    floatBtn.classList.toggle("is-playing", playing);
    floatBtn.setAttribute("aria-pressed", String(playing));
  }
  if (floatState) {
    floatState.textContent = playing ? "Jeda" : "Putar";
  }

  /* Sync Moment vinyl button */
  const momentBtn = document.getElementById("moment-music-btn");
  const momentLabel = document.getElementById("moment-music-label");
  const momentTime = document.getElementById("moment-music-time");

  if (momentBtn) {
    momentBtn.classList.toggle("is-playing", playing);
    momentBtn.setAttribute("aria-pressed", String(playing));
  }
  if (momentLabel) {
    momentLabel.textContent = playing ? CONFIG.moment.tombolLaguAktif : CONFIG.moment.tombolLagu;
  }
  if (momentTime) {
    if (errorText) {
      momentTime.textContent = errorText;
    } else if (playing && timeStr) {
      momentTime.textContent = timeStr;
    } else {
      momentTime.textContent = CONFIG.playlist.judulLagu;
    }
  }

  /* Sync Playlist MP3 button & spinning props */
  const playlistBtn = document.getElementById("playlist-audio-btn");
  const playlistLabel = document.getElementById("playlist-audio-label");
  const playlistTime = document.getElementById("playlist-audio-time");
  const playlistStage = document.getElementById("playlist-stage");

  if (playlistBtn) {
    playlistBtn.classList.toggle("is-playing", playing);
    playlistBtn.setAttribute("aria-pressed", String(playing));
  }
  if (playlistLabel) {
    playlistLabel.textContent = playing
      ? CONFIG.playlist.tombolAudioJeda
      : CONFIG.playlist.tombolAudioPutar;
  }
  if (playlistTime) {
    if (errorText) {
      playlistTime.textContent = errorText;
    } else {
      playlistTime.textContent = playing ? timeStr : "";
    }
  }
  if (playlistStage) {
    const hasIframe = Boolean(document.querySelector("#video-slot iframe"));
    playlistStage.classList.toggle("is-playing", playing || hasIframe);
  }
}

function startSongAudio(isAutoAttempt = false) {
  const audio = getAudioElement();
  if (!audio) return;

  if (!audio.paused && !audio.ended) {
    state.audioPlaying = true;
    syncAudioUI();
    return;
  }

  const playPromise = audio.play();
  if (playPromise && typeof playPromise.then === "function") {
    playPromise
      .then(() => {
        state.audioPlaying = true;
        state.userPausedAudio = false;
        removeAutoplayUnlockListeners();
        syncAudioUI();
      })
      .catch(() => {
        state.audioPlaying = false;
        if (isAutoAttempt) {
          bindAutoplayUnlockListeners();
          syncAudioUI();
        } else {
          syncAudioUI(CONFIG.moment.laguError);
        }
      });
  } else {
    state.audioPlaying = !audio.paused;
    syncAudioUI();
  }
}

function pauseSongAudio(isUserAction = true) {
  const audio = document.getElementById("bg-audio");
  if (audio) {
    audio.pause();
  }
  state.audioPlaying = false;
  if (isUserAction) {
    state.userPausedAudio = true;
    state.pausedForYoutube = false;
    removeAutoplayUnlockListeners();
  }
  syncAudioUI();
}

function toggleSongAudio(sourceContext, triggerBtn) {
  if (state.audioPlaying) {
    pauseSongAudio(true);
    return;
  }

  /* If starting MP3 while YouTube iframe is open, stop YouTube first */
  if (document.querySelector("#video-slot iframe")) {
    state.pausedForYoutube = false;
    stopPlaylistVideo();
  }

  state.userPausedAudio = false;
  if (triggerBtn) burst(triggerBtn);
  startSongAudio(false);
}

function handleFirstGestureUnlock(event) {
  if (state.userPausedAudio || state.audioPlaying) {
    removeAutoplayUnlockListeners();
    return;
  }
  /* Let dedicated music buttons handle their own click without double-toggling */
  if (
    event &&
    event.target &&
    typeof event.target.closest === "function" &&
    event.target.closest("#floating-music-btn, #moment-music-btn, #playlist-audio-btn")
  ) {
    return;
  }
  startSongAudio(true);
}

function bindAutoplayUnlockListeners() {
  if (state.autoplayUnlockBound) return;
  state.autoplayUnlockBound = true;
  document.addEventListener("pointerdown", handleFirstGestureUnlock, { capture: true, passive: true });
  document.addEventListener("touchstart", handleFirstGestureUnlock, { capture: true, passive: true });
  document.addEventListener("click", handleFirstGestureUnlock, { capture: true, passive: true });
  document.addEventListener("keydown", handleFirstGestureUnlock, { capture: true });
}

function removeAutoplayUnlockListeners() {
  if (!state.autoplayUnlockBound) return;
  state.autoplayUnlockBound = false;
  document.removeEventListener("pointerdown", handleFirstGestureUnlock, { capture: true });
  document.removeEventListener("touchstart", handleFirstGestureUnlock, { capture: true });
  document.removeEventListener("click", handleFirstGestureUnlock, { capture: true });
  document.removeEventListener("keydown", handleFirstGestureUnlock, { capture: true });
}

/* --------------------------------------------------------------------------
   4. FALLING ROSE PETALS FOR MOMENT SCREEN
   -------------------------------------------------------------------------- */
function startRosePetals() {
  const layer = document.getElementById("petals-layer");
  if (!layer || prefersReducedMotion()) return;
  layer.innerHTML = "";

  const petalColors = ["#ff7eb6", "#c9a7f5", "#6b2a8f", "#ff7eb6"];
  for (let i = 0; i < 12; i += 1) {
    const p = document.createElement("span");
    p.className = "rose-petal";
    p.style.setProperty("--px", `${(6 + i * 8.2) % 94}%`);
    p.style.setProperty("--pw", `${14 + (i % 4) * 4}px`);
    p.style.setProperty("--ph", `${18 + (i % 3) * 5}px`);
    p.style.setProperty("--pd", `${6.5 + (i % 5) * 1.4}s`);
    p.style.setProperty("--pdelay", `${(i * 0.72).toFixed(2)}s`);
    p.style.setProperty("--sway", `${i % 2 === 0 ? 28 : -28}px`);
    const fill = petalColors[i % petalColors.length];
    p.innerHTML = `<svg viewBox="0 0 24 30" width="100%" height="100%"><path d="M12,2 C20,6 23,16 18,24 C14,29 8,28 5,22 C1,14 5,5 12,2 Z" fill="${fill}" fill-opacity="0.72" /></svg>`;
    layer.appendChild(p);
  }
}

function clearRosePetals() {
  const layer = document.getElementById("petals-layer");
  if (layer) layer.innerHTML = "";
}

/* --------------------------------------------------------------------------
   5. showScreen(id) — Screen Navigation + Cleanup
   -------------------------------------------------------------------------- */
function showScreen(id) {
  const nextSection = document.getElementById(id);
  if (!nextSection) return;

  const prevId = state.currentScreen;
  const prevSection = document.getElementById(prevId);

  /* Stop YouTube video immediately when leaving playlist (per 03_BLUEPRINT.md);
     background MP3 keeps playing smoothly across screens */
  if (prevId === "playlist" && id !== "playlist") {
    stopPlaylistVideo();
  }
  /* Cleanup timers & ambient effects from previous screen */
  if (prevId === "moment" && id !== "moment") {
    clearRosePetals();
    if (state.letterTimer) {
      window.clearInterval(state.letterTimer);
      state.letterTimer = null;
    }
  }
  if (prevId === "journey" && id !== "journey" && state.daysFrame) {
    window.cancelAnimationFrame(state.daysFrame);
    state.daysFrame = null;
  }
  if (prevId === "gift" && id !== "gift") {
    const fx = document.getElementById("gift-effects");
    if (fx) fx.innerHTML = "";
  }

  const activateNext = () => {
    document.querySelectorAll(".screen").forEach((sec) => {
      sec.classList.remove("is-active", "is-leaving", "is-revealed");
      sec.hidden = true;
    });

    nextSection.hidden = false;
    window.scrollTo({ top: 0, behavior: "auto" });

    /* Force reflow for smooth fade-in */
    void nextSection.offsetWidth;
    nextSection.classList.add("is-active");
    state.currentScreen = id;

    /* Per-screen entrance hooks */
    if (id === "ucapan") {
      window.requestAnimationFrame(() => {
        nextSection.classList.add("is-revealed");
      });
    } else if (id === "journey") {
      countDays();
      renderGallery();
    } else if (id === "moment") {
      startRosePetals();
      typeLetter();
    } else if (id === "playlist") {
      renderPlaylistCover();
    } else if (id === "gift") {
      resetCandleView(false);
    }

    const heading = nextSection.querySelector("h1");
    if (heading) {
      heading.setAttribute("tabindex", "-1");
      heading.focus({ preventScroll: true });
    }
  };

  if (prevSection && prevSection !== nextSection && !prefersReducedMotion()) {
    prevSection.classList.add("is-leaving");
    window.setTimeout(activateNext, 240);
  } else {
    activateNext();
  }
}

/* --------------------------------------------------------------------------
   6. countDays() — Journey Counter Animation (0 -> 365)
   -------------------------------------------------------------------------- */
function countDays() {
  const counterEl = document.getElementById("days-counter");
  if (!counterEl) return;

  if (state.daysFrame) {
    window.cancelAnimationFrame(state.daysFrame);
    state.daysFrame = null;
  }

  const target = (CONFIG.journey && CONFIG.journey.targetHari) || 365;
  if (prefersReducedMotion()) {
    counterEl.textContent = String(target);
    return;
  }

  const duration = 1650;
  const startTime = performance.now();
  counterEl.textContent = "0";

  const step = (now) => {
    const progress = Math.min((now - startTime) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    counterEl.textContent = String(Math.round(eased * target));

    if (progress < 1) {
      state.daysFrame = window.requestAnimationFrame(step);
    } else {
      counterEl.textContent = String(target);
      state.daysFrame = null;
    }
  };

  state.daysFrame = window.requestAnimationFrame(step);
}

/* --------------------------------------------------------------------------
   7. renderGallery() — 8 Flippable Polaroids Without Duplication
   -------------------------------------------------------------------------- */
function renderGallery() {
  const grid = document.getElementById("polaroid-grid");
  if (!grid || !Array.isArray(CONFIG.foto)) return;

  /* Always clear before rendering so reopening Journey never duplicates */
  grid.innerHTML = "";

  const tilts = [-2.8, 2.3, 1.9, -2.5, -2.1, 2.7, 2.2, -2.6];

  CONFIG.foto.forEach((item, index) => {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "polaroid-card";
    card.setAttribute("aria-pressed", "false");
    card.setAttribute("aria-label", `Foto kenangan ${index + 1}. Ketuk untuk membalik polaroid.`);
    card.style.setProperty("--tilt", `${tilts[index % tilts.length]}deg`);
    card.style.setProperty("--delay", `${(index * 0.08).toFixed(2)}s`);

    const numLabel = String(index + 1).padStart(2, "0");

    card.innerHTML = `
      <span class="polaroid-inner">
        <span class="polaroid-face polaroid-front">
          <span class="polaroid-front-photo">
            <img src="${item.src}" alt="Kenangan ${numLabel}" />
          </span>
          <span class="polaroid-front-footer">
            <span>#${numLabel}</span>
            <span>ketuk</span>
          </span>
        </span>
        <span class="polaroid-face polaroid-back">
          <svg viewBox="0 0 24 24" class="polaroid-back-heart" aria-hidden="true">
            <path d="M12 21 C11.2 20.2 2 14.2 2 8.2 C2 4.8 4.7 2.2 8 2.2 C9.8 2.2 11.2 3.1 12 4.5 C12.8 3.1 14.2 2.2 16 2.2 C19.3 2.2 22 4.8 22 8.2 C22 14.2 12.8 20.2 12 21 Z" />
          </svg>
          <p class="polaroid-back-text">${item.cerita}</p>
          <span class="polaroid-back-hint">ketuk untuk kembali</span>
        </span>
      </span>
    `;

    const img = card.querySelector("img");
    attachImageFallback(img);

    card.addEventListener("click", () => {
      const flipped = card.classList.toggle("is-flipped");
      card.setAttribute("aria-pressed", String(flipped));
      burst(card);
    });

    grid.appendChild(card);
  });
}

/* --------------------------------------------------------------------------
   8. typeLetter() — Typewriter Letter (Tap Reveals Everything Immediately)
   -------------------------------------------------------------------------- */
function finishLetterImmediately() {
  const textEl = document.getElementById("letter-text");
  const hintEl = document.getElementById("letter-hint");
  if (state.letterTimer) {
    window.clearInterval(state.letterTimer);
    state.letterTimer = null;
  }
  if (textEl) {
    textEl.textContent = CONFIG.surat;
    textEl.classList.remove("is-typing");
  }
  if (hintEl) hintEl.hidden = true;
  state.letterDone = true;
}

function typeLetter() {
  const textEl = document.getElementById("letter-text");
  const hintEl = document.getElementById("letter-hint");
  if (!textEl || typeof CONFIG.surat !== "string") return;

  if (state.letterTimer) {
    window.clearInterval(state.letterTimer);
    state.letterTimer = null;
  }

  if (prefersReducedMotion()) {
    finishLetterImmediately();
    return;
  }

  const fullText = CONFIG.surat;
  let index = 0;
  state.letterDone = false;
  textEl.textContent = "";
  textEl.classList.add("is-typing");
  if (hintEl) hintEl.hidden = false;

  state.letterTimer = window.setInterval(() => {
    /* Advance 2 characters per tick for warm, readable pacing */
    index = Math.min(index + 2, fullText.length);
    textEl.textContent = fullText.slice(0, index);

    if (index >= fullText.length) {
      finishLetterImmediately();
    }
  }, 26);
}

/* --------------------------------------------------------------------------
   9. blowCandle() — Extinguish Candles + Confetti + Balloons + Anniversary
   -------------------------------------------------------------------------- */
function launchGiftCelebration() {
  const fx = document.getElementById("gift-effects");
  if (!fx || prefersReducedMotion()) return;

  fx.innerHTML = "";

  /* Confetti ribbons strictly in design tokens */
  const confettiColors = ["#ff7eb6", "#c9a7f5", "#fff6fb", "#6b2a8f"];
  for (let i = 0; i < 42; i += 1) {
    const piece = document.createElement("span");
    piece.className = "confetti-piece";
    piece.style.setProperty("--cx", `${(Math.random() * 98).toFixed(1)}%`);
    piece.style.setProperty("--cw", `${(7 + Math.random() * 6).toFixed(1)}px`);
    piece.style.setProperty("--ch", `${(12 + Math.random() * 10).toFixed(1)}px`);
    piece.style.setProperty("--ccolor", confettiColors[i % confettiColors.length]);
    piece.style.setProperty("--cdur", `${(2.6 + Math.random() * 1.9).toFixed(2)}s`);
    piece.style.setProperty("--cdelay", `${(Math.random() * 0.7).toFixed(2)}s`);
    piece.style.setProperty("--cdrift", `${((Math.random() - 0.5) * 110).toFixed(0)}px`);
    piece.style.setProperty("--crot", `${((Math.random() - 0.5) * 900).toFixed(0)}deg`);
    fx.appendChild(piece);
  }

  /* Rising glossy SVG balloons framed gracefully across the viewport */
  const balloonSpecs = [
    { x: "3%", color: "#ff7eb6", size: 52, dur: 4.8, delay: 0.05 },
    { x: "14%", color: "#c9a7f5", size: 46, dur: 5.2, delay: 0.3 },
    { x: "32%", color: "#fff6fb", size: 48, dur: 4.5, delay: 0.15 },
    { x: "52%", color: "#ff7eb6", size: 54, dur: 5.1, delay: 0.0 },
    { x: "72%", color: "#c9a7f5", size: 48, dur: 4.9, delay: 0.4 },
    { x: "84%", color: "#ff7eb6", size: 50, dur: 4.7, delay: 0.2 },
    { x: "91%", color: "#6b2a8f", size: 48, dur: 5.4, delay: 0.45 },
  ];

  balloonSpecs.forEach((b, idx) => {
    const wrap = document.createElement("span");
    wrap.className = "balloon-item";
    wrap.style.setProperty("--bx", b.x);
    wrap.style.setProperty("--bsize", `${b.size}px`);
    wrap.style.setProperty("--bdur", `${b.dur}s`);
    wrap.style.setProperty("--bdelay", `${b.delay}s`);
    wrap.style.setProperty("--bsway", `${idx % 2 === 0 ? 22 : -22}px`);
    wrap.innerHTML = `
      <svg viewBox="0 0 64 112" width="100%" height="100%">
        <path d="M32,68 C26,80 38,92 31,110" fill="none" stroke="#fff6fb" stroke-opacity="0.72" stroke-width="1.6" />
        <ellipse cx="32" cy="34" rx="24" ry="30" fill="${b.color}" stroke="#fff6fb" stroke-opacity="0.38" stroke-width="1.2" />
        <polygon points="28,64 36,64 32,70" fill="${b.color}" />
        <ellipse cx="23" cy="24" rx="5.5" ry="10" transform="rotate(-18 23 24)" fill="#fff6fb" opacity="0.36" />
      </svg>
    `;
    fx.appendChild(wrap);
  });

  window.setTimeout(() => {
    if (fx) fx.innerHTML = "";
  }, 6600);
}

function resetCandleView(forceReset = true) {
  if (!forceReset && state.candleBlown) return;
  state.candleBlown = false;
  const stage = document.getElementById("cake-stage");
  const annivCard = document.getElementById("anniv-card");
  if (stage) stage.classList.remove("is-blown");
  if (annivCard) annivCard.hidden = true;
}

function blowCandle() {
  const stage = document.getElementById("cake-stage");
  const cakeBtn = document.getElementById("cake-btn");
  const annivCard = document.getElementById("anniv-card");
  if (!stage || state.candleBlown) return;

  state.candleBlown = true;
  stage.classList.add("is-blown");
  burst(cakeBtn || stage);
  launchGiftCelebration();

  const delay = prefersReducedMotion() ? 0 : 620;
  window.setTimeout(() => {
    if (annivCard && state.candleBlown) {
      annivCard.hidden = false;
      annivCard.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "nearest" });
    }
  }, delay);
}

/* --------------------------------------------------------------------------
   10. WIRE EVENTS & INITIALIZE
   -------------------------------------------------------------------------- */
function bindEvents() {
  /* Layar 1: Envelope tap */
  const envelopeBtn = document.getElementById("envelope-btn");
  if (envelopeBtn) {
    envelopeBtn.addEventListener("click", () => {
      if (state.isTransitioning) return;
      state.isTransitioning = true;

      envelopeBtn.classList.add("is-opening");
      burst(envelopeBtn);
      spawnBlurredTransitionHearts();

      const softenDelay = prefersReducedMotion() ? 0 : 480;
      const navDelay = prefersReducedMotion() ? 20 : 1020;

      window.setTimeout(() => {
        envelopeBtn.classList.add("is-softening");
      }, softenDelay);

      window.setTimeout(() => {
        showScreen("ucapan");
        envelopeBtn.classList.remove("is-opening", "is-softening");
        state.isTransitioning = false;
      }, navDelay);
    });
  }

  /* Layar 2: Tap untuk kejutan -> Menu */
  const btnToMenu = document.getElementById("btn-to-menu");
  if (btnToMenu) {
    btnToMenu.addEventListener("click", () => {
      burst(btnToMenu);
      window.setTimeout(() => showScreen("menu"), prefersReducedMotion() ? 0 : 180);
    });
  }

  /* Interactive collage & gold-framed photos give warm tap burst */
  document.querySelectorAll(".photo-interactive").forEach((el) => {
    el.addEventListener("click", () => burst(el));
  });

  /* Layar 3: Menu 2x2 buttons */
  document.querySelectorAll(".menu-item[data-target]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.target;
      btn.classList.add("is-pressed");
      burst(btn);
      window.setTimeout(() => {
        btn.classList.remove("is-pressed");
        showScreen(target);
      }, prefersReducedMotion() ? 0 : 210);
    });
  });

  /* Layar 4-7: Tombol Kembali */
  document.querySelectorAll(".btn-back[data-back]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const backTarget = btn.dataset.back || "menu";
      burst(btn);
      showScreen(backTarget);
    });
  });

  /* Layar 5: Tap letter paper -> reveal full text immediately */
  const letterPaper = document.getElementById("letter-paper");
  if (letterPaper) {
    letterPaper.addEventListener("click", () => {
      if (!state.letterDone) {
        finishLetterImmediately();
      }
      burst(letterPaper);
    });
  }

  /* Global floating music toggle button */
  const floatingMusicBtn = document.getElementById("floating-music-btn");
  if (floatingMusicBtn) {
    floatingMusicBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleSongAudio("global", floatingMusicBtn);
    });
  }

  /* Layar 5: Play/pause About You MP3 on Moment vinyl button */
  const momentMusicBtn = document.getElementById("moment-music-btn");
  if (momentMusicBtn) {
    momentMusicBtn.addEventListener("click", () => toggleSongAudio("moment", momentMusicBtn));
  }

  /* Layar 6: Direct MP3 playback toggle on Playlist */
  const playlistAudioBtn = document.getElementById("playlist-audio-btn");
  if (playlistAudioBtn) {
    playlistAudioBtn.addEventListener("click", () => toggleSongAudio("playlist", playlistAudioBtn));
  }

  /* Audio element lifecycle events */
  const audio = getAudioElement();
  if (audio) {
    audio.addEventListener("play", () => {
      state.audioPlaying = true;
      removeAutoplayUnlockListeners();
      syncAudioUI();
    });
    audio.addEventListener("pause", () => {
      state.audioPlaying = false;
      syncAudioUI();
    });
    audio.addEventListener("timeupdate", () => {
      if (state.audioPlaying) syncAudioUI();
    });
    audio.addEventListener("loadedmetadata", () => {
      syncAudioUI();
    });
    audio.addEventListener("error", () => {
      state.audioPlaying = false;
      syncAudioUI(CONFIG.moment.laguError);
    });
  }

  /* Layar 7: Blow candle & relight */
  const cakeBtn = document.getElementById("cake-btn");
  const blowBtn = document.getElementById("btn-blow-candle");
  const relightBtn = document.getElementById("btn-relight");

  if (cakeBtn) cakeBtn.addEventListener("click", blowCandle);
  if (blowBtn) blowBtn.addEventListener("click", blowCandle);
  if (relightBtn) {
    relightBtn.addEventListener("click", () => {
      burst(relightBtn);
      resetCandleView(true);
    });
  }
}

document.addEventListener("DOMContentLoaded", () => {
  hydrateFromConfig();
  bindEvents();
  renderPlaylistCover();
  /* Immediately attempt autoplay as soon as website opens */
  startSongAudio(true);
});
