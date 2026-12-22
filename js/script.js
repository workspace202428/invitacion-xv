/* =========================================================================
   LÓGICA INTERACTIVA: SOBRE, MÚSICA, FAMILIA, CONTADOR Y LUGARES
   ========================================================================= */

(function () {
  "use strict";

  const cfg = window.INVITACION_CONFIG || {};

  // Iconos SVG minimalistas (trazo fino) para Misa, Recepción y botón Copiar
  const VENUE_ICONS = {
    iglesia: `
      <svg class="venue-icon" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <line x1="16" y1="3" x2="16" y2="9"/>
        <line x1="13" y1="5.5" x2="19" y2="5.5"/>
        <path d="M16 9 L8 16 L8 28 L24 28 L24 16 Z"/>
        <path d="M13 28 L13 22 A3 3 0 0 1 19 22 L19 28"/>
        <line x1="4" y1="28" x2="28" y2="28"/>
      </svg>
    `,
    brindis: `
      <svg class="venue-icon" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M10 6 L14.5 14 C15.4 15.8 14.3 18 12.2 18.4 C10.1 18.8 8.3 17.3 8.1 15.2 L10 6 Z"/>
        <line x1="11.8" y1="18.5" x2="10.6" y2="26"/>
        <line x1="7.8" y1="26" x2="13.4" y2="26"/>
        <path d="M22 6 L23.9 15.2 C23.7 17.3 21.9 18.8 19.8 18.4 C17.7 18 16.6 15.8 17.5 14 L22 6 Z"/>
        <line x1="20.2" y1="18.5" x2="21.4" y2="26"/>
        <line x1="18.6" y1="26" x2="24.2" y2="26"/>
        <line x1="16" y1="3" x2="16" y2="5.5"/>
      </svg>
    `
  };

  const COPY_ICON_SVG = `
    <svg class="btn-icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
      <rect x="9" y="9" width="12" height="12" rx="2"/>
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
    </svg>
  `;

  const CHECK_ICON_SVG = `
    <svg class="btn-icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <polyline points="20 6 9 17 4 12"/>
    </svg>
  `;

  // Utilidad segura para texto
  function setText(id, value, fallback = "") {
    const el = document.getElementById(id);
    if (!el) return;
    el.textContent = (value && String(value).trim()) ? String(value).trim() : fallback;
  }

  // Aviso breve flotante (toast)
  let toastTimer = null;
  function showToast(message) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove("is-visible");
    }, 3200);
  }

  /* -----------------------------------------------------------------------
     1. CARGAR DATOS DESDE config.js
     ----------------------------------------------------------------------- */
  function hydrateContent() {
    const etiqueta = cfg.etiquetaSuperior || "Mis XV Años";
    const nombre = cfg.nombreQuinceanera || "Danae";
    const fechaCfg = cfg.fecha || {};
    const fechaTxt = fechaCfg.textoCompleto || "Febrero 6, 2027";

    document.title = `${etiqueta} — ${nombre}`;

    // Vista previa dentro del sobre
    setText("peek-label", etiqueta);
    setText("peek-name", nombre);
    setText("peek-sub", fechaTxt);
    setText("env-hint", cfg.textoAbrirSobre, "Toca el sobre para abrir");

    // Monograma caligráfico en el sello del sobre (por defecto "D")
    const inicial = String(cfg.inicialesSello || "D").trim() || "D";
    setText("seal-initials", inicial, "D");

    // Portada
    setText("etiqueta-superior", etiqueta);
    setText("mensaje-invitacion", cfg.mensajeInvitacion);
    setText("nombre-quinceanera", nombre);
    setText("fecha-mes", fechaCfg.mes, "Febrero");
    setText("fecha-dia", fechaCfg.dia, "6");
    setText("fecha-anio", fechaCfg.anio, "2027");

    // Madre y padrinos
    renderPeopleBlock("bloque-padres", "titulo-padres", "lista-padres", cfg.padres, false);
    renderPeopleBlock("bloque-padrinos", "titulo-padrinos", "lista-padrinos", cfg.padrinos, true);

    // Lugares (Misa y Recepción)
    renderEvents(cfg.eventos);

    // Cierre opcional
    const closingMsg = String(cfg.mensajeCierre || "").trim();
    const closingEl = document.getElementById("mensaje-cierre");
    if (closingEl) {
      if (closingMsg) {
        closingEl.textContent = closingMsg;
        closingEl.hidden = false;
      } else {
        closingEl.hidden = true;
      }
    }
  }

  function renderPeopleBlock(blockId, titleId, listId, data, joinPairWithY) {
    const block = document.getElementById(blockId);
    const listEl = document.getElementById(listId);
    if (!block || !listEl) return;

    const cleanList = (data && Array.isArray(data.lista))
      ? data.lista.map((p) => String(p || "").trim()).filter(Boolean)
      : [];

    if (!data || !data.mostrar || cleanList.length === 0) {
      block.hidden = true;
      return;
    }

    block.hidden = false;
    setText(titleId, data.titulo, "");
    listEl.innerHTML = "";

    cleanList.forEach((persona, index) => {
      const p = document.createElement("p");
      p.className = "person-name";
      p.textContent = persona;
      listEl.appendChild(p);

      // Conector elegante "y" entre dos nombres (ej. padrinos)
      if (joinPairWithY && cleanList.length === 2 && index === 0) {
        const sep = document.createElement("span");
        sep.className = "name-connector";
        sep.textContent = "y";
        listEl.appendChild(sep);
      }
    });
  }

  /* -----------------------------------------------------------------------
     2. COPIAR DIRECCIÓN (MODERNO + RESPALDO PARA MÓVILES)
     ----------------------------------------------------------------------- */
  function fallbackCopy(text) {
    const temp = document.createElement("textarea");
    temp.value = text;
    temp.setAttribute("readonly", "");
    temp.style.position = "fixed";
    temp.style.top = "-9999px";
    document.body.appendChild(temp);
    temp.select();
    temp.setSelectionRange(0, text.length);

    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch (_) {
      ok = false;
    }
    document.body.removeChild(temp);
    return ok;
  }

  async function copyVenueAddress(textToCopy, buttonEl, labelEl, feedbackEl) {
    let copied = false;
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(textToCopy);
        copied = true;
      } catch (_) {
        copied = fallbackCopy(textToCopy);
      }
    } else {
      copied = fallbackCopy(textToCopy);
    }

    const prevTimer = Number(buttonEl.dataset.resetTimer || 0);
    if (prevTimer) clearTimeout(prevTimer);

    const iconSlot = buttonEl.querySelector(".btn-icon-slot");

    if (copied) {
      buttonEl.classList.add("is-copied");
      if (iconSlot) iconSlot.innerHTML = CHECK_ICON_SVG;
      if (labelEl) labelEl.textContent = "¡Copiado!";
      if (feedbackEl) feedbackEl.textContent = "Dirección copiada. Ya puedes pegarla en tu app de mapas.";
    } else {
      if (feedbackEl) feedbackEl.textContent = "No se pudo copiar automáticamente; selecciona la dirección manualmente.";
    }

    const timerId = setTimeout(() => {
      buttonEl.classList.remove("is-copied");
      if (iconSlot) iconSlot.innerHTML = COPY_ICON_SVG;
      if (labelEl) labelEl.textContent = "Copiar dirección";
    }, 2600);

    buttonEl.dataset.resetTimer = String(timerId);
  }

  function renderEvents(eventos) {
    const container = document.getElementById("eventos-container");
    if (!container) return;
    container.innerHTML = "";

    if (!Array.isArray(eventos) || eventos.length === 0) return;

    eventos.forEach((ev) => {
      const card = document.createElement("div");
      card.className = "venue-card";

      // Icono minimalista según tipo
      const iconKey = ev.icono && VENUE_ICONS[ev.icono] ? ev.icono : "";
      if (iconKey) {
        const iconWrap = document.createElement("div");
        iconWrap.innerHTML = VENUE_ICONS[iconKey];
        if (iconWrap.firstElementChild) card.appendChild(iconWrap.firstElementChild);
      }

      // Título (Misa / Recepción)
      if (ev.titulo) {
        const title = document.createElement("h3");
        title.className = "venue-title";
        title.textContent = ev.titulo;
        card.appendChild(title);
      }

      // Nombre del lugar
      if (ev.nombreLugar) {
        const name = document.createElement("p");
        name.className = "venue-name";
        name.textContent = ev.nombreLugar;
        card.appendChild(name);
      }

      // Hora (solo se muestra si está definida en config.js)
      const horaClean = String(ev.hora || "").trim();
      if (horaClean) {
        const timeBadge = document.createElement("p");
        timeBadge.className = "venue-time-badge";
        timeBadge.textContent = horaClean;
        card.appendChild(timeBadge);
      }

      // Dirección
      const dirClean = String(ev.direccionCompleta || "").trim();
      if (dirClean) {
        const addr = document.createElement("p");
        addr.className = "venue-address";
        addr.textContent = dirClean;
        card.appendChild(addr);

        const copyBtn = document.createElement("button");
        copyBtn.type = "button";
        copyBtn.className = "btn-copy";

        const iconSlot = document.createElement("span");
        iconSlot.className = "btn-icon-slot";
        iconSlot.style.display = "inline-flex";
        iconSlot.innerHTML = COPY_ICON_SVG;

        const btnLabel = document.createElement("span");
        btnLabel.textContent = "Copiar dirección";

        copyBtn.appendChild(iconSlot);
        copyBtn.appendChild(btnLabel);

        const feedback = document.createElement("p");
        feedback.className = "copy-feedback";
        feedback.setAttribute("role", "status");
        feedback.setAttribute("aria-live", "polite");

        const fullCopyText = ev.nombreLugar ? `${ev.nombreLugar} — ${dirClean}` : dirClean;
        copyBtn.addEventListener("click", () => {
          copyVenueAddress(fullCopyText, copyBtn, btnLabel, feedback);
        });

        card.appendChild(copyBtn);
        card.appendChild(feedback);
      }

      container.appendChild(card);
    });
  }

  /* -----------------------------------------------------------------------
     3. MÚSICA DE FONDO (AUTOPLAY AL ABRIR, FADE-IN Y CONTROL MANUAL)
     ----------------------------------------------------------------------- */
  const audio = document.getElementById("bg-music");
  const musicBtn = document.getElementById("music-btn");
  const overlay = document.getElementById("envelope-overlay");

  const musicaCfg = cfg.musica || {};
  const audioSrc = String(musicaCfg.archivo || "").trim();
  const iniciarAlAbrir = musicaCfg.iniciarAlAbrir !== false;
  const rawVol = Number(musicaCfg.volumen);
  const targetVolume = Number.isFinite(rawVol) ? Math.min(1, Math.max(0.05, rawVol)) : 0.7;
  const rawFade = Number(musicaCfg.fadeInMs);
  const fadeInMs = Number.isFinite(rawFade) ? Math.min(5000, Math.max(0, rawFade)) : 1800;

  let userPaused = false;          // true solo cuando el invitado la pausa manualmente
  let autoplayBlocked = false;     // true si el navegador bloqueó el inicio automático
  let audioLoadFailed = false;     // true si no existe o no se pudo leer el archivo .mp3
  let playInFlight = false;        // evita llamadas encimadas a audio.play()
  let hasStartedOnce = false;      // distingue primer inicio vs. reanudar desde pausa
  let pendingBlockedToast = false; // muestra el aviso cuando termine de abrir el sobre
  let pendingFade = null;          // { from, to, duration } consumido una sola vez
  let fadeTimer = null;

  function restoreVolume() {
    if (!audio) return;
    try {
      audio.volume = targetVolume;
    } catch (_) {
      // Algunos navegadores móviles (como Safari en iOS) controlan el volumen desde el dispositivo
    }
  }

  function cancelFade() {
    if (fadeTimer !== null) {
      clearInterval(fadeTimer);
      fadeTimer = null;
    }
  }

  function startVolumeFade(fromVol, toVol, durationMs) {
    if (!audio) return;
    cancelFade();
    if (!durationMs || durationMs <= 0) {
      restoreVolume();
      return;
    }

    const startTime = Date.now();
    try {
      audio.volume = fromVol;
    } catch (_) {
      return;
    }

    fadeTimer = setInterval(() => {
      if (!audio || audio.paused || userPaused) {
        cancelFade();
        return;
      }
      const progress = Math.min(1, (Date.now() - startTime) / durationMs);
      const currentVol = fromVol + (toVol - fromVol) * progress;
      try {
        audio.volume = Math.min(1, Math.max(0, currentVol));
      } catch (_) {
        cancelFade();
        return;
      }
      if (progress >= 1) {
        cancelFade();
      }
    }, 50);
  }

  function consumePendingFade() {
    if (!pendingFade) return;
    const fadeCfg = pendingFade;
    pendingFade = null;
    startVolumeFade(fadeCfg.from, fadeCfg.to, fadeCfg.duration);
  }

  function syncMusicButton() {
    if (!musicBtn || !audio) return;
    const playing = !audio.paused && !audio.ended;
    const waitingGesture = !playing && autoplayBlocked && !userPaused && !audioLoadFailed;

    musicBtn.classList.toggle("is-playing", playing);
    musicBtn.classList.toggle("needs-gesture", waitingGesture);
    musicBtn.classList.toggle("is-paused", !playing && !waitingGesture);
    musicBtn.setAttribute("aria-pressed", String(playing));

    let label = "Reproducir música";
    if (playing) {
      label = "Pausar música";
    } else if (!audioSrc || audioLoadFailed) {
      label = "Música pendiente por configurar";
    } else if (waitingGesture) {
      label = "Reproducir música";
    } else if (hasStartedOnce) {
      label = "Reanudar música";
    }

    musicBtn.setAttribute("aria-label", label);
    musicBtn.setAttribute("title", label);
  }

  function showMusicButton() {
    if (!musicBtn) return;
    musicBtn.hidden = false;
    syncMusicButton();
    if (typeof window.requestAnimationFrame === "function") {
      window.requestAnimationFrame(() => {
        musicBtn.classList.add("is-visible");
      });
    } else {
      musicBtn.classList.add("is-visible");
    }
  }

  function handlePlaybackRejection(err) {
    playInFlight = false;
    cancelFade();
    pendingFade = null;
    restoreVolume();

    const errName = err && err.name ? err.name : "";
    if (errName === "AbortError") {
      syncMusicButton();
      return;
    }

    if (errName === "NotAllowedError") {
      autoplayBlocked = true;
      if (overlay && !overlay.classList.contains("is-hidden")) {
        pendingBlockedToast = true;
      } else if (!userPaused) {
        showToast("Toca el ícono de música para escuchar la canción.");
      }
    } else if (errName === "NotSupportedError") {
      audioLoadFailed = true;
    }

    syncMusicButton();
  }

  function startAudioPlayback(fadeConfig) {
    if (!audio || !audioSrc || audioLoadFailed || playInFlight) return;

    userPaused = false;
    playInFlight = true;

    if (fadeConfig && fadeConfig.duration > 0) {
      cancelFade();
      pendingFade = fadeConfig;
      try {
        audio.volume = fadeConfig.from;
      } catch (_) {
        // Ignorado si el dispositivo gestiona el volumen externamente
      }
    } else {
      pendingFade = null;
      restoreVolume();
    }

    let playPromise;
    try {
      playPromise = audio.play();
    } catch (err) {
      handlePlaybackRejection(err);
      return;
    }

    if (playPromise && typeof playPromise.then === "function") {
      playPromise
        .then(() => {
          playInFlight = false;
          if (userPaused) {
            cancelFade();
            pendingFade = null;
            audio.pause();
            restoreVolume();
            syncMusicButton();
            return;
          }
          hasStartedOnce = true;
          autoplayBlocked = false;
          pendingBlockedToast = false;
          consumePendingFade();
          syncMusicButton();
        })
        .catch(handlePlaybackRejection);
    } else {
      playInFlight = false;
      hasStartedOnce = true;
      autoplayBlocked = false;
      pendingBlockedToast = false;
      consumePendingFade();
      syncMusicButton();
    }
  }

  function pauseAudioManually() {
    if (!audio) return;
    userPaused = true;
    autoplayBlocked = false;
    pendingBlockedToast = false;
    cancelFade();
    pendingFade = null;
    audio.pause();
    restoreVolume();
    syncMusicButton();
  }

  // Inicializa la ruta de audio UNA sola vez (preserva el segundo exacto al pausar/reanudar)
  if (audio && audioSrc) {
    audio.loop = true;
    audio.preload = "auto";
    restoreVolume();
    audio.src = audioSrc;
    try {
      audio.load();
    } catch (_) {
      // Sin bloquear la carga visual si el navegador difiere la descarga
    }
  }

  if (audio) {
    audio.addEventListener("playing", () => {
      if (userPaused) {
        cancelFade();
        pendingFade = null;
        audio.pause();
        restoreVolume();
        syncMusicButton();
        return;
      }
      hasStartedOnce = true;
      autoplayBlocked = false;
      pendingBlockedToast = false;
      consumePendingFade();
      syncMusicButton();
    });

    audio.addEventListener("pause", () => {
      cancelFade();
      syncMusicButton();
    });

    audio.addEventListener("error", () => {
      if (!audioSrc) return;
      audioLoadFailed = true;
      playInFlight = false;
      cancelFade();
      pendingFade = null;
      restoreVolume();
      syncMusicButton();
    });
  }

  function tryStartMusicFromGesture() {
    if (!audio || !audioSrc || !iniciarAlAbrir || audioLoadFailed || userPaused) return;
    if (!audio.paused || playInFlight) return;
    try {
      startAudioPlayback({ from: 0, to: targetVolume, duration: fadeInMs });
    } catch (_) {
      // Nunca interrumpir la apertura del sobre si ocurre algo inesperado con el audio
    }
  }

  if (musicBtn) {
    musicBtn.addEventListener("click", (e) => {
      e.stopPropagation();

      if (!audioSrc) {
        showToast("Agrega tu canción en config.js para activar la música.");
        return;
      }
      if (audioLoadFailed) {
        showToast(`Agrega el archivo ${audioSrc} para activar la música.`);
        return;
      }

      const isPlayingNow = !audio.paused && !audio.ended;
      if (isPlayingNow || (playInFlight && !userPaused)) {
        pauseAudioManually();
      } else {
        const resumeFade = hasStartedOnce
          ? { from: Math.min(0.08, targetVolume), to: targetVolume, duration: 450 }
          : { from: 0, to: targetVolume, duration: Math.min(fadeInMs, 900) };
        startAudioPlayback(resumeFade);
      }
    });
  }

  /* -----------------------------------------------------------------------
     4. APERTURA ANIMADA DEL SOBRE
     ----------------------------------------------------------------------- */
  const envelope = document.getElementById("envelope");
  const openBtn = document.getElementById("open-envelope-btn");
  const mainPage = document.getElementById("invitation-main");
  const sparklesLayer = document.getElementById("sparkles-layer");
  let isOpened = false;

  function launchSparkles() {
    if (!sparklesLayer) return;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const total = 14;
    for (let i = 0; i < total; i++) {
      const dot = document.createElement("span");
      dot.className = "sparkle";
      const angle = (Math.PI * 2 * i) / total + Math.random() * 0.3;
      const dist = 80 + Math.random() * 140;
      dot.style.left = `${45 + Math.random() * 10}%`;
      dot.style.top = `${42 + Math.random() * 10}%`;
      dot.style.setProperty("--dx", `${Math.cos(angle) * dist}px`);
      dot.style.setProperty("--dy", `${Math.sin(angle) * dist - 40}px`);
      dot.style.animationDelay = `${0.25 + Math.random() * 0.35}s`;
      sparklesLayer.appendChild(dot);
    }
  }

  function revealInvitationSections() {
    const items = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("in-view"));
      return;
    }

    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });

    items.forEach((el) => observer.observe(el));
  }

  function openEnvelope() {
    if (isOpened) return;
    isOpened = true;

    // Dispara la música en el mismo gesto del usuario (síncrono, antes del setTimeout)
    tryStartMusicFromGesture();

    overlay.classList.add("is-fading-hint");
    envelope.classList.add("is-opening");
    launchSparkles();

    setTimeout(() => {
      document.body.classList.remove("is-locked");
      window.scrollTo(0, 0);

      mainPage.setAttribute("aria-hidden", "false");
      mainPage.classList.add("is-visible");
      overlay.classList.add("is-hidden");

      showMusicButton();
      if (pendingBlockedToast && !userPaused && !audioLoadFailed) {
        pendingBlockedToast = false;
        showToast("Toca el ícono de música para escuchar la canción.");
      }

      revealInvitationSections();
    }, 1550);
  }

  if (openBtn) {
    openBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      openEnvelope();
    });
  }

  if (envelope) {
    envelope.addEventListener("click", openEnvelope);
    envelope.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openEnvelope();
      }
    });
  }

  /* -----------------------------------------------------------------------
     5. CONTADOR REGRESIVO EN VIVO (HASTA LA MISA: 7:00 P. M.)
     ----------------------------------------------------------------------- */
  let countdownTimer = null;

  function pad(num) {
    return String(Math.max(0, num)).padStart(2, "0");
  }

  function initCountdown() {
    const rawDate = String(cfg.fechaEventoISO || "").trim();
    const refText = String(cfg.textoReferenciaContador || "").trim();
    const statusEl = document.getElementById("countdown-status");

    if (!rawDate) {
      if (statusEl) statusEl.textContent = "Próximamente confirmaremos la fecha exacta";
      return;
    }

    const targetMs = new Date(rawDate).getTime();
    if (Number.isNaN(targetMs)) {
      if (statusEl) statusEl.textContent = "Revisa el formato de fechaEventoISO en config.js";
      return;
    }

    const daysEl = document.getElementById("cd-days");
    const hoursEl = document.getElementById("cd-hours");
    const minutesEl = document.getElementById("cd-minutes");
    const secondsEl = document.getElementById("cd-seconds");

    function update() {
      const diff = targetMs - Date.now();

      if (diff <= 0) {
        daysEl.textContent = "00";
        hoursEl.textContent = "00";
        minutesEl.textContent = "00";
        secondsEl.textContent = "00";

        const oneDayMs = 24 * 60 * 60 * 1000;
        if (statusEl) {
          statusEl.textContent = Math.abs(diff) < oneDayMs
            ? "¡Hoy es el gran día!"
            : "¡Gracias por ser parte de este día tan especial!";
        }
        clearInterval(countdownTimer);
        return;
      }

      const days = Math.floor(diff / 86400000);
      const hours = Math.floor((diff % 86400000) / 3600000);
      const minutes = Math.floor((diff % 3600000) / 60000);
      const seconds = Math.floor((diff % 60000) / 1000);

      daysEl.textContent = pad(days);
      hoursEl.textContent = pad(hours);
      minutesEl.textContent = pad(minutes);
      secondsEl.textContent = pad(seconds);
      if (statusEl) statusEl.textContent = refText;
    }

    update();
    countdownTimer = setInterval(update, 1000);
  }

  /* Inicio */
  hydrateContent();
  syncMusicButton();
  initCountdown();
})();