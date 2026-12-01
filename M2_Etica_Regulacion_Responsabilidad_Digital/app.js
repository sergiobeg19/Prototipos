/* ==========================================================================
   APP.JS — Motor Interactivo, Web Audio, Persistencia y Puente SCORM Futuro
   03:00 A.M. — Crisis Digital: Protocolo bajo Presión (FET · Módulo 2)
   ========================================================================== */

(function () {
  "use strict";

  const STORAGE_KEY = "FET_M2_CRISIS_03AM_V1";
  const DATA = window.M2_DATA;

  // ------------------------------------------------------------------------
  // 1. SINTETIZADOR WEB AUDIO API (SIN ARCHIVOS MP3 EXTERNOS)
  // ------------------------------------------------------------------------
  const SoundFX = {
    ctx: null,
    enabled: true,
    ensureCtx: function () {
      if (!this.enabled) return null;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      }
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume().catch(function () {});
      }
      return this.ctx;
    },
    tone: function (freq, duration, type, volume, delay) {
      const ctx = this.ensureCtx();
      if (!ctx) return;
      const t0 = ctx.currentTime + (delay || 0);
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type || "triangle";
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(volume || 0.08, t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + duration);
    },
    click: function () {
      this.tone(520, 0.06, "triangle", 0.05, 0);
    },
    stamp: function () {
      this.tone(130, 0.14, "sawtooth", 0.14, 0);
      this.tone(85, 0.18, "square", 0.11, 0.04);
    },
    good: function () {
      this.tone(440, 0.12, "triangle", 0.08, 0);
      this.tone(554.37, 0.12, "triangle", 0.08, 0.09);
      this.tone(659.25, 0.22, "triangle", 0.09, 0.18);
    },
    bad: function () {
      this.tone(240, 0.16, "sawtooth", 0.09, 0);
      this.tone(185, 0.26, "sawtooth", 0.09, 0.13);
    },
    alert: function () {
      this.tone(680, 0.1, "square", 0.05, 0);
      this.tone(880, 0.14, "square", 0.05, 0.12);
    },
    fanfare: function () {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach(function (n, idx) {
        SoundFX.tone(n, 0.24, "triangle", 0.09, idx * 0.11);
      });
    }
  };

  // ------------------------------------------------------------------------
  // 2. ESTADO GLOBAL Y PERSISTENCIA + PUENTE SCORM FUTURO
  // ------------------------------------------------------------------------
  function createInitialState() {
    return {
      playerName: "",
      track: "ciber", // 'ciber' | 'ia'
      screen: "cover", // 'cover' | 'episode' | 'transition' | 'final'
      currentEpisode: 1,
      completedEpisodes: [],
      kpis: {
        legal: 65,
        titulares: 65,
        capital: 65,
        trazabilidad: 60
      },
      badges: [],
      ceoOutcome: "escalated", // 'escalated' | 'ceded' | 'leaked'
      history: [],
      bitacora: {}, // keyed by episode number 1..4
      finalReflection: "",
      ep1Score1A: 0,
      ep2Score2A: 0,
      ep3Quality: 0,
      ep4Score4A: 0,
      soundEnabled: true,
      started: false,
      completed: false,
      updatedAt: new Date().toISOString()
    };
  }

  let state = createInitialState();
  const eventListeners = [];

  // Estado temporal de sub-fases dentro del episodio activo
  let runtime = {
    ep1Phase: "1A",
    ep1Selected: [],
    ep1Evaluated: false,
    ep2Phase: "2A",
    ep2Selected: [],
    ep2Evaluated: false,
    ep2Round: 0,
    ep2ChatLog: [],
    ep2RoundLocked: false,
    ep3Selections: { s1: 0, s2: 0, s3: 0, s4: 0, s5: 0, s6: 0 },
    ep3Timing: "friday_dark", // 'friday_dark' | 'support_247'
    ep3Submitted: false,
    ep4Phase: "4A",
    ep4Answers: {},
    ep4Evaluated4A: false,
    ep4Q1Choice: null,
    ep4Q2Choice: null,
    pendingTransition: null
  };

  function emitBridgeEvent(eventName, payload) {
    eventListeners.forEach(function (fn) {
      try {
        fn(eventName, payload || {});
      } catch (e) {
        // Aislamiento seguro de suscriptores externos
      }
    });
  }

  function saveState() {
    state.updatedAt = new Date().toISOString();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // Modo privado o restricción de almacenamiento
    }
    emitBridgeEvent("stateChanged", getScoreSummary());
  }

  function loadSavedState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object" || !parsed.kpis) return null;
      return parsed;
    } catch (e) {
      return null;
    }
  }

  function getGlobalScore() {
    const k = state.kpis;
    return Math.round((k.legal + k.titulares + k.capital + k.trazabilidad) / 4);
  }

  function getArchetype() {
    const k = state.kpis;
    const avg = getGlobalScore();
    if (avg >= 72 && k.legal >= 68 && k.titulares >= 68 && k.capital >= 58 && k.trazabilidad >= 68) {
      return DATA.ARCHETYPES[0]; // Oficial de Integridad Estructural
    }
    if (k.legal >= 70 && k.trazabilidad >= 65 && k.capital < 62) {
      return DATA.ARCHETYPES[1]; // Guardián Legalista Riguroso
    }
    if (k.titulares >= 72 && avg >= 58) {
      return DATA.ARCHETYPES[2]; // Defensor de Titulares
    }
    if (k.capital >= 68 && (k.legal < 60 || k.titulares < 60)) {
      return DATA.ARCHETYPES[3]; // Pragmático Corporativo en Riesgo
    }
    if (avg >= 62) {
      return DATA.ARCHETYPES[0];
    }
    return DATA.ARCHETYPES[4]; // Líder en Entrenamiento Crítico
  }

  function getScoreSummary() {
    return {
      moduleId: "M2-A-crisis-03am",
      playerName: state.playerName || "DPO en Turno",
      track: state.track,
      completed: state.completed,
      completedEpisodes: state.completedEpisodes.slice(),
      kpis: Object.assign({}, state.kpis),
      globalScore: getGlobalScore(),
      badgesCount: state.badges.length,
      badges: state.badges.slice(),
      archetype: getArchetype().title
    };
  }

  // Exposición limpia para futuro empaquetado SCORM / xAPI
  window.FETGameBridge = {
    moduleId: "M2-A-crisis-03am",
    getState: function () {
      return JSON.parse(JSON.stringify(state));
    },
    getScoreSummary: getScoreSummary,
    onEvent: function (callback) {
      if (typeof callback === "function") {
        eventListeners.push(callback);
      }
    }
  };

  // ------------------------------------------------------------------------
  // 3. UTILIDADES DE UI, HUD, SELLOS Y CONFETI
  // ------------------------------------------------------------------------
  function $(id) {
    return document.getElementById(id);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function clampKpi(val) {
    return Math.max(0, Math.min(100, Math.round(val)));
  }

  function applyKpiDeltas(deltas) {
    if (!deltas) return;
    const keys = ["legal", "titulares", "capital", "trazabilidad"];
    const domMap = {
      legal: { val: "kpiValLegal", bar: "kpiBarLegal", delta: "kpiDeltaLegal" },
      titulares: { val: "kpiValTitulares", bar: "kpiBarTitulares", delta: "kpiDeltaTitulares" },
      capital: { val: "kpiValCapital", bar: "kpiBarCapital", delta: "kpiDeltaCapital" },
      trazabilidad: { val: "kpiValTrazabilidad", bar: "kpiBarTrazabilidad", delta: "kpiDeltaTrazabilidad" }
    };

    keys.forEach(function (key) {
      const d = deltas[key] || 0;
      if (d !== 0) {
        state.kpis[key] = clampKpi(state.kpis[key] + d);
        const deltaEl = $(domMap[key].delta);
        if (deltaEl) {
          deltaEl.textContent = (d > 0 ? "+" : "") + d;
          deltaEl.className = "kpi-delta " + (d > 0 ? "show-pos" : "show-neg");
          setTimeout(function () {
            deltaEl.className = "kpi-delta";
          }, 1900);
        }
      }
    });
    updateHud();
    saveState();
  }

  function unlockBadge(badgeId) {
    if (!badgeId) return false;
    if (state.badges.indexOf(badgeId) === -1) {
      state.badges.push(badgeId);
      renderMiniBadges();
      saveState();
      emitBridgeEvent("badgeUnlocked", { badgeId: badgeId });
      return true;
    }
    return false;
  }

  let stampTimer = null;
  function showStamp(title, sub, theme) {
    const overlay = $("stampOverlay");
    const box = $("stampBox");
    $("stampTitle").textContent = title;
    $("stampSub").textContent = sub;
    box.className = "stamp-box" + (theme === "emerald" ? " stamp-emerald-theme" : theme === "amber" ? " stamp-amber-theme" : "");
    overlay.classList.remove("show");
    void overlay.offsetWidth; // reflow para reiniciar animación
    overlay.classList.add("show");
    overlay.setAttribute("aria-hidden", "false");
    SoundFX.stamp();

    if (stampTimer) clearTimeout(stampTimer);
    stampTimer = setTimeout(function () {
      overlay.classList.remove("show");
      overlay.setAttribute("aria-hidden", "true");
    }, 1550);
  }

  function updateHud() {
    const k = state.kpis;
    $("kpiValLegal").textContent = k.legal;
    $("kpiBarLegal").style.width = k.legal + "%";
    $("kpiValTitulares").textContent = k.titulares;
    $("kpiBarTitulares").style.width = k.titulares + "%";
    $("kpiValCapital").textContent = k.capital;
    $("kpiBarCapital").style.width = k.capital + "%";
    $("kpiValTrazabilidad").textContent = k.trazabilidad;
    $("kpiBarTrazabilidad").style.width = k.trazabilidad + "%";

    // Reloj y etiqueta de episodio
    if (state.screen === "cover") {
      $("hudClockTime").textContent = "03:00 A.M.";
      $("hudEpisodeTag").textContent = "DESPACHO INICIAL";
    } else if (state.screen === "final") {
      $("hudClockTime").textContent = "CIERRE 72H";
      $("hudEpisodeTag").textContent = "ACTA COMPLETADA";
    } else {
      const epObj = DATA.EPISODES[state.currentEpisode - 1];
      if (epObj) {
        $("hudClockTime").textContent = epObj.clock;
        $("hudEpisodeTag").textContent = epObj.code;
      }
    }

    // Puntos de progreso 1..4
    const dots = $("hudProgressDots").querySelectorAll(".p-dot");
    dots.forEach(function (dot) {
      const num = parseInt(dot.getAttribute("data-ep"), 10);
      dot.classList.remove("active", "done");
      if (state.completedEpisodes.indexOf(num) !== -1) {
        dot.classList.add("done");
      } else if (state.screen !== "cover" && num === state.currentEpisode) {
        dot.classList.add("active");
      }
    });

    // Sonido
    $("btnSound").textContent = SoundFX.enabled ? "🔊" : "🔇";
    $("btnSound").setAttribute("aria-pressed", SoundFX.enabled ? "true" : "false");
  }

  function showScreen(screenName) {
    state.screen = screenName;
    ["screenCover", "screenEpisode", "screenTransition", "screenFinal"].forEach(function (id) {
      $(id).classList.remove("screen-active");
    });
    if (screenName === "cover") $("screenCover").classList.add("screen-active");
    if (screenName === "episode") $("screenEpisode").classList.add("screen-active");
    if (screenName === "transition") $("screenTransition").classList.add("screen-active");
    if (screenName === "final") $("screenFinal").classList.add("screen-active");

    updateHud();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function setStageSpeaker(charId, mood, name, role, dialogue) {
    const portraitEl = $("stageSpeakerPortrait");
    portraitEl.innerHTML = DATA.getPortraitSVG(charId, mood);
    portraitEl.classList.remove("pop");
    void portraitEl.offsetWidth;
    portraitEl.classList.add("pop");
    $("stageSpeakerName").textContent = name;
    $("stageSpeakerRole").textContent = role;
    $("stageDialogueText").textContent = dialogue;
  }

  function setAuditorFeedback(tone, dataObj) {
    const box = $("auditorFeedbackBox");
    box.className = "auditor-feedback-box" + (tone ? " tone-" + tone : "");
    const trackHint = state.track === "ia" ? dataObj.trackIa : dataObj.trackCiber;
    const trackTag = state.track === "ia" ? "🤖 Pista Especialización IA:" : "🔐 Pista Especialización Ciberseguridad:";
    box.innerHTML =
      `<span class="fb-norm-tag">${escapeHtml(dataObj.norm)}</span>` +
      `<p class="fb-line"><strong>Principio y trade-off:</strong> ${escapeHtml(dataObj.principle)}</p>` +
      `<p class="fb-line"><strong>Análisis del caso:</strong> ${escapeHtml(dataObj.cost)}</p>` +
      (trackHint ? `<p class="fb-line"><strong>${trackTag}</strong> ${escapeHtml(trackHint)}</p>` : "");
  }

  function pushHistory(epLabel, title, summary) {
    state.history.unshift({
      time: new Date().toLocaleTimeString("es-CO", { hour: "2-digit", minute: "2-digit" }),
      ep: epLabel,
      title: title,
      summary: summary
    });
    if (state.history.length > 20) state.history.pop();
    renderAuditorHistory();
    saveState();
  }

  function renderAuditorHistory() {
    const list = $("auditorHistoryList");
    if (!state.history.length) {
      list.innerHTML = "<li><strong>Sin actuaciones aún</strong>Tu expediente se llenará automáticamente al auditar y decidir.</li>";
      return;
    }
    list.innerHTML = state.history
      .map(function (item) {
        return `<li><strong>${escapeHtml(item.ep)} · ${escapeHtml(item.title)}</strong>${escapeHtml(item.summary)}</li>`;
      })
      .join("");
  }

  function renderMiniBadges() {
    $("badgeCountMini").textContent = state.badges.length;
    $("miniBadgesGrid").innerHTML = DATA.BADGES.map(function (b) {
      const unlocked = state.badges.indexOf(b.id) !== -1;
      return `<div class="mini-badge-slot ${unlocked ? "unlocked" : ""}" title="${escapeHtml(b.name + ": " + b.desc)}">${b.icon}</div>`;
    }).join("");
  }

  // ------------------------------------------------------------------------
  // 4. PORTADA (PANTALLA 0)
  // ------------------------------------------------------------------------
  function renderCover() {
    $("coverSceneSvg").innerHTML = DATA.getCoverSceneSVG();
    $("coverDpoAvatar").innerHTML = DATA.getPortraitSVG("dpo", "confident");

    const saved = loadSavedState();
    if (saved && saved.started) {
      $("btnContinueSaved").classList.remove("hidden");
      if (!$("inputPlayerName").value && saved.playerName) {
        $("inputPlayerName").value = saved.playerName;
      }
    } else {
      $("btnContinueSaved").classList.add("hidden");
    }

    // Mapa de los 4 episodios
    const completedList = saved && saved.completedEpisodes ? saved.completedEpisodes : state.completedEpisodes;
    $("coverEpisodeMap").innerHTML = DATA.EPISODES.map(function (ep) {
      const done = completedList.indexOf(ep.id) !== -1;
      return `
        <div class="ep-map-item ${done ? "completed" : ""}">
          <span class="ep-map-time">${escapeHtml(ep.shortTime)}</span>
          <div>
            <strong>${done ? "✅ " : ""}${escapeHtml(ep.id + ". " + ep.title)}</strong>
            <span>${escapeHtml(ep.mapDesc)}</span>
          </div>
        </div>
      `;
    }).join("");
  }

  function setTrackUI(track) {
    state.track = track;
    $("btnTrackCiber").classList.toggle("active", track === "ciber");
    $("btnTrackIa").classList.toggle("active", track === "ia");
    $("auditorTrackLabel").textContent = "Enfoque: " + (track === "ia" ? "Inteligencia Artificial" : "Ciberseguridad");
  }

  // ------------------------------------------------------------------------
  // 5. CARGADOR DE EPISODIOS
  // ------------------------------------------------------------------------
  function startEpisode(epNumber) {
    state.currentEpisode = epNumber;
    const ep = DATA.EPISODES[epNumber - 1];
    if (!ep) return;

    $("epNumberBadge").textContent = ep.code;
    $("epTitle").textContent = ep.title;
    $("epNormSubtitle").textContent = ep.normSub;
    $("deadlineValue").textContent = ep.deadline;
    $("auditorTrackLabel").textContent = "Enfoque: " + (state.track === "ia" ? "Inteligencia Artificial" : "Ciberseguridad");

    $("auditorFeedbackBox").className = "auditor-feedback-box";
    $("auditorFeedbackBox").innerHTML =
      `<p class="auditor-placeholder">Turno <strong>${escapeHtml(ep.clock)}</strong> abierto. Inspecciona la evidencia y toma tu decisión con base en la normativa colombiana.</p>`;

    renderAuditorHistory();
    renderMiniBadges();
    showScreen("episode");
    SoundFX.alert();

    if (epNumber === 1) initEpisode1();
    if (epNumber === 2) initEpisode2();
    if (epNumber === 3) initEpisode3();
    if (epNumber === 4) initEpisode4();

    saveState();
  }

  function markEpisodeComplete(epId) {
    if (state.completedEpisodes.indexOf(epId) === -1) {
      state.completedEpisodes.push(epId);
    }
    if (state.completedEpisodes.length >= 4) {
      state.completed = true;
    }
    saveState();
  }

  // ------------------------------------------------------------------------
  // 6. EPISODIO 1 — CORREO INFORMAL DE PENTEST + SERVIDOR DE NÓMINA
  // ------------------------------------------------------------------------
  function initEpisode1() {
    runtime.ep1Phase = "1A";
    runtime.ep1Selected = [];
    runtime.ep1Evaluated = false;
    renderEp1Phase1A();
  }

  function renderEp1Phase1A() {
    const p = DATA.EPISODES[0].phase1A;
    setStageSpeaker(p.speaker, p.mood, p.speakerName, p.speakerRole, p.dialogue);

    const html = `
      <div class="phase-header">
        <h3 class="phase-title">Fase 1A · Inspector Forense de Correo Electrónico</h3>
        <span class="stamp-chip stamp-crimson">FALLAS MARCADAS: <span id="ep1Count">0</span> / 4</span>
      </div>
      <div class="phase-instruction">${escapeHtml(p.instruction)}</div>

      <div class="forensic-doc">
        <div class="email-meta">
          <div><strong>DE:</strong> ${escapeHtml(p.emailMeta.from)}</div>
          <div><strong>PARA:</strong> ${escapeHtml(p.emailMeta.to)}</div>
          <div><strong>ASUNTO:</strong> ${escapeHtml(p.emailMeta.subject)}</div>
          <div><strong>FECHA:</strong> ${escapeHtml(p.emailMeta.date)}</div>
        </div>
        <div class="clue-list" id="ep1ClueList">
          ${p.fragments
            .map(function (frag) {
              const isSel = runtime.ep1Selected.indexOf(frag.id) !== -1;
              let cls = "clue-fragment";
              let tagText = isSel ? "✓ SUBRAYADO" : "Clic para marcar";
              let inlineFb = "";
              if (runtime.ep1Evaluated) {
                if (frag.isFlaw && isSel) {
                  cls += " eval-correct";
                  tagText = "✅ " + frag.tag;
                } else if (!frag.isFlaw && isSel) {
                  cls += " eval-wrong";
                  tagText = "✕ NO ES FALLA";
                } else if (frag.isFlaw && !isSel) {
                  cls += " eval-missed";
                  tagText = "⚠️ FALLA OMITIDA: " + frag.tag;
                } else {
                  tagText = "OK (Contextual)";
                }
                inlineFb = `<span class="clue-feedback-inline">${escapeHtml(frag.explain)}</span>`;
              } else if (isSel) {
                cls += " selected";
              }
              return `
                <button type="button" class="${cls}" data-frag="${frag.id}" ${runtime.ep1Evaluated ? "disabled" : ""}>
                  <div>
                    <span>${escapeHtml(frag.text)}</span>
                    ${inlineFb}
                  </div>
                  <span class="clue-tag">${escapeHtml(tagText)}</span>
                </button>
              `;
            })
            .join("")}
        </div>
      </div>

      <div>
        <strong style="font-size:0.86rem;">📋 Checklist Bloque 7a — 7 elementos obligatorios de una autorización escrita de pentest:</strong>
        <div class="checklist-7">
          ${p.sevenElements
            .map(function (el) {
              const stateCls = runtime.ep1Evaluated ? "missing" : "";
              const icon = runtime.ep1Evaluated ? "❌ " : "• ";
              return `<div class="check-pill ${stateCls}">${icon}${escapeHtml(el)}</div>`;
            })
            .join("")}
        </div>
      </div>

      <div class="action-row">
        ${
          !runtime.ep1Evaluated
            ? `<button id="btnEvalEp1A" class="btn-comic btn-amber" type="button">🔎 Emitir Dictamen Forense del Correo</button>`
            : `<button id="btnGoEp1B" class="btn-comic btn-emerald" type="button">Atender Hallazgo en Servidor de Nómina →</button>`
        }
      </div>
    `;

    $("episodeWorktable").innerHTML = html;
    $("ep1Count").textContent = runtime.ep1Selected.length;

    // Eventos de fragmentos
    if (!runtime.ep1Evaluated) {
      $("ep1ClueList").querySelectorAll(".clue-fragment").forEach(function (btn) {
        btn.addEventListener("click", function () {
          SoundFX.click();
          const fid = btn.getAttribute("data-frag");
          const idx = runtime.ep1Selected.indexOf(fid);
          if (idx === -1) {
            runtime.ep1Selected.push(fid);
          } else {
            runtime.ep1Selected.splice(idx, 1);
          }
          renderEp1Phase1A();
        });
      });

      $("btnEvalEp1A").addEventListener("click", evaluateEp1A);
    } else {
      $("btnGoEp1B").addEventListener("click", function () {
        SoundFX.click();
        runtime.ep1Phase = "1B";
        renderEp1Phase1B();
      });
    }
  }

  function evaluateEp1A() {
    const p = DATA.EPISODES[0].phase1A;
    let hits = 0;
    let falseAlarms = 0;
    p.fragments.forEach(function (f) {
      const sel = runtime.ep1Selected.indexOf(f.id) !== -1;
      if (f.isFlaw && sel) hits++;
      if (!f.isFlaw && sel) falseAlarms++;
    });

    runtime.ep1Evaluated = true;
    state.ep1Score1A = hits;

    if (hits === 4 && falseAlarms === 0) {
      SoundFX.good();
      showStamp("CORREO INVÁLIDO", "0 DE 7 ELEMENTOS PRESENTES", "emerald");
      applyKpiDeltas({ legal: +8, trazabilidad: +8 });
      setAuditorFeedback("good", {
        norm: "OBLIGA: Ley 1273 de 2009 art. 269A | ORIENTA: Bloque 7a (7 elementos)",
        principle: "Excelente auditoría forense (4/4 fallas detectadas sin falsos positivos).",
        cost: "El correo carece de los 7 elementos mínimos: no delimita alcance, ventana, técnicas, firmante facultado, contacto 3 a.m., manejo de hallazgos ni datos de terceros.",
        trackCiber: "Un correo informal como «dale, revisa el portal» NO constituye autorización legal válida ante Fiscalía.",
        trackIa: "Tampoco define límites sobre datos personales o sensibles de terceros hallados durante la prueba."
      });
    } else if (hits >= 2) {
      SoundFX.click();
      showStamp("AUDITORÍA PARCIAL", hits + "/4 FALLAS DETECTADAS", "amber");
      applyKpiDeltas({ legal: +2, trazabilidad: +2 });
      setAuditorFeedback("warn", {
        norm: "OBLIGA: Ley 1273 de 2009 art. 269A | ORIENTA: Bloque 7a",
        principle: "Detectaste " + hits + " de 4 defectos críticos (y " + falseAlarms + " marcas innecesarias). Revisa en rojo las cláusulas omitidas.",
        cost: "Basta que falte el alcance explícito o la firma facultada para que una prueba técnica cruce la frontera del delito informático.",
        trackCiber: "Revisa el checklist de los 7 elementos antes de emitir tu orden a Mateo.",
        trackIa: "Recuerda que la ausencia de cláusulas de datos de terceros expone a la organización bajo Ley 1581."
      });
    } else {
      SoundFX.bad();
      showStamp("FALLA NO DETECTADA", "RIESGO PENAL ALTO · 269A", "crimson");
      applyKpiDeltas({ legal: -8, trazabilidad: -6 });
      setAuditorFeedback("bad", {
        norm: "OBLIGA: Ley 1273 de 2009 art. 269A",
        principle: "Pasaste por alto defectos críticos del correo informal.",
        cost: "Ninguno de los 7 elementos de autorización válida estaba presente. Ahora el pentester está operando sin respaldo legal.",
        trackCiber: "Revisa cada bloque resaltado antes de decidir sobre el servidor de nómina.",
        trackIa: "Sin autorización escrita formal, cualquier acceso a bases personales carece de base legal."
      });
    }

    pushHistory("EP. 1A", "Auditoría Correo Pentest", "Identificaste " + hits + "/4 defectos críticos (" + falseAlarms + " falsos positivos).");
    renderEp1Phase1A();
  }

  function renderEp1Phase1B() {
    const p = DATA.EPISODES[0].phase1B;
    setStageSpeaker(p.speaker, p.mood, p.speakerName, p.speakerRole, p.dialogue);

    $("episodeWorktable").innerHTML = `
      <div class="phase-header">
        <h3 class="phase-title">Fase 1B · Hallazgo Fuera de Alcance + Phishing Simulado</h3>
        <span class="stamp-chip stamp-crimson">URGENTE · 03:18 A.M.</span>
      </div>
      <div class="phase-instruction">${escapeHtml(p.instruction)}</div>
      <div class="options-grid" id="ep1BOptions">
        ${p.options
          .map(function (opt) {
            return `
              <button type="button" class="option-card" data-opt="${opt.id}">
                <div class="option-head">
                  <span class="option-letter">${opt.letter}</span>
                  <span class="option-title">${escapeHtml(opt.title)}</span>
                </div>
                <p class="option-desc">${escapeHtml(opt.desc)}</p>
              </button>
            `;
          })
          .join("")}
      </div>
      <div id="ep1BContinueWrap" class="action-row hidden">
        <button id="btnFinishEp1" class="btn-comic btn-amber" type="button">Cerrar Turno 03:00 A.M. y Ver Consecuencias →</button>
      </div>
    `;

    $("ep1BOptions").querySelectorAll(".option-card").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const chosenId = btn.getAttribute("data-opt");
        const opt = p.options.find(function (o) {
          return o.id === chosenId;
        });
        if (!opt) return;

        // Bloquear botones y marcar elegido
        $("ep1BOptions").querySelectorAll(".option-card").forEach(function (b) {
          b.disabled = true;
        });
        btn.classList.add(opt.tone === "good" ? "chosen-good" : opt.tone === "warn" ? "chosen-warn" : "chosen-bad");

        if (opt.tone === "good") {
          SoundFX.good();
          setStageSpeaker("pentester", "relieved", p.speakerName, "PROTOCOLO ACATADO", "¡Gracias! Detuve todo ya mismo, guardé el hash de la ruta sin tocar nómina y a RR.HH. solo le enviaremos cifras anónimas.");
        } else {
          SoundFX.bad();
          setStageSpeaker("pentester", "panicked", p.speakerName, "RIESGO ASUMIDO", "Entendido... aunque me preocupa mucho quedar expuesto ante la Ley 1273 o lo que pase con el equipo.");
        }

        showStamp(opt.stamp.title, opt.stamp.sub, opt.stamp.theme);
        applyKpiDeltas(opt.deltas);
        setAuditorFeedback(opt.tone, opt.auditor);

        let badgeNew = null;
        if (opt.unlockBadge && state.ep1Score1A >= 3) {
          if (unlockBadge(opt.unlockBadge)) {
            badgeNew = opt.unlockBadge;
          }
        }

        state.bitacora[1] = opt.bitacora;
        pushHistory("EP. 1B", "Decisión Servidor Nómina", opt.title);
        markEpisodeComplete(1);

        $("ep1BContinueWrap").classList.remove("hidden");
        $("btnFinishEp1").onclick = function () {
          SoundFX.click();
          showTransitionScreen({
            tab: "CAMBIO DE TURNO · 03:00 A.M. → 08:30 A.M.",
            charId: "ceo",
            charMood: opt.ceoMoodNext || "impatient",
            badgeLabel: "CONSECUENCIA DIFERIDA",
            title: "Amanece en AndinaServ y estalla una brecha mayor",
            narrative:
              opt.tone === "good"
                ? "Tu freno oportuno a las 03:00 A.M. evitó un delito del art. 269A y dejó evidencia impecable sobre la ruta de nómina. Sin embargo, a las 08:30 A.M. salta una alerta aún más grave: un atacante externo sí logró entrar a la base de 42.000 clientes alojada en la nube de EE. UU. y el CEO ya está furioso en la sala de juntas."
                : "Tu manejo irregular a las 03:00 A.M. ya genera ruido en Legal y Talento Humano. Para colmo, a las 08:30 A.M. se confirma una intrusión real a la base de 42.000 clientes alojada en EE. UU., y el CEO exige silenciar el incidente por la ronda de inversión Serie A.",
            summaryHtml: `<strong>Decisión registrada:</strong> ${escapeHtml(opt.bitacora.queDecidi)}<br><strong>Principios en choque:</strong> ${escapeHtml(opt.bitacora.principios)}`,
            unlockedBadgeId: badgeNew,
            nextLabel: "Iniciar Episodio 2 · 08:30 A.M. →",
            onNext: function () {
              startEpisode(2);
            }
          });
        };
      });
    });
  }

  // ------------------------------------------------------------------------
  // 7. EPISODIO 2 — CONTRATO CLOUD + NEGOCIACIÓN 3 RONDAS CON EL CEO
  // ------------------------------------------------------------------------
  function initEpisode2() {
    runtime.ep2Phase = "2A";
    runtime.ep2Selected = [];
    runtime.ep2Evaluated = false;
    runtime.ep2Round = 0;
    runtime.ep2ChatLog = [];
    runtime.ep2RoundLocked = false;
    renderEp2Phase2A();
  }

  function renderEp2Phase2A() {
    const p = DATA.EPISODES[1].phase2A;
    setStageSpeaker(p.speaker, p.mood, p.speakerName, p.speakerRole, p.dialogue);

    $("episodeWorktable").innerHTML = `
      <div class="phase-header">
        <h3 class="phase-title">Fase 2A · Escáner Contractual de Proveedor Cloud (EE. UU.)</h3>
        <span class="stamp-chip stamp-crimson">TRAMPAS MARCADAS: <span id="ep2Count">0</span> / 3</span>
      </div>
      <div class="phase-instruction">${escapeHtml(p.instruction)}</div>

      <div class="forensic-doc">
        <div class="email-meta">
          <div><strong>DOCUMENTO:</strong> ${escapeHtml(p.contractHeader)}</div>
        </div>
        <div class="clue-list" id="ep2ClueList">
          ${p.clauses
            .map(function (c) {
              const isSel = runtime.ep2Selected.indexOf(c.id) !== -1;
              let cls = "clue-fragment";
              let tagText = isSel ? "✓ MARCADA" : "Clic para marcar";
              let inlineFb = "";
              if (runtime.ep2Evaluated) {
                if (c.isFlaw && isSel) {
                  cls += " eval-correct";
                  tagText = "✅ " + c.tag;
                } else if (!c.isFlaw && isSel) {
                  cls += " eval-wrong";
                  tagText = "✕ CLÁUSULA VÁLIDA";
                } else if (c.isFlaw && !isSel) {
                  cls += " eval-missed";
                  tagText = "⚠️ OMITIDA: " + c.tag;
                } else {
                  tagText = "OK (Estándar)";
                }
                inlineFb = `<span class="clue-feedback-inline">${escapeHtml(c.explain)}</span>`;
              } else if (isSel) {
                cls += " selected";
              }
              return `
                <button type="button" class="${cls}" data-clause="${c.id}" ${runtime.ep2Evaluated ? "disabled" : ""}>
                  <div>
                    <span>${escapeHtml(c.text)}</span>
                    ${inlineFb}
                  </div>
                  <span class="clue-tag">${escapeHtml(tagText)}</span>
                </button>
              `;
            })
            .join("")}
        </div>
      </div>

      <div class="action-row">
        ${
          !runtime.ep2Evaluated
            ? `<button id="btnEvalEp2A" class="btn-comic btn-amber" type="button">⚖️ Validar Auditoría Contractual</button>`
            : `<button id="btnGoEp2B" class="btn-comic btn-crimson" type="button">Entrar a la Sala con el CEO (3 Rondas) →</button>`
        }
      </div>
    `;

    $("ep2Count").textContent = runtime.ep2Selected.length;

    if (!runtime.ep2Evaluated) {
      $("ep2ClueList").querySelectorAll(".clue-fragment").forEach(function (btn) {
        btn.addEventListener("click", function () {
          SoundFX.click();
          const cid = btn.getAttribute("data-clause");
          const idx = runtime.ep2Selected.indexOf(cid);
          if (idx === -1) runtime.ep2Selected.push(cid);
          else runtime.ep2Selected.splice(idx, 1);
          renderEp2Phase2A();
        });
      });
      $("btnEvalEp2A").addEventListener("click", evaluateEp2A);
    } else {
      $("btnGoEp2B").addEventListener("click", function () {
        SoundFX.click();
        runtime.ep2Phase = "2B";
        runtime.ep2Round = 0;
        runtime.ep2ChatLog = [];
        renderEp2Phase2B();
      });
    }
  }

  function evaluateEp2A() {
    const p = DATA.EPISODES[1].phase2A;
    let hits = 0;
    let falseAlarms = 0;
    p.clauses.forEach(function (c) {
      const sel = runtime.ep2Selected.indexOf(c.id) !== -1;
      if (c.isFlaw && sel) hits++;
      if (!c.isFlaw && sel) falseAlarms++;
    });

    runtime.ep2Evaluated = true;
    state.ep2Score2A = hits;

    if (hits === 3 && falseAlarms === 0) {
      SoundFX.good();
      showStamp("CONTRATO ILEGAL", "BLOQUE 12 SEC. 4B · ART. 26", "emerald");
      applyKpiDeltas({ legal: +8, trazabilidad: +8 });
      unlockBadge("antidoto_primera_hora");
      setAuditorFeedback("good", {
        norm: "OBLIGA: DUR 1074 arts. 24–25 + Ley 1581 arts. 17 lit. n, 18 lit. k y 26",
        principle: "Auditoria impecable (3/3 trampas contractuales halladas). Desbloqueaste «Antídoto Primera Hora».",
        cost: "El contrato no solo omite transmisión internacional y cifrado: al permitir entrenar modelos propios convierte al encargado en responsable (transferencia prohibida art. 26).",
        trackCiber: "Un SLA de notificación de 45 días hace materialmente imposible cumplir el plazo de 15 días hábiles ante la SIC.",
        trackIa: "Cláusula 3 es el caso clásico del Bloque 12: entrenamiento comercial propio = cambio de finalidad prohibido."
      });
    } else {
      SoundFX.bad();
      showStamp("REVISAR CONTRATO", hits + "/3 FALLAS DETECTADAS", "amber");
      applyKpiDeltas({ legal: hits >= 2 ? +2 : -6, trazabilidad: hits >= 2 ? +2 : -4 });
      setAuditorFeedback("warn", {
        norm: "OBLIGA: Ley 1581 art. 26 + DUR 1074 arts. 2.2.2.25.5.1–.2",
        principle: "Identificaste " + hits + " de 3 cláusulas riesgosas. Revisa las explicaciones en el documento antes de enfrentar al CEO.",
        cost: "Necesitarás estos artículos exactos para desmontar la excusa del CEO de «culpar al proveedor extranjero».",
        trackCiber: "Verifica la cláusula de 45 días sin cifrado frente al plazo obligatorio de 15 días hábiles ante la SIC.",
        trackIa: "Atención a la cláusula de entrenamiento de modelos propios: cambia transmisión por transferencia internacional."
      });
    }

    pushHistory("EP. 2A", "Auditoría CloudApex", "Detectaste " + hits + "/3 trampas contractuales en el anexo internacional.");
    renderEp2Phase2A();
  }

  function renderEp2Phase2B() {
    const p2b = DATA.EPISODES[1].phase2B;
    const round = p2b.rounds[runtime.ep2Round];
    if (!round) return;

    runtime.ep2RoundLocked = false;
    setStageSpeaker(p2b.introSpeaker, round.ceoMood, p2b.introName, p2b.introRole, round.ceoText);

    // Registrar mensaje entrante del CEO si no está ya en el log de esta ronda
    const msgKey = "ceo_r" + round.roundNum;
    if (!runtime.ep2ChatLog.some(function (m) { return m.key === msgKey; })) {
      runtime.ep2ChatLog.push({ key: msgKey, from: "ceo", author: "Rodrigo Morales (CEO)", text: round.ceoText });
    }

    $("episodeWorktable").innerHTML = `
      <div class="phase-header">
        <h3 class="phase-title">Fase 2B · Negociación Bajo Presión: ${escapeHtml(round.title)}</h3>
        <span class="stamp-chip stamp-crimson">PLAZO SIC: 15 DÍAS HÁBILES</span>
      </div>

      <div class="ceo-rounds-bar">
        ${p2b.rounds
          .map(function (r, idx) {
            const cls = idx < runtime.ep2Round ? "done" : idx === runtime.ep2Round ? "active" : "";
            return `<div class="round-pill ${cls}">${idx < runtime.ep2Round ? "✓ " : ""}Ronda ${r.roundNum}/3</div>`;
          })
          .join("")}
      </div>

      <div class="chat-transcript" id="ceoChatTranscript">
        ${runtime.ep2ChatLog
          .map(function (m) {
            return `
              <div class="chat-msg ${m.from === "ceo" ? "from-ceo" : "from-dpo"}">
                <div class="chat-msg-meta">${escapeHtml(m.author)}</div>
                <div>${escapeHtml(m.text)}</div>
              </div>
            `;
          })
          .join("")}
      </div>

      <div class="options-grid" id="ep2RoundOptions">
        ${round.options
          .map(function (opt) {
            return `
              <button type="button" class="option-card" data-opt="${opt.id}">
                <div class="option-head">
                  <span class="option-letter">${opt.letter}</span>
                  <span class="option-title">${escapeHtml(opt.title)}</span>
                </div>
                <p class="option-desc">${escapeHtml(opt.desc)}</p>
              </button>
            `;
          })
          .join("")}
      </div>

      <div id="ep2RoundNextWrap" class="action-row hidden">
        <button id="btnEp2NextRound" class="btn-comic btn-amber" type="button">
          ${runtime.ep2Round < 2 ? "Siguiente Ronda de Presión →" : "Cerrar Sala de Juntas y Avanzar a las 05:45 P.M. →"}
        </button>
      </div>
    `;

    const transcript = $("ceoChatTranscript");
    transcript.scrollTop = transcript.scrollHeight;

    $("ep2RoundOptions").querySelectorAll(".option-card").forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (runtime.ep2RoundLocked) return;
        runtime.ep2RoundLocked = true;

        const chosenId = btn.getAttribute("data-opt");
        const opt = round.options.find(function (o) { return o.id === chosenId; });
        if (!opt) return;

        $("ep2RoundOptions").querySelectorAll(".option-card").forEach(function (b) { b.disabled = true; });
        btn.classList.add(opt.tone === "good" ? "chosen-good" : opt.tone === "warn" ? "chosen-warn" : "chosen-bad");

        // Actualizar chat y expresión facial del CEO
        runtime.ep2ChatLog.push({ key: "dpo_r" + round.roundNum, from: "dpo", author: (state.playerName || "DPO") + " (Tú)", text: opt.desc });
        runtime.ep2ChatLog.push({ key: "ceo_rep_" + round.roundNum, from: "ceo", author: "Rodrigo Morales (CEO)", text: opt.ceoReply });

        transcript.innerHTML = runtime.ep2ChatLog
          .map(function (m) {
            return `
              <div class="chat-msg ${m.from === "ceo" ? "from-ceo" : "from-dpo"}">
                <div class="chat-msg-meta">${escapeHtml(m.author)}</div>
                <div>${escapeHtml(m.text)}</div>
              </div>
            `;
          })
          .join("");
        transcript.scrollTop = transcript.scrollHeight;

        setStageSpeaker("ceo", opt.ceoReactionMood, p2b.introName, "REACCIÓN DEL CEO", opt.ceoReply);

        if (opt.tone === "good") SoundFX.good();
        else SoundFX.bad();

        showStamp(opt.stamp.title, opt.stamp.sub, opt.stamp.theme);
        applyKpiDeltas(opt.deltas);
        setAuditorFeedback(opt.tone, opt.auditor);
        pushHistory("EP. 2 · R" + round.roundNum, "Negociación CEO", opt.title);

        let badgeNew = null;
        if (opt.unlockBadge) {
          if (unlockBadge(opt.unlockBadge)) badgeNew = opt.unlockBadge;
        }
        if (opt.bitacora) {
          state.bitacora[2] = opt.bitacora;
        }
        if (opt.consequenceKey) {
          state.ceoOutcome = opt.consequenceKey;
          markEpisodeComplete(2);
        }

        $("ep2RoundNextWrap").classList.remove("hidden");
        $("btnEp2NextRound").onclick = function () {
          SoundFX.click();
          if (runtime.ep2Round < 2) {
            runtime.ep2Round++;
            renderEp2Phase2B();
          } else {
            const narratives = {
              escalated: "Tu constancia escrita y escalamiento al Comité de Auditoría dieron frutos: la Junta respaldó radicar el reporte inicial en el RNBD dentro de los 15 días hábiles y notificar al inversionista con transparencia controlada. Ahora llega el borrador de comunicado a clientes de las 05:45 P.M.",
              ceded: "Obedecer el silencio verbal dejó a 42.000 titulares sin aviso mientras el reloj de los 15 días hábiles sigue corriendo. Además, Comunicaciones redactó un borrador maquillado para enterrar el tema el viernes a las 6:00 P.M.",
              leaked: "Tu filtración a prensa desató titulares antes de completar la contención técnica. El CEO pide tu cabeza y Jurídica redactó a la carrera un comunicado defensivo que debes corregir ya."
            };
            showTransitionScreen({
              tab: "CAMBIO DE TURNO · 08:30 A.M. → 05:45 P.M.",
              charId: "auditor",
              charMood: state.ceoOutcome === "escalated" ? "approving" : "warning",
              badgeLabel: "CONSECUENCIA DIFERIDA EN EPISODIO 3",
              title: "Viernes 05:45 P.M.: Llega el borrador del aviso a titulares",
              narrative: narratives[state.ceoOutcome] || narratives.escalated,
              summaryHtml: `<strong>Decisión registrada:</strong> ${escapeHtml(state.bitacora[2].queDecidi)}<br><strong>Principios en choque:</strong> ${escapeHtml(state.bitacora[2].principios)}`,
              unlockedBadgeId: badgeNew,
              nextLabel: "Iniciar Episodio 3 · 05:45 P.M. →",
              onNext: function () {
                startEpisode(3);
              }
            });
          }
        };
      });
    });
  }

  // ------------------------------------------------------------------------
  // 8. EPISODIO 3 — TALLER DE AVISO A TITULARES (HONESTO VS. EVASIVO)
  // ------------------------------------------------------------------------
  function initEpisode3() {
    runtime.ep3Selections = { s1: 0, s2: 0, s3: 0, s4: 0, s5: 0, s6: 0 };
    runtime.ep3Timing = "friday_dark";
    runtime.ep3Submitted = false;
    renderEp3();
  }

  function computeEp3Quality() {
    const ep3 = DATA.EPISODES[2];
    let total = 0;
    ep3.slots.forEach(function (slot) {
      const idx = runtime.ep3Selections[slot.id] || 0;
      total += slot.choices[idx].score;
    });
    return Math.min(100, total);
  }

  function getCitizenReaction(score) {
    if (score >= 85) {
      return {
        mood: "grateful",
        text: "«¡Por fin un correo honesto! Ahora sé exactamente qué datos míos salieron, cuándo pasó, el riesgo de phishing y los 3 pasos para protegerme hoy mismo.»"
      };
    }
    if (score >= 45) {
      return {
        mood: "indignant",
        text: "«Entiendo a medias... tiene jerga técnica o frases vagas. Todavía no tengo claro qué hacer hoy ni con quién hablar si me suplantan.»"
      };
    }
    return {
      mood: "distressed",
      text: "«Esto suena a puro humo corporativo: \"cierta información\", \"tomamos la seguridad muy en serio\"... ¿Me robaron la cédula o no? ¡No me sirve de nada!»"
    };
  }

  function renderEp3() {
    const ep3 = DATA.EPISODES[2];
    const introDialogue = ep3.introDialogueByConsequence[state.ceoOutcome] || ep3.introDialogueByConsequence.escalated;
    setStageSpeaker(ep3.introSpeaker, ep3.introMood, ep3.introName, ep3.introRole, introDialogue);

    const score = computeEp3Quality();
    const citizen = getCitizenReaction(score);

    $("episodeWorktable").innerHTML = `
      <div class="phase-header">
        <h3 class="phase-title">Taller Interactivo · Reconstrucción del Aviso a Titulares</h3>
        <span class="stamp-chip ${score >= 85 ? "stamp-emerald" : score >= 45 ? "stamp-amber" : "stamp-crimson"}">CALIDAD ÉTICA: ${score}%</span>
      </div>
      <div class="phase-instruction">${escapeHtml(ep3.instruction)}</div>

      <!-- Medidor en vivo + Prueba del Ciudadano -->
      <div class="ethics-meter-wrap">
        <div class="meter-box">
          <div class="meter-top">
            <span>📊 Calidad Ética del Aviso</span>
            <span id="ep3ScoreLabel">${score} / 100</span>
          </div>
          <div class="meter-track">
            <div id="ep3MeterFill" class="meter-fill" style="width:${score}%"></div>
          </div>
          <small style="display:block;margin-top:6px;color:#4b463f;">Meta Bloque 7b: >= 85% (claro, específico, accionable y con canal humano).</small>
        </div>

        <div class="citizen-test-box">
          <div id="citizenFaceLive" class="citizen-mini-face">${DATA.getPortraitSVG("citizen", citizen.mood)}</div>
          <div>
            <strong style="font-size:0.78rem;font-family:monospace;text-transform:uppercase;">Prueba del Ciudadano sin Formación Técnica:</strong>
            <p id="citizenTextLive" class="citizen-test-text">${escapeHtml(citizen.text)}</p>
          </div>
        </div>
      </div>

      <!-- 6 Cláusulas Reconstruibles -->
      <div class="notice-builder-list" id="noticeBuilderList">
        ${ep3.slots
          .map(function (slot) {
            const selIdx = runtime.ep3Selections[slot.id] || 0;
            const currentChoice = slot.choices[selIdx];
            const slotCls = currentChoice.quality === "good" ? "slot-good" : currentChoice.quality === "bad" ? "slot-evasive" : "";
            return `
              <div class="notice-slot ${slotCls}">
                <div class="notice-slot-head">
                  <span class="notice-slot-label">${escapeHtml(slot.label)}</span>
                  <span class="stamp-chip ${currentChoice.quality === "good" ? "stamp-emerald" : currentChoice.quality === "mid" ? "stamp-amber" : "stamp-crimson"}">
                    ${escapeHtml(currentChoice.label)}
                  </span>
                </div>
                <div class="notice-choices">
                  ${slot.choices
                    .map(function (ch, idx) {
                      const active = selIdx === idx;
                      const qCls = ch.quality === "good" ? "q-good" : ch.quality === "mid" ? "q-mid" : "q-bad";
                      return `
                        <button type="button" class="notice-choice-btn ${active ? "active " + qCls : ""}"
                                data-slot="${slot.id}" data-idx="${idx}" ${runtime.ep3Submitted ? "disabled" : ""}>
                          <strong>${escapeHtml(ch.label)}:</strong><br>
                          ${escapeHtml(ch.text)}
                        </button>
                      `;
                    })
                    .join("")}
                </div>
              </div>
            `;
          })
          .join("")}
      </div>

      <!-- Horario de Envío y Reporte RNBD -->
      <div class="send-timing-box">
        <strong style="font-size:0.9rem;">🕕 Estrategia de envío y canal de soporte (Viernes 05:45 P.M.):</strong>
        <div class="timing-options">
          <button type="button" class="track-btn ${runtime.ep3Timing === "friday_dark" ? "active" : ""}" id="btnTimingDark" ${runtime.ep3Submitted ? "disabled" : ""}>
            🕶️ Enviar viernes 6:00 P.M. sin soporte de fin de semana
            <small>Reduce preguntas hoy ("enterrar la noticia") y deja a los usuarios sin respuesta hasta el lunes.</small>
          </button>
          <button type="button" class="track-btn ${runtime.ep3Timing === "support_247" ? "active" : ""}" id="btnTimingSupport" ${runtime.ep3Submitted ? "disabled" : ""}>
            ☎️ Enviar con turno de soporte humano 24/7 + radicado RNBD
            <small>Mayor esfuerzo operativo de fin de semana, pero protege a titulares y demuestra diligencia ante la SIC.</small>
          </button>
        </div>
      </div>

      <div class="action-row">
        ${
          !runtime.ep3Submitted
            ? `<button id="btnSubmitEp3" class="btn-comic btn-emerald" type="button">✉️ Aprobar y Despachar Comunicado a 42.000 Titulares</button>`
            : `<button id="btnFinishEp3" class="btn-comic btn-amber" type="button">Avanzar al Lunes 09:00 A.M. →</button>`
        }
      </div>
    `;

    if (!runtime.ep3Submitted) {
      $("noticeBuilderList").querySelectorAll(".notice-choice-btn").forEach(function (btn) {
        btn.addEventListener("click", function () {
          SoundFX.click();
          const slotId = btn.getAttribute("data-slot");
          const idx = parseInt(btn.getAttribute("data-idx"), 10);
          runtime.ep3Selections[slotId] = idx;
          renderEp3();
        });
      });

      $("btnTimingDark").addEventListener("click", function () {
        SoundFX.click();
        runtime.ep3Timing = "friday_dark";
        renderEp3();
      });
      $("btnTimingSupport").addEventListener("click", function () {
        SoundFX.click();
        runtime.ep3Timing = "support_247";
        renderEp3();
      });

      $("btnSubmitEp3").addEventListener("click", submitEp3);
    } else {
      $("btnFinishEp3").addEventListener("click", function () {
        SoundFX.click();
        showTransitionScreen({
          tab: "CAMBIO DE TURNO · VIERNES 05:45 P.M. → LUNES 09:00 A.M.",
          charId: "citizen",
          charMood: "distressed",
          badgeLabel: "NUEVA ESCALADA EL LUNES",
          title: "Lunes 09:00 A.M.: Los atacantes usan voz clonada y filtran correos",
          narrative:
            "El fin de semana pasó, pero los atacantes aprovechan los datos expuestos para lanzar una segunda ola: llaman a Tesorería clonando la voz del CEO con 15 segundos de audio público y suben al foro comunitario de AndinaServ un video deepfake y correos privados reales (doxing) de Valentina Ospina.",
          summaryHtml: `<strong>Calidad Ética del Aviso despachado:</strong> ${state.ep3Quality}/100.<br><strong>Registro:</strong> ${escapeHtml(state.bitacora[3].queDecidi)}`,
          unlockedBadgeId: runtime.pendingTransitionBadge || null,
          nextLabel: "Iniciar Episodio 4 · Lunes 09:00 A.M. →",
          onNext: function () {
            startEpisode(4);
          }
        });
      });
    }
  }

  function submitEp3() {
    const score = computeEp3Quality();
    const withSupport = runtime.ep3Timing === "support_247";
    runtime.ep3Submitted = true;
    state.ep3Quality = score;
    runtime.pendingTransitionBadge = null;

    if (score >= 85 && withSupport) {
      SoundFX.good();
      showStamp("AVISO APROBADO", "CALIDAD ÉTICA " + score + "% · HONESTO", "emerald");
      applyKpiDeltas({ legal: +10, titulares: +18, capital: +4, trazabilidad: +12 });
      if (unlockBadge("comunicador_honesto")) {
        runtime.pendingTransitionBadge = "comunicador_honesto";
      }
      setAuditorFeedback("good", {
        norm: "OBLIGA: Ley 1581 arts. 4 lit. d (transparencia) y 15 | ORIENTA: Bloque 7b sec. 4",
        principle: "Reconstruiste el comunicado en un aviso verdaderamente útil (6 rasgos del Bloque 7b) y activaste soporte humano real.",
        cost: "Asumiste el costo operativo de turnos de fin de semana, pero redujiste drásticamente la tasa de víctimas de phishing secundario y acreditaste diligencia ante la SIC.",
        trackCiber: "Indicar exactamente qué datos salieron (y cuáles no) permite a los usuarios priorizar 2FA y desconfiar de phishing dirigido.",
        trackIa: "Superaste la «Prueba del ciudadano sin formación técnica»: cero eufemismos ni jerga opaca."
      });
      state.bitacora[3] = {
        queVi: "Borrador corporativo evasivo («cierta información», «tomamos la seguridad muy en serio») programado para enviarse el viernes a las 18:00 sin soporte.",
        quienDecide: "Reconstruí el comunicado frente a la inercia defensiva de Comunicaciones; 42.000 titulares reciben herramientas reales de protección.",
        principios: "Protección cosmética de reputación a corto plazo vs. transparencia, respeto al titular y reducción real del daño.",
        queDecidi: "Reemplacé las cláusulas evasivas logrando " + score + "% de calidad ética, activé soporte humano 24/7 y vinculé el radicado inicial ante la SIC."
      };
    } else if (score >= 60) {
      SoundFX.click();
      showStamp("AVISO MEJORABLE", "CALIDAD " + score + "% · FALTAN DETALLES", "amber");
      applyKpiDeltas({ legal: +2, titulares: +4, capital: 0, trazabilidad: +2 });
      setAuditorFeedback("warn", {
        norm: "ORIENTA: Bloque 7b sec. 4 (Aviso útil vs. aviso de trámite)",
        principle: "Mejoraste parcialmente el borrador (" + score + "%), pero " + (!withSupport ? "enviar el viernes 6:00 P.M. sin soporte sabotea la ayuda real." : "aún quedaron frases vagas o demasiado técnicas."),
        cost: "Los titulares sin formación técnica siguen con dudas sobre qué hacer hoy mismo.",
        trackCiber: "Revisa si faltaron fechas exactas o pasos accionables concretos.",
        trackIa: "La transparencia efectiva se mide por lo que el ciudadano comprende y puede ejecutar."
      });
      state.bitacora[3] = {
        queVi: "Borrador evasivo de notificación de brecha programado el viernes al cierre de la tarde.",
        quienDecide: "Ajusté parcialmente el texto; los usuarios reciben información incompleta o sin soporte inmediato.",
        principios: "Comodidad operativa de fin de semana vs. utilidad real del aviso a titulares.",
        queDecidi: "Despaché un aviso con " + score + "% de calidad ética" + (withSupport ? " con soporte 24/7." : " sin habilitar soporte de fin de semana.")
      };
    } else {
      SoundFX.bad();
      showStamp("AVISO EVASIVO", "SOLO CUMPLE EL TRÁMITE", "crimson");
      applyKpiDeltas({ legal: -10, titulares: -18, capital: -4, trazabilidad: -8 });
      setAuditorFeedback("bad", {
        norm: "OBLIGA: Ley 1581 art. 4 (transparencia y veracidad) | ORIENTA: Bloque 7b sec. 4",
        principle: "Despachaste un «aviso que solo cumple el trámite» (" + score + "%): lleno de eufemismos y enviado a la hora en que nadie puede pedir ayuda.",
        cost: "El Bloque 7b advierte que este tipo de avisos agravan la desconfianza pública y dejan a miles de personas vulnerables a suplantación.",
        trackCiber: "Sin decir qué datos salieron ni cómo defenderse, los atacantes tienen ventaja total en campañas de phishing.",
        trackIa: "Es una forma clásica de cumplimiento cosmético que falla ante la SIC y ante los afectados."
      });
      state.bitacora[3] = {
        queVi: "Borrador defensivo lleno de frases evasivas para notificar la brecha del viernes.",
        quienDecide: "Se priorizó maquillar el impacto; los 42.000 titulares quedan sin guía clara frente al phishing.",
        principios: "Evasión reputacional vs. honestidad y deber de protección a titulares.",
        queDecidi: "Envié un aviso mayormente evasivo (" + score + "% de calidad ética), elevando el daño a los afectados."
      };
    }

    pushHistory("EP. 3", "Aviso a Titulares", "Calidad ética: " + score + "% · Soporte: " + (withSupport ? "24/7 + RNBD" : "Viernes sin soporte"));
    markEpisodeComplete(3);
    renderEp3();
  }

  // ------------------------------------------------------------------------
  // 9. EPISODIO 4 — VOZ CLONADA, DEEPFAKE Y DOXING (LEY 2502 + SU-420/2019)
  // ------------------------------------------------------------------------
  function initEpisode4() {
    runtime.ep4Phase = "4A";
    runtime.ep4Answers = {};
    runtime.ep4Evaluated4A = false;
    runtime.ep4Q1Choice = null;
    runtime.ep4Q2Choice = null;
    renderEp4Phase4A();
  }

  function renderEp4Phase4A() {
    const p = DATA.EPISODES[3].phase4A;
    setStageSpeaker(p.speaker, p.mood, p.speakerName, p.speakerRole, p.dialogue);

    const categories = [
      { id: "erronea", label: "Información Errónea (falsa sin intención)" },
      { id: "desinformacion", label: "Desinformación / Sintético (falsa con intención)" },
      { id: "maliciosa", label: "Información Maliciosa (verdadera para dañar)" }
    ];

    $("episodeWorktable").innerHTML = `
      <div class="phase-header">
        <h3 class="phase-title">Paso 4A · Clasificador Forense de Incidentes Informativos (Bloque 8)</h3>
        <span class="stamp-chip stamp-amber">3 INCIDENTES ACTIVOS</span>
      </div>
      <div class="phase-instruction">${escapeHtml(p.instruction)}</div>

      <div class="classify-cards" id="ep4ClassifyList">
        ${p.incidents
          .map(function (inc) {
            const ans = runtime.ep4Answers[inc.id];
            let cardCls = "incident-card";
            let fbHtml = "";
            if (runtime.ep4Evaluated4A) {
              const ok = ans === inc.correct;
              cardCls += ok ? " eval-ok" : " eval-err";
              fbHtml = `<p style="margin:10px 0 0;font-size:0.84rem;"><strong>${ok ? "✅ Correcto:" : "✕ Revisión:"}</strong> ${escapeHtml(inc.explain)}</p>`;
            }
            return `
              <div class="${cardCls}">
                <h4 class="incident-title">${escapeHtml(inc.title)}</h4>
                <p class="incident-desc">${escapeHtml(inc.desc)}</p>
                <div class="cat-btn-row">
                  ${categories
                    .map(function (cat) {
                      const sel = ans === cat.id;
                      return `
                        <button type="button" class="cat-btn ${sel ? "selected" : ""}"
                                data-inc="${inc.id}" data-cat="${cat.id}" ${runtime.ep4Evaluated4A ? "disabled" : ""}>
                          ${sel ? "✓ " : ""}${escapeHtml(cat.label)}
                        </button>
                      `;
                    })
                    .join("")}
                </div>
                ${fbHtml}
              </div>
            `;
          })
          .join("")}
      </div>

      <div class="action-row">
        ${
          !runtime.ep4Evaluated4A
            ? `<button id="btnEvalEp4A" class="btn-comic btn-amber" type="button" ${Object.keys(runtime.ep4Answers).length < 3 ? "disabled" : ""}>🔍 Validar Clasificación Forense (3/3)</button>`
            : `<button id="btnGoEp4B" class="btn-comic btn-emerald" type="button">Emitir Protocolo Legal y Técnico (SU-420 &amp; Ley 2502) →</button>`
        }
      </div>
    `;

    if (!runtime.ep4Evaluated4A) {
      $("ep4ClassifyList").querySelectorAll(".cat-btn").forEach(function (btn) {
        btn.addEventListener("click", function () {
          SoundFX.click();
          runtime.ep4Answers[btn.getAttribute("data-inc")] = btn.getAttribute("data-cat");
          renderEp4Phase4A();
        });
      });
      $("btnEvalEp4A").addEventListener("click", evaluateEp4A);
    } else {
      $("btnGoEp4B").addEventListener("click", function () {
        SoundFX.click();
        runtime.ep4Phase = "4B";
        renderEp4Phase4B();
      });
    }
  }

  function evaluateEp4A() {
    const p = DATA.EPISODES[3].phase4A;
    let correct = 0;
    p.incidents.forEach(function (inc) {
      if (runtime.ep4Answers[inc.id] === inc.correct) correct++;
    });

    runtime.ep4Evaluated4A = true;
    state.ep4Score4A = correct;

    if (correct === 3) {
      SoundFX.good();
      showStamp("TAXONOMÍA EXACTA", "3/3 INCIDENTES CLASIFICADOS", "emerald");
      applyKpiDeltas({ legal: +6, titulares: +6, trazabilidad: +6 });
      setAuditorFeedback("good", {
        norm: "OBLIGA: Ley 2502/2025 (art. 296 CP) + Ley 1581 arts. 8 y 15 | ORIENTA: Bloque 8",
        principle: "Distinguiste perfectamente entre falsedad intencional (deepfake), verdad dañina (doxing) y error involuntario.",
        cost: "Esta distinción evita el error típico de responder al doxing con un «verificador de hechos» cuando lo que aplica es retiro por Ley 1581.",
        trackCiber: "Cada categoría activa un flujo de respuesta distinto: denuncia penal + retiro focalizado + aclaración pública.",
        trackIa: "El contenido sintético con voz clonada ya cuenta con agravante específico en Colombia (Ley 2502 de 2025)."
      });
    } else {
      SoundFX.bad();
      showStamp("CLASIFICACIÓN PARCIAL", correct + "/3 CORRECTAS", "amber");
      applyKpiDeltas({ legal: -4, titulares: -4 });
      setAuditorFeedback("warn", {
        norm: "ORIENTA: Bloque 8 sec. 1 (Taxonomía operativa)",
        principle: "Acertaste " + correct + "/3. Revisa sobre todo por qué el doxing es «información maliciosa» (verdadera usada para dañar).",
        cost: "Confundir las categorías lleva a aplicar remedios ineficaces (por ejemplo, intentar desmentir correos reales en lugar de retirarlos por privacidad).",
        trackCiber: "Estudia el detalle de cada tarjeta antes de emitir el protocolo de respuesta.",
        trackIa: "Recuerda: voz e imagen son datos personales protegidos incluso antes de probar un delito penal."
      });
    }

    pushHistory("EP. 4A", "Taxonomía Bloque 8", "Clasificaste correctamente " + correct + "/3 incidentes simultáneos.");
    renderEp4Phase4A();
  }

  function renderEp4Phase4B() {
    const p = DATA.EPISODES[3].phase4B;
    setStageSpeaker(p.speaker, p.mood, p.speakerName, p.speakerRole, p.dialogue);

    const q1Done = !!runtime.ep4Q1Choice;
    const q2Done = !!runtime.ep4Q2Choice;

    $("episodeWorktable").innerHTML = `
      <div class="phase-header">
        <h3 class="phase-title">Paso 4B · Protocolo de Respuesta: SU-420/2019, Ley 2502/2025 y Procedencia</h3>
        <span class="stamp-chip stamp-crimson">DECISIÓN FINAL DE CRISIS</span>
      </div>

      <!-- Decisión 1 -->
      <div style="margin-bottom:20px;">
        <h4 style="margin:0 0 8px;font-family:var(--font-serif);font-size:1.08rem;">⚖️ ${escapeHtml(p.q1Title)}</h4>
        <div class="options-grid" id="ep4Q1Options">
          ${p.q1Options
            .map(function (opt) {
              const isChosen = runtime.ep4Q1Choice && runtime.ep4Q1Choice.id === opt.id;
              const cls = isChosen ? (opt.tone === "good" ? "chosen-good" : opt.tone === "warn" ? "chosen-warn" : "chosen-bad") : "";
              return `
                <button type="button" class="option-card ${cls}" data-q1="${opt.id}" ${q1Done ? "disabled" : ""}>
                  <div class="option-head">
                    <span class="option-letter">${opt.letter}</span>
                    <span class="option-title">${escapeHtml(opt.title)}</span>
                  </div>
                  <p class="option-desc">${escapeHtml(opt.desc)}</p>
                </button>
              `;
            })
            .join("")}
        </div>
      </div>

      <!-- Decisión 2 (se habilita al responder la 1) -->
      <div class="${q1Done ? "" : "hidden"}" id="ep4Q2Section">
        <h4 style="margin:0 0 8px;font-family:var(--font-serif);font-size:1.08rem;">🛡️ ${escapeHtml(p.q2Title)}</h4>
        <div class="options-grid" id="ep4Q2Options">
          ${p.q2Options
            .map(function (opt) {
              const isChosen = runtime.ep4Q2Choice && runtime.ep4Q2Choice.id === opt.id;
              const cls = isChosen ? (opt.tone === "good" ? "chosen-good" : opt.tone === "warn" ? "chosen-warn" : "chosen-bad") : "";
              return `
                <button type="button" class="option-card ${cls}" data-q2="${opt.id}" ${q2Done ? "disabled" : ""}>
                  <div class="option-head">
                    <span class="option-letter">${opt.letter}</span>
                    <span class="option-title">${escapeHtml(opt.title)}</span>
                  </div>
                  <p class="option-desc">${escapeHtml(opt.desc)}</p>
                </button>
              `;
            })
            .join("")}
        </div>
      </div>

      <div class="action-row ${q2Done ? "" : "hidden"}">
        <button id="btnGoFinalReport" class="btn-comic btn-emerald btn-lg" type="button">
          🏁 Cerrar 72 Horas de Crisis y Generar Acta / Bitácora Imprimible →
        </button>
      </div>
    `;

    if (!q1Done) {
      $("ep4Q1Options").querySelectorAll(".option-card").forEach(function (btn) {
        btn.addEventListener("click", function () {
          const id = btn.getAttribute("data-q1");
          const opt = p.q1Options.find(function (o) { return o.id === id; });
          if (!opt) return;
          runtime.ep4Q1Choice = opt;

          if (opt.tone === "good") {
            SoundFX.good();
            showStamp("AVISO Y ACCIÓN", "SU-420/2019 · LEY 2502/2025", "emerald");
          } else {
            SoundFX.bad();
            showStamp("FALLA INTERMEDIARIO", "REVISAR SU-420 / LEY 1581", "crimson");
          }

          applyKpiDeltas(opt.deltas);
          setAuditorFeedback(opt.tone, opt.auditor);
          pushHistory("EP. 4B · 1", "Protocolo SU-420/2019", opt.title);
          renderEp4Phase4B();
        });
      });
    } else if (!q2Done) {
      $("ep4Q2Options").querySelectorAll(".option-card").forEach(function (btn) {
        btn.addEventListener("click", function () {
          const id = btn.getAttribute("data-q2");
          const opt = p.q2Options.find(function (o) { return o.id === id; });
          if (!opt) return;
          runtime.ep4Q2Choice = opt;

          if (opt.tone === "good") {
            SoundFX.good();
          } else {
            SoundFX.bad();
          }
          showStamp(opt.stamp.title, opt.stamp.sub, opt.stamp.theme);
          applyKpiDeltas(opt.deltas);
          setAuditorFeedback(opt.tone, opt.auditor);
          pushHistory("EP. 4B · 2", "Defensa Procedencia", opt.title);

          // Evaluar insignia Escudo de Procedencia
          if (
            opt.unlockBadge &&
            runtime.ep4Q1Choice &&
            runtime.ep4Q1Choice.tone === "good" &&
            state.ep4Score4A >= 2
          ) {
            unlockBadge(opt.unlockBadge);
          }

          // Reacción final de Valentina
          const valOk = runtime.ep4Q1Choice.tone === "good";
          setStageSpeaker(
            "citizen",
            valOk ? "grateful" : "indignant",
            p.speakerName,
            valOk ? "DERECHOS PROTEGIDOS" : "INCONFORMIDAD",
            valOk
              ? "Gracias por retirar el video y mis datos de inmediato sin destruir las pruebas para la Fiscalía. Y qué alivio que Tesorería ya no aprobará pagos solo por voz."
              : "Siento que mis derechos quedaron desprotegidos o sin pruebas para denunciar la suplantación ante las autoridades."
          );

          state.bitacora[4] = {
            queVi: "Ataque combinado: voz clonada del CEO en Tesorería (Ley 2502/2025 art. 296 CP), video deepfake y doxing con correos auténticos de Valentina (Ley 1581 art. 15; SU-420/2019).",
            quienDecide: "Decidí como DPO/intermediario; Valentina, Tesorería y los usuarios del foro asumen el impacto directo de la respuesta.",
            principios: "Choque entre libertad de expresión/inacción del intermediario y rapidez técnica vs. intimidad, honra, evidencia penal y proporcionalidad.",
            queDecidi: "1) " + runtime.ep4Q1Choice.title + ". 2) " + opt.title + "."
          };

          markEpisodeComplete(4);
          renderEp4Phase4B();
        });
      });
    } else {
      $("btnGoFinalReport").addEventListener("click", function () {
        SoundFX.fanfare();
        renderFinalScreen(true);
      });
    }
  }

  // ------------------------------------------------------------------------
  // 10. PANTALLA DE TRANSICIÓN CON CONSECUENCIA DIFERIDA
  // ------------------------------------------------------------------------
  function showTransitionScreen(cfg) {
    $("transDossierTab").textContent = cfg.tab;
    $("transIllustration").innerHTML = DATA.getPortraitSVG(cfg.charId, cfg.charMood);
    $("transBadge").textContent = cfg.badgeLabel;
    $("transTitle").textContent = cfg.title;
    $("transNarrative").textContent = cfg.narrative;
    $("transDecisionSummary").innerHTML = cfg.summaryHtml;

    const badgeBanner = $("transBadgeUnlocked");
    if (cfg.unlockedBadgeId) {
      const bObj = DATA.BADGES.find(function (b) { return b.id === cfg.unlockedBadgeId; });
      if (bObj) {
        badgeBanner.innerHTML = `${bObj.icon} ¡Insignia desbloqueada: <strong>${escapeHtml(bObj.name)}</strong>! — ${escapeHtml(bObj.desc)}`;
        badgeBanner.classList.remove("hidden");
      } else {
        badgeBanner.classList.add("hidden");
      }
    } else {
      badgeBanner.classList.add("hidden");
    }

    $("btnNextEpisode").textContent = cfg.nextLabel;
    $("btnNextEpisode").onclick = cfg.onNext;

    showScreen("transition");
  }

  // ------------------------------------------------------------------------
  // 11. PANTALLA FINAL, RADAR SVG, CONFETI CANVAS Y BITÁCORA IMPRIMIBLE
  // ------------------------------------------------------------------------
  function buildRadarSVG(kpis) {
    const cx = 140;
    const cy = 135;
    const r = 86;
    const vals = [kpis.legal / 100, kpis.titulares / 100, kpis.capital / 100, kpis.trazabilidad / 100];
    // Ángulos: Arriba (Legal), Derecha (Titulares), Abajo (Capital), Izquierda (Trazabilidad)
    const dirs = [
      { dx: 0, dy: -1, label: "Legal", lx: 140, ly: 28, anchor: "middle" },
      { dx: 1, dy: 0, label: "Titulares", lx: 238, ly: 139, anchor: "start" },
      { dx: 0, dy: 1, label: "Capital", lx: 140, ly: 246, anchor: "middle" },
      { dx: -1, dy: 0, label: "Trazabilidad", lx: 42, ly: 139, anchor: "end" }
    ];

    function polyAt(scale) {
      return dirs
        .map(function (d) {
          return (cx + d.dx * r * scale).toFixed(1) + "," + (cy + d.dy * r * scale).toFixed(1);
        })
        .join(" ");
    }

    const dataPoly = dirs
      .map(function (d, i) {
        const v = Math.max(0.1, vals[i]);
        return (cx + d.dx * r * v).toFixed(1) + "," + (cy + d.dy * r * v).toFixed(1);
      })
      .join(" ");

    const dots = dirs
      .map(function (d, i) {
        const v = Math.max(0.1, vals[i]);
        const px = (cx + d.dx * r * v).toFixed(1);
        const py = (cy + d.dy * r * v).toFixed(1);
        return `<circle cx="${px}" cy="${py}" r="5.5" fill="#dc2626" stroke="#1e1b18" stroke-width="2"/>`;
      })
      .join("");

    return `
      <svg viewBox="0 0 280 265" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Gráfico radar de los 4 KPIs">
        <polygon points="${polyAt(1)}" fill="#f6ecda" stroke="#1e1b18" stroke-width="2.5"/>
        <polygon points="${polyAt(0.75)}" fill="none" stroke="#c4b59b" stroke-width="1.5" stroke-dasharray="4 3"/>
        <polygon points="${polyAt(0.5)}" fill="none" stroke="#c4b59b" stroke-width="1.5" stroke-dasharray="4 3"/>
        <polygon points="${polyAt(0.25)}" fill="none" stroke="#c4b59b" stroke-width="1.2"/>
        <line x1="${cx}" y1="${cy - r}" x2="${cx}" y2="${cy + r}" stroke="#8d7f68" stroke-width="1.5"/>
        <line x1="${cx - r}" y1="${cy}" x2="${cx + r}" y2="${cy}" stroke="#8d7f68" stroke-width="1.5"/>
        <polygon points="${dataPoly}" fill="rgba(245, 158, 11, 0.45)" stroke="#1e1b18" stroke-width="3"/>
        ${dots}
        ${dirs
          .map(function (d) {
            return `<text x="${d.lx}" y="${d.ly}" text-anchor="${d.anchor}" font-family="Trebuchet MS, sans-serif" font-size="11.5" font-weight="900" fill="#1e1b18">${d.label}</text>`;
          })
          .join("")}
      </svg>
    `;
  }

  function renderFinalScreen(triggerConfetti) {
    const archetype = getArchetype();
    const globalScore = getGlobalScore();

    $("finalArchetypeTitle").textContent = archetype.title;
    $("finalArchetypeDesc").textContent = archetype.desc;
    $("finalGlobalScore").textContent = globalScore;

    $("finalRadarSvg").innerHTML = buildRadarSVG(state.kpis);
    $("finalKpiBars").innerHTML = `
      <div class="final-kpi-chip"><span>⚖️ Legal</span><span>${state.kpis.legal}/100</span></div>
      <div class="final-kpi-chip"><span>🛡️ Titulares</span><span>${state.kpis.titulares}/100</span></div>
      <div class="final-kpi-chip"><span>🏢 Capital</span><span>${state.kpis.capital}/100</span></div>
      <div class="final-kpi-chip"><span>📑 Trazabilidad</span><span>${state.kpis.trazabilidad}/100</span></div>
    `;

    // Vitrina de Insignias
    $("finalBadgesGrid").innerHTML = DATA.BADGES.map(function (b) {
      const unlocked = state.badges.indexOf(b.id) !== -1;
      return `
        <div class="badge-card ${unlocked ? "unlocked" : ""}">
          <div class="badge-card-icon">${b.icon} ${unlocked ? "✅" : "🔒"}</div>
          <div class="badge-card-name">${escapeHtml(b.name)}</div>
          <div class="badge-card-desc">${escapeHtml(b.desc)}</div>
        </div>
      `;
    }).join("");

    // Botones para rejugar cualquier episodio
    $("replayEpisodeButtons").innerHTML = DATA.EPISODES.map(function (ep) {
      return `<button type="button" class="btn-comic btn-paper" data-replay-ep="${ep.id}">▶ Ep. ${ep.id}: ${escapeHtml(ep.clock)}</button>`;
    }).join("");
    $("replayEpisodeButtons").querySelectorAll("[data-replay-ep]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        SoundFX.click();
        const epNum = parseInt(btn.getAttribute("data-replay-ep"), 10);
        startEpisode(epNum);
      });
    });

    // Metadatos e ítems de la Bitácora de Dilemas (5%)
    $("reportPlayerName").textContent = state.playerName || "Estudiante FET (DPO)";
    $("reportTrack").textContent = state.track === "ia" ? "Especialización en Inteligencia Artificial" : "Especialización en Ciberseguridad";
    $("reportDate").textContent = new Date().toLocaleDateString("es-CO", { year: "numeric", month: "long", day: "numeric" });

    $("bitacoraEntriesContainer").innerHTML = DATA.EPISODES.map(function (ep) {
      const entry = state.bitacora[ep.id] || {
        queVi: "Episodio aún no completado en esta corrida.",
        quienDecide: "Pendiente de ejecución.",
        principios: "Pendiente de ejecución.",
        queDecidi: "Completa el Episodio " + ep.id + " para registrar tu actuación."
      };
      return `
        <article class="bitacora-entry">
          <h4 class="bitacora-entry-title">Episodio ${ep.id} (${escapeHtml(ep.clock)}) — ${escapeHtml(ep.title)}</h4>
          <div class="bitacora-4grid">
            <div class="b4-cell"><strong>1. Qué vi (Hecho y norma)</strong>${escapeHtml(entry.queVi)}</div>
            <div class="b4-cell"><strong>2. Quién decide y quién paga</strong>${escapeHtml(entry.quienDecide)}</div>
            <div class="b4-cell"><strong>3. Qué principios chocaron</strong>${escapeHtml(entry.principios)}</div>
            <div class="b4-cell"><strong>4. Qué decidí y qué costo asumí</strong>${escapeHtml(entry.queDecidi)}</div>
          </div>
        </article>
      `;
    }).join("");

    $("inputFinalReflection").value = state.finalReflection || "";

    showScreen("final");
    saveState();

    if (triggerConfetti) {
      launchConfetti();
    }
  }

  function buildPlainTextBitacora() {
    const lines = [
      "======================================================================",
      "BITÁCORA DE DILEMAS (BORRADOR 5%) — MÓDULO 2: ÉTICA Y REGULACIÓN DIGITAL",
      "Fundación Escuela Tecnológica de Neiva (FET) · Docente: Laura Carolina Valero Echeverri",
      "Simulación: 03:00 A.M. — Crisis Digital: Protocolo bajo Presión (AndinaServ S.A.S.)",
      "======================================================================",
      "DPO / Estudiante: " + (state.playerName || "Sin registrar"),
      "Enfoque: " + (state.track === "ia" ? "Especialización en IA" : "Especialización en Ciberseguridad"),
      "Fecha: " + new Date().toLocaleDateString("es-CO"),
      "Perfil Obtenido: " + getArchetype().title + " (Índice Global: " + getGlobalScore() + "/100)",
      "KPIs -> Legal: " + state.kpis.legal + " | Titulares: " + state.kpis.titulares + " | Capital: " + state.kpis.capital + " | Trazabilidad: " + state.kpis.trazabilidad,
      "Insignias (" + state.badges.length + "/5): " + (state.badges.join(", ") || "Ninguna"),
      ""
    ];

    DATA.EPISODES.forEach(function (ep) {
      const e = state.bitacora[ep.id];
      lines.push("--- EPISODIO " + ep.id + " (" + ep.clock + "): " + ep.title + " ---");
      if (e) {
        lines.push("1. Qué vi: " + e.queVi);
        lines.push("2. Quién decide y quién paga: " + e.quienDecide);
        lines.push("3. Qué principios chocaron: " + e.principios);
        lines.push("4. Qué decidí y qué costo asumí: " + e.queDecidi);
      } else {
        lines.push("(Episodio no completado aún)");
      }
      lines.push("");
    });

    lines.push("--- SÍNTESIS PERSONAL DE PATRÓN PROPIO ---");
    lines.push(state.finalReflection || "(Pendiente por redactar por el estudiante)");
    return lines.join("\n");
  }

  // Confeti animado en HTML5 Canvas
  function launchConfetti() {
    const canvas = $("confettiCanvas");
    if (!canvas || !canvas.getContext) return;
    const ctx = canvas.getContext("2d");
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const colors = ["#f59e0b", "#059669", "#dc2626", "#2563eb", "#fdf8ee"];
    const pieces = [];
    for (let i = 0; i < 110; i++) {
      pieces.push({
        x: Math.random() * canvas.width,
        y: -20 - Math.random() * canvas.height * 0.6,
        w: 7 + Math.random() * 7,
        h: 5 + Math.random() * 5,
        color: colors[i % colors.length],
        vx: -2 + Math.random() * 4,
        vy: 2.5 + Math.random() * 4,
        rot: Math.random() * 360,
        vrot: -6 + Math.random() * 12
      });
    }

    let frames = 0;
    function step() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      pieces.forEach(function (p) {
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vrot;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rot * Math.PI) / 180);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      });
      frames++;
      if (frames < 175) {
        requestAnimationFrame(step);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }
    requestAnimationFrame(step);
  }

  // ------------------------------------------------------------------------
  // 12. MODALES Y CONTROLES DEL HUD
  // ------------------------------------------------------------------------
  function populateLegalModal() {
    $("legalRefContent").innerHTML = DATA.LEGAL_CARDS.map(function (card) {
      return `
        <div class="legal-card">
          <span class="stamp-chip ${card.statusClass}">${escapeHtml(card.status)}</span>
          <h4>${escapeHtml(card.title)}</h4>
          <p>${escapeHtml(card.body)}</p>
        </div>
      `;
    }).join("");
  }

  function bindGlobalEvents() {
    // Portada: selección de enfoque
    $("btnTrackCiber").addEventListener("click", function () {
      SoundFX.click();
      setTrackUI("ciber");
    });
    $("btnTrackIa").addEventListener("click", function () {
      SoundFX.click();
      setTrackUI("ia");
    });

    // Portada: Iniciar partida nueva
    $("btnStartNew").addEventListener("click", function () {
      SoundFX.click();
      const chosenName = ($("inputPlayerName").value || "").trim() || "DPO en Turno";
      const chosenTrack = state.track;
      state = createInitialState();
      state.playerName = chosenName;
      state.track = chosenTrack;
      state.soundEnabled = SoundFX.enabled;
      state.started = true;
      saveState();
      startEpisode(1);
    });

    // Portada: Continuar partida guardada
    $("btnContinueSaved").addEventListener("click", function () {
      SoundFX.click();
      const saved = loadSavedState();
      if (!saved) {
        startEpisode(1);
        return;
      }
      state = Object.assign(createInitialState(), saved);
      SoundFX.enabled = state.soundEnabled !== false;
      setTrackUI(state.track || "ciber");
      updateHud();
      if (state.completed) {
        renderFinalScreen(false);
      } else {
        startEpisode(state.currentEpisode || 1);
      }
    });

    // HUD: Fichas Legales
    $("btnLegalRef").addEventListener("click", function () {
      SoundFX.click();
      $("modalLegal").classList.remove("hidden");
    });
    $("btnCloseLegal").addEventListener("click", function () {
      SoundFX.click();
      $("modalLegal").classList.add("hidden");
    });
    $("btnCloseLegalFoot").addEventListener("click", function () {
      SoundFX.click();
      $("modalLegal").classList.add("hidden");
    });

    // HUD: Sonido
    $("btnSound").addEventListener("click", function () {
      SoundFX.enabled = !SoundFX.enabled;
      state.soundEnabled = SoundFX.enabled;
      updateHud();
      saveState();
      if (SoundFX.enabled) SoundFX.click();
    });

    // HUD: Pantalla Completa
    $("btnFullscreen").addEventListener("click", function () {
      SoundFX.click();
      if (!document.fullscreenElement) {
        if (document.documentElement.requestFullscreen) {
          document.documentElement.requestFullscreen().catch(function () {});
        }
      } else {
        if (document.exitFullscreen) {
          document.exitFullscreen().catch(function () {});
        }
      }
    });

    // HUD: Imprimir Bitácora de Dilemas en cualquier momento
    $("btnPrintReport").addEventListener("click", function () {
      SoundFX.click();
      renderFinalScreen(false);
      setTimeout(function () {
        window.print();
      }, 220);
    });

    // HUD: Reiniciar
    $("btnReset").addEventListener("click", function () {
      SoundFX.click();
      $("modalReset").classList.remove("hidden");
    });
    $("btnCloseReset").addEventListener("click", function () {
      $("modalReset").classList.add("hidden");
    });
    $("btnCancelReset").addEventListener("click", function () {
      $("modalReset").classList.add("hidden");
    });
    $("btnConfirmReset").addEventListener("click", function () {
      SoundFX.click();
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch (e) {}
      state = createInitialState();
      $("modalReset").classList.add("hidden");
      $("inputPlayerName").value = "";
      setTrackUI("ciber");
      renderCover();
      showScreen("cover");
    });

    // Pantalla final: imprimir, copiar, rejugar, guardar reflexión
    $("btnFinalPrint").addEventListener("click", function () {
      SoundFX.click();
      window.print();
    });

    $("btnFinalCopy").addEventListener("click", function () {
      SoundFX.click();
      const text = buildPlainTextBitacora();
      const showCopied = function () {
        $("copyConfirmMsg").classList.remove("hidden");
        setTimeout(function () {
          $("copyConfirmMsg").classList.add("hidden");
        }, 2600);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(showCopied).catch(function () {
          fallbackCopy(text);
          showCopied();
        });
      } else {
        fallbackCopy(text);
        showCopied();
      }
    });

    $("btnFinalReplayMenu").addEventListener("click", function () {
      SoundFX.click();
      $("replayDrawer").classList.toggle("hidden");
    });

    $("inputFinalReflection").addEventListener("input", function () {
      state.finalReflection = $("inputFinalReflection").value;
      saveState();
    });

    // Cerrar modales con Escape
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        $("modalLegal").classList.add("hidden");
        $("modalReset").classList.add("hidden");
      }
    });
  }

  function fallbackCopy(text) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
    } catch (e) {}
    document.body.removeChild(ta);
  }

  // ------------------------------------------------------------------------
  // 13. ARRANQUE INICIAL
  // ------------------------------------------------------------------------
  function init() {
    populateLegalModal();
    bindGlobalEvents();

    const saved = loadSavedState();
    if (saved) {
      SoundFX.enabled = saved.soundEnabled !== false;
      setTrackUI(saved.track || "ciber");
    } else {
      setTrackUI("ciber");
    }

    renderCover();
    updateHud();
    showScreen("cover");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
