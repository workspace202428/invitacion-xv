/* =========================================================================
   LÓGICA INTERACTIVA: SOBRE, MÚSICA, CONTADOR Y COPIAR DIRECCIÓN
   ========================================================================= */

(function () {
  "use strict";

  const cfg = window.INVITACION_CONFIG || {};

  // Utilidad para asignar texto de forma segura
  function setText(id, value, fallback = "") {
    const el = document.getElementById(id);
    if (!el) return;
    el.textContent = (value && String(value).trim()) ? value : fallback;
  }

  // Detecta si un texto sigue siendo un marcador entre corchetes [ ... ]
  function isPlaceholder(text) {
    const t = String(text || "").trim();
    return t.startsWith("[") && t.endsWith("]");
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
    }, 2800);
  }

  /* -----------------------------------------------------------------------
     1. CARGAR DATOS DESDE config.js
     ----------------------------------------------------------------------- */
  function hydrateContent() {
    const nombre = cfg.nombreQuinceanera || "[Nombre de la quinceañera]";
    const etiqueta = cfg.etiquetaSuperior || "Mis XV Años";
    const fechaTxt = cfg.fechaTexto || "[Fecha del evento]";
    const horaTxt = cfg.horaTexto || "[Hora del evento]";

    if (!isPlaceholder(nombre)) {
      document.title = `${etiqueta} — ${nombre}`;
    }

    // Vista previa dentro del sobre
    setText("peek-label", etiqueta);
    setText("peek-name", nombre);
    setText("peek-sub", fechaTxt);
    setText("env-hint", cfg.textoAbrirSobre, "Toca el sobre para abrir");

    // Sello: iniciales opcionales o estrella ornamental charra
    const initials = String(cfg.inicialesSello || "").trim();
    const sealOrnament = document.getElementById("seal-ornament");
    const sealInitials = document.getElementById("seal-initials");
    if (initials && sealInitials && sealOrnament) {
      sealOrnament.style.display = "none";
      sealInitials.textContent = initials;
      sealInitials.hidden = false;
    }

    // Portada
    setText("etiqueta-superior", etiqueta);
    setText("nombre-quinceanera", nombre);
    setText("hero-fecha", fechaTxt);

    // Mensaje principal
    setText("mensaje-invitacion", cfg.mensajeInvitacion);

    // Padres y padrinos
    renderPeopleBlock("bloque-padres", "titulo-padres", "lista-padres", cfg.padres);
    renderPeopleBlock("bloque-padrinos", "titulo-padrinos", "lista-padrinos", cfg.padrinos);

    // Ubicación
    const ub = cfg.ubicacion || {};
    setText("titulo-ubicacion", ub.titulo, "Recepción");
    setText("ubicacion-fecha", fechaTxt);
    setText("ubicacion-hora", horaTxt);
    setText("nombre-lugar", ub.nombreLugar, "[Nombre del lugar o salón]");

    const direccionMostrada = (ub.direccionCompleta && ub.direccionCompleta.trim())
      ? ub.direccionCompleta.trim()
      : (ub.textoVistaPrevia || "[Dirección completa del evento]");
    setText("direccion-lugar", direccionMostrada);

    // Cierre
    setText("mensaje-cierre", cfg.mensajeCierre);
  }

  function renderPeopleBlock(blockId, titleId, listId, data) {
    const block = document.getElementById(blockId);
    const listEl = document.getElementById(listId);
    if (!block || !listEl) return;

    if (!data || !data.mostrar || !Array.isArray(data.lista) || data.lista.length === 0) {
      block.hidden = true;
      return;
    }

    block.hidden = false;
    setText(titleId, data.titulo, "");
    listEl.innerHTML = "";
    data.lista.forEach((persona) => {
      if (!String(persona || "").trim()) return;
      const p = document.createElement("p");
      p.className = "person-name";
      p.textContent = persona;
      listEl.appendChild(p);
    });
  }

  /* -----------------------------------------------------------------------
     2. MÚSICA COMPATIBLE CON CELULARES
     ----------------------------------------------------------------------- */
  const audio = document.getElementById("bg-music");
  const musicBtn = document.getElementById("music-btn");
  const audioSrc = (cfg.musica && cfg.musica.archivo) ? cfg.musica.archivo.trim() : "";

  if (audio && audioSrc) {
    audio.src = audioSrc;
  }

  function syncMusicButton() {
    if (!musicBtn || !audio) return;
    const playing = !audio.paused && !audio.ended;
    musicBtn.classList.toggle("is-playing", playing);
    musicBtn.setAttribute("aria-pressed", String(playing));
    musicBtn.setAttribute("aria-label", playing ? "Pausar música" : "Reproducir música");
  }

  if (audio) {
    audio.addEventListener("play", syncMusicButton);
    audio.addEventListener("pause", syncMusicButton);
    audio.addEventListener("error", () => {
      syncMusicButton();
      if (audioSrc) {
        showToast("No se encontró el archivo de audio configurado.");
      }
    });
  }

  function tryStartMusicFromGesture() {
    if (!audio || !audioSrc) return;
    const playPromise = audio.play();
    if (playPromise && typeof playPromise.then === "function") {
      playPromise
        .then(syncMusicButton)
        .catch(() => {
          // Si un navegador bloquea el inicio, el botón flotante queda listo
          syncMusicButton();
        });
    }
  }

  if (musicBtn) {
    musicBtn.addEventListener("click", () => {
      if (!audioSrc) {
        showToast("Agrega tu canción .mp3 en config.js para activar la música.");
        return;
      }
      if (audio.paused) {
        const p = audio.play();
        if (p && typeof p.catch === "function") {
          p.catch(() => showToast("Toca de nuevo para iniciar la música."));
        }
      } else {
        audio.pause();
      }
    });
  }

  /* -----------------------------------------------------------------------
     3. APERTURA ANIMADA DEL SOBRE
     ----------------------------------------------------------------------- */
  const envelope = document.getElementById("envelope");
  const openBtn = document.getElementById("open-envelope-btn");
  const overlay = document.getElementById("envelope-overlay");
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
    }, { threshold: 0.12 });

    items.forEach((el) => observer.observe(el));
  }

  function openEnvelope() {
    if (isOpened) return;
    isOpened = true;

    // Crucial para celulares: iniciar el audio dentro del mismo toque del usuario
    tryStartMusicFromGesture();

    overlay.classList.add("is-fading-hint");
    envelope.classList.add("is-opening");
    launchSparkles();

    // Al terminar el despliegue, mostramos la invitación completa y habilitamos scroll
    setTimeout(() => {
      document.body.classList.remove("is-locked");
      window.scrollTo(0, 0);

      mainPage.setAttribute("aria-hidden", "false");
      mainPage.classList.add("is-visible");
      overlay.classList.add("is-hidden");

      if (musicBtn) musicBtn.hidden = false;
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
     4. CONTADOR REGRESIVO EN VIVO
     ----------------------------------------------------------------------- */
  let countdownTimer = null;

  function pad(num) {
    return String(Math.max(0, num)).padStart(2, "0");
  }

  function initCountdown() {
    const rawDate = String(cfg.fechaEventoISO || "").trim();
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
      if (statusEl) statusEl.textContent = "";
    }

    update();
    countdownTimer = setInterval(update, 1000);
  }

  /* -----------------------------------------------------------------------
     5. COPIAR DIRECCIÓN (MODERNO + RESPALDO PARA MÓVILES / ARCHIVO LOCAL)
     ----------------------------------------------------------------------- */
  const copyBtn = document.getElementById("copy-address-btn");
  const copyBtnText = document.getElementById("copy-btn-text");
  const copyFeedback = document.getElementById("copy-feedback");
  let copyResetTimer = null;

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

  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      const ub = cfg.ubicacion || {};
      const dir = String(ub.direccionCompleta || "").trim();

      if (!dir) {
        if (copyFeedback) {
          copyFeedback.textContent = "Cuando agregues la dirección en config.js, este botón la copiará al instante.";
        }
        return;
      }

      const lugar = String(ub.nombreLugar || "").trim();
      const textToCopy = (lugar && !isPlaceholder(lugar)) ? `${lugar} — ${dir}` : dir;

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

      clearTimeout(copyResetTimer);

      if (copied) {
        copyBtn.classList.add("is-copied");
        if (copyBtnText) copyBtnText.textContent = "¡Dirección copiada!";
        if (copyFeedback) copyFeedback.textContent = "Ya puedes pegarla en tu app de mapas.";
      } else {
        if (copyFeedback) copyFeedback.textContent = "No se pudo copiar automáticamente; selecciona la dirección manualmente.";
      }

      copyResetTimer = setTimeout(() => {
        copyBtn.classList.remove("is-copied");
        if (copyBtnText) copyBtnText.textContent = "Copiar dirección";
      }, 2600);
    });
  }

  /* Inicio */
  hydrateContent();
  initCountdown();
})();
