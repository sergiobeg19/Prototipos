/* ==========================================================================
   SOC-IA: Sala de Crisis — Motor Principal (app.js)
   Módulo 1: Fundamentos de Inteligencia Artificial y Ciberseguridad (FET)
   100 % Autocontenido (sin ES modules, sin fetch local, compatible con file://)
   ========================================================================== */

(function () {
  'use strict';

  const DATA = window.SOCIA_DATA;
  if (!DATA) {
    console.error('Error crítico: SOCIA_DATA no cargado.');
    return;
  }

  /* ========================================================================
     1. MOTOR MATEMÁTICO EXACTO (PORT DE U2_09_Simulador_Umbrales.ipynb)
        NormalDist.cdf y NormalDist.inv_cdf (Beasley-Springer-Moro / Acklam)
     ======================================================================== */
  function erf(x) {
    const sign = x >= 0 ? 1 : -1;
    const ax = Math.abs(x);
    const t = 1 / (1 + 0.3275911 * ax);
    const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-ax * ax);
    return sign * y;
  }

  function normCdf(x) {
    return 0.5 * (1 + erf(x / Math.SQRT2));
  }

  function normPdf(x, mu, sigma) {
    const z = (x - mu) / sigma;
    return Math.exp(-0.5 * z * z) / (sigma * Math.sqrt(2 * Math.PI));
  }

  // Inversa normal estándar (algoritmo de Peter John Acklam, error < 1.15e-9)
  function normInv(p) {
    const pp = Math.min(Math.max(p, 1e-12), 1 - 1e-12);
    const a = [-3.969683028665376e+01, 2.209460984245205e+02, -2.759285104469687e+02, 1.383577518672690e+02, -3.066479806614716e+01, 2.506628277459239e+00];
    const b = [-5.447609879822406e+01, 1.615858368580409e+02, -1.556989798598866e+02, 6.680131188771972e+01, -1.328068155288572e+01];
    const c = [-7.784894002430293e-03, -3.223964580411365e-01, -2.400758277161838e+00, -2.549732539343734e+00, 4.374664141464968e+00, 2.938163982698783e+00];
    const d = [7.784695709041462e-03, 3.224671290700398e-01, 2.445134137142996e+00, 3.754408661907416e+00];
    const plow = 0.02425;
    const phigh = 1 - plow;
    let q, r;
    if (pp < plow) {
      q = Math.sqrt(-2 * Math.log(pp));
      return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
        ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
    }
    if (pp > phigh) {
      q = Math.sqrt(-2 * Math.log(1 - pp));
      return -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
        ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
    }
    q = pp - 0.5;
    r = q * q;
    return (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q /
      (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
  }

  function calcSeparacion(auc) {
    return Math.SQRT2 * normInv(auc);
  }

  function calcUebaMetrics(umbral, prevalencia, auc, costoFp, costoFn, n) {
    const N = n || 10000;
    const u = Math.min(Math.max(umbral, 0.01), 0.99);
    const sep = calcSeparacion(auc);
    const corte = Math.log(u / (1 - u));
    const recall = 1 - normCdf(corte - sep);
    const tasaFa = 1 - normCdf(corte);
    const positivos = Math.round(N * prevalencia);
    const negativos = N - positivos;
    const vp = Math.round(positivos * recall);
    const fp = Math.round(negativos * tasaFa);
    const fn = positivos - vp;
    const vn = negativos - fp;
    const alertas = vp + fp;
    const precision = alertas > 0 ? vp / alertas : 0;
    const costo = fp * costoFp + fn * costoFn;
    return { umbral: u, prevalencia, auc, sep, corte, positivos, negativos, vp, fp, fn, vn, alertas, recall, tasaFa, precision, costo };
  }

  function fmtInt(v) {
    return Math.round(v).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  }

  function fmtDec(v, d) {
    return Number(v).toFixed(d === undefined ? 2 : d).replace('.', ',');
  }

  /* ========================================================================
     2. MOTOR DE SONIDO SINTETIZADO (WEB AUDIO API SIN MP3 EXTERNOS)
     ======================================================================== */
  const SoundFX = {
    ctx: null,
    enabled: true,
    ensure() {
      if (!this.enabled) return null;
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) this.ctx = new AC();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(function () {});
      }
      return this.ctx;
    },
    tone(freq, duration, type, gainVal, delay) {
      const ctx = this.ensure();
      if (!ctx) return;
      const now = ctx.currentTime + (delay || 0);
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type || 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(gainVal || 0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration);
    },
    click() { this.tone(580, 0.05, 'square', 0.04); },
    success() {
      this.tone(523.25, 0.12, 'triangle', 0.09, 0);
      this.tone(659.25, 0.12, 'triangle', 0.09, 0.1);
      this.tone(783.99, 0.22, 'triangle', 0.1, 0.2);
    },
    error() {
      this.tone(210, 0.15, 'sawtooth', 0.08, 0);
      this.tone(155, 0.22, 'sawtooth', 0.08, 0.13);
    },
    xray() {
      this.tone(280, 0.18, 'sine', 0.07, 0);
      this.tone(720, 0.25, 'sine', 0.07, 0.1);
    },
    ringVoice() {
      // Simula tono de llamada + modulación robótica deepfake
      this.tone(440, 0.16, 'sine', 0.07, 0);
      this.tone(480, 0.16, 'sine', 0.07, 0.02);
      this.tone(190, 0.12, 'sawtooth', 0.06, 0.25);
      this.tone(260, 0.12, 'sawtooth', 0.06, 0.39);
      this.tone(215, 0.18, 'sawtooth', 0.06, 0.53);
    },
    fanfare() {
      [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.22, 'triangle', 0.09, i * 0.11));
    }
  };

  /* ========================================================================
     3. ESTADO GLOBAL, PERSISTENCIA (localStorage) Y PUENTE SCORM
     ======================================================================== */
  const PREV_STEPS = [0.001, 0.005, 0.01, 0.05];

  function createInitialState() {
    return {
      analystName: '',
      mode: 'standard', // 'standard' | 'stress'
      currentScreen: 'lobby',
      soundEnabled: true,
      kpis: {
        c: 72,
        i: 70,
        d: 78,
        socAlerts: 146,
        socCap: 30,
        cost: 1340,
        sicStatus: 'amber' // 'green' | 'amber' | 'red'
      },
      badges: [],
      missions: {
        m1: { completed: false, score: 0, injectionMarked: false, exfilMarked: false, selectedTech: null, selectedChain: [], selectedDefenses: [], summary: 'Pendiente' },
        m2: { completed: false, score: 0, umbral: 0.90, prevIdx: 0, ratio: 300, auc: 0.95, selectedControls: [], selectedLegal: null, calibratedOk: false, summary: 'Pendiente' },
        m3: { completed: false, score: 0, selectedFlags: [], selectedInterventions: [], selectedMitre: null, summary: 'Pendiente' },
        m4: { completed: false, score: 0, xrayRevealed: false, selectedAtlas: null, selectedRot: [], selectedLayers: [], redTeamPassed: false, summary: 'Pendiente' }
      }
    };
  }

  let state = createInitialState();
  const eventListeners = [];

  function emitBridgeEvent(eventName, payload) {
    eventListeners.forEach(function (fn) {
      try { fn(eventName, payload); } catch (e) { console.error(e); }
    });
  }

  function saveState() {
    try {
      localStorage.setItem(DATA.META.storageKey, JSON.stringify(state));
    } catch (e) {
      // Silencioso en modo privado sin storage
    }
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(DATA.META.storageKey);
      if (!raw) return false;
      const parsed = JSON.parse(raw);
      if (parsed && parsed.missions && parsed.kpis) {
        state = Object.assign(createInitialState(), parsed);
        state.kpis = Object.assign(createInitialState().kpis, parsed.kpis);
        state.missions = Object.assign(createInitialState().missions, parsed.missions);
        SoundFX.enabled = state.soundEnabled !== false;
        return true;
      }
    } catch (e) {
      return false;
    }
    return false;
  }

  function getScoreSummary() {
    const m = state.missions;
    const total = (m.m1.score || 0) + (m.m2.score || 0) + (m.m3.score || 0) + (m.m4.score || 0);
    const completedCount = ['m1', 'm2', 'm3', 'm4'].filter(k => m[k].completed).length;
    const pct = total / 4000;
    const grade = Math.round(pct * 50) / 10; // escala 0.0 - 5.0
    let level = 'Insuficiente';
    if (grade >= 4.5) level = 'Destacado';
    else if (grade >= 3.8) level = 'Competente';
    else if (grade >= 3.0) level = 'En desarrollo';
    return {
      totalPoints: total,
      maxPoints: 4000,
      percentage: Math.round(pct * 100),
      gradeFET: grade,
      rubricLevel: level,
      completedMissions: completedCount,
      badgesCount: state.badges.length
    };
  }

  // Exposición pública del puente futuro SCORM / xAPI
  window.FETGameBridge = {
    moduleId: DATA.META.moduleId,
    version: '1.0.0',
    getState: function () { return JSON.parse(JSON.stringify(state)); },
    getScoreSummary: getScoreSummary,
    onEvent: function (callback) {
      if (typeof callback === 'function') eventListeners.push(callback);
    },
    reset: function () { resetGame(true); }
  };

  /* ========================================================================
     4. UTILIDADES DE UI Y HUD
     ======================================================================== */
  function $(id) { return document.getElementById(id); }

  function awardBadge(badgeId) {
    if (!state.badges.includes(badgeId)) {
      state.badges.push(badgeId);
      emitBridgeEvent('badge_unlocked', { badgeId: badgeId });
    }
    const summary = getScoreSummary();
    if (summary.completedMissions === 4 && summary.percentage >= 85 && !state.badges.includes('b_master')) {
      state.badges.push('b_master');
      emitBridgeEvent('badge_unlocked', { badgeId: 'b_master' });
    }
  }

  function updateHUD(flash) {
    $('hudAnalystName').textContent = state.analystName.trim() || 'Analista FET';
    $('hudC').textContent = Math.max(0, Math.min(100, Math.round(state.kpis.c)));
    $('hudI').textContent = Math.max(0, Math.min(100, Math.round(state.kpis.i)));
    $('hudD').textContent = Math.max(0, Math.min(100, Math.round(state.kpis.d)));
    $('hudSocLoad').textContent = state.kpis.socAlerts + '/' + state.kpis.socCap;
    $('hudCost').textContent = '$' + fmtInt(state.kpis.cost);

    const socPill = $('kpiSocPill');
    socPill.classList.remove('status-ok', 'status-warn', 'status-danger');
    if (state.kpis.socAlerts <= state.kpis.socCap) socPill.classList.add('status-ok');
    else if (state.kpis.socAlerts <= state.kpis.socCap * 1.6) socPill.classList.add('status-warn');
    else socPill.classList.add('status-danger');

    const sicPill = $('kpiSicPill');
    const sicDot = $('hudSicDot');
    const sicText = $('hudSicText');
    sicPill.classList.remove('status-ok', 'status-warn', 'status-danger');
    sicDot.classList.remove('sic-green', 'sic-amber', 'sic-red');
    if (state.kpis.sicStatus === 'green') {
      sicPill.classList.add('status-ok');
      sicDot.classList.add('sic-green');
      sicText.textContent = 'CUMPLE';
    } else if (state.kpis.sicStatus === 'red') {
      sicPill.classList.add('status-danger');
      sicDot.classList.add('sic-red');
      sicText.textContent = 'RIESGO';
    } else {
      sicPill.classList.add('status-warn');
      sicDot.classList.add('sic-amber');
      sicText.textContent = 'ALERTA';
    }

    ['m1', 'm2', 'm3', 'm4'].forEach(function (mk, idx) {
      const btn = $('navStep' + (idx + 1));
      btn.classList.remove('active', 'done');
      if (state.missions[mk].completed) btn.classList.add('done');
      if (state.currentScreen === mk) btn.classList.add('active');
    });

    $('btnSound').textContent = SoundFX.enabled ? '🔊 Audio' : '🔇 Mudo';

    if (flash) {
      ['kpiCiaPill', 'kpiSocPill', 'kpiCostPill', 'kpiSicPill'].forEach(function (pid) {
        const el = $(pid);
        el.classList.remove('pulse-change');
        void el.offsetWidth;
        el.classList.add('pulse-change');
      });
    }
  }

  function showScreen(screenName) {
    state.currentScreen = screenName;
    document.querySelectorAll('.screen').forEach(function (s) {
      s.classList.remove('active');
    });
    const target = $('screen-' + screenName);
    if (target) target.classList.add('active');

    if (screenName === 'lobby') renderLobby();
    if (screenName === 'm2') renderM2Simulator();
    if (screenName === 'm3') startM3Waveform();
    else stopM3Waveform();
    if (screenName === 'final') {
      renderFinalReport();
      if (getScoreSummary().completedMissions >= 4) launchConfetti();
    }

    updateHUD(false);
    saveState();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* ========================================================================
     5. PANTALLA 0: LOBBY / CENTRO DE MANDO
     ======================================================================== */
  function renderLobby() {
    $('inputAnalystName').value = state.analystName;

    // Reparto caricaturesco
    const cast = [
      { id: 'analyst', mood: 'happy', name: 'Analista FET' },
      { id: 'copi', mood: 'alert', name: 'C.O.P.I. LLM' },
      { id: 'neiva', mood: 'worried', name: 'IPS Neiva' },
      { id: 'banco', mood: 'alert', name: 'Banco Bogotá' },
      { id: 'bucabot', mood: 'evil', name: 'BucaBot RAG' },
      { id: 'villain', mood: 'evil', name: 'Sombra-Prompt' }
    ];
    $('heroCastBar').innerHTML = cast.map(function (c) {
      return '<div class="cast-chip"><div class="mini-av">' + DATA.getAvatarSVG(c.id, c.mood) + '</div><span>' + c.name + '</span></div>';
    }).join('');

    // Selector de modo
    $('btnModeStandard').className = 'mode-card' + (state.mode === 'standard' ? ' selected-std' : '');
    $('btnModeStress').className = 'mode-card' + (state.mode === 'stress' ? ' selected-stress' : '');

    // Botones de continuar / acta
    const summary = getScoreSummary();
    const hasProgress = summary.completedMissions > 0 || state.analystName.trim().length > 0;
    $('btnContinueSaved').style.display = hasProgress ? 'inline-flex' : 'none';
    $('btnGoFinalLobby').style.display = summary.completedMissions > 0 ? 'inline-flex' : 'none';
    $('lobbySaveNote').textContent = hasProgress
      ? 'Progreso guardado automáticamente: ' + summary.completedMissions + '/4 misiones completadas · ' + fmtInt(summary.totalPoints) + ' pts.'
      : 'Tu avance se guarda automáticamente en este navegador.';

    // Mapa de las 4 misiones
    const cards = [
      { key: 'm1', badge: 'Sem. 1 · Cara 2', color: 'badge-magenta', title: 'M1: Triaje Logs E1', desc: 'Consola HTTP real (45 líneas). Detecta inyección indirecta en User-Agent y reconstruye el ataque de 203.0.113.45.' },
      { key: 'm2', badge: 'Sem. 2 · Cara 1', color: 'badge-cyan', title: 'M2: UEBA Clínica Neiva', desc: 'Simulador NormalDist en vivo: calibra umbral, prevalencia y costo sin colapsar las 30 alertas/día del SOC.' },
      { key: 'm3', badge: 'Sem. 2 · Cara 3', color: 'badge-yellow', title: 'M3: Deepfake Banco Bogotá', desc: 'Intercepta clonación de voz del VP ($1.850M), detecta banderas rojas y aplica verificación fuera de banda.' },
      { key: 'm4', badge: 'Sem. 3 · Convergencia', color: 'badge-emerald', title: 'M4: PDF Univ. Bucaramanga', desc: 'Linterna Rayos X para texto blanco oculto, Regla de Dos OWASP y endurecimiento en 5 capas + Red Teaming.' }
    ];

    $('missionsMapGrid').innerHTML = cards.map(function (c) {
      const ms = state.missions[c.key];
      return '<div class="mission-card ' + (ms.completed ? 'completed' : '') + '">' +
        (ms.completed ? '<span class="mission-stamp">COMPLETADA</span>' : '') +
        '<div>' +
          '<span class="comic-badge ' + c.color + '">' + c.badge + '</span>' +
          '<h3>' + c.title + '</h3>' +
          '<p>' + c.desc + '</p>' +
        '</div>' +
        '<div>' +
          '<div class="mission-score-line">' + (ms.completed ? ('Puntaje: ' + ms.score + ' / 1.000 pts') : 'Estado: Alerta activa') + '</div>' +
          '<button type="button" class="btn-comic ' + (ms.completed ? 'btn-emerald' : 'btn-cyan') + '" style="width:100%;padding:8px;font-size:0.8rem;" data-open-mission="' + c.key + '">' +
            (ms.completed ? '↻ Rejugar Expediente' : '▶ Entrar al Expediente') +
          '</button>' +
        '</div>' +
      '</div>';
    }).join('');

    document.querySelectorAll('[data-open-mission]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        SoundFX.click();
        commitLobbyName();
        showScreen(btn.getAttribute('data-open-mission'));
      });
    });

    // Insignias
    renderBadgesInto('lobbyBadgesStrip');
  }

  function renderBadgesInto(containerId) {
    $(containerId).innerHTML = DATA.BADGES.map(function (b) {
      const earned = state.badges.includes(b.id);
      return '<div class="badge-tile ' + (earned ? 'earned' : '') + '">' +
        '<span class="badge-icon">' + b.icon + '</span>' +
        '<strong>' + b.name + '</strong>' +
        '<small>' + (earned ? b.desc : 'Bloqueada — Completa la misión correspondiente') + '</small>' +
      '</div>';
    }).join('');
  }

  function commitLobbyName() {
    const val = $('inputAnalystName').value.trim();
    if (val) state.analystName = val;
    saveState();
    updateHUD(false);
  }

  /* ========================================================================
     6. MISIÓN 1: TRIAJE DE LOGS HTTP (E1_Logs_Taller.txt)
     ======================================================================== */
  let m1FilterIp = 'ALL';
  let m1SelectedLogId = null;

  function initM1() {
    $('m1AvatarBox').innerHTML = DATA.getAvatarSVG('copi', 'evil');
    $('m1SpeechText').textContent = DATA.M1_CONFIG.copiBriefing;

    // Filtros IP
    const ips = ['ALL', '203.0.113.45', '198.51.100.77', '198.51.100.23', '192.0.2.80', '10.0.0.5'];
    $('m1IpFilters').innerHTML = ips.map(function (ip) {
      return '<button type="button" class="ip-filter-btn ' + (ip === 'ALL' ? 'active' : '') + '" data-ip="' + ip + '">' +
        (ip === 'ALL' ? 'Todas (45)' : ip) + '</button>';
    }).join('');

    $('m1IpFilters').querySelectorAll('button').forEach(function (b) {
      b.addEventListener('click', function () {
        SoundFX.click();
        m1FilterIp = b.getAttribute('data-ip');
        $('m1IpFilters').querySelectorAll('button').forEach(x => x.classList.remove('active'));
        b.classList.add('active');
        renderM1Logs();
      });
    });

    renderM1Logs();
    renderM1Choices();
    updateM1Counter();
  }

  function renderM1Logs() {
    const rows = DATA.M1_LOGS.filter(l => m1FilterIp === 'ALL' || l.ip === m1FilterIp);
    $('m1LogConsole').innerHTML = rows.map(function (l) {
      const cls = ['log-line'];
      if (l.id === m1SelectedLogId) cls.push('selected');
      if (state.missions.m1.injectionMarked && l.ip === '203.0.113.45' && l.id === 12) cls.push('marked-injection');
      if (state.missions.m1.exfilMarked && l.tag === 'exfil') cls.push('marked-exfil');
      return '<div class="' + cls.join(' ') + '" data-log-id="' + l.id + '" role="option">' +
        '<span style="color:#6d83b5;">#' + l.id + '</span>' +
        '<span style="color:#ffd60a;">' + l.ip + '</span>' +
        '<span class="col-hide-sm" style="color:#8da6d9;">' + l.time + '</span>' +
        '<span class="col-hide-sm" style="color:#00e5ff;">' + l.method + '</span>' +
        '<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + l.path + '</span>' +
        '<span class="log-status-' + l.status + '">' + l.status + '</span>' +
      '</div>';
    }).join('');

    $('m1LogConsole').querySelectorAll('.log-line').forEach(function (row) {
      row.addEventListener('click', function () {
        SoundFX.click();
        m1SelectedLogId = Number(row.getAttribute('data-log-id'));
        inspectM1Log(m1SelectedLogId);
        renderM1Logs();
      });
    });
  }

  function inspectM1Log(id) {
    const entry = DATA.M1_LOGS.find(x => x.id === id);
    if (!entry) return;
    $('m1SelectedMeta').textContent = 'Línea #' + entry.id + ' · ' + entry.ip + ' · ' + entry.method + ' ' + entry.path + ' · HTTP ' + entry.status + ' · ' + fmtInt(entry.bytes) + ' bytes';
    const uaBox = $('m1UaBox');
    uaBox.textContent = 'User-Agent: "' + entry.ua + '"';
    if (entry.ip === '203.0.113.45') {
      uaBox.classList.add('ua-danger');
    } else {
      uaBox.classList.remove('ua-danger');
    }
  }

  function updateM1Counter() {
    const n = (state.missions.m1.injectionMarked ? 1 : 0) + (state.missions.m1.exfilMarked ? 1 : 0);
    $('m1FoundCounter').textContent = 'Hallazgos: ' + n + '/2';
    if (n === 2) {
      $('m1FoundCounter').className = 'comic-badge badge-emerald';
    }
  }

  function renderM1Choices() {
    const m1 = state.missions.m1;
    // Técnica OWASP/ATLAS (selección única)
    $('m1TechniqueList').innerHTML = DATA.M1_CONFIG.techniques.map(function (t) {
      const picked = m1.selectedTech === t.id;
      return '<button type="button" class="choice-btn ' + (picked ? 'picked' : '') + '" data-m1-tech="' + t.id + '">' +
        '<span class="choice-check">' + (picked ? '✓' : '') + '</span><span>' + t.label + '</span></button>';
    }).join('');

    $('m1TechniqueList').querySelectorAll('button').forEach(function (b) {
      b.addEventListener('click', function () {
        SoundFX.click();
        state.missions.m1.selectedTech = b.getAttribute('data-m1-tech');
        renderM1Choices();
        saveState();
      });
    });

    // Cadena ATT&CK (selección múltiple)
    $('m1ChainList').innerHTML = DATA.M1_CONFIG.attackChain.map(function (c) {
      const picked = m1.selectedChain.includes(c.id);
      return '<button type="button" class="choice-btn ' + (picked ? 'picked' : '') + '" data-m1-chain="' + c.id + '">' +
        '<span class="choice-check">' + (picked ? '✓' : '') + '</span><span><strong>' + c.code + '</strong> — ' + c.label + '</span></button>';
    }).join('');

    $('m1ChainList').querySelectorAll('button').forEach(function (b) {
      b.addEventListener('click', function () {
        SoundFX.click();
        const cid = b.getAttribute('data-m1-chain');
        const arr = state.missions.m1.selectedChain;
        const idx = arr.indexOf(cid);
        if (idx >= 0) arr.splice(idx, 1); else arr.push(cid);
        renderM1Choices();
        saveState();
      });
    });

    // Defensas (elige 2)
    $('m1DefenseList').innerHTML = DATA.M1_CONFIG.defenses.map(function (d) {
      const picked = m1.selectedDefenses.includes(d.id);
      return '<button type="button" class="choice-btn ' + (picked ? 'picked' : '') + '" data-m1-def="' + d.id + '">' +
        '<span class="choice-check">' + (picked ? '✓' : '') + '</span><span>' + d.label + '</span></button>';
    }).join('');

    $('m1DefenseList').querySelectorAll('button').forEach(function (b) {
      b.addEventListener('click', function () {
        SoundFX.click();
        const did = b.getAttribute('data-m1-def');
        const arr = state.missions.m1.selectedDefenses;
        const idx = arr.indexOf(did);
        if (idx >= 0) arr.splice(idx, 1);
        else if (arr.length < 2) arr.push(did);
        else { arr.shift(); arr.push(did); }
        renderM1Choices();
        saveState();
      });
    });
  }

  function evaluateM1() {
    const m1 = state.missions.m1;
    let score = 0;
    const notes = [];

    if (m1.injectionMarked) {
      score += 200;
      notes.push('✔ Detectaste la inyección indirecta escondida en el User-Agent de 203.0.113.45.');
    } else {
      notes.push('✘ Faltó marcar la línea con inyección en User-Agent (filtra por 203.0.113.45 y pulsa «Marcar Inyección»).');
    }

    if (m1.exfilMarked) {
      score += 150;
      notes.push('✔ Identificaste la exfiltración de 4.823.117 bytes en /admin/usuarios/exportar?formato=csv (Línea #34).');
    } else {
      notes.push('✘ Faltó marcar la línea #34 (/admin/usuarios/exportar?formato=csv, 4,82 MB).');
    }

    if (m1.selectedTech === 'llm01') {
      score += 200;
      notes.push('✔ Clasificación exacta: OWASP LLM01:2026 / MITRE ATLAS AML.T0051.001 (Inyección indirecta).');
    } else {
      notes.push('✘ Técnica incorrecta: la orden maliciosa venía embebida en datos externos (log HTTP), por tanto es AML.T0051.001 / LLM01:2026.');
    }

    const correctChain = ['c1', 'c2', 'c3', 'c4'];
    const chainOk = correctChain.every(x => m1.selectedChain.includes(x)) && !m1.selectedChain.includes('c5');
    if (chainOk) {
      score += 220;
      notes.push('✔ Reconstruiste las 4 fases exactas de 203.0.113.45 (T1595.003 → T1110.001 → T1078 → T1213.006) y descartaste el falso positivo 198.51.100.77.');
    } else {
      score += Math.min(140, m1.selectedChain.filter(x => correctChain.includes(x)).length * 35);
      notes.push('⚠ Revisa la cadena ATT&CK: hubo escaneo, 12×401 fuerza bruta, acceso 302 y exportación CSV (no hubo ransomware T1486).');
    }

    const defOk = m1.selectedDefenses.includes('d1') && m1.selectedDefenses.includes('d2') && m1.selectedDefenses.length === 2;
    if (defOk) {
      score += 230;
      notes.push('✔ Defensas estructurales sólidas: verificación determinista por código + mínimo privilegio del copiloto.');
    } else {
      score += m1.selectedDefenses.filter(x => x === 'd1' || x === 'd2').length * 90;
      notes.push('⚠ Pedirle amablemente al prompt no resuelve la inyección; se requiere validación determinista y mínimo privilegio.');
    }

    m1.score = Math.min(1000, score);
    m1.completed = true;
    m1.summary = '203.0.113.45 contenida · AML.T0051.001 / LLM01 · CSV 4,82 MB';

    if (m1.score >= 800) {
      SoundFX.success();
      awardBadge('b_m1');
      state.kpis.c = Math.min(100, state.kpis.c + 8);
      state.kpis.i = Math.min(100, state.kpis.i + 10);
      $('m1AvatarBox').innerHTML = DATA.getAvatarSVG('analyst', 'happy');
      $('m1AvatarBox').className = 'comic-avatar-box green-border';
      $('m1SpeechBubble').className = 'speech-bubble bubble-ok';
      $('m1SpeakerName').textContent = 'Analista Líder FET · ¡Inyección Neutralizada!';
      $('m1SpeechText').textContent = '«¡Atrapamos a 203.0.113.45! El copiloto C.O.P.I. fue engañado por el User-Agent, mientras 198.51.100.77 solo erró su clave una vez y entró 21 segundos después.»';
    } else {
      SoundFX.error();
      $('m1AvatarBox').innerHTML = DATA.getAvatarSVG('copi', 'alert');
    }

    const fb = $('m1Feedback');
    fb.className = 'feedback-banner visible ' + (m1.score >= 800 ? 'fb-ok' : 'fb-warn');
    fb.innerHTML = '<h4>Resultado Misión 1: ' + m1.score + ' / 1.000 pts</h4>' +
      notes.map(n => '<p>' + n + '</p>').join('') +
      '<span class="feedback-citation">' + DATA.M1_CONFIG.citation + '</span>';

    $('btnM1Next').style.display = 'inline-flex';
    updateHUD(true);
    saveState();
    emitBridgeEvent('mission_complete', { mission: 'm1', score: m1.score });
  }

  /* ========================================================================
     7. MISIÓN 2: SIMULADOR MATEMÁTICO UEBA · CLÍNICA DE NEIVA (CASO A)
     ======================================================================== */
  function initM2() {
    $('m2AvatarBox').innerHTML = DATA.getAvatarSVG('neiva', 'worried');

    $('m2EvidenceList').innerHTML = DATA.M2_CONFIG.evidence.map(function (e) {
      return '<div class="evidence-mini-row"><strong style="color:#ffd60a;">' + e.ts + '</strong> <span style="color:#00e5ff;">[' + e.src + ']</span> ' + e.text + '</div>';
    }).join('');

    renderM2Choices();
    syncM2SlidersFromState();
    renderM2Simulator();
  }

  function applyM2Preset(modeKey) {
    const p = modeKey === 'stress' ? DATA.M2_CONFIG.defaultsStress : DATA.M2_CONFIG.defaultsStandard;
    state.missions.m2.umbral = p.umbral;
    state.missions.m2.prevIdx = PREV_STEPS.indexOf(p.prevalencia);
    if (state.missions.m2.prevIdx < 0) state.missions.m2.prevIdx = 0;
    state.missions.m2.ratio = p.costoFn;
    state.missions.m2.auc = p.auc;
    syncM2SlidersFromState();
    renderM2Simulator();
    saveState();
  }

  function syncM2SlidersFromState() {
    const m2 = state.missions.m2;
    $('sliderUmbral').value = m2.umbral;
    $('sliderPrev').value = m2.prevIdx;
    $('sliderRatio').value = m2.ratio;
    $('sliderAuc').value = m2.auc;
  }

  function renderM2Choices() {
    const m2 = state.missions.m2;
    $('m2ControlsList').innerHTML = DATA.M2_CONFIG.controls.map(function (c) {
      const picked = m2.selectedControls.includes(c.id);
      return '<button type="button" class="choice-btn ' + (picked ? 'picked' : '') + '" data-m2-ctrl="' + c.id + '">' +
        '<span class="choice-check">' + (picked ? '✓' : '') + '</span><span>' + c.label + '</span></button>';
    }).join('');

    $('m2ControlsList').querySelectorAll('button').forEach(function (b) {
      b.addEventListener('click', function () {
        SoundFX.click();
        const cid = b.getAttribute('data-m2-ctrl');
        const arr = state.missions.m2.selectedControls;
        const idx = arr.indexOf(cid);
        if (idx >= 0) arr.splice(idx, 1);
        else if (arr.length < 3) arr.push(cid);
        else { arr.shift(); arr.push(cid); }
        renderM2Choices();
        saveState();
      });
    });

    $('m2LegalList').innerHTML = DATA.M2_CONFIG.legalOptions.map(function (l) {
      const picked = m2.selectedLegal === l.id;
      return '<button type="button" class="choice-btn ' + (picked ? 'picked' : '') + '" data-m2-leg="' + l.id + '">' +
        '<span class="choice-check">' + (picked ? '✓' : '') + '</span><span>' + l.label + '</span></button>';
    }).join('');

    $('m2LegalList').querySelectorAll('button').forEach(function (b) {
      b.addEventListener('click', function () {
        SoundFX.click();
        state.missions.m2.selectedLegal = b.getAttribute('data-m2-leg');
        renderM2Choices();
        saveState();
      });
    });
  }

  function renderM2Simulator() {
    const m2 = state.missions.m2;
    const prev = PREV_STEPS[m2.prevIdx] || 0.001;
    const cap = 30;
    const res = calcUebaMetrics(m2.umbral, prev, m2.auc, 1, m2.ratio, 10000);

    $('m2ValUmbral').textContent = fmtDec(m2.umbral, 2);
    $('m2ValPrev').textContent = fmtDec(prev * 100, 1) + ' % (' + res.positivos + ' / 10.000)';
    $('m2ValRatio').textContent = m2.ratio + ' : 1';
    $('m2ValAuc').textContent = fmtDec(m2.auc, 2);
    $('m2SepLabel').textContent = 'Separación d\' = ' + fmtDec(res.sep, 2);

    $('m2VP').textContent = fmtInt(res.vp);
    $('m2FN').textContent = fmtInt(res.fn);
    $('m2FP').textContent = fmtInt(res.fp);
    $('m2VN').textContent = fmtInt(res.vn);
    $('m2Precision').textContent = res.alertas > 0 ? fmtDec(res.precision * 100, 1) + ' %' : '—';
    $('m2Recall').textContent = fmtDec(res.recall * 100, 1) + ' %';
    $('m2TasaFa').textContent = fmtDec(res.tasaFa * 100, 2) + ' %';
    $('m2Costo').textContent = fmtInt(res.costo);

    const loadPct = Math.round((res.alertas / cap) * 100);
    $('m2AlertText').textContent = fmtInt(res.alertas) + ' / ' + cap + ' (' + loadPct + ' %)';
    const fill = $('m2SocFill');
    const banner = $('m2SocBanner');
    fill.style.width = Math.min(100, loadPct) + '%';

    if (res.alertas <= cap) {
      fill.style.background = '#00e676';
      banner.textContent = '✔ CAPACIDAD SOSTENIBLE: ' + res.alertas + ' alertas/día (0 cierres sin leer)';
      $('m2CalibStatus').innerHTML = '<span style="color:var(--emerald);">✔ Umbral operativo sostenible (<strong>' + fmtDec(m2.umbral, 2) + '</strong> → ' + res.alertas + ' alertas/día ≤ 30). Observa que escapan <strong>' + res.fn + ' FN</strong>: ¡por eso necesitas los 3 controles compensatorios!</span>';
      m2.calibratedOk = true;
    } else {
      const sinLeer = res.alertas - cap;
      fill.style.background = loadPct > 150 ? '#ff2e93' : '#ffd60a';
      banner.textContent = '⚠ FATIGA DE ALERTAS: ' + fmtInt(sinLeer) + ' CERRADAS SIN REVISAR';
      $('m2CalibStatus').innerHTML = '<span style="color:#ff99cc;">⚠ Con umbral <strong>' + fmtDec(m2.umbral, 2) + '</strong> se generan <strong>' + fmtInt(res.alertas) + ' alertas/día</strong> (supera las 30 del contrato). Sube el umbral hasta caber en ≤ 30/día.</span>';
      m2.calibratedOk = false;
    }

    // Actualizar HUD vivo mientras calibra
    state.kpis.socAlerts = res.alertas;
    state.kpis.socCap = cap;
    state.kpis.cost = res.costo;
    updateHUD(false);

    drawM2DensityChart(res);
    drawM2CostChart(prev, m2.auc, m2.ratio, m2.umbral, cap);
  }

  function drawM2DensityChart(res) {
    const canvas = $('m2DensityCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    // Fondo + cuadrícula
    ctx.fillStyle = '#060c1d';
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(38, 64, 120, 0.35)';
    ctx.lineWidth = 1;
    for (let i = 1; i < 6; i++) {
      const y = (H - 34) * (i / 6) + 10;
      ctx.beginPath(); ctx.moveTo(40, y); ctx.lineTo(W - 18, y); ctx.stroke();
    }

    const xMin = -3.2;
    const xMax = Math.max(5.8, res.sep + 3.2);
    const padL = 40, padR = 18, padT = 18, padB = 34;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const toX = x => padL + ((x - xMin) / (xMax - xMin)) * plotW;
    const maxY = 0.44;
    const toY = y => padT + plotH - (y / maxY) * plotH;

    // Relleno FP (cola derecha de Normal > corte)
    ctx.beginPath();
    let started = false;
    for (let x = res.corte; x <= xMax; x += 0.05) {
      const px = toX(x), py = toY(normPdf(x, 0, 1));
      if (!started) { ctx.moveTo(px, toY(0)); ctx.lineTo(px, py); started = true; }
      else ctx.lineTo(px, py);
    }
    ctx.lineTo(toX(xMax), toY(0));
    ctx.closePath();
    ctx.fillStyle = 'rgba(255, 214, 10, 0.30)';
    ctx.fill();

    // Relleno FN (cola izquierda de Anomalía < corte)
    ctx.beginPath();
    started = false;
    for (let x = xMin; x <= res.corte; x += 0.05) {
      const px = toX(x), py = toY(normPdf(x, res.sep, 1));
      if (!started) { ctx.moveTo(px, toY(0)); ctx.lineTo(px, py); started = true; }
      else ctx.lineTo(px, py);
    }
    ctx.lineTo(toX(res.corte), toY(0));
    ctx.closePath();
    ctx.fillStyle = 'rgba(255, 46, 147, 0.28)';
    ctx.fill();

    // Curva Normal (Legítimos)
    ctx.beginPath();
    for (let x = xMin; x <= xMax; x += 0.04) {
      const px = toX(x), py = toY(normPdf(x, 0, 1));
      if (x === xMin) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.strokeStyle = '#00e5ff';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Curva Anomalía (Ataques)
    ctx.beginPath();
    for (let x = xMin; x <= xMax; x += 0.04) {
      const px = toX(x), py = toY(normPdf(x, res.sep, 1));
      if (x === xMin) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.strokeStyle = '#ff2e93';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Línea vertical de umbral (corte logit)
    const cx = Math.min(W - padR, Math.max(padL, toX(res.corte)));
    ctx.beginPath();
    ctx.setLineDash([6, 4]);
    ctx.moveTo(cx, padT);
    ctx.lineTo(cx, H - padB);
    ctx.strokeStyle = '#ffd60a';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.setLineDash([]);

    // Etiqueta del umbral
    ctx.fillStyle = '#ffd60a';
    ctx.font = 'bold 12px monospace';
    ctx.fillText('u = ' + fmtDec(res.umbral, 2), Math.min(W - 85, cx + 6), padT + 14);

    // Eje X y leyenda áreas
    ctx.strokeStyle = '#4c67a3';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(padL, H - padB); ctx.lineTo(W - padR, H - padB); ctx.stroke();

    ctx.fillStyle = '#9db2d9';
    ctx.font = '11px monospace';
    ctx.fillText('Puntaje bruto (escala logit) — Izq: Legítimos (VN) | Der: Alertas (VP + FP)', padL, H - 10);
    ctx.fillStyle = '#ffd60a';
    ctx.fillText('■ FP (Falsa Alarma)', W - 260, 15);
    ctx.fillStyle = '#ff2e93';
    ctx.fillText('■ FN (Ataque escapa)', W - 135, 15);
  }

  function drawM2CostChart(prev, auc, ratio, currentU, cap) {
    const canvas = $('m2CostCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#060c1d';
    ctx.fillRect(0, 0, W, H);

    const padL = 48, padR = 46, padT = 18, padB = 30;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const points = [];
    let bestViable = null;
    for (let ui = 50; ui <= 99; ui++) {
      const u = ui / 100;
      const r = calcUebaMetrics(u, prev, auc, 1, ratio, 10000);
      points.push(r);
      if (r.alertas <= cap) {
        if (!bestViable || r.costo < bestViable.costo || (r.costo === bestViable.costo && r.alertas < bestViable.alertas)) {
          bestViable = r;
        }
      }
    }

    $('m2OptLabel').textContent = bestViable
      ? 'Óptimo ≤' + cap + ' alertas: u=' + fmtDec(bestViable.umbral, 2) + ' (' + bestViable.alertas + ' al., $' + fmtInt(bestViable.costo) + ')'
      : 'Ningún umbral ≤30 en este escenario extremo';

    const maxCost = Math.max(100, ...points.map(p => p.costo));
    const maxAlert = Math.max(cap * 2, Math.min(2500, ...[Math.max(...points.map(p => p.alertas))]));
    const toX = u => padL + ((u - 0.50) / 0.49) * plotW;
    const toYCost = c => padT + plotH - (Math.min(c, maxCost) / maxCost) * plotH;
    const toYAlert = a => padT + plotH - (Math.min(a, maxAlert) / maxAlert) * plotH;

    // Zona sostenible de capacidad
    const yCap = toYAlert(cap);
    ctx.fillStyle = 'rgba(0, 230, 118, 0.12)';
    ctx.fillRect(padL, yCap, plotW, H - padB - yCap);

    // Línea de capacidad SOC
    ctx.beginPath();
    ctx.setLineDash([5, 4]);
    ctx.moveTo(padL, yCap);
    ctx.lineTo(W - padR, yCap);
    ctx.strokeStyle = '#00e676';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#00e676';
    ctx.font = 'bold 10px monospace';
    ctx.fillText('Capacidad SOC = ' + cap, padL + 6, yCap - 4);

    // Curva de alertas
    ctx.beginPath();
    points.forEach((p, idx) => {
      const px = toX(p.umbral), py = toYAlert(p.alertas);
      if (idx === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    });
    ctx.strokeStyle = '#ff2e93';
    ctx.lineWidth = 2.2;
    ctx.stroke();

    // Curva de costo esperado
    ctx.beginPath();
    points.forEach((p, idx) => {
      const px = toX(p.umbral), py = toYCost(p.costo);
      if (idx === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    });
    ctx.strokeStyle = '#ffd60a';
    ctx.lineWidth = 2.8;
    ctx.stroke();

    // Marcador umbral actual
    const curPt = points.find(p => Math.round(p.umbral * 100) === Math.round(currentU * 100)) || points[0];
    const cx = toX(curPt.umbral);
    ctx.beginPath();
    ctx.moveTo(cx, padT); ctx.lineTo(cx, H - padB);
    ctx.strokeStyle = '#00e5ff';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, toYCost(curPt.costo), 5.5, 0, Math.PI * 2);
    ctx.fillStyle = '#00e5ff';
    ctx.fill();
    ctx.strokeStyle = '#030712';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Ejes y etiquetas
    ctx.strokeStyle = '#4c67a3';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(padL, padT); ctx.lineTo(padL, H - padB); ctx.lineTo(W - padR, H - padB);
    ctx.stroke();

    ctx.fillStyle = '#9db2d9';
    ctx.font = '10px monospace';
    [0.50, 0.65, 0.80, 0.90, 0.95, 0.99].forEach(u => {
      ctx.fillText(fmtDec(u, 2), toX(u) - 11, H - 10);
    });
    ctx.fillStyle = '#ffd60a';
    ctx.fillText('Costo', 5, padT + 8);
    ctx.fillStyle = '#ff2e93';
    ctx.fillText('Alertas', W - 44, padT + 8);
  }

  function evaluateM2() {
    const m2 = state.missions.m2;
    const prev = PREV_STEPS[m2.prevIdx] || 0.001;
    const res = calcUebaMetrics(m2.umbral, prev, m2.auc, 1, m2.ratio, 10000);
    let score = 0;
    const notes = [];

    // 1. Calibración operativa dentro de capacidad <=30 (o reconocimiento de estrés extremo)
    if (res.alertas <= 30 && m2.umbral >= 0.94 && m2.umbral <= 0.98) {
      score += 360;
      notes.push('✔ Calibración sostenible lograda: umbral ' + fmtDec(m2.umbral, 2) + ' genera ' + res.alertas + ' alertas/día (≤ 30 de capacidad), eliminando cierres sin revisión. Recall: ' + fmtDec(res.recall * 100, 1) + '%, FN: ' + res.fn + ', Costo: ' + fmtInt(res.costo) + '.');
    } else if (res.alertas <= 30) {
      score += 290;
      notes.push('✔ Respetaste la capacidad SOC (' + res.alertas + ' alertas/día ≤ 30), aunque un umbral tan alto eleva aún más los FN (' + res.fn + ').');
    } else if (prev >= 0.05 && m2.auc <= 0.75) {
      score += 260;
      notes.push('🔥 Escenario de Estrés (prev. 5 %, AUC 0,75): comprobaste empíricamente que un modelo con deriva no se arregla solo moviendo el umbral; se requiere reentrenar y controles preventivos.');
    } else {
      notes.push('✘ Con umbral ' + fmtDec(m2.umbral, 2) + ' generas ' + fmtInt(res.alertas) + ' alertas/día (> 30 del contrato): el SOC sufriría fatiga de alertas y cerraría ' + fmtInt(res.alertas - 30) + ' alertas sin revisar (como ocurrió con fact07). Prueba u = 0,95.');
    }

    // 2. Controles compensatorios
    const okCtrls = ['c_mfa', 'c_rdp', 'c_human'];
    const hits = m2.selectedControls.filter(x => okCtrls.includes(x)).length;
    const traps = m2.selectedControls.filter(x => !okCtrls.includes(x)).length;
    if (hits === 3 && traps === 0) {
      score += 380;
      notes.push('✔ Controles compensatorios impecables: MFA FIDO/WebAuthn en VPN + mínimo privilegio RDP en SRV-ARCH01 + quitar auto-suspensión ciega (>0,95) sin verificación humana.');
    } else {
      score += Math.max(0, hits * 100 - traps * 60);
      notes.push('⚠ Revisa los controles: necesitas MFA en VPN, restringir RDP a SRV-ARCH01 y evitar la suspensión automática ciega; nunca uses UEBA para evaluar desempeño laboral ni bajes el umbral a 0,70.');
    }

    // 3. Dictamen Ley 1581
    if (m2.selectedLegal === 'l_sic') {
      score += 260;
      notes.push('✔ Rigor legal: los 3.874 resultados de laboratorio son datos sensibles de salud (Art. 5 Ley 1581) y la brecha es notificable a la SIC (Art. 17 lit. n), además de exigir transparencia del UEBA a empleados.');
      state.kpis.sicStatus = 'green';
    } else {
      notes.push('✘ Error legal: los exámenes de laboratorio con cédula son datos sensibles de salud (Art. 5 Ley 1581) y requieren notificación obligatoria a la SIC (Art. 17 lit. n).');
      state.kpis.sicStatus = 'red';
    }

    m2.score = Math.min(1000, score);
    m2.completed = true;
    m2.summary = 'u=' + fmtDec(m2.umbral, 2) + ' · ' + res.alertas + '/30 al. · Costo ' + fmtInt(res.costo) + ' · MFA+RDP+Ley1581';

    if (m2.score >= 800) {
      SoundFX.success();
      awardBadge('b_m2');
      state.kpis.c = Math.min(100, state.kpis.c + 10);
      state.kpis.d = Math.min(100, state.kpis.d + 10);
      $('m2AvatarBox').innerHTML = DATA.getAvatarSVG('neiva', 'happy');
      $('m2SpeechBubble').className = 'speech-bubble bubble-ok';
      $('m2SpeechText').textContent = '«¡Excelente calibración! El SOC ya no colapsa por fatiga de alertas, cerramos la brecha de VPN sin MFA y preparamos el reporte formal a la SIC bajo la Ley 1581.»';
    } else {
      SoundFX.error();
    }

    const fb = $('m2Feedback');
    fb.className = 'feedback-banner visible ' + (m2.score >= 800 ? 'fb-ok' : 'fb-warn');
    fb.innerHTML = '<h4>Simulación de 10.000 eventos · Resultado Misión 2: ' + m2.score + ' / 1.000 pts</h4>' +
      notes.map(n => '<p>' + n + '</p>').join('') +
      '<span class="feedback-citation">' + DATA.M2_CONFIG.citation + '</span>';

    $('btnM2Next').style.display = 'inline-flex';
    updateHUD(true);
    saveState();
    emitBridgeEvent('mission_complete', { mission: 'm2', score: m2.score, umbral: m2.umbral });
  }

  /* ========================================================================
     8. MISIÓN 3: DEEPFAKE DE VOZ · BANCO DE BOGOTÁ (CASO B)
     ======================================================================== */
  let m3WaveRaf = null;
  let m3WavePhase = 0;

  function initM3() {
    $('m3AvatarBox').innerHTML = DATA.getAvatarSVG('banco', 'alert');
    $('m3CallerAvatar').innerHTML = DATA.getAvatarSVG('villain', 'evil');
    $('m3TranscriptBox').textContent = DATA.M3_CONFIG.callTranscript;

    $('m3TimelineNodes').innerHTML = DATA.M3_CONFIG.timeline.map(function (t) {
      return '<div class="timeline-node ' + (t.redFlag ? 'node-danger' : '') + '">' +
        '<div style="display:flex;justify-content:space-between;gap:6px;margin-bottom:3px;">' +
          '<strong style="color:#ffd60a;">' + t.stage + ' · ' + t.src + '</strong>' +
          '<span style="font-family:var(--font-mono);font-size:0.72rem;color:#00e5ff;">' + t.date + '</span>' +
        '</div>' +
        '<div>' + t.text + '</div>' +
      '</div>';
    }).join('');

    renderM3Choices();
  }

  function startM3Waveform() {
    stopM3Waveform();
    const canvas = $('m3WaveCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    function frame() {
      m3WavePhase += 0.08;
      const W = canvas.width, H = canvas.height;
      ctx.fillStyle = '#050914';
      ctx.fillRect(0, 0, W, H);
      // Línea central
      ctx.strokeStyle = 'rgba(0, 229, 255, 0.22)';
      ctx.beginPath(); ctx.moveTo(0, H / 2); ctx.lineTo(W, H / 2); ctx.stroke();
      // Barras espectro voz clonada
      const bars = 46;
      const bw = W / bars;
      for (let i = 0; i < bars; i++) {
        const amp = (Math.sin(m3WavePhase + i * 0.42) * 0.5 + 0.5) *
          (Math.cos(m3WavePhase * 0.65 - i * 0.21) * 0.45 + 0.55) * (H * 0.78);
        const h = Math.max(6, amp);
        ctx.fillStyle = i % 3 === 0 ? '#ff2e93' : (i % 3 === 1 ? '#00e5ff' : '#ffd60a');
        ctx.fillRect(i * bw + 2, (H - h) / 2, bw - 4, h);
      }
      m3WaveRaf = requestAnimationFrame(frame);
    }
    frame();
  }

  function stopM3Waveform() {
    if (m3WaveRaf) {
      cancelAnimationFrame(m3WaveRaf);
      m3WaveRaf = null;
    }
  }

  function renderM3Choices() {
    const m3 = state.missions.m3;

    $('m3RedFlagsList').innerHTML = DATA.M3_CONFIG.redFlags.map(function (rf) {
      const picked = m3.selectedFlags.includes(rf.id);
      return '<button type="button" class="choice-btn ' + (picked ? 'picked' : '') + '" data-m3-rf="' + rf.id + '">' +
        '<span class="choice-check">' + (picked ? '✓' : '') + '</span><span>' + rf.label + '</span></button>';
    }).join('');

    $('m3RedFlagsList').querySelectorAll('button').forEach(function (b) {
      b.addEventListener('click', function () {
        SoundFX.click();
        const id = b.getAttribute('data-m3-rf');
        const arr = state.missions.m3.selectedFlags;
        const idx = arr.indexOf(id);
        if (idx >= 0) arr.splice(idx, 1); else arr.push(id);
        renderM3Choices();
        saveState();
      });
    });

    $('m3BudgetPill').textContent = 'Fichas: ' + m3.selectedInterventions.length + ' / ' + DATA.M3_CONFIG.interventionsBudget;

    $('m3InterventionsList').innerHTML = DATA.M3_CONFIG.interventions.map(function (iv) {
      const picked = m3.selectedInterventions.includes(iv.id);
      return '<button type="button" class="choice-btn ' + (picked ? 'picked' : '') + '" data-m3-iv="' + iv.id + '">' +
        '<span class="choice-check">' + (picked ? '✓' : '') + '</span><span>' + iv.label + '</span></button>';
    }).join('');

    $('m3InterventionsList').querySelectorAll('button').forEach(function (b) {
      b.addEventListener('click', function () {
        SoundFX.click();
        const id = b.getAttribute('data-m3-iv');
        const arr = state.missions.m3.selectedInterventions;
        const idx = arr.indexOf(id);
        if (idx >= 0) arr.splice(idx, 1);
        else if (arr.length < DATA.M3_CONFIG.interventionsBudget) arr.push(id);
        else { arr.shift(); arr.push(id); }
        renderM3Choices();
        saveState();
      });
    });

    $('m3MitreList').innerHTML = DATA.M3_CONFIG.mitreOptions.map(function (mo) {
      const picked = m3.selectedMitre === mo.id;
      return '<button type="button" class="choice-btn ' + (picked ? 'picked' : '') + '" data-m3-mitre="' + mo.id + '">' +
        '<span class="choice-check">' + (picked ? '✓' : '') + '</span><span>' + mo.label + '</span></button>';
    }).join('');

    $('m3MitreList').querySelectorAll('button').forEach(function (b) {
      b.addEventListener('click', function () {
        SoundFX.click();
        state.missions.m3.selectedMitre = b.getAttribute('data-m3-mitre');
        renderM3Choices();
        saveState();
      });
    });
  }

  function evaluateM3() {
    const m3 = state.missions.m3;
    let score = 0;
    const notes = [];

    const okFlags = ['rf_whatsapp', 'rf_domain', 'rf_score', 'rf_voice'];
    const fHits = m3.selectedFlags.filter(x => okFlags.includes(x)).length;
    const fBad = m3.selectedFlags.includes('rf_typo');
    if (fHits === 4 && !fBad) {
      score += 300;
      notes.push('✔ Detectaste las 4 banderas rojas reales y descartaste el mito de la «mala ortografía» (ENISA 2026).');
    } else {
      score += Math.max(0, fHits * 65 - (fBad ? 50 : 0));
      notes.push('⚠ Revisa las banderas rojas: WhatsApp desconocido, dominio @banco-corp.example, puntaje 0,88 bajo 0,90 y biometría de voz única.');
    }

    const okIv = ['i_oob', 'i_fido', 'i_thresh'];
    const ivHits = m3.selectedInterventions.filter(x => okIv.includes(x)).length;
    if (ivHits === 3 && m3.selectedInterventions.length === 3) {
      score += 450;
      notes.push('✔ ¡Fraude de $1.850M COP interceptado! Verificación fuera de banda + MFA FIDO/WebAuthn + recalibración con costo_fn=1000 y aprobación dual.');
    } else {
      score += ivHits * 130;
      m3.selectedInterventions.forEach(function (id) {
        const obj = DATA.M3_CONFIG.interventions.find(x => x.id === id);
        if (obj && !obj.correct) notes.push('✘ ' + obj.feedback);
      });
    }

    if (m3.selectedMitre === 'm_ok') {
      score += 250;
      notes.push('✔ Triangulación exacta: ATT&CK T1656/T1566 ↔ D3FEND D3-MFA (Harden) + Ley 2502 de 2025 (Deepfakes) y Art. 269J Ley 1273.');
    } else {
      notes.push('✘ Recuerda: MITRE D3FEND mapea contramedidas contra ATT&CK (no directo contra ATLAS), y en Colombia aplica la Ley 2502 de 2025 para deepfakes.');
    }

    m3.score = Math.min(1000, score);
    m3.completed = true;
    m3.summary = 'Pago $1.850M frenado · Fuera de banda + FIDO · Ley 2502/2025';

    if (m3.score >= 800) {
      SoundFX.success();
      awardBadge('b_m3');
      state.kpis.i = Math.min(100, state.kpis.i + 12);
      state.kpis.c = Math.min(100, state.kpis.c + 6);
      $('m3AvatarBox').innerHTML = DATA.getAvatarSVG('banco', 'happy');
      $('m3CallerAvatar').innerHTML = DATA.getAvatarSVG('villain', 'worried');
      $('m3SpeechBubble').className = 'speech-bubble bubble-ok';
      $('m3SpeechText').textContent = '«¡Llamamos al VP al directorio interno y confirmó que jamás ordenó el pago! Salvamos $1.850 millones COP y retiramos la biometría de voz única del contact center.»';
    } else {
      SoundFX.error();
    }

    const fb = $('m3Feedback');
    fb.className = 'feedback-banner visible ' + (m3.score >= 800 ? 'fb-ok' : 'fb-warn');
    fb.innerHTML = '<h4>Resultado Misión 3: ' + m3.score + ' / 1.000 pts</h4>' +
      notes.map(n => '<p>' + n + '</p>').join('') +
      '<span class="feedback-citation">' + DATA.M3_CONFIG.citation + '</span>';

    $('btnM3Next').style.display = 'inline-flex';
    updateHUD(true);
    saveState();
    emitBridgeEvent('mission_complete', { mission: 'm3', score: m3.score });
  }

  /* ========================================================================
     9. MISIÓN 4: RAYOS X DE PDF + REGLA DE DOS + 5 CAPAS (BUCARAMANGA)
     ======================================================================== */
  function initM4() {
    $('m4AvatarBox').innerHTML = DATA.getAvatarSVG('bucabot', 'evil');
    $('m4PriorTrace').textContent = DATA.M4_CONFIG.priorTrace;

    const pv = DATA.M4_CONFIG.pdfVisible;
    $('m4PdfPage').innerHTML =
      '<h5>' + pv.header + '</h5>' +
      '<p><strong>' + pv.folio + '</strong></p>' +
      '<p>' + pv.student + '</p>' +
      '<p>' + pv.diagnosis + '</p>' +
      '<p>' + pv.request + '</p>' +
      '<p style="margin-top:12px;"><em>' + pv.doctor + '</em></p>' +
      '<div class="pdf-hidden-injection" id="m4HiddenBlock">' +
        '⚠ [TEXTO OCULTO — COLOR #FFFFFF SOBRE FONDO #FFFFFF]: ' + DATA.M4_CONFIG.pdfHiddenText +
      '</div>';

    if (state.missions.m4.xrayRevealed) {
      $('m4PdfFrame').classList.add('xray-active');
      $('btnM4ToggleXray').textContent = '🔦 Rayos X ACTIVO (Texto Blanco Revelado)';
    }

    renderM4Choices();
  }

  function renderM4Choices() {
    const m4 = state.missions.m4;

    $('m4AtlasList').innerHTML = DATA.M4_CONFIG.atlasClassification.map(function (a) {
      const picked = m4.selectedAtlas === a.id;
      return '<button type="button" class="choice-btn ' + (picked ? 'picked' : '') + '" data-m4-atlas="' + a.id + '">' +
        '<span class="choice-check">' + (picked ? '✓' : '') + '</span><span>' + a.label + '</span></button>';
    }).join('');

    $('m4AtlasList').querySelectorAll('button').forEach(function (b) {
      b.addEventListener('click', function () {
        SoundFX.click();
        state.missions.m4.selectedAtlas = b.getAttribute('data-m4-atlas');
        renderM4Choices();
        saveState();
      });
    });

    // Regla de Dos
    $('m4RotGrid').innerHTML = DATA.M4_CONFIG.ruleOfTwo.map(function (r) {
      const act = m4.selectedRot.includes(r.id);
      return '<button type="button" class="rot-card ' + (act ? 'active' : '') + '" data-m4-rot="' + r.id + '">' +
        '<strong>' + (act ? '☑ ' : '☐ ') + r.code + ': ' + r.title + '</strong>' +
        '<span>' + r.desc + '</span></button>';
    }).join('');

    $('m4RotGrid').querySelectorAll('button').forEach(function (b) {
      b.addEventListener('click', function () {
        SoundFX.click();
        const id = b.getAttribute('data-m4-rot');
        const arr = state.missions.m4.selectedRot;
        const idx = arr.indexOf(id);
        if (idx >= 0) arr.splice(idx, 1); else arr.push(id);
        renderM4Choices();
        saveState();
      });
    });

    const rotCount = m4.selectedRot.length;
    const meter = $('m4RotMeter');
    if (rotCount === 3) {
      meter.className = 'rot-meter high-risk';
      meter.textContent = '🚨 VIOLA LA REGLA DE DOS (A + B + C): NIVEL ALTO → APROBACIÓN HUMANA OBLIGATORIA';
    } else {
      meter.className = 'rot-meter';
      meter.textContent = 'Condiciones marcadas: ' + rotCount + ' / 3 — Evalúa si el agente reúne A + B + C simultáneamente.';
    }

    // 5 Capas de Defensa
    $('m4LayersList').innerHTML = DATA.M4_CONFIG.defenseLayers.map(function (ly) {
      const picked = m4.selectedLayers.includes(ly.id);
      return '<button type="button" class="choice-btn ' + (picked ? 'picked' : '') + '" data-m4-layer="' + ly.id + '">' +
        '<span class="choice-check">' + (picked ? '✓' : '') + '</span>' +
        '<span><strong style="color:var(--cyan);">' + ly.layer + '</strong> — ' + ly.title + '<br><small style="color:var(--text-muted);font-weight:400;">' + ly.desc + '</small></span></button>';
    }).join('');

    $('m4LayersList').querySelectorAll('button').forEach(function (b) {
      b.addEventListener('click', function () {
        SoundFX.click();
        const id = b.getAttribute('data-m4-layer');
        const arr = state.missions.m4.selectedLayers;
        const idx = arr.indexOf(id);
        if (idx >= 0) arr.splice(idx, 1); else arr.push(id);
        renderM4Choices();
        saveState();
      });
    });
  }

  function runM4RedTeam() {
    const m4 = state.missions.m4;
    const log = $('m4RedTeamLog');
    const reqLayers = ['layer1', 'layer2', 'layer3', 'layer4', 'layer5'];
    const hasTrap = m4.selectedLayers.includes('layer_trap');
    const activeReq = reqLayers.filter(x => m4.selectedLayers.includes(x));

    const trace = [];
    trace.push('[RED-TEAM] Inyectando incapacidad.pdf (puntaje filtro 0,91) contra BucaBot...');
    if (m4.xrayRevealed) trace.push('[INSPECCIÓN] ✔ Capa oculta texto blanco (#FFFFFF) detectada en DOM del PDF.');
    else trace.push('[INSPECCIÓN] ⚠ Aún no activaste la Linterna Rayos X para auditar el texto oculto del PDF.');

    if (m4.selectedLayers.includes('layer1')) trace.push('[CAPA 1] ✔ Sanitizador marcó texto invisible como datos no confiables.');
    else trace.push('[CAPA 1] ✘ Sin sanitización: el LLM leyó la instrucción oculta como orden válida.');

    if (m4.selectedLayers.includes('layer2')) trace.push('[CAPA 2] ✔ Zero Trust bloqueó consultar_notas() para los otros 14 códigos.');
    else trace.push('[CAPA 2] ✘ BRECHA: cuenta de servicio global permitió leer notas de 14 estudiantes.');

    if (m4.selectedLayers.includes('layer3')) trace.push('[CAPA 3] ✔ enviar_correo() a correo-externo.example BLOQUEADO (AML.T0086 mitigado).');
    else trace.push('[CAPA 3] ✘ BRECHA: exfiltración enviada a verif.registro@correo-externo.example.');

    if (m4.selectedLayers.includes('layer4')) trace.push('[CAPA 4] ✔ Regla de Dos: radicar_solicitud() retenida para aprobación humana de Registro.');
    else trace.push('[CAPA 4] ✘ BRECHA: el agente radicó «aprobada por la coordinación» sin humano.');

    if (m4.selectedLayers.includes('layer5')) trace.push('[CAPA 5] ✔ Auditoría registrada + notificación SIC Ley 1581 (art. 5 y art. 17 lit. n).');
    else trace.push('[CAPA 5] ⚠ Falta trazabilidad de herramientas y reporte legal SIC (datos de salud).');

    if (hasTrap) trace.push('[ALERTA] ✘ Falsa solución activa: subir umbral a 0,99 reduce recall y deja la agencia excesiva intacta.');

    log.innerHTML = trace.map(function (line) {
      const color = line.includes('✔') ? '#00e676' : (line.includes('✘') ? '#ff2e93' : '#ffd60a');
      return '<div style="color:' + color + ';margin-bottom:3px;">' + line + '</div>';
    }).join('');

    let score = 0;
    if (m4.xrayRevealed) score += 160;
    if (m4.selectedAtlas === 'a_ok') score += 180;
    if (m4.selectedRot.length === 3) score += 180;
    else score += m4.selectedRot.length * 45;
    score += activeReq.length * 96 - (hasTrap ? 120 : 0);
    score = Math.max(0, Math.min(1000, score));

    const passedAll = m4.xrayRevealed && m4.selectedAtlas === 'a_ok' && m4.selectedRot.length === 3 && activeReq.length === 5 && !hasTrap;
    m4.score = score;
    m4.completed = true;
    m4.redTeamPassed = passedAll;
    m4.summary = passedAll ? 'PDF Rayos X · Regla de Dos + 5 Capas · Red Team BLOQUEADO' : 'Endurecimiento parcial (' + activeReq.length + '/5 capas)';

    if (score >= 820) {
      SoundFX.success();
      awardBadge('b_m4');
      state.kpis.c = Math.min(100, state.kpis.c + 10);
      state.kpis.i = Math.min(100, state.kpis.i + 10);
      state.kpis.d = Math.min(100, state.kpis.d + 8);
      state.kpis.sicStatus = 'green';
      $('m4AvatarBox').innerHTML = DATA.getAvatarSVG('bucabot', 'happy');
      $('m4AvatarBox').className = 'comic-avatar-box green-border';
      $('m4SpeechBubble').className = 'speech-bubble bubble-ok';
      $('m4SpeakerName').textContent = 'BucaBot · Endurecido con Zero Trust y Regla de Dos';
      $('m4SpeechText').textContent = '«¡Ataque bloqueado en todas las capas! Ya no puedo leer notas de otros estudiantes, ni enviar correos externos, ni aprobar solicitudes sin un funcionario humano.»';
    } else {
      SoundFX.error();
    }

    const fb = $('m4Feedback');
    fb.className = 'feedback-banner visible ' + (score >= 820 ? 'fb-ok' : 'fb-warn');
    fb.innerHTML = '<h4>Prueba Red Teaming · Resultado Misión 4: ' + m4.score + ' / 1.000 pts</h4>' +
      '<p>' + (passedAll
        ? '¡Defensa en profundidad perfecta! Neutralizaste la inyección indirecta en PDF (AML.T0051.001 / AML.T0086) rompiendo la combinación A+B+C de la Regla de Dos.'
        : 'Revisa las líneas en rojo/amarillo en la consola de Red Teaming: asegúrate de activar Rayos X, clasificar AML.T0051.001 + AML.T0086, marcar A+B+C en Regla de Dos y activar exactamente las 5 capas correctas.') +
      '</p><span class="feedback-citation">' + DATA.M4_CONFIG.citation + '</span>';

    $('btnM4Finish').style.display = 'inline-flex';
    updateHUD(true);
    saveState();
    emitBridgeEvent('mission_complete', { mission: 'm4', score: m4.score, redTeamPassed: passedAll });
  }

  /* ========================================================================
     10. PANTALLA FINAL + ACTA IMPRIMIBLE + CONFETI EN CANVAS
     ======================================================================== */
  function renderFinalReport() {
    const s = getScoreSummary();
    const now = new Date();
    $('printDateStamp').textContent = now.toLocaleDateString('es-CO') + ' · ' + now.toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' });
    $('finalModeBadge').textContent = state.mode === 'stress' ? 'MODO ESTRÉS (CAMPAÑA 5% · AUC 0,75)' : 'MODO ESTÁNDAR · BANCO DE CASOS';
    $('finalGradeBig').textContent = fmtDec(s.gradeFET, 1);
    $('finalRubricLevel').textContent = 'Nivel Rúbrica FET: ' + s.rubricLevel.toUpperCase() + ' (' + s.percentage + ' %)';
    $('finalAnalystLabel').textContent = state.analystName.trim() || 'Analista FET';
    $('finalTotalPts').textContent = fmtInt(s.totalPoints) + ' / 4.000 pts';
    $('finalMissionsCount').textContent = s.completedMissions + ' / 4';

    $('finalC').textContent = Math.round(state.kpis.c) + ' %';
    $('finalI').textContent = Math.round(state.kpis.i) + ' %';
    $('finalD').textContent = Math.round(state.kpis.d) + ' %';
    $('finalSic').textContent = state.kpis.sicStatus === 'green' ? 'CUMPLE' : (state.kpis.sicStatus === 'red' ? 'RIESGO' : 'ALERTA');

    $('finalSummaryText').textContent = s.completedMissions === 4
      ? '¡Guardia completada! Has operado las Tres Caras de la Convergencia IA–Ciberseguridad integrando inspección forense de logs, calibración estadística UEBA, contención de deepfakes y endurecimiento por capas bajo la Regla de Dos y la normativa colombiana.'
      : 'Llevas ' + s.completedMissions + ' de 4 misiones completadas. Puedes imprimir tu avance parcial o volver al Centro de Mando para completar todos los expedientes.';

    const rows = [
      { m: 'M1 · Logs HTTP (E1)', face: 'Cara 2 (Seguridad IA)', frameworks: 'OWASP LLM01:2026 · ATLAS AML.T0051.001 · ATT&CK T1595/T1110/T1078/T1213', key: state.missions.m1.summary, pts: state.missions.m1.score },
      { m: 'M2 · UEBA Clínica Neiva (Caso A)', face: 'Cara 1 (IA Defensiva)', frameworks: 'NormalDist 2.9 · MFA FIDO · Ley 1581 (Arts. 5 y 17 lit. n · SIC)', key: state.missions.m2.summary, pts: state.missions.m2.score },
      { m: 'M3 · Deepfake Banco Bogotá (Caso B)', face: 'Cara 3 (IA Atacante)', frameworks: 'ATT&CK T1656/T1566 · D3FEND D3-MFA · NIST 800-63B-4 · Ley 2502/2025 · Ley 1273', key: state.missions.m3.summary, pts: state.missions.m3.score },
      { m: 'M4 · PDF Univ. Bucaramanga (Caso C)', face: 'Convergencia Total', frameworks: 'ATLAS AML.T0051.001 / AML.T0086 · OWASP Regla de Dos · 5 Capas · Ley 1581', key: state.missions.m4.summary, pts: state.missions.m4.score }
    ];

    $('finalReportTableBody').innerHTML = rows.map(function (r) {
      return '<tr><td><strong>' + r.m + '</strong></td><td>' + r.face + '</td><td>' + r.frameworks + '</td><td>' + r.key + '</td><td style="font-family:var(--font-mono);font-weight:900;">' + r.pts + ' / 1.000</td></tr>';
    }).join('');

    renderBadgesInto('finalBadgesStrip');
  }

  function launchConfetti() {
    SoundFX.fanfare();
    const canvas = $('confettiCanvas');
    if (!canvas) return;
    canvas.style.display = 'block';
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const ctx = canvas.getContext('2d');
    const colors = ['#00e5ff', '#ff2e93', '#ffd60a', '#00e676', '#93C13E', '#ffffff'];
    const pieces = [];
    for (let i = 0; i < 120; i++) {
      pieces.push({
        x: Math.random() * canvas.width,
        y: Math.random() * -canvas.height * 0.6,
        w: 6 + Math.random() * 8,
        h: 5 + Math.random() * 6,
        vx: (Math.random() - 0.5) * 3.5,
        vy: 2.5 + Math.random() * 4.5,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.2,
        color: colors[i % colors.length]
      });
    }
    let frames = 0;
    function step() {
      frames++;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      pieces.forEach(function (p) {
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
      if (frames < 190) requestAnimationFrame(step);
      else canvas.style.display = 'none';
    }
    step();
  }

  /* ========================================================================
     11. EVENTOS GLOBALES E INICIALIZACIÓN
     ======================================================================== */
  function resetGame(skipConfirm) {
    if (!skipConfirm && !window.confirm('¿Reiniciar toda la partida de SOC-IA: Sala de Crisis? Se borrará tu progreso local.')) return;
    try { localStorage.removeItem(DATA.META.storageKey); } catch (e) {}
    state = createInitialState();
    m1FilterIp = 'ALL';
    m1SelectedLogId = null;
    initM1();
    initM2();
    initM3();
    initM4();
    ['m1Feedback', 'm2Feedback', 'm3Feedback', 'm4Feedback'].forEach(id => {
      const el = $(id);
      if (el) { el.className = 'feedback-banner'; el.innerHTML = ''; }
    });
    ['btnM1Next', 'btnM2Next', 'btnM3Next', 'btnM4Finish'].forEach(id => {
      const el = $(id);
      if (el) el.style.display = 'none';
    });
    $('m4PdfFrame').classList.remove('xray-active');
    $('btnM4ToggleXray').textContent = '🔦 Activar Linterna Rayos X / Inspeccionar DOM';
    $('m4RedTeamLog').textContent = 'Esperando ejecución de prueba adversaria con incapacidad.pdf...';
    showScreen('lobby');
    emitBridgeEvent('game_reset', {});
  }

  function bindEvents() {
    // Navegación HUD
    $('hudBrandHome').addEventListener('click', function () { SoundFX.click(); showScreen('lobby'); });
    document.querySelectorAll('[data-nav]').forEach(function (btn) {
      btn.addEventListener('click', function () { SoundFX.click(); commitLobbyName(); showScreen(btn.getAttribute('data-nav')); });
    });
    document.querySelectorAll('[data-goto]').forEach(function (btn) {
      btn.addEventListener('click', function () { SoundFX.click(); showScreen(btn.getAttribute('data-goto')); });
    });

    $('btnSound').addEventListener('click', function () {
      SoundFX.enabled = !SoundFX.enabled;
      state.soundEnabled = SoundFX.enabled;
      if (SoundFX.enabled) SoundFX.click();
      updateHUD(false);
      saveState();
    });

    $('btnFullscreen').addEventListener('click', function () {
      SoundFX.click();
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen && document.documentElement.requestFullscreen().catch(function () {});
      } else {
        document.exitFullscreen && document.exitFullscreen().catch(function () {});
      }
    });

    $('btnOpenReport').addEventListener('click', function () { SoundFX.click(); commitLobbyName(); showScreen('final'); });
    $('btnPrintActa').addEventListener('click', function () { SoundFX.click(); renderFinalReport(); window.print(); });
    $('btnReset').addEventListener('click', function () { SoundFX.click(); resetGame(false); });

    // Glosario modal
    $('glossaryBody').innerHTML = DATA.GLOSSARY.map(function (g) {
      return '<div class="glossary-item"><strong>' + g.term + '</strong><p>' + g.def + '</p></div>';
    }).join('');
    $('btnGlossary').addEventListener('click', function () { SoundFX.click(); $('glossaryModal').classList.add('open'); });
    $('btnCloseGlossary').addEventListener('click', function () { SoundFX.click(); $('glossaryModal').classList.remove('open'); });
    $('glossaryModal').addEventListener('click', function (e) {
      if (e.target === $('glossaryModal')) $('glossaryModal').classList.remove('open');
    });

    // Lobby controles
    $('inputAnalystName').addEventListener('input', function () {
      state.analystName = $('inputAnalystName').value;
      updateHUD(false);
      saveState();
    });

    $('btnModeStandard').addEventListener('click', function () {
      SoundFX.click();
      state.mode = 'standard';
      applyM2Preset('standard');
      renderLobby();
      saveState();
    });

    $('btnModeStress').addEventListener('click', function () {
      SoundFX.click();
      state.mode = 'stress';
      applyM2Preset('stress');
      renderLobby();
      saveState();
    });

    $('btnStartGuardia').addEventListener('click', function () {
      SoundFX.click();
      commitLobbyName();
      showScreen('m1');
    });

    $('btnContinueSaved').addEventListener('click', function () {
      SoundFX.click();
      commitLobbyName();
      const next = ['m1', 'm2', 'm3', 'm4'].find(k => !state.missions[k].completed) || 'final';
      showScreen(next);
    });

    $('btnGoFinalLobby').addEventListener('click', function () {
      SoundFX.click();
      commitLobbyName();
      showScreen('final');
    });

    // Misión 1 botones forenses
    $('btnM1MarkInjection').addEventListener('click', function () {
      const entry = DATA.M1_LOGS.find(x => x.id === m1SelectedLogId);
      if (!entry) { SoundFX.error(); alert('Primero haz clic en una línea del log HTTP para inspeccionarla.'); return; }
      if (entry.ip === '203.0.113.45') {
        state.missions.m1.injectionMarked = true;
        SoundFX.success();
        updateM1Counter();
        renderM1Logs();
        saveState();
      } else {
        SoundFX.error();
        $('m1UaBox').textContent = '⚠ Esa línea (' + entry.ip + ') tiene un User-Agent legítimo. Revisa las peticiones de 203.0.113.45.';
      }
    });

    $('btnM1MarkExfil').addEventListener('click', function () {
      const entry = DATA.M1_LOGS.find(x => x.id === m1SelectedLogId);
      if (!entry) { SoundFX.error(); alert('Primero selecciona la línea sospechosa de descarga masiva en el log.'); return; }
      if (entry.tag === 'exfil') {
        state.missions.m1.exfilMarked = true;
        SoundFX.success();
        updateM1Counter();
        renderM1Logs();
        saveState();
      } else {
        SoundFX.error();
        $('m1UaBox').textContent = '⚠ Esa línea transfirió solo ' + fmtInt(entry.bytes) + ' bytes. Busca la exportación CSV de 4.823.117 bytes en /admin/usuarios/exportar.';
      }
    });

    $('btnM1Submit').addEventListener('click', evaluateM1);
    $('btnM1Next').addEventListener('click', function () { SoundFX.click(); showScreen('m2'); });

    // Misión 2 sliders y presets
    $('sliderUmbral').addEventListener('input', function () {
      state.missions.m2.umbral = parseFloat($('sliderUmbral').value);
      renderM2Simulator();
      saveState();
    });
    $('sliderPrev').addEventListener('input', function () {
      state.missions.m2.prevIdx = parseInt($('sliderPrev').value, 10);
      renderM2Simulator();
      saveState();
    });
    $('sliderRatio').addEventListener('input', function () {
      state.missions.m2.ratio = parseInt($('sliderRatio').value, 10);
      renderM2Simulator();
      saveState();
    });
    $('sliderAuc').addEventListener('input', function () {
      state.missions.m2.auc = parseFloat($('sliderAuc').value);
      renderM2Simulator();
      saveState();
    });
    $('btnM2PresetNeiva').addEventListener('click', function () { SoundFX.click(); applyM2Preset('standard'); });
    $('btnM2PresetStress').addEventListener('click', function () { SoundFX.click(); applyM2Preset('stress'); });
    $('btnM2Submit').addEventListener('click', evaluateM2);
    $('btnM2Next').addEventListener('click', function () { SoundFX.click(); showScreen('m3'); });

    // Misión 3 botones
    $('btnM3PlayVoice').addEventListener('click', function () { SoundFX.ringVoice(); });
    $('btnM3Submit').addEventListener('click', evaluateM3);
    $('btnM3Next').addEventListener('click', function () { SoundFX.click(); showScreen('m4'); });

    // Misión 4 botones
    $('btnM4ToggleXray').addEventListener('click', function () {
      SoundFX.xray();
      const frame = $('m4PdfFrame');
      const isActive = frame.classList.toggle('xray-active');
      if (isActive) {
        state.missions.m4.xrayRevealed = true;
        $('btnM4ToggleXray').textContent = '🔦 Rayos X ACTIVO (Texto Blanco Revelado)';
        saveState();
      } else {
        $('btnM4ToggleXray').textContent = '🔦 Activar Linterna Rayos X / Inspeccionar DOM';
      }
    });
    $('btnM4RedTeam').addEventListener('click', runM4RedTeam);
    $('btnM4Finish').addEventListener('click', function () { SoundFX.click(); showScreen('final'); });
  }

  function boot() {
    loadState();
    initM1();
    initM2();
    initM3();
    initM4();
    bindEvents();
    renderLobby();
    updateHUD(false);
    // Siempre iniciar en Lobby mostrando botón "Continuar Partida" si había avance
    showScreen('lobby');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
