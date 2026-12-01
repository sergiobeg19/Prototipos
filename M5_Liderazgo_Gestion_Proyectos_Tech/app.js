/* ==========================================================================
   CIBERCOMANDO M5 — Motor Interactivo del Simulador Gerencial (Módulo 5 FET)
   Vanilla JS ES6 · Autocontenido · localStorage + window.FETGameBridge
   ========================================================================== */

(function () {
  "use strict";

  const DATA = window.M5_DATA;
  const STORAGE_KEY = "fet_m5_cibercomando_v1";
  const BEST_KEY = "fet_m5_cibercomando_best_v1";

  /* ========================================================================
     1. WEB AUDIO API (Sonidos sintetizados de juego de mesa, sin MP3)
     ======================================================================== */
  const SoundFX = {
    enabled: true,
    ctx: null,
    ensureCtx() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    },
    tone(freq, dur, type, vol, delay) {
      if (!this.enabled) return;
      const ctx = this.ensureCtx();
      if (!ctx) return;
      const now = ctx.currentTime + (delay || 0);
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type || "triangle";
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(vol || 0.08, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    },
    click() { this.tone(540, 0.07, "triangle", 0.06, 0); },
    success() {
      this.tone(523.25, 0.12, "triangle", 0.08, 0);
      this.tone(659.25, 0.14, "triangle", 0.08, 0.09);
      this.tone(783.99, 0.22, "sine", 0.09, 0.18);
    },
    warn() {
      this.tone(392, 0.13, "sawtooth", 0.05, 0);
      this.tone(330, 0.18, "sawtooth", 0.05, 0.12);
    },
    alert() {
      this.tone(280, 0.15, "square", 0.055, 0);
      this.tone(210, 0.24, "square", 0.055, 0.14);
    },
    fanfare() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, i) => this.tone(n, 0.25, "triangle", 0.08, i * 0.11));
    }
  };

  /* ========================================================================
     2. PUENTE FUTURO SCORM (window.FETGameBridge)
     ======================================================================== */
  const bridgeListeners = [];
  function emitBridgeEvent(eventName, payload) {
    const evt = {
      moduleId: DATA.moduleMeta.moduleId,
      event: eventName,
      timestamp: new Date().toISOString(),
      payload: payload || {}
    };
    bridgeListeners.forEach((fn) => {
      try { fn(evt); } catch (e) { /* noop */ }
    });
  }

  /* ========================================================================
     3. ESTADO CENTRALIZADO Y PERSISTENCIA localStorage
     ======================================================================== */
  function createInitialState(playerName, difficulty) {
    return {
      version: 1,
      playerName: (playerName && playerName.trim()) || "Director(a) de Proyecto",
      difficulty: difficulty || "guided",
      screen: "start", // "start" | "month" | "soc" | "final"
      month: 1,
      completedMonths: [],
      campaignDone: false,
      kpis: {
        pv: 20,
        ev: 20,
        ac: 20,
        reserveCOP: DATA.moduleMeta.reserveInitialCOP, // 16,770,000
        teamHealth: 85,
        riskExposure: 2, // 0..6
        incidents: 0,
        resolution: 0,
        adoption: 0,
        docs: 15,
        satisfaction: 3.4,
        cloudMonthlyCOP: 1000000
      },
      teamLoad: {
        pm: 100,
        data: 100,
        dev: 90,
        analyst: 100,
        sponsor: 0
      },
      teamQuotes: {},
      flags: {
        approach: null,
        approachQuestionsCorrect: 0,
        m1Dilemma: null,
        matriculaChoice: null,
        badReserveUse: false,
        overloadResolved: false,
        raciFixed: false,
        competenceViolated: false,
        r3Mitigated: false,
        r4Verified: false,
        shippedUnsafeR4: false,
        sbiPerfect: false,
        docsRemediated: false,
        committeeScore: 0,
        verdictChoice: null
      },
      raScores: { ra1: 50, ra2: 50, ra3: 50 },
      badges: [],
      decisionLog: [],
      outcome: null,
      soc: {
        step: 0,
        done: false,
        human: 50,
        legal: 50,
        sustain: 50,
        log: []
      }
    };
  }

  let state = createInitialState();

  // Estado temporal de controles del mes activo (no bloquea persistencia)
  let monthDraft = {};

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) { /* almacenamiento lleno o privado */ }
  }

  function loadSavedState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed && parsed.version === 1 && parsed.kpis) return parsed;
    } catch (e) { /* noop */ }
    return null;
  }

  function saveBestScore(score, outcomeTitle) {
    try {
      const prev = loadBestScore();
      if (!prev || score >= prev.score) {
        localStorage.setItem(BEST_KEY, JSON.stringify({
          score,
          outcomeTitle,
          playerName: state.playerName,
          date: new Date().toLocaleDateString("es-CO")
        }));
      }
    } catch (e) { /* noop */ }
  }

  function loadBestScore() {
    try {
      const raw = localStorage.getItem(BEST_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }

  /* ========================================================================
     4. UTILIDADES DE CÁLCULO Y FORMATO
     ======================================================================== */
  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function getSPI() {
    if (!state.kpis.pv) return 1.0;
    return Number((state.kpis.ev / state.kpis.pv).toFixed(2));
  }

  function getCPI() {
    if (!state.kpis.ac) return 1.0;
    return Number((state.kpis.ev / state.kpis.ac).toFixed(2));
  }

  function getValueScore() {
    const resNorm = clamp((state.kpis.resolution / 40) * 100, 0, 100);
    const adopNorm = clamp((state.kpis.adoption / 70) * 100, 0, 100);
    const docsNorm = clamp(state.kpis.docs, 0, 100);
    return Math.round(resNorm * 0.4 + adopNorm * 0.3 + docsNorm * 0.3);
  }

  function formatCOP(amount) {
    const m = amount / 1000000;
    return "$" + m.toFixed(2).replace(".", ",") + " M";
  }

  function formatFullCOP(amount) {
    return "$" + Math.round(amount).toLocaleString("es-CO") + " COP";
  }

  function unlockBadge(badgeId) {
    if (!state.badges.includes(badgeId)) {
      state.badges.push(badgeId);
      emitBridgeEvent("badge_unlocked", { badgeId });
    }
  }

  function addLog(stage, title, choice, impactSummary) {
    state.decisionLog.push({
      stage,
      title,
      choice,
      impactSummary,
      spi: getSPI(),
      cpi: getCPI(),
      reserve: formatCOP(state.kpis.reserveCOP),
      climate: state.kpis.teamHealth + "%"
    });
  }

  function getScoreSummary() {
    const ra1 = clamp(Math.round(state.raScores.ra1), 0, 100);
    const ra2 = clamp(Math.round(state.raScores.ra2), 0, 100);
    const ra3 = clamp(Math.round(state.raScores.ra3), 0, 100);
    const total = Math.round(ra1 * 0.3 + ra2 * 0.35 + ra3 * 0.35);
    return {
      totalScore: total,
      ra1,
      ra2,
      ra3,
      spi: getSPI(),
      cpi: getCPI(),
      reserveCOP: state.kpis.reserveCOP,
      teamHealth: state.kpis.teamHealth,
      incidents: state.kpis.incidents,
      badgesCount: state.badges.length,
      badges: state.badges.slice(),
      completed: state.campaignDone,
      outcome: state.outcome ? state.outcome.id : null
    };
  }

  // Exponer puente global SCORM-ready
  window.FETGameBridge = {
    moduleId: DATA.moduleMeta.moduleId,
    getState: function () { return JSON.parse(JSON.stringify(state)); },
    getScoreSummary: getScoreSummary,
    onEvent: function (callback) {
      if (typeof callback === "function") bridgeListeners.push(callback);
    }
  };

  /* ========================================================================
     5. ILUSTRACIONES CARICATURESCAS EN SVG INLINE (EQUIPO REACTIVO)
     ======================================================================== */
  function renderAvatarSVG(member, mood) {
    const m = mood || "neutral";
    const bgMap = {
      happy: "#dcfce7",
      neutral: "#e0f2fe",
      stressed: "#ffedd5",
      alert: "#fee2e2"
    };
    const bg = bgMap[m] || "#e2f3ea";

    // Expresiones de ojos y boca según ánimo
    let eyesSVG = `
      <circle cx="29" cy="36" r="2.7" fill="#1b3a2f"/>
      <circle cx="43" cy="36" r="2.7" fill="#1b3a2f"/>
      <circle cx="29.9" cy="35" r="0.9" fill="#fff"/>
      <circle cx="43.9" cy="35" r="0.9" fill="#fff"/>
    `;
    let browsSVG = `
      <path d="M24 30 Q29 28 33 30" stroke="#1b3a2f" stroke-width="2" fill="none" stroke-linecap="round"/>
      <path d="M39 30 Q43 28 48 30" stroke="#1b3a2f" stroke-width="2" fill="none" stroke-linecap="round"/>
    `;
    let mouthSVG = `<path d="M30 45 Q36 48 42 45" stroke="#1b3a2f" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
    let fxSVG = "";

    if (m === "happy") {
      mouthSVG = `<path d="M29 44 Q36 52 43 44 Z" fill="#fff" stroke="#1b3a2f" stroke-width="2" stroke-linejoin="round"/>`;
      fxSVG = `<circle cx="23" cy="42" r="2.8" fill="#fca5a5" opacity="0.65"/><circle cx="49" cy="42" r="2.8" fill="#fca5a5" opacity="0.65"/>`;
    } else if (m === "stressed") {
      browsSVG = `
        <path d="M24 31 L33 28" stroke="#1b3a2f" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M48 31 L39 28" stroke="#1b3a2f" stroke-width="2.2" stroke-linecap="round"/>
      `;
      mouthSVG = `<path d="M30 47 Q33 44 36 47 Q39 50 42 46" stroke="#1b3a2f" stroke-width="2.3" fill="none" stroke-linecap="round"/>`;
      fxSVG = `<path d="M54 22 C54 22 59 29 54 32 C49 29 54 22 54 22 Z" fill="#38bdf8" stroke="#1b3a2f" stroke-width="1.4"/>`;
    } else if (m === "alert") {
      browsSVG = `
        <path d="M24 27 L33 32" stroke="#b91c1c" stroke-width="2.5" stroke-linecap="round"/>
        <path d="M48 27 L39 32" stroke="#b91c1c" stroke-width="2.5" stroke-linecap="round"/>
      `;
      mouthSVG = `<ellipse cx="36" cy="47" rx="5.5" ry="4" fill="#991b1b" stroke="#1b3a2f" stroke-width="2"/>`;
      fxSVG = `<text x="53" y="26" font-size="16" font-weight="900" fill="#dc2626">!</text>`;
    }

    const glassesSVG = member.glasses ? `
      <rect x="22" y="31" width="12" height="9" rx="3" fill="rgba(255,255,255,0.28)" stroke="#1b3a2f" stroke-width="2"/>
      <rect x="38" y="31" width="12" height="9" rx="3" fill="rgba(255,255,255,0.28)" stroke="#1b3a2f" stroke-width="2"/>
      <line x1="34" y1="35" x2="38" y2="35" stroke="#1b3a2f" stroke-width="2"/>
    ` : "";

    let accSVG = "";
    if (member.accessory === "headphones") {
      accSVG = `
        <path d="M16 36 C16 14 56 14 56 36" fill="none" stroke="#0284c7" stroke-width="4"/>
        <rect x="12" y="31" width="6" height="12" rx="3" fill="#0284c7" stroke="#1b3a2f" stroke-width="2"/>
        <rect x="54" y="31" width="6" height="12" rx="3" fill="#0284c7" stroke="#1b3a2f" stroke-width="2"/>
      `;
    } else if (member.accessory === "headset") {
      accSVG = `
        <path d="M17 34 C17 15 55 15 55 34" fill="none" stroke="#1b3a2f" stroke-width="2.5"/>
        <rect x="52" y="32" width="6" height="10" rx="2.5" fill="#ea580c" stroke="#1b3a2f" stroke-width="1.8"/>
        <path d="M54 41 Q48 48 42 47" fill="none" stroke="#1b3a2f" stroke-width="2"/>
      `;
    } else if (member.accessory === "tie") {
      accSVG = `<polygon points="36,54 32,68 36,72 40,68" fill="#ea580c" stroke="#1b3a2f" stroke-width="1.8"/>`;
    } else if (member.accessory === "clipboard") {
      accSVG = `<rect x="49" y="53" width="14" height="16" rx="2" fill="#fef08a" stroke="#1b3a2f" stroke-width="1.8"/><rect x="53" y="51" width="6" height="3" fill="#1b3a2f"/>`;
    }

    return `
      <svg viewBox="0 0 72 72" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${member.name}">
        <rect width="72" height="72" fill="${bg}"/>
        <!-- Hombros y camisa -->
        <path d="M12 72 C14 55 24 52 36 52 C48 52 58 55 60 72 Z" fill="${member.shirt}" stroke="#1b3a2f" stroke-width="2.5"/>
        <!-- Cuello -->
        <rect x="31" y="47" width="10" height="9" rx="3" fill="${member.skin}" stroke="#1b3a2f" stroke-width="2"/>
        <!-- Cabello trasero -->
        <circle cx="36" cy="31" r="19" fill="${member.hair}" stroke="#1b3a2f" stroke-width="2.2"/>
        <!-- Rostro -->
        <rect x="20" y="21" width="32" height="31" rx="14" fill="${member.skin}" stroke="#1b3a2f" stroke-width="2.4"/>
        <!-- Flequillo -->
        <path d="M19 28 C22 16 50 16 53 28 C46 23 28 22 19 28 Z" fill="${member.hair}" stroke="#1b3a2f" stroke-width="2"/>
        ${browsSVG}
        ${eyesSVG}
        ${glassesSVG}
        ${mouthSVG}
        ${accSVG}
        ${fxSVG}
      </svg>
    `;
  }

  function getMemberMood(memberId) {
    const load = state.teamLoad[memberId] || 0;
    if (load > 100) return "stressed";
    if (state.kpis.incidents > 0 && (memberId === "dev" || memberId === "pm" || memberId === "sponsor")) return "alert";
    if (state.kpis.teamHealth < 55) return "alert";
    if (state.kpis.teamHealth < 72) return "stressed";
    if (state.kpis.teamHealth >= 84) return "happy";
    return "neutral";
  }

  /* ========================================================================
     6. RENDERIZADO DE HUD, PROGRESO, 6 KPIs Y EQUIPO
     ======================================================================== */
  function renderHUD() {
    const hudSection = document.getElementById("campaign-hud");
    const playerLabel = document.getElementById("hud-player-name");
    const modeBadge = document.getElementById("hud-mode-badge");
    playerLabel.textContent = state.playerName;
    modeBadge.textContent = state.difficulty === "guided" ? "Guiado" : "Exigente";

    if (state.screen === "month") {
      hudSection.classList.remove("hidden");
    } else {
      hudSection.classList.add("hidden");
      return;
    }

    // Ruta de campaña Mes 1 -> Mes 6
    const track = document.getElementById("month-track");
    track.innerHTML = DATA.monthsMeta.map((m) => {
      const isDone = state.completedMonths.includes(m.num);
      const isActive = state.month === m.num;
      const cls = isActive ? "active" : (isDone ? "done" : "");
      const mark = isDone ? "✓" : m.num;
      return `
        <li class="track-node ${cls}">
          <span class="track-badge">${mark}</span>
          <span>${m.short}</span>
        </li>
      `;
    }).join("");

    // 6 KPIs
    const spi = getSPI();
    const cpi = getCPI();
    const valScore = getValueScore();

    setKpiCard("spi", spi.toFixed(2), spi >= 1 ? "En meta (≥1.0)" : (spi >= 0.85 ? "Atención (0.85-0.99)" : "Crítico (<0.85)"), spi >= 1 ? "ok" : (spi >= 0.85 ? "warn" : "bad"));
    setKpiCard("cpi", cpi.toFixed(2), cpi >= 1 ? "Costo sano (≥1.0)" : (cpi >= 0.85 ? "Desviación leve" : "Sobrecosto (<0.85)"), cpi >= 1 ? "ok" : (cpi >= 0.85 ? "warn" : "bad"));

    const resStatus = state.flags.badReserveUse ? "bad" : (state.kpis.reserveCOP >= 8000000 ? "ok" : (state.kpis.reserveCOP >= 3000000 ? "warn" : "bad"));
    const resSub = state.flags.badReserveUse ? "¡Uso indebido!" : "Disponible riesgos";
    setKpiCard("reserve", formatCOP(state.kpis.reserveCOP), resSub, resStatus);

    const cl = state.kpis.teamHealth;
    const clStatus = cl >= 75 ? "ok" : (cl >= 55 ? "warn" : "bad");
    setKpiCard("climate", cl + " %", cl >= 75 ? "Equipo sano" : (cl >= 55 ? "Tensión moderada" : "Riesgo burnout"), clStatus);

    const inc = state.kpis.incidents;
    const rStatus = inc > 0 ? "bad" : (state.kpis.riskExposure >= 4 ? "warn" : "ok");
    const rVal = inc > 0 ? inc + " brecha!" : "0 inc.";
    const rSub = inc > 0 ? "Ley 1581 / R4 ROJO" : (state.kpis.riskExposure >= 4 ? "Exposición elevada" : "Bajo control");
    setKpiCard("risk", rVal, rSub, rStatus);

    const vStatus = valScore >= 68 ? "ok" : (valScore >= 42 ? "warn" : "bad");
    setKpiCard("value", valScore + " %", `Res ${state.kpis.resolution}% · Doc ${state.kpis.docs}%`, vStatus);

    // Banda de Avatares del Equipo
    const teamBand = document.getElementById("team-band");
    teamBand.innerHTML = DATA.teamRoster.map((member) => {
      const mood = getMemberMood(member.id);
      const load = state.teamLoad[member.id];
      const quote = state.teamQuotes[member.id] || member.defaultQuote;
      const loadPill = load > 0
        ? `<span class="avatar-load-pill ${load > 100 ? "over" : ""}">${load}%</span>`
        : `<span class="avatar-load-pill">VIP</span>`;
      return `
        <div class="avatar-card mood-${mood}">
          <div class="avatar-svg-wrap">${renderAvatarSVG(member, mood)}</div>
          <div class="avatar-info">
            <div class="avatar-name"><span>${member.name}</span>${loadPill}</div>
            <div class="avatar-role">${member.role}</div>
            <div class="avatar-bubble">“${quote}”</div>
          </div>
        </div>
      `;
    }).join("");
  }

  function setKpiCard(key, valueText, subText, status) {
    const card = document.getElementById(`kpi-${key}-card`);
    const dot = document.getElementById(`kpi-${key}-dot`);
    const val = document.getElementById(`kpi-${key}-val`);
    const sub = document.getElementById(`kpi-${key}-sub`);
    if (!card) return;
    card.className = `kpi-card status-${status}`;
    dot.className = `kpi-dot ${status}`;
    val.textContent = valueText;
    sub.textContent = subText;
  }

  /* ========================================================================
     7. NAVEGACIÓN DE PANTALLAS
     ======================================================================== */
  function showScreen(screenName) {
    state.screen = screenName;
    ["start", "month", "soc", "final"].forEach((s) => {
      const el = document.getElementById("screen-" + s);
      if (el) el.classList.toggle("hidden", s !== screenName);
    });
    renderHUD();
    if (screenName === "start") renderStartScreen();
    if (screenName === "month") renderCurrentMonth();
    if (screenName === "soc") renderSocScreen();
    if (screenName === "final") renderFinalScreen();
    window.scrollTo({ top: 0, behavior: "smooth" });
    saveState();
  }

  /* ========================================================================
     8. PANTALLA 0: PORTADA / TABLERO INICIAL
     ======================================================================== */
  function renderStartScreen() {
    const cast = document.getElementById("hero-cast");
    cast.innerHTML = DATA.teamRoster.map((m) => `
      <div class="cast-mini">
        ${renderAvatarSVG(m, "happy")}
        <strong>${m.name}</strong>
        <span>${m.role}</span>
      </div>
    `).join("");

    const inputName = document.getElementById("input-player-name");
    if (state.playerName && state.playerName !== "Director(a) de Proyecto") {
      inputName.value = state.playerName;
    }

    document.getElementById("mode-guided").classList.toggle("active", state.difficulty === "guided");
    document.getElementById("mode-executive").classList.toggle("active", state.difficulty === "executive");

    const saved = loadSavedState();
    const resumeBanner = document.getElementById("resume-banner");
    if (saved && (saved.completedMonths.length > 0 || saved.campaignDone)) {
      resumeBanner.classList.remove("hidden");
      const info = saved.campaignDone
        ? `Campaña completada por ${saved.playerName} (Ver resultado final)`
        : `Mes ${saved.month} de 6 · ${saved.playerName} · SPI ${ (saved.kpis.ev / saved.kpis.pv).toFixed(2) }`;
      document.getElementById("resume-info").textContent = info;
    } else {
      resumeBanner.classList.add("hidden");
    }

    const best = loadBestScore();
    const bestEl = document.getElementById("best-score-text");
    if (best) {
      bestEl.textContent = `Mejor marca registrada: ${best.score}/100 (${best.outcomeTitle}) · ${best.playerName} (${best.date})`;
    } else {
      bestEl.textContent = "Aún no registras una campaña completada en este navegador.";
    }
  }

  /* ========================================================================
     9. RENDERIZADO DE LOS 6 TURNOS MENSUALES
     ======================================================================== */
  function renderCurrentMonth() {
    const mNum = state.month;
    const meta = DATA.monthsMeta[mNum - 1];
    const mData = DATA["month" + mNum];

    document.getElementById("month-badge").textContent = `MES ${mNum} · ${meta.ra}`;
    document.getElementById("month-title").textContent = meta.title;
    document.getElementById("month-briefing").textContent = mData.briefing;

    const tipBox = document.getElementById("month-tip-box");
    if (state.difficulty === "guided" && mData.tip) {
      tipBox.classList.remove("hidden");
      document.getElementById("month-tip-text").textContent = mData.tip;
    } else {
      tipBox.classList.add("hidden");
    }

    document.getElementById("month-mirror").classList.add("hidden");
    monthDraft = {};

    if (mNum === 1) renderMonth1();
    if (mNum === 2) renderMonth2();
    if (mNum === 3) renderMonth3();
    if (mNum === 4) renderMonth4();
    if (mNum === 5) renderMonth5();
    if (mNum === 6) renderMonth6();
  }

  function showMirror(title, htmlBody, deltas, nextLabel, onNext) {
    const mirror = document.getElementById("month-mirror");
    document.getElementById("mirror-title").textContent = title;
    document.getElementById("mirror-body").innerHTML = htmlBody;
    document.getElementById("mirror-deltas").innerHTML = (deltas || []).map((d) =>
      `<span class="delta-pill ${d.type || ""}">${d.text}</span>`
    ).join("");

    const btn = document.getElementById("btn-next-month");
    btn.textContent = nextLabel;
    btn.onclick = () => {
      SoundFX.click();
      onNext();
    };

    mirror.classList.remove("hidden");
    renderHUD();
    saveState();
    mirror.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  /* ------------------------------------------------------------------------
     MES 1: Configurador de Enfoque (4 Preguntas + Estrategia + Dilema SMART)
     ------------------------------------------------------------------------ */
  function renderMonth1() {
    const m1 = DATA.month1;
    monthDraft = { answers: {}, approach: null, dilemma: null };
    state.teamQuotes = {
      pm: "Definamos enfoque metodológico y línea base SMART.",
      data: "Necesito iterar con tickets reales para entrenar la IA.",
      dev: "SSO y seguridad necesitan compuertas claras antes de código.",
      analyst: "Podemos validar incrementos cada 2 semanas en la mesa.",
      sponsor: "Confío en una propuesta ejecutable en 6 meses."
    };
    renderHUD();

    const ws = document.getElementById("month-workspace");
    ws.innerHTML = `
      <article class="comic-panel">
        <h3>🧭 Paso 1: Diagnóstico de las 4 Preguntas (Microlección 050)</h3>
        <p class="section-sub">Responde los 4 criterios de contexto para el <strong>Paquete A (Directorio/SSO)</strong> y el <strong>Paquete B (Calidad IA)</strong>:</p>
        <div class="q-list">
          ${m1.questions.map((q) => `
            <div class="q-item">
              <span class="q-item-label">${q.label}</span>
              ${q.options.map((opt) => `
                <button type="button" class="q-opt" data-qid="${q.id}" data-val="${opt.value}">${opt.text}</button>
              `).join("")}
            </div>
          `).join("")}
        </div>

        <h3>🏗️ Paso 2: Ensambla tu Enfoque Metodológico</h3>
        <div class="choice-grid" id="m1-approaches">
          ${m1.approaches.map((a) => `
            <button type="button" class="choice-card" data-approach="${a.id}">
              <span class="choice-tag info">${a.tag}</span>
              <span class="choice-title">${a.name}</span>
              <span class="choice-desc">${a.summary}</span>
            </button>
          `).join("")}
        </div>
      </article>

      <article class="comic-panel">
        <h3>🎯 Paso 3: ${m1.dilemma.title}</h3>
        <div class="comic-dialogue">
          <div class="dlg-avatar">${renderAvatarSVG(DATA.teamRoster[4], "neutral")}</div>
          <div class="dlg-bubble">
            <div class="dlg-speaker">Dr. Álvaro · Sponsor Ejecutivo</div>
            <div>${m1.dilemma.quote}</div>
          </div>
        </div>
        <div class="choice-grid" id="m1-dilemma-grid">
          ${m1.dilemma.options.map((opt) => `
            <button type="button" class="choice-card" data-dilemma="${opt.id}">
              <span class="choice-title">${opt.label}</span>
              <span class="choice-desc">${opt.tradeoff}</span>
            </button>
          `).join("")}
        </div>
        <div style="margin-top:16px; display:flex; justify-content:flex-end;">
          <button type="button" class="btn-comic btn-green btn-lg" id="btn-commit-m1" disabled>
            ✅ Aprobar Plan del Mes 1 y Fijar Línea Base
          </button>
        </div>
      </article>
    `;

    const checkReady = () => {
      const ready = Object.keys(monthDraft.answers).length === 4 && monthDraft.approach && monthDraft.dilemma;
      document.getElementById("btn-commit-m1").disabled = !ready;
    };

    ws.querySelectorAll(".q-opt").forEach((btn) => {
      btn.addEventListener("click", () => {
        SoundFX.click();
        const qid = btn.dataset.qid;
        monthDraft.answers[qid] = btn.dataset.val;
        ws.querySelectorAll(`.q-opt[data-qid="${qid}"]`).forEach((b) => b.classList.remove("selected"));
        btn.classList.add("selected");
        checkReady();
      });
    });

    ws.querySelectorAll("[data-approach]").forEach((btn) => {
      btn.addEventListener("click", () => {
        SoundFX.click();
        monthDraft.approach = btn.dataset.approach;
        ws.querySelectorAll("[data-approach]").forEach((b) => b.classList.remove("selected"));
        btn.classList.add("selected");
        checkReady();
      });
    });

    ws.querySelectorAll("[data-dilemma]").forEach((btn) => {
      btn.addEventListener("click", () => {
        SoundFX.click();
        monthDraft.dilemma = btn.dataset.dilemma;
        ws.querySelectorAll("[data-dilemma]").forEach((b) => b.classList.remove("selected"));
        btn.classList.add("selected");
        checkReady();
      });
    });

    document.getElementById("btn-commit-m1").addEventListener("click", () => {
      const appObj = m1.approaches.find((a) => a.id === monthDraft.approach);
      const dilObj = m1.dilemma.options.find((o) => o.id === monthDraft.dilemma);
      const correctQs = m1.questions.filter((q) => monthDraft.answers[q.id] === q.ideal).length;

      // Aplicar efectos reales al modelo EVM y KPIs
      state.kpis.pv = appObj.effects.pvDelta;
      state.kpis.ev = appObj.effects.evDelta;
      state.kpis.ac = appObj.effects.acDelta;
      state.kpis.teamHealth = clamp(state.kpis.teamHealth + appObj.effects.teamHealth + dilObj.effects.teamHealth, 25, 100);
      state.kpis.riskExposure = clamp(state.kpis.riskExposure + appObj.effects.riskDelta + dilObj.effects.riskDelta, 0, 6);
      state.kpis.docs = appObj.effects.docsBase;
      state.kpis.resolution = Math.round(appObj.effects.resolutionBase * 0.45);
      state.kpis.adoption = 12;

      state.flags.approach = appObj.id;
      state.flags.approachQuestionsCorrect = correctQs;
      state.flags.m1Dilemma = dilObj.id;

      const qBonus = correctQs * 5;
      state.raScores.ra1 = clamp(Math.round(appObj.effects.ra1Score * 0.75 + qBonus + dilObj.effects.ra1Bonus), 20, 100);

      let badgeHtml = "";
      if (appObj.id === "hybrid" && correctQs >= 3 && dilObj.id === "m1_d2") {
        unlockBadge("arquitecto_hibrido");
        badgeHtml = `<p>🏅 <strong>¡Insignia desbloqueada: Arquitecto Híbrido!</strong></p>`;
        SoundFX.success();
      } else {
        SoundFX.warn();
      }

      if (!state.completedMonths.includes(1)) state.completedMonths.push(1);
      addLog("Mes 1 · RA1", "Configurador de Enfoque y Línea Base", `${appObj.name} (${correctQs}/4 preguntas) + ${dilObj.label}`, `SPI ${getSPI()} · CPI ${getCPI()} · Clima ${state.kpis.teamHealth}%`);

      document.getElementById("btn-commit-m1").disabled = true;
      showMirror(
        `Mes 1 Cerrado · ${appObj.name}`,
        `<p><strong>Diagnóstico 4 preguntas:</strong> ${correctQs} de 4 criterios alineados.</p>
         <p>${appObj.feedback}</p>
         <p><strong>Sobre la meta SMART:</strong> ${dilObj.feedback}</p>
         ${badgeHtml}`,
        [
          { text: `SPI: ${getSPI()}`, type: getSPI() >= 1 ? "pos" : "neg" },
          { text: `CPI: ${getCPI()}`, type: getCPI() >= 1 ? "pos" : "neg" },
          { text: `Clima: ${state.kpis.teamHealth}%`, type: state.kpis.teamHealth >= 80 ? "pos" : "neg" },
          { text: `RA1: ${state.raScores.ra1}/100`, type: state.raScores.ra1 >= 80 ? "pos" : "" }
        ],
        "Avanzar al Mes 2: Control de Cambios →",
        () => { state.month = 2; renderCurrentMonth(); renderHUD(); saveState(); }
      );
    });
  }

  /* ------------------------------------------------------------------------
     MES 2: Memorando de Matrícula ($14,28 M COP · Control Integrado)
     ------------------------------------------------------------------------ */
  function renderMonth2() {
    const m2 = DATA.month2;
    monthDraft = { selected: null };
    state.teamQuotes = {
      pm: "Analicemos impacto real antes de responder al Sponsor.",
      data: "Matrícula toca datos académicos sensibles (Ley 1581).",
      dev: "Son 164 horas extra (+3 semanas). No es 'solo otra pantalla'.",
      analyst: "Los estudiantes sí preguntan dónde revisar su matrícula.",
      sponsor: "Necesito respuesta hoy sobre el cambio de matrícula."
    };
    renderHUD();

    const ws = document.getElementById("month-workspace");
    ws.innerHTML = `
      <div class="memo-card">
        <span class="memo-stamp">SOLICITUD FUERA DE ALCANCE</span>
        <div class="comic-dialogue" style="background:#fff; border-style:dashed;">
          <div class="dlg-avatar">${renderAvatarSVG(DATA.teamRoster[4], "stressed")}</div>
          <div class="dlg-bubble">
            <div class="dlg-speaker">Memorando Urgente · Dr. Álvaro (Vicerrectoría Administrativa)</div>
            <div>«Director(a), varios decanos me piden incluir <strong>consultas de estado de matrícula</strong> dentro del asistente de IA. Al fin y al cabo es solo otra pantalla. ¿La metemos ya en esta fase?»</div>
          </div>
        </div>

        <h3 style="margin:8px 0 6px;">🧮 Evaluación Cuantificada de Impacto (Lectura 113)</h3>
        <table class="breakdown-table">
          <thead>
            <tr><th>Componente Técnico</th><th>Esfuerzo</th><th>Costo Estimado COP</th></tr>
          </thead>
          <tbody>
            ${m2.changeBreakdown.map((row) => `
              <tr><td>${row.item}</td><td>${row.effort}</td><td>${formatFullCOP(row.cost)}</td></tr>
            `).join("")}
            <tr class="breakdown-total">
              <td>IMPACTO TOTAL DEL CAMBIO</td>
              <td>${m2.totalExtraHours} horas (+${m2.totalExtraWeeks} semanas)</td>
              <td>${formatFullCOP(m2.totalExtraCost)}</td>
            </tr>
          </tbody>
        </table>
        <p style="margin:6px 0 0; font-size:0.86rem; color:#991b1b; font-weight:800;">
          ⚠️ Restricción normativa activa: La declaración de alcance excluye datos académicos sensibles (Ley 1581). Reserva actual para riesgos: ${formatFullCOP(state.kpis.reserveCOP)}.
        </p>
      </div>

      <article class="comic-panel">
        <h3>⚖️ Elige tu Estrategia de Negociación y Control de Cambios</h3>
        <p class="section-sub">Haz clic en una carta para previsualizar el impacto en tus KPIs y luego confirma tu decisión:</p>
        <div class="choice-grid" id="m2-options">
          ${m2.options.map((opt) => `
            <button type="button" class="choice-card" data-opt="${opt.id}">
              <span class="choice-tag ${opt.tagColor}">${opt.tag}</span>
              <span class="choice-title">${opt.title}</span>
              <span class="choice-desc">${opt.summary}</span>
              <div class="preview-chips">
                <span class="preview-chip">SPI: ${opt.preview.spi}</span>
                <span class="preview-chip">Reserva: ${opt.preview.reserve}</span>
                <span class="preview-chip">Riesgo: ${opt.preview.risk}</span>
              </div>
            </button>
          `).join("")}
        </div>
        <div style="margin-top:16px; display:flex; justify-content:flex-end;">
          <button type="button" class="btn-comic btn-green btn-lg" id="btn-commit-m2" disabled>
            ✍️ Emitir Respuesta Formal al Memorando
          </button>
        </div>
      </article>
    `;

    ws.querySelectorAll("[data-opt]").forEach((btn) => {
      btn.addEventListener("click", () => {
        SoundFX.click();
        monthDraft.selected = btn.dataset.opt;
        ws.querySelectorAll("[data-opt]").forEach((b) => {
          b.classList.remove("selected", "danger-selected");
        });
        btn.classList.add(btn.dataset.opt === "scope_creep_reserve" ? "danger-selected" : "selected");
        document.getElementById("btn-commit-m2").disabled = false;
      });
    });

    document.getElementById("btn-commit-m2").addEventListener("click", () => {
      const opt = m2.options.find((o) => o.id === monthDraft.selected);
      const eff = opt.effects;

      state.kpis.pv += eff.pvDelta;
      state.kpis.ev += eff.evDelta;
      state.kpis.ac += eff.acDelta;
      state.kpis.reserveCOP = Math.max(0, state.kpis.reserveCOP + eff.reserveDelta);
      state.kpis.teamHealth = clamp(state.kpis.teamHealth + eff.teamHealth, 20, 100);
      state.kpis.riskExposure = clamp(state.kpis.riskExposure + eff.riskDelta, 0, 6);
      state.kpis.docs = clamp(state.kpis.docs + eff.docsDelta, 0, 100);
      state.kpis.adoption = clamp(state.kpis.adoption + eff.adoptionDelta, 0, 100);
      state.kpis.resolution = clamp(state.kpis.resolution + 8, 0, 45);

      state.flags.matriculaChoice = opt.id;
      state.flags.badReserveUse = eff.flagBadReserve;
      state.raScores.ra1 = Math.round((state.raScores.ra1 + eff.ra1Score) / 2);

      let badgeHtml = "";
      if (opt.id === "controlled_phase2" || opt.id === "governed_expansion") {
        unlockBadge("guardian_linea_base");
        badgeHtml = `<p>🏅 <strong>¡Insignia desbloqueada: Guardián de la Línea Base!</strong></p>`;
        SoundFX.success();
      } else if (opt.id === "scope_creep_reserve") {
        SoundFX.alert();
      } else {
        SoundFX.warn();
      }

      if (!state.completedMonths.includes(2)) state.completedMonths.push(2);
      addLog("Mes 2 · RA1", "Control de Cambios · Matrícula ($14,28 M)", opt.title, `Reserva ${formatCOP(state.kpis.reserveCOP)} · SPI ${getSPI()} · CPI ${getCPI()}`);

      document.getElementById("btn-commit-m2").disabled = true;
      showMirror(
        `Mes 2 Cerrado · Control de Cambios`,
        `<p>${opt.feedback}</p>${badgeHtml}`,
        [
          { text: `Reserva: ${formatCOP(state.kpis.reserveCOP)}`, type: eff.flagBadReserve ? "neg" : "pos" },
          { text: `SPI: ${getSPI()}`, type: getSPI() >= 0.95 ? "pos" : "neg" },
          { text: `CPI: ${getCPI()}`, type: getCPI() >= 0.95 ? "pos" : "neg" },
          { text: `Clima: ${state.kpis.teamHealth}%`, type: eff.teamHealth >= 0 ? "pos" : "neg" }
        ],
        "Avanzar al Mes 3: Balanceo de Carga y RACI →",
        () => { state.month = 3; renderCurrentMonth(); renderHUD(); saveState(); }
      );
    });
  }

  /* ------------------------------------------------------------------------
     MES 3: Sliders Interactivos de Sobrecarga (125% / 120%) + RACI
     ------------------------------------------------------------------------ */
  function renderMonth3() {
    const m3 = DATA.month3;
    monthDraft = {
      moveDataHours: 0,       // 0..10 h movidas 2 semanas (alivia a Camila)
      tempSupportHours: 0,    // 0..4 h apoyo agente temporal (alivia a Sofía)
      devToAnalystHours: 0,   // 0..4 h trampa de competencia (Mateo -> Sofía)
      raci: { pm: "A", dev: "C", sec: "A", dpo: "C" }
    };

    state.teamLoad = { pm: 100, data: 125, dev: 90, analyst: 120, sponsor: 0 };
    state.teamQuotes = {
      pm: "Dos roles superan el 100 %. ¡Nivelación urgente!",
      data: "¡Estoy al 125 % (40/32 h)! Voy a cometer errores en datos.",
      dev: "Tengo 4 h libres, ¿intento validar tickets de la mesa?",
      analyst: "¡Estoy al 120 % (12/10 h) y los tickets no paran!",
      sponsor: "No quiero retrasos graves ni agotamiento del equipo."
    };
    renderHUD();

    const ws = document.getElementById("month-workspace");
    ws.innerHTML = `
      <article class="comic-panel">
        <h3>⚖️ Paso 1: Nivelador de Carga Semanal (Hoja 096 · Lectura 128)</h3>
        <p class="section-sub">Ajusta los sliders para eliminar sobrecargas (&gt;100 %) sin romper competencias técnicas ni hundir tu SPI:</p>

        <div class="resource-grid" id="m3-meters"></div>

        <div class="alert-competence hidden" id="m3-comp-alert">
          🚨 <strong>Alerta de Competencia (Lectura 128):</strong> ¡4 horas del Desarrollador NO sustituyen 2 horas de validación funcional de la Analista de Mesa! Transferir tareas de negocio a un perfil técnico genera retrabajo y baja calidad en la base de conocimiento.
        </div>

        <div class="slider-control-box">
          <div class="slider-row">
            <div class="slider-head">
              <label for="sl-move-data">1. Reprogramar limpieza de datos 2 semanas (alivia a Camila · Ing. Datos)</label>
              <span id="val-move-data">0 h movidas (SPI -0.00)</span>
            </div>
            <input type="range" id="sl-move-data" class="comic-slider" min="0" max="10" step="2" value="0" />
          </div>

          <div class="slider-row">
            <div class="slider-head">
              <label for="sl-temp-agent">2. Apoyo temporal de otro agente de mesa (alivia a Sofía · costo $450k / hora-sem)</label>
              <span id="val-temp-agent">0 h/sem ($0 COP)</span>
            </div>
            <input type="range" id="sl-temp-agent" class="comic-slider" min="0" max="4" step="1" value="0" />
          </div>

          <div class="slider-row">
            <div class="slider-head">
              <label for="sl-dev-swap">3. Reasignar horas libres de Mateo (Desarrollador) a validar mesa de Sofía</label>
              <span id="val-dev-swap">0 h transferidas</span>
            </div>
            <input type="range" id="sl-dev-swap" class="comic-slider" min="0" max="4" step="1" value="0" />
          </div>
        </div>
      </article>

      <article class="comic-panel">
        <h3>📋 Paso 2: Cirugía RACI (Regla de 1 única "A" y ≥1 "R")</h3>
        <p class="section-sub"><strong>Entregable:</strong> ${m3.raciChallenge.deliverable}. ${m3.raciChallenge.description}</p>
        <table class="raci-table">
          <thead>
            <tr>
              ${m3.raciChallenge.roles.map((r) => `<th>${r.label}</th>`).join("")}
              <th>Verificación</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              ${m3.raciChallenge.roles.map((r) => `
                <td>
                  <select class="raci-select" data-raci-role="${r.id}">
                    ${["", "R", "A", "C", "I"].map((code) => `<option value="${code}" ${r.initial === code ? "selected" : ""}>${code || "—"}</option>`).join("")}
                  </select>
                </td>
              `).join("")}
              <td><span class="raci-status-pill bad" id="raci-check-pill">ERROR: 2 "A"</span></td>
            </tr>
          </tbody>
        </table>

        <div style="margin-top:16px; display:flex; justify-content:flex-end;">
          <button type="button" class="btn-comic btn-green btn-lg" id="btn-commit-m3">
            ✅ Aplicar Nivelación de Recursos y RACI
          </button>
        </div>
      </article>
    `;

    function recalcM3() {
      const dataHrs = 40 - monthDraft.moveDataHours;
      const dataPct = Math.round((dataHrs / 32) * 100);

      // Si usa devToAnalystHours, solo cubre 0.5h efectiva por cada hora y dispara alerta de competencia
      const effectiveDevHelp = Math.floor(monthDraft.devToAnalystHours * 0.5);
      const analystHrs = Math.max(6, 12 - monthDraft.tempSupportHours - effectiveDevHelp);
      const analystPct = Math.round((analystHrs / 10) * 100);

      const devHrs = 36 + monthDraft.devToAnalystHours;
      const devPct = Math.round((devHrs / 40) * 100);

      const secPct = 75;

      state.teamLoad.data = dataPct;
      state.teamLoad.analyst = analystPct;
      state.teamLoad.dev = devPct;

      state.teamQuotes.data = dataPct > 100
        ? `¡Sigo saturada al ${dataPct}% (${dataHrs}/32 h)!`
        : `¡Respiro! Carga sana al ${dataPct}% (${dataHrs}/32 h).`;
      state.teamQuotes.analyst = analystPct > 100
        ? `¡Sigo en rojo al ${analystPct}% (${analystHrs}/10 h)!`
        : (monthDraft.devToAnalystHours > 0
          ? "Mateo intenta ayudar, pero no conoce las reglas de la mesa."
          : `¡Genial! Con apoyo temporal estoy al ${analystPct}%.`);
      state.teamQuotes.dev = monthDraft.devToAnalystHours > 0
        ? "Validar tickets de mesa no es mi perfil, se me acumula código..."
        : `Carga equilibrada al ${devPct}% (${devHrs}/40 h).`;

      document.getElementById("val-move-data").textContent = `${monthDraft.moveDataHours} h movidas (SPI -${(monthDraft.moveDataHours * 0.004).toFixed(2)})`;
      document.getElementById("val-temp-agent").textContent = `${monthDraft.tempSupportHours} h/sem (${formatFullCOP(monthDraft.tempSupportHours * 450000)})`;
      document.getElementById("val-dev-swap").textContent = `${monthDraft.devToAnalystHours} h transferidas`;

      const compAlert = document.getElementById("m3-comp-alert");
      compAlert.classList.toggle("hidden", monthDraft.devToAnalystHours === 0);

      const meters = [
        { name: "Camila · Ing. Datos", hrs: `${dataHrs}/32 h`, pct: dataPct },
        { name: "Sofía · Analista Mesa", hrs: `${analystHrs}/10 h`, pct: analystPct },
        { name: "Mateo · Desarrollador", hrs: `${devHrs}/40 h`, pct: devPct },
        { name: "Oficial Seguridad", hrs: "3/4 h", pct: secPct }
      ];

      document.getElementById("m3-meters").innerHTML = meters.map((m) => `
        <div class="res-meter-card ${m.pct > 100 ? "overload" : ""}">
          <div class="res-meter-top">
            <span>${m.name}</span>
            <span>${m.pct}% (${m.hrs})</span>
          </div>
          <div class="res-bar-bg">
            <div class="res-bar-fill ${m.pct > 100 ? "over" : (m.pct >= 95 ? "warn" : "")}" style="width:${Math.min(100, m.pct)}%"></div>
          </div>
        </div>
      `).join("");

      // Validar RACI
      const vals = Object.values(monthDraft.raci);
      const countA = vals.filter((v) => v === "A").length;
      const countR = vals.filter((v) => v === "R").length;
      const pill = document.getElementById("raci-check-pill");
      if (countA === 1 && countR >= 1) {
        pill.className = "raci-status-pill ok";
        pill.textContent = "OK (1 A · " + countR + " R)";
      } else {
        pill.className = "raci-status-pill bad";
        pill.textContent = countA !== 1 ? `ERROR: ${countA} "A" (debe ser 1)` : `ERROR: Falta "R"`;
      }

      renderHUD();
    }

    document.getElementById("sl-move-data").addEventListener("input", (e) => {
      monthDraft.moveDataHours = Number(e.target.value);
      recalcM3();
    });
    document.getElementById("sl-temp-agent").addEventListener("input", (e) => {
      monthDraft.tempSupportHours = Number(e.target.value);
      recalcM3();
    });
    document.getElementById("sl-dev-swap").addEventListener("input", (e) => {
      monthDraft.devToAnalystHours = Number(e.target.value);
      if (monthDraft.devToAnalystHours > 0) SoundFX.warn();
      recalcM3();
    });

    ws.querySelectorAll(".raci-select").forEach((sel) => {
      sel.addEventListener("change", () => {
        SoundFX.click();
        monthDraft.raci[sel.dataset.raciRole] = sel.value;
        recalcM3();
      });
    });

    recalcM3();

    document.getElementById("btn-commit-m3").addEventListener("click", () => {
      const noOverload = state.teamLoad.data <= 100 && state.teamLoad.analyst <= 100 && state.teamLoad.dev <= 100;
      const compViolated = monthDraft.devToAnalystHours > 0;
      const vals = Object.values(monthDraft.raci);
      const raciOk = vals.filter((v) => v === "A").length === 1 && vals.filter((v) => v === "R").length >= 1;

      const costSupport = monthDraft.tempSupportHours * 450000;
      state.kpis.reserveCOP = Math.max(0, state.kpis.reserveCOP - costSupport);

      const evGain = noOverload ? (compViolated ? 17.5 : 19.8) : 16.5;
      const pvGain = 20;
      const acGain = 19.5 + (costSupport / 1000000) * 0.4 + (compViolated ? 1.5 : 0);

      state.kpis.pv += pvGain;
      state.kpis.ev += evGain - (monthDraft.moveDataHours * 0.08);
      state.kpis.ac += acGain;

      let climateDelta = 0;
      if (noOverload && !compViolated) climateDelta += 9;
      else if (noOverload && compViolated) climateDelta -= 4;
      else climateDelta -= 14;
      if (!raciOk) climateDelta -= 5;

      state.kpis.teamHealth = clamp(state.kpis.teamHealth + climateDelta, 20, 100);
      state.kpis.docs = clamp(state.kpis.docs + (noOverload ? 12 : 4), 0, 100);
      state.kpis.resolution = clamp(state.kpis.resolution + (compViolated ? 4 : 9), 0, 45);
      state.kpis.adoption = clamp(state.kpis.adoption + 12, 0, 100);

      state.flags.overloadResolved = noOverload && !compViolated;
      state.flags.raciFixed = raciOk;
      state.flags.competenceViolated = compViolated;

      let ra2Points = 40;
      if (noOverload) ra2Points += 30;
      if (!compViolated) ra2Points += 15;
      if (raciOk) ra2Points += 15;
      state.raScores.ra2 = ra2Points;

      let badgeHtml = "";
      if (noOverload && !compViolated && raciOk) {
        unlockBadge("equipo_sano");
        badgeHtml = `<p>🏅 <strong>¡Insignia desbloqueada: Equipo Sano!</strong></p>`;
        SoundFX.success();
      } else {
        SoundFX.warn();
      }

      if (!state.completedMonths.includes(3)) state.completedMonths.push(3);
      addLog("Mes 3 · RA2", "Nivelación de Recursos y RACI", `Datos ${state.teamLoad.data}%, Analista ${state.teamLoad.analyst}%, RACI ${raciOk ? "OK" : "Con error"}`, `Clima ${state.kpis.teamHealth}% · Reserva ${formatCOP(state.kpis.reserveCOP)}`);

      document.getElementById("btn-commit-m3").disabled = true;
      showMirror(
        "Mes 3 Cerrado · Gestión de Equipo y Capacidad",
        `<p>${noOverload ? "Lograste bajar las sobrecargas por debajo del 100 %." : "Aún quedaron roles sobrecargados (>100 %), lo cual erosiona la salud del equipo y la calidad (Hoja 096)."}</p>
         <p>${compViolated ? "⚠️ Al transferir horas del Desarrollador a la Analista violaste el principio de competencias de la Lectura 128, generando retrabajo." : "✅ Respetaste las competencias reales de cada perfil usando nivelación temporal y apoyo del mismo rol."}</p>
         <p>${raciOk ? "✅ Matriz RACI corregida: exactamente una 'A' responsable y al menos una 'R' ejecutora." : "⚠️ La fila RACI quedó con ambigüedad de autoridad (doble 'A' o sin 'R')."}</p>
         ${badgeHtml}`,
        [
          { text: `Datos: ${state.teamLoad.data}%`, type: state.teamLoad.data <= 100 ? "pos" : "neg" },
          { text: `Analista: ${state.teamLoad.analyst}%`, type: state.teamLoad.analyst <= 100 ? "pos" : "neg" },
          { text: `Clima: ${state.kpis.teamHealth}%`, type: climateDelta >= 0 ? "pos" : "neg" },
          { text: `RACI: ${raciOk ? "OK" : "Error"}`, type: raciOk ? "pos" : "neg" }
        ],
        "Avanzar al Mes 4: Matriz de Riesgos 5×5 →",
        () => { state.month = 4; renderCurrentMonth(); renderHUD(); saveState(); }
      );
    });
  }

  /* ------------------------------------------------------------------------
     MES 4: Matriz de Calor 5x5 (R1-R8) + Presupuesto Mitigación + Bloqueo R4
     ------------------------------------------------------------------------ */
  function renderMonth4() {
    const m4 = DATA.month4;
    monthDraft = {
      selectedRiskId: "R3",
      strategies: {},   // riskId -> "Evitar"|"Mitigar"|"Transferir"|"Aceptar"
      funded: {},       // riskId -> boolean
      r4Gate: null      // "block_release" | "ship_anyway"
    };
    m4.risks.forEach((r) => {
      monthDraft.strategies[r.id] = r.id === "R7" ? "Aceptar" : "Aceptar";
      monthDraft.funded[r.id] = false;
    });

    state.teamLoad = { pm: 100, data: 95, dev: 95, analyst: 95, sponsor: 0 };
    state.teamQuotes = {
      pm: "Revisemos los 8 riesgos R1–R8 y blindemos R3 y R4.",
      data: "R2 (alucinaciones) y R3 (PII en chat) están activos.",
      dev: "R4 aparece en amarillo (10). ¿Salimos el lunes para cuidar el SPI?",
      analyst: "R1 afecta directamente la satisfacción de sedes externas.",
      sponsor: "Recuerda la meta innegociable: 0 incidentes Ley 1581."
    };
    renderHUD();

    const ws = document.getElementById("month-workspace");
    ws.innerHTML = `
      <article class="comic-panel">
        <h3>🔥 Paso 1: Matriz de Calor 5×5 (Riesgos R1–R8 de la Hoja 096)</h3>
        <p class="section-sub">Haz clic en los chips <strong>R1–R8</strong> dentro de la matriz para inspeccionarlos, asignar estrategia y financiar mitigación desde tu Reserva COP (disponible: <strong id="m4-reserve-live">${formatCOP(state.kpis.reserveCOP)}</strong>). Prioriza especialmente <strong>R3</strong> (Rojo) y <strong>R4</strong> (Amarillo bloqueante).</p>

        <div class="risk-layout">
          <div class="heatmap-wrap">
            <div style="font-weight:900; font-size:0.84rem; margin-bottom:4px;">Impacto (1–5 ↑) vs. Probabilidad (1–5 →)</div>
            <div class="heatmap-grid" id="m4-heatmap"></div>
            <div style="margin-top:10px; font-size:0.78rem; color:var(--ink-soft);">
              🟢 Bajo (&lt;8) · 🟡 Medio (8–14) · 🔴 Alto (≥15) · Los chips en <strong>verde sólido</strong> ya tienen respuesta financiada.
            </div>
          </div>

          <div class="risk-inspector" id="m4-inspector"></div>
        </div>
      </article>

      <article class="comic-panel">
        <h3>🚦 Paso 2: Compuerta de Salida a Producción (El Semáforo Engañoso de R4)</h3>
        <div class="comic-dialogue">
          <div class="dlg-avatar">${renderAvatarSVG(DATA.teamRoster[2], "stressed")}</div>
          <div class="dlg-bubble">
            <div class="dlg-speaker">Mateo · Desarrollador / Ciber</div>
            <div>${m4.r4GateDilemma.quote}</div>
          </div>
        </div>

        <div class="choice-grid" id="m4-gate-grid">
          ${m4.r4GateDilemma.options.map((opt) => `
            <button type="button" class="choice-card" data-gate="${opt.id}">
              <span class="choice-tag ${opt.safe ? "success" : "danger"}">${opt.safe ? "Gobernanza Seguridad" : "Atajo Riesgoso"}</span>
              <span class="choice-title">${opt.label}</span>
              <span class="choice-desc">${opt.detail}</span>
            </button>
          `).join("")}
        </div>

        <div class="alert-competence hidden" id="m4-blocking-warning" style="margin-top:12px;">
          🚨 <strong>¡ALERTA CRÍTICA DE BLOQUEO!</strong> Has dejado R3 o R4 sin mitigar/financiar o estás intentando salir sin validar R4. En proyectos de IA/Ciberseguridad esto expone la API y los datos personales (Ley 1581).
        </div>

        <div style="margin-top:16px; display:flex; justify-content:flex-end;">
          <button type="button" class="btn-comic btn-green btn-lg" id="btn-commit-m4" disabled>
            🛡️ Confirmar Plan de Riesgos y Decisión de Salida
          </button>
        </div>
      </article>
    `;

    function getSpentReserve() {
      return m4.risks.reduce((sum, r) => sum + (monthDraft.funded[r.id] ? r.mitigationCost : 0), 0);
    }

    function renderHeatmap() {
      const hm = document.getElementById("m4-heatmap");
      let html = "";
      for (let imp = 5; imp >= 1; imp--) {
        html += `<div class="hm-axis">I${imp}</div>`;
        for (let prob = 1; prob <= 5; prob++) {
          const score = imp * prob;
          const cellCls = score >= 15 ? "hm-high" : (score >= 8 ? "hm-med" : "hm-low");
          const risksHere = m4.risks.filter((r) => r.i === imp && r.p === prob);
          html += `<div class="hm-cell ${cellCls}">`;
          risksHere.forEach((r) => {
            const isSel = monthDraft.selectedRiskId === r.id;
            const isMit = monthDraft.funded[r.id];
            const cls = [
              "risk-chip",
              isSel ? "active" : "",
              isMit ? "mitigated" : "",
              (r.blocking && !isMit) ? "blocking" : ""
            ].join(" ");
            html += `<button type="button" class="${cls}" data-rid="${r.id}" title="${r.title}">${r.id}${r.blocking ? "!" : ""}</button>`;
          });
          html += `</div>`;
        }
      }
      html += `<div class="hm-axis"></div>`;
      for (let p = 1; p <= 5; p++) html += `<div class="hm-axis">P${p}</div>`;
      hm.innerHTML = html;

      hm.querySelectorAll(".risk-chip").forEach((chip) => {
        chip.addEventListener("click", () => {
          SoundFX.click();
          monthDraft.selectedRiskId = chip.dataset.rid;
          renderHeatmap();
          renderInspector();
        });
      });

      const rem = Math.max(0, state.kpis.reserveCOP - getSpentReserve());
      document.getElementById("m4-reserve-live").textContent = formatCOP(rem);
      updateBlockingBanner();
    }

    function renderInspector() {
      const r = m4.risks.find((x) => x.id === monthDraft.selectedRiskId);
      const curStrat = monthDraft.strategies[r.id];
      const isFunded = monthDraft.funded[r.id];
      const rem = state.kpis.reserveCOP - getSpentReserve();
      const canAfford = isFunded || rem >= r.mitigationCost;

      const box = document.getElementById("m4-inspector");
      box.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
          <span class="choice-tag ${r.level >= 15 || r.blocking ? "danger" : (r.level >= 8 ? "warn" : "success")}">${r.id} · ${r.category} · Nivel ${r.level} (${r.classif})</span>
          <span style="font-size:0.8rem; font-weight:800;">P=${r.p} × I=${r.i}</span>
        </div>
        <h4 style="margin:8px 0 4px; font-size:1.06rem;">${r.title}</h4>
        <p style="margin:0 0 8px; font-size:0.86rem; color:var(--ink-soft);"><strong>Causa→Evento→Efecto:</strong> ${r.desc}</p>
        <p style="margin:0 0 6px; font-size:0.82rem;"><strong>Responsable:</strong> ${r.owner} · <strong>Disparador:</strong> ${r.trigger}</p>

        <div style="font-weight:800; font-size:0.82rem; margin-top:10px;">1. Estrategia de respuesta:</div>
        <div class="risk-strategy-row">
          ${["Evitar", "Mitigar", "Transferir", "Aceptar"].map((st) => `
            <button type="button" class="strat-btn ${curStrat === st ? "active" : ""}" data-strat="${st}">${st}</button>
          `).join("")}
        </div>

        <div style="background:#f8faf9; border:2px solid var(--ink); border-radius:12px; padding:10px; font-size:0.84rem;">
          <strong>Acción técnica planificada:</strong> ${r.mitigationAction}<br/>
          <strong>Costo desde Reserva COP:</strong> ${r.mitigationCost > 0 ? formatFullCOP(r.mitigationCost) : "$0 COP (monitoreo)"}
        </div>

        <div style="margin-top:10px;">
          <button type="button" class="btn-comic ${isFunded ? "btn-paper" : "btn-sky"} btn-full" id="btn-toggle-fund" ${!canAfford ? "disabled" : ""}>
            ${isFunded ? "✓ Respuesta Financiada y Activa (clic para quitar)" : (canAfford ? `💰 Asignar Presupuesto y Activar Respuesta (${formatCOP(r.mitigationCost)})` : "Reserva insuficiente para esta acción")}
          </button>
        </div>
      `;

      box.querySelectorAll(".strat-btn").forEach((b) => {
        b.addEventListener("click", () => {
          SoundFX.click();
          monthDraft.strategies[r.id] = b.dataset.strat;
          if (b.dataset.strat === "Aceptar") monthDraft.funded[r.id] = false;
          renderHeatmap();
          renderInspector();
        });
      });

      const toggleBtn = document.getElementById("btn-toggle-fund");
      toggleBtn.addEventListener("click", () => {
        SoundFX.click();
        monthDraft.funded[r.id] = !monthDraft.funded[r.id];
        if (monthDraft.funded[r.id] && monthDraft.strategies[r.id] === "Aceptar") {
          monthDraft.strategies[r.id] = r.idealStrategy;
        }
        renderHeatmap();
        renderInspector();
      });
    }

    function updateBlockingBanner() {
      const warn = document.getElementById("m4-blocking-warning");
      const r3Safe = monthDraft.funded.R3;
      const r4Safe = monthDraft.funded.R4 && monthDraft.r4Gate === "block_release";
      const showWarn = monthDraft.r4Gate === "ship_anyway" || (!r3Safe || !r4Safe);
      warn.classList.toggle("hidden", !monthDraft.r4Gate || !showWarn);
    }

    ws.querySelectorAll("[data-gate]").forEach((btn) => {
      btn.addEventListener("click", () => {
        SoundFX.click();
        monthDraft.r4Gate = btn.dataset.gate;
        ws.querySelectorAll("[data-gate]").forEach((b) => b.classList.remove("selected", "danger-selected"));
        btn.classList.add(btn.dataset.gate === "ship_anyway" ? "danger-selected" : "selected");
        document.getElementById("btn-commit-m4").disabled = false;
        if (btn.dataset.gate === "ship_anyway") SoundFX.alert();
        updateBlockingBanner();
      });
    });

    renderHeatmap();
    renderInspector();

    document.getElementById("btn-commit-m4").addEventListener("click", () => {
      const spent = getSpentReserve();
      const r3Ok = monthDraft.funded.R3;
      const r4Ok = monthDraft.funded.R4 && monthDraft.r4Gate === "block_release";
      const r2Ok = monthDraft.funded.R2;
      const r8Ok = monthDraft.funded.R8;

      state.kpis.reserveCOP = Math.max(0, state.kpis.reserveCOP - spent);
      state.kpis.pv += 20;
      // Bloquear 1 semana reduce levemente el EV (replicando SPI ~0.95 del caso 093)
      state.kpis.ev += monthDraft.r4Gate === "block_release" ? 18.2 : 20.0;
      state.kpis.ac += 19.8 + (spent / 1000000) * 0.35;

      let incidentsAdded = 0;
      if (!r4Ok) incidentsAdded += 1;
      if (!r3Ok) incidentsAdded += 1;
      state.kpis.incidents += incidentsAdded;

      state.kpis.riskExposure = clamp(
        (r3Ok ? 0 : 2) + (r4Ok ? 0 : 2) + (r2Ok ? 0 : 1) + (r8Ok ? 0 : 1),
        0, 6
      );
      state.kpis.resolution = clamp(state.kpis.resolution + (r2Ok ? 14 : 6), 0, 45);
      state.kpis.adoption = clamp(state.kpis.adoption + (monthDraft.funded.R1 ? 16 : 8), 0, 100);
      state.kpis.docs = clamp(state.kpis.docs + (r8Ok ? 14 : 4), 0, 100);
      state.kpis.teamHealth = clamp(state.kpis.teamHealth + (incidentsAdded > 0 ? -15 : 4), 20, 100);

      state.flags.r3Mitigated = r3Ok;
      state.flags.r4Verified = r4Ok;
      state.flags.shippedUnsafeR4 = monthDraft.r4Gate === "ship_anyway";

      let m4Score = 25;
      if (r3Ok) m4Score += 30;
      if (r4Ok) m4Score += 30;
      if (r2Ok) m4Score += 8;
      if (r8Ok) m4Score += 7;
      state.raScores.ra2 = Math.round((state.raScores.ra2 + m4Score) / 2);

      let badgeHtml = "";
      if (r3Ok && r4Ok && state.kpis.incidents === 0) {
        unlockBadge("escudo_zero_breach");
        badgeHtml = `<p>🏅 <strong>¡Insignia desbloqueada: Escudo Zero-Breach!</strong></p>`;
        SoundFX.success();
      } else {
        SoundFX.alert();
      }

      if (!state.completedMonths.includes(4)) state.completedMonths.push(4);
      addLog("Mes 4 · RA2", "Matriz 5×5 (R1–R8) y Bloqueo R4", `R3 ${r3Ok ? "Mitigado" : "Expuesto"} · R4 ${r4Ok ? "Bloqueado y verificado" : "SIN bloqueo"} · Inversión ${formatCOP(spent)}`, `Incidentes: ${state.kpis.incidents} · SPI ${getSPI()}`);

      document.getElementById("btn-commit-m4").disabled = true;
      showMirror(
        incidentsAdded > 0 ? "⚠️ Mes 4: ¡Brecha de Seguridad / Privacidad!" : "🛡️ Mes 4 Cerrado · Compuerta de Seguridad Protegida",
        `<p>${r4Ok ? "✅ Bloqueaste correctamente la salida a producción hasta verificar pruebas negativas de autenticación (R4). Aunque el SPI cedió levemente, protegiste la integridad del servicio (Lectura 112)." : "🚨 Saliste sin bloquear o mitigar R4 (API sin autenticación): el puntaje 'Amarillo 10' era engañoso porque su impacto era 5 (crítico). Se registró un acceso no autorizado."}</p>
         <p>${r3Ok ? "✅ R3 mitigado con aviso de privacidad, enmascaramiento PII y retención de 6 meses (Ley 1581)." : "🚨 R3 quedó sin mitigación financiada: se almacenaron datos personales en los registros del chat, generando hallazgo normativo Ley 1581."}</p>
         ${badgeHtml}`,
        [
          { text: `Incidentes: ${state.kpis.incidents}`, type: state.kpis.incidents === 0 ? "pos" : "neg" },
          { text: `Inversión mitigación: ${formatCOP(spent)}`, type: "" },
          { text: `SPI: ${getSPI()}`, type: getSPI() >= 0.9 ? "pos" : "neg" },
          { text: `Reserva: ${formatCOP(state.kpis.reserveCOP)}`, type: "" }
        ],
        "Avanzar al Mes 5: Feedback SBI, Nube y Adopción →",
        () => { state.month = 5; renderCurrentMonth(); renderHUD(); saveState(); }
      );
    });
  }

  /* ------------------------------------------------------------------------
     MES 5: Constructor de Feedback SBI + Nube ($1,36 M) y Adopción ADKAR
     ------------------------------------------------------------------------ */
  function renderMonth5() {
    const m5 = DATA.month5;
    monthDraft = { s: null, b: null, i: null, cloud: null };

    state.teamQuotes = {
      pm: "Corrijamos el despliegue sin ticket con SBI y frenemos la nube.",
      data: "El uso de la API de IA subió a $1,36 M/mes (+36 %).",
      dev: "Subí un parche rápido el jueves para ayudar, no hice ticket...",
      analyst: "En sedes externas la adopción sigue baja por falta de guía.",
      sponsor: "Ojo con los costos variables de nube y la documentación."
    };
    renderHUD();

    const ws = document.getElementById("month-workspace");
    ws.innerHTML = `
      <article class="comic-panel">
        <h3>💬 Paso 1: Constructor de Feedback SBI (Situación → Comportamiento → Impacto)</h3>
        <p class="section-sub">${m5.sbiBuilder.context}</p>

        <div class="comic-dialogue" id="m5-mateo-reaction">
          <div class="dlg-avatar" id="m5-mateo-avatar">${renderAvatarSVG(DATA.teamRoster[2], "stressed")}</div>
          <div class="dlg-bubble">
            <div class="dlg-speaker">Mateo · Desarrollador (Reacción en vivo)</div>
            <div id="m5-mateo-text">«Sé que no abrí ticket el jueves, pero lo hice rápido para apagar el incendio. ¿Qué me vas a decir?»</div>
          </div>
        </div>

        <div class="sbi-slots">
          <div class="sbi-col">
            <h4><span class="sbi-letter">S</span> Situación</h4>
            ${m5.sbiBuilder.situation.map((opt) => `
              <button type="button" class="q-opt" data-sbi="s" data-id="${opt.id}" data-good="${opt.good}">${opt.text}</button>
            `).join("")}
          </div>
          <div class="sbi-col">
            <h4><span class="sbi-letter">B</span> Comportamiento</h4>
            ${m5.sbiBuilder.behavior.map((opt) => `
              <button type="button" class="q-opt" data-sbi="b" data-id="${opt.id}" data-good="${opt.good}">${opt.text}</button>
            `).join("")}
          </div>
          <div class="sbi-col">
            <h4><span class="sbi-letter">I</span> Impacto</h4>
            ${m5.sbiBuilder.impact.map((opt) => `
              <button type="button" class="q-opt" data-sbi="i" data-id="${opt.id}" data-good="${opt.good}">${opt.text}</button>
            `).join("")}
          </div>
        </div>

        <div class="sbi-preview" id="m5-sbi-preview">
          Ensambla los 3 bloques (S + B + I) para previsualizar tu mensaje y observar cómo reacciona Mateo...
        </div>
      </article>

      <article class="comic-panel">
        <h3>☁️ Paso 2: Costos de Nube (NIST SP 800-145) + Adopción ADKAR + Documentación</h3>
        <p class="section-sub">Telemetría actual: Escenario base <strong>$1,00 M/mes</strong> → Mayor demanda <strong>$1,36 M/mes (+36 %)</strong>. Documentación actual: <strong>${state.kpis.docs}%</strong> (meta ≥85 % para evitar ROJO en Comité).</p>
        <div class="choice-grid" id="m5-cloud-grid">
          ${m5.cloudAndAdoption.map((opt) => `
            <button type="button" class="choice-card" data-cloud="${opt.id}">
              <span class="choice-tag info">${opt.tag}</span>
              <span class="choice-title">${opt.title}</span>
              <span class="choice-desc">${opt.summary}</span>
            </button>
          `).join("")}
        </div>
        <div style="margin-top:16px; display:flex; justify-content:flex-end;">
          <button type="button" class="btn-comic btn-green btn-lg" id="btn-commit-m5" disabled>
            ✅ Ejecutar Intervención SBI y Plan de Sostenibilidad
          </button>
        </div>
      </article>
    `;

    function updateSBI() {
      const sObj = m5.sbiBuilder.situation.find((x) => x.id === monthDraft.s);
      const bObj = m5.sbiBuilder.behavior.find((x) => x.id === monthDraft.b);
      const iObj = m5.sbiBuilder.impact.find((x) => x.id === monthDraft.i);

      const preview = document.getElementById("m5-sbi-preview");
      if (sObj && bObj && iObj) {
        const allGood = sObj.good && bObj.good && iObj.good;
        preview.className = "sbi-preview " + (allGood ? "good" : "bad");
        preview.innerHTML = `${sObj.text} ${bObj.text} ${iObj.text}`;
        document.getElementById("m5-mateo-avatar").innerHTML = renderAvatarSVG(DATA.teamRoster[2], allGood ? "happy" : "alert");
        document.getElementById("m5-mateo-text").textContent = allGood
          ? "«Tienes toda la razón: hablaste con hechos sin atacarme. Hoy mismo abro el ticket retrospectivo y documento la guía de recuperación.»"
          : "«¿Me llamas irresponsable después de trabajar hasta tarde? Así no dan ganas de colaborar...»";
        if (allGood) SoundFX.success(); else SoundFX.warn();
      }
      document.getElementById("btn-commit-m5").disabled = !(sObj && bObj && iObj && monthDraft.cloud);
    }

    ws.querySelectorAll("[data-sbi]").forEach((btn) => {
      btn.addEventListener("click", () => {
        SoundFX.click();
        const slot = btn.dataset.sbi;
        monthDraft[slot] = btn.dataset.id;
        ws.querySelectorAll(`[data-sbi="${slot}"]`).forEach((b) => b.classList.remove("selected"));
        btn.classList.add("selected");
        updateSBI();
      });
    });

    ws.querySelectorAll("[data-cloud]").forEach((btn) => {
      btn.addEventListener("click", () => {
        SoundFX.click();
        monthDraft.cloud = btn.dataset.cloud;
        ws.querySelectorAll("[data-cloud]").forEach((b) => b.classList.remove("selected"));
        btn.classList.add("selected");
        updateSBI();
      });
    });

    document.getElementById("btn-commit-m5").addEventListener("click", () => {
      const sObj = m5.sbiBuilder.situation.find((x) => x.id === monthDraft.s);
      const bObj = m5.sbiBuilder.behavior.find((x) => x.id === monthDraft.b);
      const iObj = m5.sbiBuilder.impact.find((x) => x.id === monthDraft.i);
      const sbiPerfect = sObj.good && bObj.good && iObj.good;
      const cloudObj = m5.cloudAndAdoption.find((c) => c.id === monthDraft.cloud);
      const eff = cloudObj.effects;

      state.kpis.pv += eff.pvDelta;
      state.kpis.ev += eff.evDelta;
      state.kpis.ac += eff.acDelta;
      state.kpis.reserveCOP = Math.max(0, state.kpis.reserveCOP + eff.reserveDelta);
      state.kpis.teamHealth = clamp(state.kpis.teamHealth + eff.teamHealth + (sbiPerfect ? 8 : -12), 20, 100);
      state.kpis.adoption = clamp(state.kpis.adoption + eff.adoptionDelta, 0, 95);
      state.kpis.resolution = clamp(state.kpis.resolution + eff.resolutionDelta, 0, 48);
      state.kpis.docs = clamp(state.kpis.docs + eff.docsDelta + (sbiPerfect ? 12 : -4), 35, 96);
      state.kpis.cloudMonthlyCOP = eff.cloudMonthlyCOP;
      state.kpis.satisfaction = Number(clamp(3.5 + (state.kpis.adoption / 100) * 0.8 + (state.kpis.incidents > 0 ? -0.5 : 0.2), 2.5, 4.7).toFixed(1));

      state.flags.sbiPerfect = sbiPerfect;
      state.raScores.ra2 = clamp(Math.round(state.raScores.ra2 + (sbiPerfect ? 10 : -10)), 20, 100);
      state.raScores.ra3 = clamp(Math.round(55 + eff.ra2Bonus + (sbiPerfect ? 10 : -5)), 20, 100);

      if (!state.completedMonths.includes(5)) state.completedMonths.push(5);
      addLog("Mes 5 · RA2-RA3", "Feedback SBI + Nube y Adopción", `SBI ${sbiPerfect ? "Correcto" : "Con reproches"} · ${cloudObj.title}`, `Clima ${state.kpis.teamHealth}% · Doc ${state.kpis.docs}% · Adopción ${state.kpis.adoption}%`);

      document.getElementById("btn-commit-m5").disabled = true;
      showMirror(
        "Mes 5 Cerrado · Cultura, Adopción y Costos Variables",
        `<p><strong>Feedback SBI (Lectura 031):</strong> ${sbiPerfect ? "✅ Construiste una conversación objetiva (Situación + Comportamiento + Impacto) que corrigió el proceso sin dañar la confianza de Mateo." : "⚠️ Mezclaste juicios personales o amenazas en lugar de hechos observables, elevando la resistencia defensiva del equipo."}</p>
         <p><strong>Nube y Adopción:</strong> ${cloudObj.feedback}</p>`,
        [
          { text: `Clima: ${state.kpis.teamHealth}%`, type: sbiPerfect ? "pos" : "neg" },
          { text: `Documentación: ${state.kpis.docs}%`, type: state.kpis.docs >= 80 ? "pos" : "neg" },
          { text: `Adopción: ${state.kpis.adoption}%`, type: state.kpis.adoption >= 60 ? "pos" : "" },
          { text: `Nube: ${formatCOP(state.kpis.cloudMonthlyCOP)}/mes`, type: state.kpis.cloudMonthlyCOP <= 1100000 ? "pos" : "neg" }
        ],
        "Avanzar al Mes 6: Auditorio del Comité Directivo →",
        () => { state.month = 6; renderCurrentMonth(); renderHUD(); saveState(); }
      );
    });
  }

  /* ------------------------------------------------------------------------
     MES 6: Semáforo Real (Doc 70% ROJO referencia) + Remediación + Comité
     ------------------------------------------------------------------------ */
  function renderMonth6() {
    const m6 = DATA.month6;
    monthDraft = { remediation: null, cqAnswers: {}, verdict: null };

    // Aseguramos realismo del caso 093: si no remedió en Mes 5, la doc arranca en ~70% ROJO
    const docsPre = Math.min(state.kpis.docs, state.flags.sbiPerfect && state.kpis.docs >= 82 ? state.kpis.docs : 70);
    state.kpis.docs = docsPre;
    const resMonth = clamp(Math.max(state.kpis.resolution, 38), 24, 46);
    state.kpis.resolution = resMonth;
    const resAgg = Number((resMonth * 0.83).toFixed(2)); // Análogo al 41% mensual vs 34.04% agregado

    state.teamQuotes = {
      pm: "Demostremos con evidencia transparente si el proyecto vale la pena.",
      data: `Resolución mes 6: ${resMonth}% (agregada M4–M6: ${resAgg}%).`,
      dev: docsPre <= 72 ? "La documentación técnica está en 70 % (ROJO), depende solo de mí." : `Documentación al ${docsPre}% con guía de recuperación.`,
      analyst: `Adopción: ${state.kpis.adoption}% (${Math.round(4000 * state.kpis.adoption / 100)} / 4.000 usuarios).`,
      sponsor: "El Comité Directivo espera tu recomendación Go / No-Go."
    };
    renderHUD();

    const spi = getSPI();
    const cpi = getCPI();
    const ws = document.getElementById("month-workspace");

    function semColor(val, greenMin, yellowMin, invert) {
      if (invert) return val === 0 ? "green" : "red";
      return val >= greenMin ? "green" : (val >= yellowMin ? "yellow" : "red");
    }

    ws.innerHTML = `
      <article class="comic-panel">
        <h3>🚦 Paso 1: Cuadro de Mando Real · Corte Mes 6 (Caso Referencia 093)</h3>
        <p class="section-sub">Analiza tus 8 indicadores antes de pasar al Comité Directivo. Fíjate en los semáforos críticos y en la diferencia de denominadores:</p>

        <div class="semaphore-grid" id="m6-semaphore">
          <div class="sem-card ${semColor(spi, 1.0, 0.85)}">
            <div class="sem-label">SPI (Cronograma)</div>
            <div class="sem-value">${spi.toFixed(2)}</div>
            <div class="sem-note">Meta ≥ 1.00</div>
          </div>
          <div class="sem-card ${semColor(cpi, 1.0, 0.85)}">
            <div class="sem-label">CPI (Costo)</div>
            <div class="sem-value">${cpi.toFixed(2)}</div>
            <div class="sem-note">Meta ≥ 1.00</div>
          </div>
          <div class="sem-card ${semColor(resMonth, 40, 32)}">
            <div class="sem-label">Resolución IA (Mes 6)</div>
            <div class="sem-value">${resMonth}%</div>
            <div class="sem-note">Agregado M4–M6: ${resAgg}%</div>
          </div>
          <div class="sem-card ${semColor(state.kpis.satisfaction, 4.0, 3.6)}">
            <div class="sem-label">Satisfacción</div>
            <div class="sem-value">${state.kpis.satisfaction} / 5</div>
            <div class="sem-note">Línea base: 3,4 / 5</div>
          </div>
          <div class="sem-card ${semColor(state.kpis.incidents, 0, 0, true)}">
            <div class="sem-label">Incidentes Ley 1581</div>
            <div class="sem-value">${state.kpis.incidents}</div>
            <div class="sem-note">Meta: 0 (verificar logs)</div>
          </div>
          <div class="sem-card ${semColor(state.kpis.adoption, 70, 55)}">
            <div class="sem-label">Adopción Usuarios</div>
            <div class="sem-value">${state.kpis.adoption}%</div>
            <div class="sem-note">${Math.round(4000 * state.kpis.adoption / 100)} / 4.000</div>
          </div>
          <div class="sem-card ${state.kpis.cloudMonthlyCOP <= 1150000 ? "green" : "yellow"}">
            <div class="sem-label">Cómputo Nube</div>
            <div class="sem-value">${formatCOP(state.kpis.cloudMonthlyCOP)}</div>
            <div class="sem-note">Mensual OPEX</div>
          </div>
          <div class="sem-card ${semColor(state.kpis.docs, 85, 75)}" id="m6-doc-card">
            <div class="sem-label">Documentación Operativa</div>
            <div class="sem-value" id="m6-doc-val">${state.kpis.docs}%</div>
            <div class="sem-note" id="m6-doc-note">${state.kpis.docs < 75 ? "🔴 ROJO · Dependencia 1 persona" : "Continuidad controlada"}</div>
          </div>
        </div>

        <h3>🛠️ Paso 2: Remediación de Cierre antes del Comité</h3>
        <div class="choice-grid">
          ${m6.remediationChoices.map((rc) => `
            <button type="button" class="choice-card" data-rem="${rc.id}" ${rc.costCOP > state.kpis.reserveCOP ? "disabled" : ""}>
              <span class="choice-tag ${rc.id === "rem_full" ? "success" : "warn"}">Costo: ${rc.costCOP > 0 ? formatCOP(rc.costCOP) : "$0"}</span>
              <span class="choice-title">${rc.label}</span>
              <span class="choice-desc">${rc.desc} (+${rc.docsBoost}% Doc)</span>
            </button>
          `).join("")}
        </div>
      </article>

      <article class="comic-panel">
        <h3>🎤 Paso 3: Sustentación ante el Comité Directivo (3 Preguntas Clave)</h3>
        ${m6.committeeQuestions.map((cq, idx) => `
          <div style="margin-bottom:14px; padding:12px; background:#f8faf9; border:2px solid var(--ink); border-radius:14px;">
            <div style="font-weight:900; font-size:0.86rem; color:var(--orange); margin-bottom:4px;">Pregunta ${idx + 1} · ${cq.role}</div>
            <p style="margin:0 0 8px; font-weight:700; font-size:0.92rem;">${cq.question}</p>
            ${cq.options.map((opt) => `
              <button type="button" class="q-opt" data-cq="${cq.id}" data-optid="${opt.id}">${opt.text}</button>
            `).join("")}
          </div>
        `).join("")}

        <h3>🏛️ Paso 4: Recomendación Ejecutiva Final (Go / No-Go)</h3>
        <div class="choice-grid">
          ${m6.verdictChoices.map((vc) => `
            <button type="button" class="choice-card" data-verdict="${vc.id}">
              <span class="choice-title">${vc.label}</span>
            </button>
          `).join("")}
        </div>

        <div style="margin-top:16px; display:flex; justify-content:flex-end;">
          <button type="button" class="btn-comic btn-gold btn-lg" id="btn-commit-m6" disabled>
            🏛️ Entregar Recomendación y Recibir Veredicto del Comité
          </button>
        </div>
      </article>
    `;

    const checkM6Ready = () => {
      const ok = monthDraft.remediation && Object.keys(monthDraft.cqAnswers).length === 3 && monthDraft.verdict;
      document.getElementById("btn-commit-m6").disabled = !ok;
    };

    ws.querySelectorAll("[data-rem]").forEach((btn) => {
      btn.addEventListener("click", () => {
        SoundFX.click();
        monthDraft.remediation = btn.dataset.rem;
        ws.querySelectorAll("[data-rem]").forEach((b) => b.classList.remove("selected"));
        btn.classList.add("selected");
        const rc = m6.remediationChoices.find((x) => x.id === monthDraft.remediation);
        const projDoc = clamp(docsPre + rc.docsBoost, 0, 98);
        document.getElementById("m6-doc-val").textContent = projDoc + "%";
        document.getElementById("m6-doc-card").className = "sem-card " + semColor(projDoc, 85, 75);
        document.getElementById("m6-doc-note").textContent = projDoc < 75 ? "🔴 ROJO · Dependencia 1 persona" : "✅ Continuidad remediada";
        checkM6Ready();
      });
    });

    ws.querySelectorAll("[data-cq]").forEach((btn) => {
      btn.addEventListener("click", () => {
        SoundFX.click();
        const cqid = btn.dataset.cq;
        monthDraft.cqAnswers[cqid] = btn.dataset.optid;
        ws.querySelectorAll(`[data-cq="${cqid}"]`).forEach((b) => b.classList.remove("selected"));
        btn.classList.add("selected");
        checkM6Ready();
      });
    });

    ws.querySelectorAll("[data-verdict]").forEach((btn) => {
      btn.addEventListener("click", () => {
        SoundFX.click();
        monthDraft.verdict = btn.dataset.verdict;
        ws.querySelectorAll("[data-verdict]").forEach((b) => b.classList.remove("selected"));
        btn.classList.add("selected");
        checkM6Ready();
      });
    });

    document.getElementById("btn-commit-m6").addEventListener("click", () => {
      const rc = m6.remediationChoices.find((x) => x.id === monthDraft.remediation);
      state.kpis.reserveCOP = Math.max(0, state.kpis.reserveCOP - rc.costCOP);
      state.kpis.docs = clamp(state.kpis.docs + rc.docsBoost, 0, 98);
      state.kpis.adoption = clamp(state.kpis.adoption + rc.adoptionBoost, 0, 96);
      state.flags.docsRemediated = state.kpis.docs >= 80;
      state.flags.verdictChoice = monthDraft.verdict;

      let cqScore = 0;
      const cqFeedbacks = [];
      m6.committeeQuestions.forEach((cq) => {
        const chosen = cq.options.find((o) => o.id === monthDraft.cqAnswers[cq.id]);
        cqScore += chosen.score;
        cqFeedbacks.push(chosen.feedback);
      });
      state.flags.committeeScore = cqScore;

      // Coherencia entre estado real y recomendación ejecutiva
      const hasCriticalRed = state.kpis.incidents > 0 || state.kpis.docs < 75 || getSPI() < 0.85 || getCPI() < 0.85;
      let verdictCoherent = false;
      if (!hasCriticalRed && (monthDraft.verdict === "scale_unconditional" || monthDraft.verdict === "continue_conditional")) verdictCoherent = true;
      if (hasCriticalRed && state.kpis.incidents === 0 && (monthDraft.verdict === "continue_conditional" || monthDraft.verdict === "restructure")) verdictCoherent = true;
      if (state.kpis.incidents > 0 && (monthDraft.verdict === "restructure" || monthDraft.verdict === "close_retire")) verdictCoherent = true;

      state.raScores.ra3 = clamp(Math.round(cqScore * 0.75 + (verdictCoherent ? 25 : 0)), 15, 100);

      if (cqScore >= 70 && verdictCoherent) {
        unlockBadge("lider_evidencia");
      }

      // Calcular 1 de los 4 Desenlaces Reales
      state.outcome = computeFinalOutcome();
      state.campaignDone = true;
      if (!state.completedMonths.includes(6)) state.completedMonths.push(6);

      const summary = getScoreSummary();
      addLog("Mes 6 · RA3", "Comité Ejecutivo Go / No-Go", `Remediación: ${rc.label} · Veredicto: ${monthDraft.verdict}`, `Desenlace: ${state.outcome.title} (${summary.totalScore}/100)`);
      saveBestScore(summary.totalScore, state.outcome.title);
      emitBridgeEvent("campaign_completed", summary);

      if (state.outcome.id === "exito_sostenible" || state.outcome.id === "deuda_tecnica") {
        SoundFX.fanfare();
      } else {
        SoundFX.alert();
      }

      showScreen("final");
    });
  }

  function computeFinalOutcome() {
    const spi = getSPI();
    const cpi = getCPI();
    const inc = state.kpis.incidents;
    const docs = state.kpis.docs;
    const climate = state.kpis.teamHealth;
    const total = getScoreSummary().totalScore;

    // 4. Cancelación / No-Go (Brecha grave o colapso total)
    if (inc >= 2 || (inc >= 1 && (state.flags.badReserveUse || spi < 0.85)) || total < 48) {
      return {
        id: "cancelacion_nogo",
        style: "outcome-fail",
        stamp: "NO-GO · CIERRE FORZADO",
        title: "Cancelación / No-Go por Brecha o Pérdida de Control",
        desc: "El Comité Directivo ordena suspender el despliegue. Los incidentes de seguridad/Ley 1581 o el descontrol de línea base impidieron demostrar valor seguro y sostenible."
      };
    }

    // 1. Éxito Sostenible
    if (inc === 0 && spi >= 0.92 && cpi >= 0.90 && docs >= 82 && climate >= 72 && !state.flags.badReserveUse && total >= 80) {
      return {
        id: "exito_sostenible",
        style: "outcome-best",
        stamp: "GO · ÉXITO SOSTENIBLE",
        title: "Éxito Sostenible — Escalamiento Aprobado",
        desc: "¡Felicitaciones! Demostraste con evidencia rigurosa que el Asistente de IA vale la pena: 0 incidentes Ley 1581, equipo sano, documentación verificada y sostenibilidad financiera asegurada."
      };
    }

    // 2. Entrega con Deuda Técnica (Continuidad Condicionada)
    if (inc === 0 && total >= 64) {
      return {
        id: "deuda_tecnica",
        style: "outcome-cond",
        stamp: "CONTINUIDAD CONDICIONADA",
        title: "Entrega con Deuda Técnica — Continuidad Condicionada",
        desc: "El asistente opera sin brechas de privacidad y genera valor en la mesa TI, pero el Comité condiciona el escalamiento a cerrar brechas de documentación, adopción en sedes o desviaciones leves de SPI/CPI."
      };
    }

    // 3. Rescate Condicionado
    return {
      id: "rescate_condicionado",
      style: "outcome-rescue",
      stamp: "RESCATE CONDICIONADO",
      title: "Rescate Condicionado — Reestructuración Exigida",
      desc: "El proyecto se mantiene vivo bajo plan de choque: el Comité exige auditoría de seguridad, replanificación de costos/reserva y recuperación del clima del equipo antes de aprobar nuevas fases."
    };
  }

  /* ========================================================================
     10. MODO DESAFÍO EXPRESS: SOC AUMENTADO EN RED DE 4 CLÍNICAS (CASO B3)
     ======================================================================== */
  function renderSocScreen() {
    const soc = DATA.socCampaign;
    document.getElementById("soc-context-text").textContent = soc.context;

    // Medidores de resiliencia SOC
    const metersEl = document.getElementById("soc-meters");
    const mList = [
      { label: "🤝 Confianza y Clima Analistas", val: state.soc.human },
      { label: "🛡️ Blindaje Legal / Privacidad Pacientes", val: state.soc.legal },
      { label: "⚙️ Continuidad Post-Mes 6 y Clínica 4", val: state.soc.sustain }
    ];
    metersEl.innerHTML = mList.map((m) => `
      <div class="soc-meter-row">
        <div class="soc-meter-top"><span>${m.label}</span><span>${m.val}%</span></div>
        <div class="res-bar-bg">
          <div class="res-bar-fill ${m.val < 45 ? "over" : (m.val < 70 ? "warn" : "")}" style="width:${clamp(m.val, 0, 100)}%"></div>
        </div>
      </div>
    `).join("");

    // Mapa SVG ilustrado de las 4 clínicas
    document.getElementById("soc-map-panel").innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:10px;">
        <strong>🗺️ Topología Ilustrada · Red de 4 Clínicas</strong>
        <span class="pill-tag pill-orange">6.000 alertas/día · MTTD: 36 h · 3 analistas 24/7</span>
      </div>
      <svg viewBox="0 0 800 185" style="width:100%; height:auto; display:block; background:#f8fdf9; border:2.5px solid #1b3a2f; border-radius:14px;">
        <!-- Líneas de enlace hacia SIEM Central -->
        <line x1="115" y1="88" x2="400" y2="92" stroke="#15803d" stroke-width="4"/>
        <line x1="275" y1="42" x2="400" y2="92" stroke="#15803d" stroke-width="4"/>
        <line x1="275" y1="142" x2="400" y2="92" stroke="#15803d" stroke-width="4"/>
        <line x1="400" y1="92" x2="675" y2="92" stroke="#dc2626" stroke-width="4" stroke-dasharray="10 7"/>
        <text x="538" y="80" text-anchor="middle" font-size="12" font-weight="900" fill="#dc2626">⚠ Enlace inestable</text>

        <!-- Nodo Central SOC/SIEM -->
        <rect x="330" y="54" width="140" height="76" rx="16" fill="#fef08a" stroke="#1b3a2f" stroke-width="3"/>
        <text x="400" y="85" text-anchor="middle" font-size="14" font-weight="900" fill="#1b3a2f">SOC + SIEM IA</text>
        <text x="400" y="105" text-anchor="middle" font-size="11" font-weight="700" fill="#3f5c51">Ing. Datos: 6 meses</text>

        <!-- C1 -->
        <rect x="30" y="58" width="150" height="60" rx="12" fill="#dcfce7" stroke="#1b3a2f" stroke-width="2.5"/>
        <text x="105" y="84" text-anchor="middle" font-size="13" font-weight="900" fill="#1b3a2f">🏥 Clínica Central</text>
        <text x="105" y="103" text-anchor="middle" font-size="11" font-weight="700" fill="#166534">2.400 alertas/día · OK</text>

        <!-- C2 -->
        <rect x="200" y="12" width="135" height="52" rx="12" fill="#dcfce7" stroke="#1b3a2f" stroke-width="2.5"/>
        <text x="267" y="34" text-anchor="middle" font-size="12" font-weight="900" fill="#1b3a2f">🏥 Clínica Norte</text>
        <text x="267" y="51" text-anchor="middle" font-size="10.5" font-weight="700" fill="#166534">1.600 alertas/día</text>

        <!-- C3 -->
        <rect x="200" y="120" width="135" height="52" rx="12" fill="#dcfce7" stroke="#1b3a2f" stroke-width="2.5"/>
        <text x="267" y="142" text-anchor="middle" font-size="12" font-weight="900" fill="#1b3a2f">🏥 Clínica Sur</text>
        <text x="267" y="159" text-anchor="middle" font-size="10.5" font-weight="700" fill="#166534">1.350 alertas/día</text>

        <!-- C4 Alerta -->
        <rect x="605" y="54" width="165" height="76" rx="12" fill="#fee2e2" stroke="#dc2626" stroke-width="3"/>
        <text x="687" y="81" text-anchor="middle" font-size="13" font-weight="900" fill="#991b1b">🏥 Clínica 4 (Pequeña)</text>
        <text x="687" y="99" text-anchor="middle" font-size="11" font-weight="800" fill="#991b1b">650 alertas/día</text>
        <text x="687" y="116" text-anchor="middle" font-size="10.5" font-weight="700" fill="#7f1d1d">Sin inventario ni respaldo</text>
      </svg>
    `;

    const area = document.getElementById("soc-decision-area");

    if (state.soc.done) {
      const avg = Math.round((state.soc.human + state.soc.legal + state.soc.sustain) / 3);
      const passed = avg >= 70 && state.soc.legal >= 60;
      if (passed) unlockBadge("comandante_soc");

      area.innerHTML = `
        <article class="comic-panel">
          <h3>${passed ? "🏆 ¡Desafío SOC 4 Clínicas Superado!" : "⚠️ Desafío SOC Completado con Vulnerabilidades"}</h3>
          <p class="section-sub">Índice de Resiliencia del SOC: <strong>${avg} %</strong>. ${passed ? "Has ganado la insignia <strong>Comandante SOC</strong> y consolidado las decisiones críticas de B3." : "Revisa el equilibrio entre liderazgo humano, privacidad de pacientes (Ley 1581) y transferencia post-Mes 6, y vuelve a intentarlo."}</p>
          <div class="log-timeline" style="margin-bottom:14px;">
            ${state.soc.log.map((item) => `
              <div class="log-row">
                <div><strong>${item.step}:</strong> ${item.choice}</div>
                <div style="font-size:0.84rem; color:var(--ink-soft);">${item.feedback}</div>
              </div>
            `).join("")}
          </div>
          <div style="display:flex; gap:10px; flex-wrap:wrap;">
            <button type="button" class="btn-comic btn-orange" id="btn-soc-retry">↺ Reintentar Desafío SOC</button>
            <button type="button" class="btn-comic btn-green" id="btn-soc-back">${state.campaignDone ? "Ver Reporte Final de Campaña →" : "Ir a Campaña Principal (6 Meses) →"}</button>
          </div>
        </article>
      `;

      document.getElementById("btn-soc-retry").addEventListener("click", () => {
        SoundFX.click();
        state.soc = { step: 0, done: false, human: 50, legal: 50, sustain: 50, log: [] };
        saveState();
        renderSocScreen();
      });
      document.getElementById("btn-soc-back").addEventListener("click", () => {
        SoundFX.click();
        showScreen(state.campaignDone ? "final" : "start");
      });
      return;
    }

    const cur = soc.decisions[state.soc.step];
    area.innerHTML = `
      <article class="comic-panel">
        <h3>⚡ ${cur.step}</h3>
        <div class="comic-dialogue">
          <div class="dlg-avatar">${renderAvatarSVG(DATA.teamRoster[state.soc.step === 0 ? 3 : (state.soc.step === 1 ? 4 : 1)], "alert")}</div>
          <div class="dlg-bubble">
            <div class="dlg-speaker">${cur.speaker}</div>
            <div>${cur.quote}</div>
          </div>
        </div>
        <div class="choice-grid" id="soc-choices">
          ${cur.options.map((o) => `
            <button type="button" class="choice-card" data-socopt="${o.id}">
              <span class="choice-tag info">${o.tag}</span>
              <span class="choice-title">${o.title}</span>
            </button>
          `).join("")}
        </div>
        <div class="mirror-card hidden" id="soc-step-feedback"></div>
      </article>
    `;

    area.querySelectorAll("[data-socopt]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const chosen = cur.options.find((o) => o.id === btn.dataset.socopt);
        state.soc.human = clamp(state.soc.human + chosen.effects.human, 0, 100);
        state.soc.legal = clamp(state.soc.legal + chosen.effects.legal, 0, 100);
        state.soc.sustain = clamp(state.soc.sustain + chosen.effects.sustain, 0, 100);
        state.soc.log.push({ step: cur.step, choice: chosen.title, feedback: chosen.feedback });

        const isGood = (chosen.effects.human + chosen.effects.legal + chosen.effects.sustain) > 15;
        if (isGood) SoundFX.success(); else SoundFX.alert();

        area.querySelectorAll("[data-socopt]").forEach((b) => { b.disabled = true; });
        btn.classList.add(isGood ? "selected" : "danger-selected");

        const fb = document.getElementById("soc-step-feedback");
        fb.classList.remove("hidden");
        const isLast = state.soc.step >= soc.decisions.length - 1;
        fb.innerHTML = `
          <div class="mirror-header">
            <span class="mirror-stamp">RETROALIMENTACIÓN CASO B3</span>
            <h3>${isGood ? "Decisión Táctica Sólida" : "Riesgo Operativo / Legal Detectado"}</h3>
          </div>
          <div class="mirror-body"><p>${chosen.feedback}</p></div>
          <div class="mirror-footer">
            <button type="button" class="btn-comic btn-green" id="btn-soc-next">
              ${isLast ? "Ver Evaluación del SOC →" : "Siguiente Crisis Táctica →"}
            </button>
          </div>
        `;
        saveState();

        document.getElementById("btn-soc-next").addEventListener("click", () => {
          SoundFX.click();
          if (isLast) {
            state.soc.done = true;
            const avg = Math.round((state.soc.human + state.soc.legal + state.soc.sustain) / 3);
            if (avg >= 70 && state.soc.legal >= 60) {
              unlockBadge("comandante_soc");
              SoundFX.fanfare();
            }
          } else {
            state.soc.step += 1;
          }
          saveState();
          renderSocScreen();
        });
      });
    });
  }

  /* ========================================================================
     11. PANTALLA FINAL: DESENLACE, RADAR SVG RA1-RA3, INSIGNIAS Y CONFETI
     ======================================================================== */
  function renderFinalScreen() {
    const out = state.outcome || computeFinalOutcome();
    const sum = getScoreSummary();

    const banner = document.getElementById("final-banner");
    banner.className = "final-banner " + out.style;
    document.getElementById("final-stamp").textContent = out.stamp;
    document.getElementById("final-outcome-title").textContent = out.title;
    document.getElementById("final-outcome-desc").textContent = out.desc;
    document.getElementById("final-total-score").textContent = `${sum.totalScore} / 100`;

    // Radar SVG nativo de 3 ejes (RA1, RA2, RA3)
    document.getElementById("final-radar").innerHTML = buildRadarSVG(sum.ra1, sum.ra2, sum.ra3);
    document.getElementById("final-ra-bars").innerHTML = [
      { label: "RA1 · Diseño de Planes y Control de Cambios", val: sum.ra1 },
      { label: "RA2 · Equipos, Recursos y Riesgos IA/Ciber", val: sum.ra2 },
      { label: "RA3 · Indicadores, Sostenibilidad y Comité", val: sum.ra3 }
    ].map((r) => `
      <div>
        <div class="soc-meter-top"><span>${r.label}</span><span>${r.val}%</span></div>
        <div class="res-bar-bg"><div class="res-bar-fill ${r.val < 60 ? "over" : (r.val < 80 ? "warn" : "")}" style="width:${r.val}%"></div></div>
      </div>
    `).join("");

    // Balance de 6 KPIs
    document.getElementById("final-kpis-grid").innerHTML = [
      { k: "SPI Final", v: sum.spi.toFixed(2) },
      { k: "CPI Final", v: sum.cpi.toFixed(2) },
      { k: "Reserva COP", v: formatCOP(state.kpis.reserveCOP) },
      { k: "Clima Equipo", v: state.kpis.teamHealth + "%" },
      { k: "Incidentes 1581", v: state.kpis.incidents },
      { k: "Documentación", v: state.kpis.docs + "%" }
    ].map((x) => `
      <div class="sem-card">
        <div class="sem-label">${x.k}</div>
        <div class="sem-value">${x.v}</div>
      </div>
    `).join("");

    document.getElementById("final-guiding-answer").textContent =
      `«¿Cómo demuestro que este proyecto vale la pena?» — Cerraste con resolución del ${state.kpis.resolution}% (${state.kpis.adoption}% adopción, satisfacción ${state.kpis.satisfaction}/5), ${state.kpis.incidents} incidentes de datos personales y documentación al ${state.kpis.docs}%. Usa tu Acta Ejecutiva imprimible como insumo reflexivo para tus entregas B4 y B5.`;

    // Insignias
    const iconEmoji = {
      compass: "🧭", "shield-check": "🛡️", users: "🤝", lock: "🔐", award: "🏛️", radar: "🏥"
    };
    document.getElementById("badges-count").textContent = state.badges.length;
    document.getElementById("final-badges-grid").innerHTML = DATA.badgesCatalog.map((b) => {
      const owned = state.badges.includes(b.id);
      return `
        <div class="badge-tile ${owned ? "" : "locked"}">
          <div class="badge-icon-circle" style="background:${b.color};">${iconEmoji[b.icon] || "🏅"}</div>
          <div>
            <strong>${b.name} ${owned ? "✓" : "🔒"}</strong>
            <small>${b.desc}</small>
          </div>
        </div>
      `;
    }).join("");

    // Bitácora
    document.getElementById("final-log-timeline").innerHTML = state.decisionLog.map((entry) => `
      <div class="log-row">
        <div><strong>${entry.stage} · ${entry.title}:</strong> ${entry.choice}</div>
        <div style="font-size:0.82rem; font-weight:800;">${entry.impactSummary}</div>
      </div>
    `).join("");

    if (out.id === "exito_sostenible" || out.id === "deuda_tecnica") {
      launchConfetti();
    }
  }

  function buildRadarSVG(ra1, ra2, ra3) {
    const cx = 130, cy = 128, maxR = 85;
    const angles = [-90, 30, 150].map((deg) => (deg * Math.PI) / 180);
    const point = (r, idx) => [
      (cx + r * Math.cos(angles[idx])).toFixed(1),
      (cy + r * Math.sin(angles[idx])).toFixed(1)
    ];

    const gridPolys = [0.33, 0.66, 1].map((f) => {
      const pts = [0, 1, 2].map((i) => point(maxR * f, i).join(",")).join(" ");
      return `<polygon points="${pts}" fill="none" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="4 3"/>`;
    }).join("");

    const dataPts = [ra1, ra2, ra3].map((v, i) => point((v / 100) * maxR, i).join(",")).join(" ");
    const axes = [0, 1, 2].map((i) => {
      const [x, y] = point(maxR, i);
      return `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="#1b3a2f" stroke-width="2"/>`;
    }).join("");

    return `
      <svg viewBox="0 0 260 240" width="250" height="230" role="img" aria-label="Radar RA1 ${ra1}%, RA2 ${ra2}%, RA3 ${ra3}%">
        ${gridPolys}
        ${axes}
        <polygon points="${dataPts}" fill="rgba(16, 185, 129, 0.36)" stroke="#15803d" stroke-width="3"/>
        <text x="130" y="24" text-anchor="middle" font-size="12" font-weight="900" fill="#1b3a2f">RA1 Plan (${ra1}%)</text>
        <text x="218" y="196" text-anchor="middle" font-size="12" font-weight="900" fill="#1b3a2f">RA2 Equipo (${ra2}%)</text>
        <text x="42" y="196" text-anchor="middle" font-size="12" font-weight="900" fill="#1b3a2f">RA3 Valor (${ra3}%)</text>
      </svg>
    `;
  }

  /* ========================================================================
     12. CONFETI EN CANVAS NATIVO
     ======================================================================== */
  function launchConfetti() {
    const canvas = document.getElementById("confetti-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const colors = ["#15803d", "#10b981", "#ea580c", "#0284c7", "#d97706", "#7c3aed", "#facc15"];
    const pieces = Array.from({ length: 110 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * -canvas.height * 0.6,
      w: 7 + Math.random() * 7,
      h: 4 + Math.random() * 5,
      vx: (Math.random() - 0.5) * 3.5,
      vy: 2.2 + Math.random() * 4.2,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.2,
      color: colors[Math.floor(Math.random() * colors.length)]
    }));

    let frame = 0;
    function step() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      pieces.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vrot;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      });
      frame++;
      if (frame < 165) {
        requestAnimationFrame(step);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }
    requestAnimationFrame(step);
  }

  /* ========================================================================
     13. ACTA EJECUTIVA IMPRIMIBLE (window.print)
     ======================================================================== */
  function buildPrintReport() {
    const sum = getScoreSummary();
    const out = state.outcome || { title: "Simulación en Progreso (Mes " + state.month + " de 6)", stamp: "EN CURSO" };
    const report = document.getElementById("print-report");
    report.innerHTML = `
      <div class="acta-sheet">
        <div class="acta-header">
          <div class="acta-title">
            <h1>ACTA EJECUTIVA DE DECISIONES · CIBERCOMANDO M5</h1>
            <p>Fundación Escuela Tecnológica de Neiva «Jesús Oviedo Pérez» – FET · Especialización en Ciberseguridad</p>
            <p>Módulo 5: Liderazgo y Gestión de Proyectos Tecnológicos · Docente: ${DATA.moduleMeta.docente}</p>
          </div>
          <img src="assets/logo_fet.png" alt="Logo FET" />
        </div>

        <div class="acta-meta-grid">
          <div><strong>Director(a) de Proyecto:</strong> ${state.playerName}</div>
          <div><strong>Fecha de emisión:</strong> ${new Date().toLocaleString("es-CO")}</div>
          <div><strong>Proyecto Conductor:</strong> ${DATA.moduleMeta.projectTitle} ($128,57 M COP)</div>
          <div><strong>Veredicto / Estado:</strong> ${out.title} (${sum.totalScore}/100)</div>
          <div><strong>Pregunta Rectora:</strong> ${DATA.moduleMeta.guidingQuestion}</div>
          <div><strong>Modalidad:</strong> ${state.difficulty === "guided" ? "Guiado" : "Comité Exigente"} · Insignias: ${state.badges.length}/6</div>
        </div>

        <div class="acta-section">
          <h2>1. Balance Consolidado de los 6 KPIs y Resultados de Aprendizaje</h2>
          <table class="acta-table">
            <thead>
              <tr><th>SPI</th><th>CPI</th><th>Reserva COP</th><th>Clima Equipo</th><th>Incidentes 1581</th><th>Resolución / Adopción / Doc</th></tr>
            </thead>
            <tbody>
              <tr>
                <td>${sum.spi.toFixed(2)}</td>
                <td>${sum.cpi.toFixed(2)}</td>
                <td>${formatFullCOP(state.kpis.reserveCOP)}</td>
                <td>${state.kpis.teamHealth}%</td>
                <td>${state.kpis.incidents}</td>
                <td>${state.kpis.resolution}% · ${state.kpis.adoption}% · ${state.kpis.docs}%</td>
              </tr>
            </tbody>
          </table>
          <p style="margin-top:8px;"><strong>Competencias FO-GAC-04:</strong> RA1 Planificación (${sum.ra1}%) · RA2 Equipos y Riesgos (${sum.ra2}%) · RA3 Evaluación y Sostenibilidad (${sum.ra3}%).</p>
        </div>

        <div class="acta-section">
          <h2>2. Bitácora Auditable de Decisiones (Mes 1 a Mes 6)</h2>
          <table class="acta-table">
            <thead>
              <tr><th>Etapa</th><th>Escenario</th><th>Decisión Tomada</th><th>Impacto Registrado</th></tr>
            </thead>
            <tbody>
              ${state.decisionLog.length > 0 ? state.decisionLog.map((d) => `
                <tr><td>${d.stage}</td><td>${d.title}</td><td>${d.choice}</td><td>${d.impactSummary}</td></tr>
              `).join("") : `<tr><td colspan="4">Aún no se han registrado decisiones cerradas en la campaña principal.</td></tr>`}
            </tbody>
          </table>
        </div>

        <div class="acta-section">
          <h2>3. Resultado Desafío Express SOC 4 Clínicas (Caso B3)</h2>
          <p>${state.soc.done
            ? `Completado · Confianza Analistas: ${state.soc.human}% · Blindaje Legal Pacientes: ${state.soc.legal}% · Sostenibilidad Post-Mes 6: ${state.soc.sustain}%.`
            : "Pendiente de realizar por el estudiante."}</p>
        </div>

        <div class="acta-section">
          <h2>4. Guía de Reflexión para Entregas B4 y Foro B5</h2>
          <ul>
            <li>¿Qué decisión temprana (enfoque, cambio de matrícula o sobrecarga) generó el mayor efecto cascada en el Mes 6?</li>
            <li>¿Cómo justificaste ante el Comité que «0 incidentes registrados» no equivale a «riesgo cero» y por qué no deben promediarse indicadores rojos?</li>
            <li>¿Qué harías distinto en tu proyecto tecnológico laboral real al equilibrar alcance, liderazgo humano, privacidad (Ley 1581) y sostenibilidad?</li>
          </ul>
        </div>

        <div class="acta-footer">
          <span>Generado localmente por CIBERCOMANDO M5 (HTML5 Autocontenido FET)</span>
          <span>Firma Director(a): ____________________________</span>
        </div>
      </div>
    `;
  }

  function triggerPrintActa() {
    SoundFX.click();
    buildPrintReport();
    window.print();
  }

  /* ========================================================================
     14. MODAL EXPLICATIVO DE KPIs / EVM
     ======================================================================== */
  function openKpiModal(kpiKey) {
    SoundFX.click();
    const titleEl = document.getElementById("kpi-modal-title");
    const bodyEl = document.getElementById("kpi-modal-body");
    const spi = getSPI();
    const cpi = getCPI();

    const infoMap = {
      spi: {
        t: "SPI — Índice de Desempeño del Cronograma (EVM)",
        b: `<p>Mide si el avance real del proyecto está al día frente a lo planificado.</p>
            <div class="formula-box">SPI = EV / PV = ${state.kpis.ev.toFixed(1)} / ${state.kpis.pv.toFixed(1)} = ${spi.toFixed(2)}</div>
            <p><strong>Semáforo:</strong> 🟢 ≥ 1.00 (en tiempo) · 🟡 0.85–0.99 (atención) · 🔴 &lt; 0.85 (retraso crítico).</p>`
      },
      cpi: {
        t: "CPI — Índice de Desempeño del Costo (EVM)",
        b: `<p>Mide cuánto valor ganado obtienes por cada peso ejecutado del presupuesto.</p>
            <div class="formula-box">CPI = EV / AC = ${state.kpis.ev.toFixed(1)} / ${state.kpis.ac.toFixed(1)} = ${cpi.toFixed(2)}</div>
            <p><strong>Semáforo:</strong> 🟢 ≥ 1.00 (eficiente) · 🟡 0.85–0.99 (desviación leve) · 🔴 &lt; 0.85 (sobrecosto).</p>`
      },
      reserve: {
        t: "Reserva para Riesgos (15 % del Presupuesto Base)",
        b: `<p>Presupuesto total: <strong>$128,57 M COP</strong> ($111,80 M base + $16,77 M de reserva).</p>
            <div class="formula-box">Reserva disponible actual: ${formatFullCOP(state.kpis.reserveCOP)}</div>
            <p><strong>Regla de gobernanza (Lectura 113):</strong> Se usa para contingencias/riesgos aprobados, NUNCA para absorber cambios de alcance sin comité.</p>`
      },
      climate: {
        t: "Salud y Clima del Equipo (RA2)",
        b: `<p>Refleja la sostenibilidad humana del equipo multidisciplinario.</p>
            <div class="formula-box">Clima actual: ${state.kpis.teamHealth} %</div>
            <p>Se penaliza por sobrecargas &gt;100 %, violación de competencias técnicas, feedback culpabilizante o promesas fuera de autoridad.</p>`
      },
      risk: {
        t: "Exposición al Riesgo IA / Ciberseguridad (Ley 1581)",
        b: `<p>Controla riesgos de privacidad de datos personales (R3), exposición de API sin autenticación (R4) y fallas de IA (R1, R2).</p>
            <div class="formula-box">Incidentes acumulados: ${state.kpis.incidents} · Nivel de exposición: ${state.kpis.riskExposure}/6</div>
            <p>Meta del proyecto: <strong>0 incidentes</strong> verificados con monitoreo real.</p>`
      },
      value: {
        t: "Valor Sostenible del Producto (RA3)",
        b: `<p>Combina los resultados que justifican la inversión ante el Comité Directivo.</p>
            <div class="formula-box">Resolución IA: ${state.kpis.resolution}% (meta 40%) · Adopción: ${state.kpis.adoption}% · Documentación: ${state.kpis.docs}%</div>
            <p>Recuerda: un rojo crítico en Documentación (ej. 70 %) no se compensa promediando verdes.</p>`
      }
    };

    const chosen = infoMap[kpiKey];
    if (!chosen) return;
    titleEl.textContent = chosen.t;
    bodyEl.innerHTML = chosen.b;
    document.getElementById("kpi-modal-backdrop").classList.remove("hidden");
  }

  /* ========================================================================
     15. INICIALIZACIÓN Y EVENTOS GLOBALES
     ======================================================================== */
  function bindGlobalEvents() {
    // Portada: modo guiado / exigente
    document.getElementById("mode-guided").addEventListener("click", () => {
      SoundFX.click();
      state.difficulty = "guided";
      renderStartScreen();
    });
    document.getElementById("mode-executive").addEventListener("click", () => {
      SoundFX.click();
      state.difficulty = "executive";
      renderStartScreen();
    });

    // Iniciar Campaña Principal
    document.getElementById("btn-start-main").addEventListener("click", () => {
      SoundFX.success();
      const nameVal = document.getElementById("input-player-name").value;
      const prevSoc = state.soc;
      const hadSocBadge = state.badges.includes("comandante_soc");
      state = createInitialState(nameVal, state.difficulty);
      if (prevSoc && prevSoc.done) state.soc = prevSoc;
      if (hadSocBadge) state.badges.push("comandante_soc");
      emitBridgeEvent("campaign_started", { playerName: state.playerName, difficulty: state.difficulty });
      showScreen("month");
    });

    // Continuar partida guardada
    document.getElementById("btn-resume").addEventListener("click", () => {
      SoundFX.click();
      const saved = loadSavedState();
      if (saved) {
        state = saved;
        showScreen(state.campaignDone ? "final" : "month");
      }
    });

    // Abrir Modo Desafío SOC 4 Clínicas
    const openSoc = () => {
      SoundFX.click();
      const nameInput = document.getElementById("input-player-name");
      if (nameInput && nameInput.value.trim()) state.playerName = nameInput.value.trim();
      showScreen("soc");
    };
    document.getElementById("btn-start-soc").addEventListener("click", openSoc);
    document.getElementById("btn-open-soc").addEventListener("click", openSoc);
    document.getElementById("btn-final-soc").addEventListener("click", openSoc);

    // Topbar: Inicio, Sonido, Pantalla completa, Acta, Reiniciar
    document.getElementById("btn-home").addEventListener("click", () => {
      SoundFX.click();
      showScreen("start");
    });

    document.getElementById("btn-sound").addEventListener("click", (e) => {
      SoundFX.enabled = !SoundFX.enabled;
      e.currentTarget.setAttribute("aria-pressed", String(SoundFX.enabled));
      document.getElementById("sound-ico").textContent = SoundFX.enabled ? "🔊" : "🔇";
      if (SoundFX.enabled) SoundFX.click();
    });

    document.getElementById("btn-fullscreen").addEventListener("click", () => {
      SoundFX.click();
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen && document.documentElement.requestFullscreen().catch(() => {});
      } else {
        document.exitFullscreen && document.exitFullscreen().catch(() => {});
      }
    });

    document.getElementById("btn-print-acta").addEventListener("click", triggerPrintActa);
    document.getElementById("btn-final-print").addEventListener("click", triggerPrintActa);

    const handleReset = () => {
      SoundFX.warn();
      if (window.confirm("¿Reiniciar la partida actual y volver al tablero inicial?")) {
        try { localStorage.removeItem(STORAGE_KEY); } catch (e) { /* noop */ }
        state = createInitialState("", state.difficulty);
        showScreen("start");
      }
    };
    document.getElementById("btn-reset").addEventListener("click", handleReset);
    document.getElementById("btn-final-replay").addEventListener("click", () => {
      SoundFX.click();
      const keepName = state.playerName;
      const keepDiff = state.difficulty;
      state = createInitialState(keepName, keepDiff);
      showScreen("month");
    });

    // Clic en los 6 KPIs para modal EVM
    document.querySelectorAll(".kpi-card[data-kpi]").forEach((card) => {
      card.addEventListener("click", () => openKpiModal(card.dataset.kpi));
    });
    document.getElementById("btn-close-kpi-modal").addEventListener("click", () => {
      document.getElementById("kpi-modal-backdrop").classList.add("hidden");
    });
    document.getElementById("kpi-modal-backdrop").addEventListener("click", (e) => {
      if (e.target.id === "kpi-modal-backdrop") {
        e.currentTarget.classList.add("hidden");
      }
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    const saved = loadSavedState();
    if (saved) {
      state.playerName = saved.playerName || state.playerName;
      state.difficulty = saved.difficulty || "guided";
    }
    bindGlobalEvents();
    showScreen("start");
  });
})();
