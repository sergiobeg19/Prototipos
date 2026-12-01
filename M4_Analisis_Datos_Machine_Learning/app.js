/* ==========================================================================
   ML PIPELINE LAB — Motor Interactivo, Gráficos SVG/Canvas y Estado (M4 FET)
   100% Autocontenido · Vanilla ES6 · localStorage + window.FETGameBridge
   ========================================================================== */

(function () {
  'use strict';

  const DATA = window.ML_LAB_DATA;
  const STORAGE_KEY = 'fet_m4_ml_pipeline_lab_v1';

  // ------------------------------------------------------------------------
  // 1. SINTETIZADOR WEB AUDIO API (SIN ARCHIVOS EXTERNOS)
  // ------------------------------------------------------------------------
  const AudioFX = (function () {
    let ctx = null;
    function getCtx() {
      if (!ctx && (window.AudioContext || window.webkitAudioContext)) {
        const AC = window.AudioContext || window.webkitAudioContext;
        ctx = new AC();
      }
      if (ctx && ctx.state === 'suspended') {
        ctx.resume().catch(function () {});
      }
      return ctx;
    }

    function tone(freq, dur, type, vol, delay) {
      if (!state || !state.soundEnabled) return;
      const c = getCtx();
      if (!c) return;
      const now = c.currentTime + (delay || 0);
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = type || 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(vol || 0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(now);
      osc.stop(now + dur);
    }

    return {
      click: function () { tone(520, 0.055, 'triangle', 0.05); },
      good: function () {
        tone(523.25, 0.11, 'triangle', 0.09, 0);
        tone(659.25, 0.12, 'triangle', 0.09, 0.09);
        tone(783.99, 0.18, 'triangle', 0.09, 0.18);
      },
      bad: function () {
        tone(240, 0.14, 'sawtooth', 0.07, 0);
        tone(185, 0.22, 'sawtooth', 0.07, 0.12);
      },
      alarm: function () {
        tone(440, 0.1, 'square', 0.06, 0);
        tone(310, 0.12, 'square', 0.06, 0.11);
        tone(440, 0.12, 'square', 0.06, 0.23);
      },
      fanfare: function () {
        [523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) {
          tone(f, 0.22, 'triangle', 0.09, i * 0.11);
        });
      }
    };
  })();

  // ------------------------------------------------------------------------
  // 2. ESTADO REACTIVO, PERSISTENCIA localStorage Y PUENTE SCORM
  // ------------------------------------------------------------------------
  const bridgeListeners = [];

  function defaultState() {
    return {
      studentName: '',
      mode: 'campaign', // 'campaign' | 'free'
      currentScreen: 'intro',
      soundEnabled: true,
      kpis: {
        integrity: 100,
        recall: 50,
        health: 90,
        budget: 100000
      },
      completed: { m1: false, m2: false, m3: false, m4: false },
      badges: {},
      logbook: [],
      m1: {
        variant: 'clase',
        dropExtreme: false,
        denomView: 'counts',
        denomSolved: false,
        denomChoice: null,
        verdictSolved: false,
        verdictChoice: null,
        qualityAnswers: {}
      },
      m2: {
        order: DATA.mission2.initialPipelineBlocks.map(function (b) { return b.id; }),
        splitStrategy: 'random', // 'random' | 'group'
        scaleMode: 'all',        // 'all' | 'train'
        pipelineRan: false,
        leakagePct: 100,
        pipelineSolved: false,
        binP: 0.394,
        binN: 10,
        assumptionsSolved: false,
        selectedAssumptions: {}
      },
      m3: {
        activeTab: 'a',
        selectedModel: null,
        modelValidated: false,
        costMode: 'soc',
        threshold: 0.50,
        thresholdLocked: false,
        channelAudited: false,
        biasChoice: null,
        biasSolved: false,
        scalerOn: false,
        algo: 'kmeans',
        k: 3,
        eps: 0.42,
        triedScaledOn: false,
        triedDbscanScaled: false,
        clusterDiagChoice: null,
        clusterDiagnosisSolved: false
      },
      m4: {
        policyChoice: null,
        policySolved: false,
        currentMonthIdx: 0,
        monthChoices: {} // { 0: choiceId, 1: ..., 2: ..., 3: ... }
      }
    };
  }

  let state = defaultState();
  let hadSavedSession = false;

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.kpis && parsed.completed) {
          state = Object.assign(defaultState(), parsed);
          state.m1 = Object.assign(defaultState().m1, parsed.m1 || {});
          state.m2 = Object.assign(defaultState().m2, parsed.m2 || {});
          state.m3 = Object.assign(defaultState().m3, parsed.m3 || {});
          state.m4 = Object.assign(defaultState().m4, parsed.m4 || {});
          hadSavedSession = true;
        }
      }
    } catch (e) {
      // Fallback limpio si localStorage está restringido
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {}
  }

  function emitBridgeEvent(type, payload) {
    const evt = {
      moduleId: DATA.moduleMeta.id,
      type: type,
      timestamp: new Date().toISOString(),
      payload: payload || {},
      summary: getScoreSummary()
    };
    bridgeListeners.forEach(function (fn) {
      try { fn(evt); } catch (e) {}
    });
  }

  function getScoreSummary() {
    const doneCount = ['m1', 'm2', 'm3', 'm4'].filter(function (k) { return state.completed[k]; }).length;
    const missionScore = (doneCount / 4) * 50;
    const kpiScore =
      (state.kpis.integrity / 100) * 22 +
      (state.kpis.recall / 100) * 14 +
      (state.kpis.health / 100) * 8 +
      (Math.max(0, Math.min(100000, state.kpis.budget)) / 100000) * 6;
    const score = Math.round(Math.max(0, Math.min(100, missionScore + kpiScore)));

    let rank = 'Aprendiz de Laboratorio';
    if (doneCount === 4 && score >= 88) rank = 'Arquitecto Reproducible RAP1';
    else if (doneCount >= 3 && score >= 75) rank = 'Científico de Datos Senior';
    else if (doneCount >= 2) rank = 'Analista ML en Formación';
    else if (doneCount >= 1) rank = 'Inspector de Datos';

    return {
      score: score,
      missionsCompleted: doneCount,
      totalMissions: 4,
      completed: Object.assign({}, state.completed),
      kpis: Object.assign({}, state.kpis),
      badgesUnlocked: Object.keys(state.badges).filter(function (k) { return state.badges[k]; }),
      rank: rank,
      logbookCount: state.logbook.length
    };
  }

  // Puente limpio preparado para futuro empaquetado SCORM
  window.FETGameBridge = {
    moduleId: DATA.moduleMeta.id,
    getState: function () {
      return JSON.parse(JSON.stringify(state));
    },
    getScoreSummary: getScoreSummary,
    onEvent: function (cb) {
      if (typeof cb === 'function') bridgeListeners.push(cb);
    }
  };

  // ------------------------------------------------------------------------
  // 3. HELPERS DE DOM, KPI, ASISTENTE Y BITÁCORA
  // ------------------------------------------------------------------------
  function $(id) {
    return document.getElementById(id);
  }

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function updateKPIs(delta) {
    if (delta) {
      if (delta.integrity) state.kpis.integrity = clamp(state.kpis.integrity + delta.integrity, 0, 100);
      if (delta.recall) state.kpis.recall = clamp(state.kpis.recall + delta.recall, 0, 100);
      if (delta.health) state.kpis.health = clamp(state.kpis.health + delta.health, 0, 100);
      if (delta.budget) state.kpis.budget = clamp(state.kpis.budget + delta.budget, 0, 120000);
    }
    $('kpi-integrity').textContent = state.kpis.integrity + '%';
    $('kpi-integrity-bar').style.width = state.kpis.integrity + '%';
    $('kpi-recall').textContent = state.kpis.recall + '%';
    $('kpi-recall-bar').style.width = state.kpis.recall + '%';
    $('kpi-health').textContent = state.kpis.health + '%';
    $('kpi-health-bar').style.width = state.kpis.health + '%';
    $('kpi-budget').textContent = '$' + state.kpis.budget.toLocaleString('es-CO');

    if (delta) {
      document.querySelectorAll('.kpi-pill').forEach(function (el) {
        el.classList.remove('pulse');
        void el.offsetWidth;
        el.classList.add('pulse');
      });
    }

    const doneCount = ['m1', 'm2', 'm3', 'm4'].filter(function (k) { return state.completed[k]; }).length;
    $('hud-progress-text').textContent = doneCount + '/4 Misiones';
    saveState();
  }

  function setAssistant(message, adaMood, botMood, badgeText, badgeType) {
    $('ada-avatar').innerHTML = DATA.getAdaSVG(adaMood || 'happy');
    $('bot-avatar').innerHTML = DATA.getBotSVG(botMood || adaMood || 'happy');
    $('assistant-message').innerHTML = message;
    const tag = $('assistant-tip-badge');
    tag.textContent = badgeText || 'Laboratorio Activo';
    tag.className = 'tip-tag' + (badgeType ? ' ' + badgeType : '');
  }

  function addLogEntry(entryId, mission, caseName, decision, finding, status) {
    const idx = state.logbook.findIndex(function (e) { return e.entryId === entryId; });
    const item = {
      entryId: entryId,
      mission: mission,
      caseName: caseName,
      decision: decision,
      finding: finding,
      status: status || 'Registrado'
    };
    if (idx >= 0) state.logbook[idx] = item;
    else state.logbook.push(item);
    saveState();
    emitBridgeEvent('DECISION', item);
  }

  function unlockBadge(badgeId) {
    if (!state.badges[badgeId]) {
      state.badges[badgeId] = true;
      saveState();
      renderIntroBadges();
      emitBridgeEvent('BADGE_UNLOCK', { badgeId: badgeId });
    }
    // Verificar insignia suprema RAP1
    if (
      state.completed.m1 &&
      state.completed.m2 &&
      state.completed.m3 &&
      state.completed.m4 &&
      state.kpis.integrity >= 80 &&
      !state.badges.b_rap1
    ) {
      state.badges.b_rap1 = true;
      saveState();
      renderIntroBadges();
    }
  }

  // ------------------------------------------------------------------------
  // 4. NAVEGACIÓN DE PANTALLAS
  // ------------------------------------------------------------------------
  function isMissionUnlocked(screenId) {
    if (state.mode === 'free') return true;
    if (screenId === 'intro' || screenId === 'm1' || screenId === 'report') return true;
    if (screenId === 'm2') return state.completed.m1;
    if (screenId === 'm3') return state.completed.m2;
    if (screenId === 'm4') return state.completed.m3;
    return true;
  }

  function updateNavPills() {
    const screens = ['intro', 'm1', 'm2', 'm3', 'm4', 'report'];
    screens.forEach(function (s) {
      const btn = $('nav-' + s);
      if (!btn) return;
      btn.classList.toggle('active', state.currentScreen === s);
      if (s.startsWith('m')) {
        btn.classList.toggle('completed', !!state.completed[s]);
        btn.classList.toggle('locked', !isMissionUnlocked(s));
      }
    });
  }

  function showScreen(screenId) {
    if (!isMissionUnlocked(screenId)) {
      AudioFX.bad();
      setAssistant(
        'En <strong>Modo Campaña</strong> debes validar la misión anterior para desbloquear esta fase (o cambia a <em>Laboratorio Libre</em> en la Portada).',
        'thinking', 'thinking', 'Misión bloqueada', 'alert'
      );
      return;
    }

    state.currentScreen = screenId;
    document.querySelectorAll('.screen').forEach(function (el) {
      el.classList.remove('active');
    });
    const target = $('screen-' + screenId);
    if (target) target.classList.add('active');
    updateNavPills();
    saveState();

    if (screenId === 'm1') {
      renderMission1();
      setAssistant(
        '<strong>Misión 1 (Semana 1 · VPN):</strong> Prueba el botón «Eliminar extremo» vs. «Conservar» para observar cómo se deforma la media y el riesgo de borrar un ataque real.',
        'happy', 'happy', 'Unidad 1 · EDA'
      );
    } else if (screenId === 'm2') {
      renderMission2();
      setAssistant(
        '<strong>Misión 2 (UCI Spambase):</strong> ¡Cuidado con Mini-Bot ML! Si ejecutas <code>fit_transform</code> antes de dividir o usas split aleatorio con vectores repetidos, saltará la alarma de <em>Data Leakage</em>.',
        'thinking', 'thinking', 'Unidad 1→2 · Anti-Fuga'
      );
    } else if (screenId === 'm3') {
      renderMission3();
      setAssistant(
        '<strong>Misión 3 (Tickets IA &amp; Clustering 2D):</strong> Desenmascara la paradoja del 85% Accuracy, audita el sesgo Chat vs. Correo y luego activa el interruptor <code>StandardScaler</code> en el Canvas.',
        'happy', 'happy', 'Unidad 2 · Modelado'
      );
    } else if (screenId === 'm4') {
      renderMission4();
      setAssistant(
        '<strong>Misión 4 (Guardia MLOps):</strong> Primero define las bandas P1/P2/P3 de Isolation Forest y luego defiende el sistema mes a mes cuando el <code>PSI</code> supere <code>0.20</code>.',
        'thinking', 'drift', 'Unidad 3 · MLOps & Drift'
      );
    } else if (screenId === 'report') {
      renderReport();
      setAssistant(
        '¡Aquí tienes tu <strong>Bitácora Analítica Reproducible</strong>! Puedes imprimirla o guardarla como PDF como insumo directo para tus entregas A1, A2, A3 y sustentación.',
        'celebrate', 'celebrate', 'Bitácora Lista', 'success'
      );
    } else {
      renderIntroBadges();
      setAssistant(
        '¡Bienvenida/o a <strong>ML Pipeline Lab</strong>! Ingresa tu nombre para tu bitácora imprimible y comienza el ciclo analítico reproducible de las 4 misiones.',
        'happy', 'happy', 'Portada del Lab'
      );
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // ------------------------------------------------------------------------
  // 5. MISIÓN 1: EDA, EXTREMOS (VPN 12 VENTANAS), DENOMINADOR Y CALIDAD
  // ------------------------------------------------------------------------
  function computeStats(arr) {
    const sorted = arr.slice().sort(function (a, b) { return a - b; });
    const n = sorted.length;
    const sum = sorted.reduce(function (acc, v) { return acc + v; }, 0);
    const mean = sum / n;

    function medianOf(a) {
      const m = a.length;
      const mid = Math.floor(m / 2);
      return m % 2 === 0 ? (a[mid - 1] + a[mid]) / 2 : a[mid];
    }

    const median = medianOf(sorted);
    const half = Math.floor(n / 2);
    const lower = sorted.slice(0, half);
    const upper = n % 2 === 0 ? sorted.slice(half) : sorted.slice(half + 1);
    const q1 = medianOf(lower);
    const q3 = medianOf(upper);
    const iqr = q3 - q1;
    const upperFence = q3 + 1.5 * iqr;
    const lowerFence = Math.max(0, q1 - 1.5 * iqr);

    return {
      sorted: sorted,
      min: sorted[0],
      max: sorted[n - 1],
      mean: mean,
      median: median,
      q1: q1,
      q3: q3,
      iqr: iqr,
      upperFence: upperFence,
      lowerFence: lowerFence
    };
  }

  function renderMission1() {
    const ds = DATA.mission1.datasets[state.m1.variant];
    $('btn-m1-clase').classList.toggle('active', state.m1.variant === 'clase');
    $('btn-m1-taller').classList.toggle('active', state.m1.variant === 'taller');
    $('m1-dataset-subtitle').textContent = ds.subtitle;
    $('m1-extreme-note').textContent = state.m1.dropExtreme
      ? '⚠️ ALERTA: Eliminaste la ventana extrema de la tabla. La media bajó artificialmente, pero acabas de volver CIEGO al SOC frente a un posible ataque de fuerza bruta.'
      : '📌 Evidencia conservada: ' + ds.extremeNote;

    const activeWindows = state.m1.dropExtreme
      ? ds.windows.filter(function (w) { return !w.isExtreme; })
      : ds.windows;
    const values = activeWindows.map(function (w) { return w.fails; });
    const st = computeStats(values);

    $('m1-stat-mean').textContent = st.mean.toFixed(2);
    $('m1-stat-median').textContent = st.median.toFixed(2);
    $('m1-stat-iqr').textContent = st.iqr.toFixed(2);
    $('m1-stat-fence').textContent = st.upperFence.toFixed(2);
    const blindEl = $('m1-stat-blindness');
    blindEl.textContent = state.m1.dropExtreme ? 'CRÍTICO (CIEGO)' : 'BAJO (VISIBLE)';
    blindEl.style.color = state.m1.dropExtreme ? '#dc2626' : '#0f766e';

    renderM1TimeSeries(ds.windows, st.upperFence, state.m1.dropExtreme);
    renderM1Boxplot(st, values, ds.windows[ds.windows.length - 1].fails, state.m1.dropExtreme);
    renderM1Denominator(ds);
    renderM1Verdict(ds);
    renderM1QualityCards();

    const pill = $('m1-status-pill');
    pill.textContent = state.completed.m1 ? 'Misión Validada ✓' : 'En progreso';
    pill.className = 'status-pill ' + (state.completed.m1 ? 'done' : 'pending');
  }

  function renderM1TimeSeries(windows, fence, dropExtreme) {
    const W = 420, H = 195, padL = 34, padR = 16, padT = 18, padB = 34;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const maxY = 26;

    function sx(i) { return padL + (i / (windows.length - 1)) * plotW; }
    function sy(v) { return padT + plotH - (v / maxY) * plotH; }

    const activePts = [];
    windows.forEach(function (w, i) {
      if (!(dropExtreme && w.isExtreme)) {
        activePts.push(sx(i).toFixed(1) + ',' + sy(w.fails).toFixed(1));
      }
    });

    let grid = '';
    [0, 5, 10, 15, 20, 25].forEach(function (val) {
      const y = sy(val);
      grid += `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="#cbd5e1" stroke-dasharray="3,3" stroke-width="1"/>`;
      grid += `<text x="${padL - 6}" y="${y + 4}" text-anchor="end" font-size="10" font-weight="700" fill="#475569">${val}</text>`;
    });

    const fenceY = sy(Math.min(maxY, fence));
    let dots = '';
    windows.forEach(function (w, i) {
      const x = sx(i);
      const y = sy(w.fails);
      if (i % 2 === 0 || i === windows.length - 1) {
        dots += `<text x="${x}" y="${H - 12}" text-anchor="middle" font-size="9" font-weight="700" fill="#475569">${w.time}</text>`;
      }
      if (dropExtreme && w.isExtreme) {
        dots += `<circle cx="${x}" cy="${y}" r="6" fill="none" stroke="#ef4444" stroke-width="2" stroke-dasharray="2,2"/>`;
        dots += `<text x="${x - 8}" y="${y - 9}" text-anchor="end" font-size="9.5" font-weight="900" fill="#ef4444">BORRADO (${w.fails})</text>`;
      } else {
        const fill = w.isExtreme ? '#f97316' : '#0ea5a4';
        const r = w.isExtreme ? 6.5 : 4.2;
        dots += `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="#18222f" stroke-width="1.8"/>`;
        if (w.isExtreme) {
          dots += `<text x="${x - 8}" y="${y + 4}" text-anchor="end" font-size="10.5" font-weight="900" fill="#c2410c">Pico ${w.fails}</text>`;
        }
      }
    });

    $('m1-timeseries-svg').innerHTML = `
      <svg viewBox="0 0 ${W} ${H}">
        ${grid}
        <line x1="${padL}" y1="${fenceY}" x2="${W - padR}" y2="${fenceY}" stroke="#ef4444" stroke-width="2" stroke-dasharray="5,4"/>
        <text x="${padL + 6}" y="${fenceY - 5}" font-size="9.5" font-weight="900" fill="#dc2626">Cerca Tukey: ${fence.toFixed(2)}</text>
        <polyline points="${activePts.join(' ')}" fill="none" stroke="#0f766e" stroke-width="2.8" stroke-linejoin="round"/>
        ${dots}
      </svg>
    `;
  }

  function renderM1Boxplot(st, values, extremeVal, dropExtreme) {
    const W = 280, H = 195, padL = 22, padR = 22, cy = 96;
    const maxX = 26;
    function sx(v) { return padL + (v / maxX) * (W - padL - padR); }

    const nonOutliers = values.filter(function (v) { return v <= st.upperFence; });
    const whiskerMax = nonOutliers.length ? Math.max.apply(null, nonOutliers) : st.q3;
    const whiskerMin = Math.min.apply(null, values);

    let ticks = '';
    [0, 5, 10, 15, 20, 25].forEach(function (v) {
      const x = sx(v);
      ticks += `<line x1="${x}" y1="150" x2="${x}" y2="156" stroke="#18222f" stroke-width="1.5"/>`;
      ticks += `<text x="${x}" y="170" text-anchor="middle" font-size="10" font-weight="700" fill="#475569">${v}</text>`;
    });

    const outlierMarkup = !dropExtreme && extremeVal > st.upperFence
      ? `<circle cx="${sx(extremeVal)}" cy="${cy}" r="7" fill="#f97316" stroke="#18222f" stroke-width="2.2"/>
         <text x="${sx(extremeVal)}" y="${cy - 14}" text-anchor="middle" font-size="10" font-weight="900" fill="#c2410c">Extremo (${extremeVal})</text>`
      : `<text x="${W / 2}" y="30" text-anchor="middle" font-size="10" font-weight="900" fill="#dc2626">Extremo ocultado de la distribución</text>`;

    $('m1-boxplot-svg').innerHTML = `
      <svg viewBox="0 0 ${W} ${H}">
        <line x1="${padL}" y1="150" x2="${W - padR}" y2="150" stroke="#18222f" stroke-width="1.8"/>
        ${ticks}
        <!-- Cerca superior Tukey -->
        <line x1="${sx(Math.min(maxX, st.upperFence))}" y1="45" x2="${sx(Math.min(maxX, st.upperFence))}" y2="145" stroke="#ef4444" stroke-width="2" stroke-dasharray="4,4"/>
        <!-- Bigotes -->
        <line x1="${sx(whiskerMin)}" y1="${cy}" x2="${sx(whiskerMax)}" y2="${cy}" stroke="#18222f" stroke-width="2.4"/>
        <line x1="${sx(whiskerMin)}" y1="${cy - 14}" x2="${sx(whiskerMin)}" y2="${cy + 14}" stroke="#18222f" stroke-width="2.4"/>
        <line x1="${sx(whiskerMax)}" y1="${cy - 14}" x2="${sx(whiskerMax)}" y2="${cy + 14}" stroke="#18222f" stroke-width="2.4"/>
        <!-- Caja Q1-Q3 -->
        <rect x="${sx(st.q1)}" y="${cy - 24}" width="${Math.max(4, sx(st.q3) - sx(st.q1))}" height="48" rx="4" fill="#99f6e4" stroke="#18222f" stroke-width="2.4"/>
        <!-- Mediana -->
        <line x1="${sx(st.median)}" y1="${cy - 24}" x2="${sx(st.median)}" y2="${cy + 24}" stroke="#7c3aed" stroke-width="3.5"/>
        <!-- Media (rombo) -->
        <polygon points="${sx(st.mean)},${cy - 7} ${sx(st.mean) + 6},${cy} ${sx(st.mean)},${cy + 7} ${sx(st.mean) - 6},${cy}" fill="#eab308" stroke="#18222f" stroke-width="1.8"/>
        <text x="${sx(st.median)}" y="${cy + 40}" text-anchor="middle" font-size="9.5" font-weight="800" fill="#5b21b6">Med ${st.median.toFixed(1)}</text>
        <text x="${sx(st.mean)}" y="${cy - 30}" text-anchor="middle" font-size="9.5" font-weight="800" fill="#a16207">x̄ ${st.mean.toFixed(2)}</text>
        ${outlierMarkup}
      </svg>
    `;
  }

  function renderM1Denominator(ds) {
    const isRates = state.m1.denomView === 'rates';
    $('btn-m1-view-counts').classList.toggle('active', !isRates);
    $('btn-m1-view-rates').classList.toggle('active', isRates);

    const W = 420, H = 155, padL = 132, padR = 64, padT = 16;
    const rowH = Math.floor((H - 28) / ds.denominatorItems.length);
    const maxVal = isRates
      ? 60
      : Math.max.apply(null, ds.denominatorItems.map(function (it) { return it.fails; })) * 1.15;

    let bars = '';
    ds.denominatorItems.forEach(function (it, idx) {
      const rate = (it.fails / it.attempts) * 100;
      const val = isRates ? rate : it.fails;
      const barW = Math.max(8, (val / maxVal) * (W - padL - padR));
      const y = padT + idx * rowH + 6;
      const color = it.id === ds.correctDenomId ? (isRates ? '#f97316' : '#0ea5a4') : '#7c3aed';
      const labelTxt = isRates ? rate.toFixed(1) + '%' : it.fails.toLocaleString('es-CO') + ' fallos';
      bars += `<text x="${padL - 8}" y="${y + 18}" text-anchor="end" font-size="11" font-weight="800" fill="#18222f">${it.name}</text>`;
      bars += `<rect x="${padL}" y="${y + 2}" width="${barW}" height="24" rx="5" fill="${color}" stroke="#18222f" stroke-width="2"/>`;
      bars += `<text x="${padL + barW + 6}" y="${y + 18}" font-size="11" font-weight="900" fill="#18222f">${labelTxt}</text>`;
    });

    $('m1-denom-svg').innerHTML = `<svg viewBox="0 0 ${W} ${H}">${bars}</svg>`;

    const host = $('m1-denom-choices');
    host.innerHTML = '';
    ds.denominatorItems.forEach(function (it) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn btn-sm ' + (state.m1.denomChoice === it.id ? (it.id === ds.correctDenomId ? 'btn-teal' : 'btn-red') : 'btn-outline');
      btn.textContent = 'Mayor riesgo: ' + it.name;
      btn.addEventListener('click', function () {
        state.m1.denomChoice = it.id;
        const fb = $('m1-denom-feedback');
        fb.classList.remove('hidden', 'ok', 'warn');
        if (it.id === ds.correctDenomId) {
          state.m1.denomSolved = true;
          fb.classList.add('ok');
          fb.innerHTML = '✅ <strong>¡Falacia del denominador derrotada!</strong> ' + it.name + ' tiene la tasa de fallo más alta (' + ((it.fails / it.attempts) * 100).toFixed(1) + '%). Comparar conteos brutos sin denominador engaña al analista.';
          AudioFX.good();
          addLogEntry('m1_denom', 'Misión 1 · EDA', 'VPN Denominador (' + ds.id + ')', 'Priorizar ' + it.name + ' usando tasa (fallos ÷ intentos)', it.desc + ' = ' + ((it.fails / it.attempts) * 100).toFixed(1) + '%', 'Validado');
          setAssistant('¡Bien visto! Nunca compares conteos brutos sin dividir por el denominador (intentos totales).', 'celebrate', 'happy', 'Tasa Normalizada', 'success');
        } else {
          fb.classList.add('warn');
          fb.innerHTML = '⚠️ <strong>¡Trampa de conteos brutos!</strong> Activa el botón <em>«Tasas (÷ Intentos)»</em> arriba y divide fallos entre intentos totales para descubrir quién tiene mayor proporción de riesgo.';
          updateKPIs({ integrity: -4 });
          AudioFX.bad();
          setAssistant('¡Cuidado con la falacia del denominador! Cambia el gráfico a <strong>Tasas (÷ Intentos)</strong> y compara de nuevo.', 'alert', 'alert', 'Falacia Denominador', 'alert');
        }
        renderM1Denominator(ds);
      });
      host.appendChild(btn);
    });
  }

  function renderM1Verdict(ds) {
    const options = [
      {
        id: 'drop',
        text: 'Eliminar la ventana extrema del CSV para reportar una media limpia sin ruido.',
        correct: false,
        fb: '❌ ¡Error metodológico grave! En ciberseguridad un valor extremo (23 fallos y 195 ms) suele ser la señal de un ataque. Jamás se borra sin evidencia de error de sensor.'
      },
      {
        id: 'alert_contrast',
        text: 'Conservar el extremo, reportar Mediana/RIC + tasa con denominador y clasificar como ALERTA pendiente de contraste (Firewall/EDR).',
        correct: true,
        fb: '✅ ¡Dictamen impecable (NIST SP 800-61r3)! Se conserva la evidencia, se usan medidas robustas y se escala como Alerta a contrastar antes de declararla Incidente confirmado.'
      },
      {
        id: 'incident_direct',
        text: 'Declarar de inmediato «Incidente de intrusión confirmado» sin revisar cobertura ni logs de Firewall.',
        correct: false,
        fb: '⚠️ Prematuro según la secuencia Evento → Alerta → Incidente validado. Antes de declarar Incidente se debe contrastar contexto (mantenimiento, fallo de red o logs EDR/Firewall).'
      }
    ];

    const host = $('m1-verdict-choices');
    host.innerHTML = '';
    options.forEach(function (opt) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'choice-btn';
      if (state.m1.verdictChoice === opt.id) {
        btn.classList.add(opt.correct ? 'selected-good' : 'selected-bad');
      }
      btn.innerHTML = `<span>${opt.text}</span>`;
      btn.addEventListener('click', function () {
        state.m1.verdictChoice = opt.id;
        const fb = $('m1-verdict-feedback');
        fb.classList.remove('hidden', 'ok', 'warn');
        if (opt.correct) {
          state.m1.verdictSolved = true;
          fb.classList.add('ok');
          fb.textContent = opt.fb;
          AudioFX.good();
          updateKPIs({ recall: 8 });
          addLogEntry('m1_extreme', 'Misión 1 · EDA', 'Bitácora VPN 12 ventanas', 'Conservar extremo y clasificar como Alerta pendiente de contraste', ds.extremeNote, 'Validado');
          setAssistant('¡Excelente criterio estadístico y NIST! Conservar el extremo evita ceguera operativa.', 'celebrate', 'happy', 'Extremo Protegido', 'success');
        } else {
          fb.classList.add('warn');
          fb.textContent = opt.fb;
          updateKPIs({ integrity: -6 });
          AudioFX.bad();
          setAssistant('Revisa el principio de CRISP-DM y NIST: ni borrar extremos sin evidencia ni saltar a «Incidente» sin contrastar.', 'alert', 'alert', 'Revisar Dictamen', 'alert');
        }
        renderM1Verdict(ds);
      });
      host.appendChild(btn);
    });
  }

  function renderM1QualityCards() {
    const host = $('m1-quality-container');
    host.innerHTML = '';
    DATA.mission1.qualityCards.forEach(function (qc) {
      const div = document.createElement('div');
      div.className = 'quality-card';
      div.innerHTML = `
        <span class="mini-tag tag-violet">${qc.badge}</span>
        <h4>${qc.title}</h4>
        <p>${qc.prompt}</p>
      `;
      const ansId = state.m1.qualityAnswers[qc.id];
      let chosenOpt = null;

      qc.options.forEach(function (opt) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'choice-btn';
        if (ansId === opt.id) {
          b.classList.add(opt.correct ? 'selected-good' : 'selected-bad');
          chosenOpt = opt;
        }
        b.textContent = opt.label;
        b.addEventListener('click', function () {
          state.m1.qualityAnswers[qc.id] = opt.id;
          if (opt.correct) {
            AudioFX.good();
            addLogEntry('m1_' + qc.id, 'Misión 1 · Calidad', qc.title, opt.label, qc.badge + ' correctamente auditado', 'Validado');
          } else {
            updateKPIs({ integrity: -4 });
            AudioFX.bad();
          }
          renderM1QualityCards();
        });
        div.appendChild(b);
      });

      if (chosenOpt) {
        const fb = document.createElement('div');
        fb.className = 'feedback-box ' + (chosenOpt.correct ? 'ok' : 'warn');
        fb.textContent = chosenOpt.feedback;
        div.appendChild(fb);
      }
      host.appendChild(div);
    });
  }

  function validateMission1() {
    const allQualityOk = DATA.mission1.qualityCards.every(function (qc) {
      const chosen = state.m1.qualityAnswers[qc.id];
      return qc.options.some(function (o) { return o.id === chosen && o.correct; });
    });

    if (state.m1.dropExtreme) {
      AudioFX.alarm();
      setAssistant('¡Alto! Tienes activado <strong>«Eliminar extremo»</strong> en el gráfico VPN. Restaura el dato antes de cerrar la Misión 1.', 'alert', 'alert', 'Extremo Eliminado', 'alert');
      return;
    }
    if (!state.m1.denomSolved || !state.m1.verdictSolved || !allQualityOk) {
      AudioFX.bad();
      setAssistant('Te falta resolver algún sub-reto de Misión 1: verifica el <strong>Denominador</strong>, el <strong>Dictamen NIST</strong> y las <strong>3 tarjetas de Calidad (RIC=0 / NaN / Nominal)</strong>.', 'thinking', 'thinking', 'Faltan pasos', 'alert');
      return;
    }

    state.completed.m1 = true;
    unlockBadge('b_extreme');
    updateKPIs({ recall: 6 });
    AudioFX.fanfare();
    emitBridgeEvent('MISSION_COMPLETE', { mission: 'm1' });
    showScreen('m2');
  }

  // ------------------------------------------------------------------------
  // 6. MISIÓN 2: CONSTRUCTOR ANTI-FUGA (SPAMBASE) + SIMULADOR BINOMIAL
  // ------------------------------------------------------------------------
  let dragSrcIndex = null;

  function renderMission2() {
    $('btn-m2-split-random').classList.toggle('active', state.m2.splitStrategy === 'random');
    $('btn-m2-split-group').classList.toggle('active', state.m2.splitStrategy === 'group');
    $('btn-m2-scale-all').classList.toggle('active', state.m2.scaleMode === 'all');
    $('btn-m2-scale-train').classList.toggle('active', state.m2.scaleMode === 'train');

    renderM2PipelineList();
    renderM2FlowSVG(state.m2.pipelineRan ? state.m2.leakagePct : null);
    renderM2Binomial();
    renderM2Assumptions();

    const pill = $('m2-status-pill');
    pill.textContent = state.completed.m2 ? 'Misión Validada ✓' : 'En progreso';
    pill.className = 'status-pill ' + (state.completed.m2 ? 'done' : 'pending');
  }

  function renderM2PipelineList() {
    const list = $('m2-pipeline-list');
    list.innerHTML = '';
    const blockMap = {};
    DATA.mission2.initialPipelineBlocks.forEach(function (b) { blockMap[b.id] = b; });

    state.m2.order.forEach(function (id, index) {
      const b = blockMap[id];
      const li = document.createElement('li');
      li.className = 'pipeline-item';
      if (state.m2.pipelineRan) {
        li.classList.add(b.idealPos === index ? 'pos-ok' : 'pos-bad');
      }
      li.draggable = true;
      li.dataset.index = index;

      // Código dinámico si es split o fit_scaler para reflejar el interruptor elegido
      let codeText = b.code;
      if (id === 'split_data') {
        codeText = state.m2.splitStrategy === 'group'
          ? 'GroupShuffleSplit(test_size=0.20, random_state=42)'
          : 'train_test_split(X, y, test_size=0.20)  # ⚠️ Aleatorio';
      } else if (id === 'fit_scaler') {
        codeText = state.m2.scaleMode === 'train'
          ? 'scaler.fit(X_train)  # ✅ Solo en desarrollo'
          : 'scaler.fit_transform(X_todo_csv)  # ⚠️ Global';
      }

      li.innerHTML = `
        <span class="pipe-num">${index + 1}</span>
        <div class="pipe-body">
          <strong>${b.title}</strong>
          <code>${codeText}</code>
          <small>${b.desc}</small>
        </div>
        <div class="pipe-controls">
          <button type="button" class="pipe-move-btn move-up" ${index === 0 ? 'disabled' : ''} aria-label="Subir paso">▲</button>
          <button type="button" class="pipe-move-btn move-down" ${index === state.m2.order.length - 1 ? 'disabled' : ''} aria-label="Bajar paso">▼</button>
        </div>
      `;

      li.querySelector('.move-up').addEventListener('click', function () {
        swapPipeline(index, index - 1);
      });
      li.querySelector('.move-down').addEventListener('click', function () {
        swapPipeline(index, index + 1);
      });

      li.addEventListener('dragstart', function () {
        dragSrcIndex = index;
        li.classList.add('dragging');
      });
      li.addEventListener('dragend', function () {
        li.classList.remove('dragging');
      });
      li.addEventListener('dragover', function (e) {
        e.preventDefault();
      });
      li.addEventListener('drop', function (e) {
        e.preventDefault();
        if (dragSrcIndex !== null && dragSrcIndex !== index) {
          const moved = state.m2.order.splice(dragSrcIndex, 1)[0];
          state.m2.order.splice(index, 0, moved);
          dragSrcIndex = null;
          AudioFX.click();
          saveState();
          renderM2PipelineList();
        }
      });

      list.appendChild(li);
    });
  }

  function swapPipeline(i, j) {
    if (j < 0 || j >= state.m2.order.length) return;
    const tmp = state.m2.order[i];
    state.m2.order[i] = state.m2.order[j];
    state.m2.order[j] = tmp;
    AudioFX.click();
    saveState();
    renderM2PipelineList();
  }

  function runSpambasePipeline() {
    state.m2.pipelineRan = true;
    const idxHash = state.m2.order.indexOf('hash_dedup');
    const idxSplit = state.m2.order.indexOf('split_data');
    const idxFit = state.m2.order.indexOf('fit_scaler');
    const idxTrans = state.m2.order.indexOf('transform_test');
    const idxTrain = state.m2.order.indexOf('train_model');

    const issues = [];
    let leakScore = 0;
    let overlapGroups = 0;

    if (idxHash > idxSplit) {
      leakScore += 18;
      issues.push('• Debes verificar SHA-256 y agrupar los 57 predictores ANTES de dividir Desarrollo/Prueba.');
    }
    if (state.m2.splitStrategy === 'random') {
      leakScore += 38;
      overlapGroups = 78;
      issues.push('• Usaste train_test_split aleatorio: 78 grupos de vectores X repetidos se filtraron entre Train y Test (intersección > 0). Cambia a GroupShuffleSplit.');
    }
    if (state.m2.scaleMode === 'all' || idxFit < idxSplit) {
      leakScore += 42;
      issues.push('• ¡Fuga de preprocesamiento! Ajustaste el escalador sobre todo el dataset o antes del split, filtrando media/desviación de Test hacia Train.');
    }
    if (idxTrans < idxFit) {
      leakScore += 15;
      issues.push('• No puedes ejecutar transform(X_test) antes de haber hecho fit(X_train).');
    }
    if (idxTrain < idxFit) {
      leakScore += 15;
      issues.push('• El modelo debe entrenarse DESPUÉS de dividir y ajustar el escalador en Train.');
    }

    leakScore = clamp(leakScore, 0, 100);
    state.m2.leakagePct = leakScore;

    const badge = $('m2-leakage-pct');
    $('m2-leakage-bar').style.width = leakScore + '%';
    $('m2-overlap-count').textContent = overlapGroups + ' grupos';

    const verdict = $('m2-leakage-verdict');
    verdict.classList.remove('ok', 'warn');

    if (leakScore === 0) {
      state.m2.pipelineSolved = true;
      badge.textContent = '0% Fuga · LIMPIO';
      badge.className = 'leak-badge leak-low';
      $('m2-metric-apparent').textContent = '92.4%';
      $('m2-metric-real').textContent = '92.1%';
      verdict.classList.add('ok');
      verdict.innerHTML = '✅ <strong>¡CERO FUGA DE DATOS CERTIFICADO!</strong> Intersección de grupos = 0 (<code>assert len(G_train &amp; G_test) == 0</code>), escalador ajustado exclusivamente en desarrollo y prueba reservada intacta.';
      AudioFX.good();
      updateKPIs({ recall: 8 });
      addLogEntry('m2_pipeline', 'Misión 2 · Anti-Fuga', 'UCI Spambase (4,601 correos)', 'SHA-256 → GroupShuffleSplit 80/20 → fit(Train) → transform(Test) → Modelo', '0% Data Leakage · 0 grupos solapados · Desempeño honesto 92.1%', 'Validado');
      setAssistant('¡Asombroso! Mini-Bot ML está feliz: lograste <strong>0% de contaminación</strong> en los 4,601 correos de UCI Spambase.', 'celebrate', 'celebrate', 'Sello Zero-Leakage', 'success');
    } else {
      badge.textContent = leakScore + '% Fuga Detectada';
      badge.className = 'leak-badge ' + (leakScore >= 40 ? 'leak-high' : 'leak-mid');
      const inflated = (92.1 + leakScore * 0.055).toFixed(1) + '% (Inflado)';
      $('m2-metric-apparent').textContent = inflated;
      $('m2-metric-real').textContent = '86.4% (Real)';
      verdict.classList.add('warn');
      verdict.innerHTML = '🚨 <strong>¡ALARMA DE DATA LEAKAGE (' + leakScore + '%)!</strong><br/>' + issues.join('<br/>');
      updateKPIs({ integrity: -8 });
      AudioFX.alarm();
      setAssistant('¡BEEP-BOOP! <strong>Alarma de Fuga de Datos:</strong> revisa los bloques marcados en rojo y los interruptores de <code>GroupShuffleSplit</code> y <code>fit solo en Train</code>.', 'alert', 'leakage', 'Data Leakage!', 'alert');
    }

    renderM2PipelineList();
    renderM2FlowSVG(leakScore);
    saveState();
  }

  function renderM2FlowSVG(leakPct) {
    const clean = leakPct === 0;
    const ran = leakPct !== null;
    const strokeMain = !ran ? '#64748b' : clean ? '#16a34a' : '#ef4444';
    const leakArc = ran && !clean
      ? `<path d="M 335 112 C 295 162, 185 162, 165 112" fill="none" stroke="#ef4444" stroke-width="3" stroke-dasharray="6,4"/>
         <text x="250" y="160" text-anchor="middle" font-size="10.5" font-weight="900" fill="#dc2626">⚡ FUGA DE TEST → TRAIN (${leakPct}%)</text>`
      : ran && clean
      ? `<text x="250" y="156" text-anchor="middle" font-size="11" font-weight="900" fill="#15803d">🛡️ BARRERA SELLADA · Intersección de grupos = 0</text>`
      : `<text x="250" y="156" text-anchor="middle" font-size="10.5" font-weight="700" fill="#64748b">Presiona «Ejecutar Pipeline» para auditar el flujo</text>`;

    $('m2-flow-svg').innerHTML = `
      <svg viewBox="0 0 490 175">
        <defs>
          <marker id="arr-m2" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 0 L 10 5 L 0 10 z" fill="${strokeMain}"/>
          </marker>
        </defs>
        <!-- CSV -->
        <rect x="10" y="45" width="96" height="58" rx="10" fill="#e6f8f7" stroke="#18222f" stroke-width="2.2"/>
        <text x="58" y="69" text-anchor="middle" font-size="10.5" font-weight="900">Spambase</text>
        <text x="58" y="85" text-anchor="middle" font-size="9.5" fill="#475569">4,601 · SHA256</text>

        <line x1="106" y1="74" x2="142" y2="74" stroke="${strokeMain}" stroke-width="2.6" marker-end="url(#arr-m2)"/>

        <!-- Train -->
        <rect x="148" y="18" width="118" height="46" rx="9" fill="#f3eefe" stroke="#18222f" stroke-width="2.2"/>
        <text x="207" y="38" text-anchor="middle" font-size="10" font-weight="900">Desarrollo (80%)</text>
        <text x="207" y="53" text-anchor="middle" font-size="9" fill="#5b21b6">fit(Escalador)</text>

        <!-- Test -->
        <rect x="148" y="82" width="118" height="46" rx="9" fill="#fff2e8" stroke="#18222f" stroke-width="2.2"/>
        <text x="207" y="102" text-anchor="middle" font-size="10" font-weight="900">Prueba (20%)</text>
        <text x="207" y="117" text-anchor="middle" font-size="9" fill="#c2410c">transform() solo</text>

        <line x1="266" y1="41" x2="314" y2="66" stroke="${strokeMain}" stroke-width="2.6" marker-end="url(#arr-m2)"/>
        <line x1="266" y1="105" x2="314" y2="82" stroke="${strokeMain}" stroke-width="2.6" marker-end="url(#arr-m2)"/>

        <!-- Modelo -->
        <rect x="320" y="45" width="156" height="58" rx="10" fill="${clean ? '#ecfdf3' : ran ? '#fef2f2' : '#f8fafc'}" stroke="#18222f" stroke-width="2.2"/>
        <text x="398" y="69" text-anchor="middle" font-size="10.5" font-weight="900">Evaluación ML</text>
        <text x="398" y="86" text-anchor="middle" font-size="9.5" font-weight="800" fill="${strokeMain}">${clean ? 'SIN CONTAMINACIÓN' : ran ? 'MÉTRICA INFLADA' : 'EN ESPERA'}</text>

        ${leakArc}
      </svg>
    `;
  }

  function nCr(n, k) {
    if (k < 0 || k > n) return 0;
    if (k === 0 || k === n) return 1;
    let res = 1;
    for (let i = 1; i <= Math.min(k, n - k); i++) {
      res = (res * (n - i + 1)) / i;
    }
    return res;
  }

  function renderM2Binomial() {
    const p = state.m2.binP;
    const n = state.m2.binN;
    $('m2-bin-p').value = p;
    $('m2-bin-n').value = n;
    $('m2-bin-p-val').textContent = p.toFixed(3);
    $('m2-bin-n-val').textContent = n;

    const probs = [];
    for (let k = 0; k <= n; k++) {
      probs.push(nCr(n, k) * Math.pow(p, k) * Math.pow(1 - p, n - k));
    }

    const p0 = probs[0];
    const pge1 = 1 - p0;
    const expVal = n * p;

    $('m2-bin-p0').textContent = (p0 * 100).toFixed(2) + '%';
    $('m2-bin-pge1').textContent = (pge1 * 100).toFixed(2) + '%';
    $('m2-bin-expected').textContent = expVal.toFixed(2);

    const W = 460, H = 165, padL = 34, padR = 14, padT = 18, padB = 28;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const maxP = Math.max(0.28, Math.max.apply(null, probs) * 1.15);
    const barSlot = plotW / (n + 1);
    const barW = Math.max(8, barSlot - 5);

    let svgBars = '';
    probs.forEach(function (pr, k) {
      const h = (pr / maxP) * plotH;
      const x = padL + k * barSlot + (barSlot - barW) / 2;
      const y = padT + plotH - h;
      const fill = k === 0 ? '#f97316' : '#0ea5a4';
      svgBars += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${Math.max(1.5, h).toFixed(1)}" rx="3" fill="${fill}" stroke="#18222f" stroke-width="1.4"/>`;
      if (n <= 12 || k % 2 === 0) {
        svgBars += `<text x="${(x + barW / 2).toFixed(1)}" y="${H - 10}" text-anchor="middle" font-size="9.5" font-weight="800" fill="#18222f">${k}</text>`;
      }
      if (pr >= maxP * 0.65 || k === 0) {
        svgBars += `<text x="${(x + barW / 2).toFixed(1)}" y="${Math.max(12, y - 4).toFixed(1)}" text-anchor="middle" font-size="8.5" font-weight="800" fill="#0f172a">${(pr * 100).toFixed(1)}%</text>`;
      }
    });

    $('m2-binomial-svg').innerHTML = `
      <svg viewBox="0 0 ${W} ${H}">
        <line x1="${padL}" y1="${padT + plotH}" x2="${W - padR}" y2="${padT + plotH}" stroke="#18222f" stroke-width="1.8"/>
        ${svgBars}
      </svg>
    `;
  }

  function renderM2Assumptions() {
    const host = $('m2-assumptions-list');
    host.innerHTML = '';
    DATA.mission2.binomialAssumptions.forEach(function (a) {
      const lbl = document.createElement('label');
      lbl.className = 'check-item';
      const checked = !!state.m2.selectedAssumptions[a.id];
      lbl.innerHTML = `<input type="checkbox" ${checked ? 'checked' : ''} /> <span>${a.label}</span>`;
      lbl.querySelector('input').addEventListener('change', function (e) {
        state.m2.selectedAssumptions[a.id] = e.target.checked;
        AudioFX.click();
        saveState();
      });
      host.appendChild(lbl);
    });
  }

  function checkM2Assumptions() {
    const critIds = DATA.mission2.binomialAssumptions.filter(function (a) { return a.isCritical; }).map(function (a) { return a.id; });
    const distIds = DATA.mission2.binomialAssumptions.filter(function (a) { return !a.isCritical; }).map(function (a) { return a.id; });
    const allCrit = critIds.every(function (id) { return !!state.m2.selectedAssumptions[id]; });
    const noDist = distIds.every(function (id) { return !state.m2.selectedAssumptions[id]; });

    const fb = $('m2-assumptions-feedback');
    fb.classList.remove('hidden', 'ok', 'warn');

    if (allCrit && noDist) {
      state.m2.assumptionsSolved = true;
      fb.classList.add('ok');
      fb.innerHTML = '✅ <strong>¡Auditoría Binomial aprobada!</strong> Reconociste los 3 límites críticos: independencia, sesgo temporal de 1999 y diferencia de dominio (spam ≠ phishing actual).';
      AudioFX.good();
      addLogEntry('m2_binomial', 'Misión 2 · Probabilidad', 'Escenario Binomial n=10 (p̂=0.394)', 'Documentar límites de extrapolación (independencia, 1999, spam≠phishing)', 'P(X≥1)=99.33% válido solo como ejercicio teórico bajo supuestos explícitos', 'Validado');
    } else {
      fb.classList.add('warn');
      fb.innerHTML = '⚠️ Revisa tus casillas: debes marcar exactamente los <strong>3 supuestos críticos reales</strong> (independencia, corpus de 1999 y spam ≠ phishing) y desmarcar el distractor sobre el tamaño de 1,000 filas.';
      AudioFX.bad();
    }
    saveState();
  }

  function validateMission2() {
    if (!state.m2.pipelineSolved) {
      AudioFX.alarm();
      setAssistant('Primero debes lograr <strong>0% de Fuga de Datos</strong> ejecutando el pipeline de Spambase en el orden correcto con <code>GroupShuffleSplit</code> y <code>fit solo en Train</code>.', 'alert', 'leakage', 'Pipeline pendiente', 'alert');
      return;
    }
    if (!state.m2.assumptionsSolved) {
      AudioFX.bad();
      setAssistant('Te falta completar y verificar la <strong>Auditoría Crítica de Supuestos Binomiales</strong> (n=10).', 'thinking', 'thinking', 'Falta Binomial', 'alert');
      return;
    }

    state.completed.m2 = true;
    unlockBadge('b_zeroleak');
    AudioFX.fanfare();
    emitBridgeEvent('MISSION_COMPLETE', { mission: 'm2' });
    showScreen('m3');
  }

  // ------------------------------------------------------------------------
  // 7. MISIÓN 3A: 200 TICKETS IA (UMBRAL 2×2 + SESGO CHAT VS CORREO)
  // ------------------------------------------------------------------------
  function evaluateTickets(threshold) {
    let tp = 0, fp = 0, fn = 0, tn = 0;
    let chatTp = 0, chatFp = 0, corTp = 0, corFp = 0;

    DATA.mission3.tickets.forEach(function (t) {
      const pred = t.prob >= threshold ? 1 : 0;
      if (t.y === 1 && pred === 1) {
        tp++;
        if (t.channel === 'Chat') chatTp++; else corTp++;
      } else if (t.y === 0 && pred === 1) {
        fp++;
        if (t.channel === 'Chat') chatFp++; else corFp++;
      } else if (t.y === 1 && pred === 0) {
        fn++;
      } else {
        tn++;
      }
    });

    const total = tp + fp + fn + tn;
    const acc = (tp + tn) / total;
    const prec = (tp + fp) > 0 ? tp / (tp + fp) : 0;
    const rec = (tp + fn) > 0 ? tp / (tp + fn) : 0;
    const f1 = (prec + rec) > 0 ? (2 * prec * rec) / (prec + rec) : 0;
    const queue = tp + fp;

    const chatEsc = chatTp + chatFp;
    const corEsc = corTp + corFp;
    const chatPrec = chatEsc > 0 ? chatTp / chatEsc : 0;
    const corPrec = corEsc > 0 ? corTp / corEsc : 0;

    const cost = state.m3.costMode === 'soc'
      ? fp * 200 + fn * 1000 + Math.max(0, queue - 45) * 450
      : fp * 150 + fn * 4000;

    return {
      tp: tp, fp: fp, fn: fn, tn: tn,
      acc: acc, prec: prec, rec: rec, f1: f1, queue: queue,
      chatTp: chatTp, chatEsc: chatEsc, chatPrec: chatPrec,
      corTp: corTp, corEsc: corEsc, corPrec: corPrec,
      cost: cost
    };
  }

  function renderMission3() {
    $('btn-m3-tab-a').classList.toggle('active', state.m3.activeTab === 'a');
    $('btn-m3-tab-b').classList.toggle('active', state.m3.activeTab === 'b');
    $('m3-panel-a').classList.toggle('active', state.m3.activeTab === 'a');
    $('m3-panel-b').classList.toggle('active', state.m3.activeTab === 'b');

    const partADone = state.m3.modelValidated && state.m3.thresholdLocked && state.m3.biasSolved;
    const partBDone = state.m3.clusterDiagnosisSolved;
    $('btn-m3-tab-a').classList.toggle('sub-done', partADone);
    $('btn-m3-tab-b').classList.toggle('sub-done', partBDone);

    renderM3Models();
    renderM3Threshold();
    renderM3BiasChoices();
    renderM3ClusteringUI();

    const pill = $('m3-status-pill');
    pill.textContent = state.completed.m3 ? 'Misión Validada ✓' : 'En progreso';
    pill.className = 'status-pill ' + (state.completed.m3 ? 'done' : 'pending');
  }

  function renderM3Models() {
    const host = $('m3-model-cards');
    host.innerHTML = '';
    DATA.mission3.models.forEach(function (m) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'model-card';
      if (state.m3.selectedModel === m.id) {
        btn.classList.add(m.status === 'valid' ? 'active-valid' : 'active-trap');
      }
      btn.innerHTML = `
        <span class="mini-tag ${m.status === 'valid' ? 'tag-teal' : 'tag-red'}">${m.badge}</span>
        <strong>${m.name}</strong>
        <p>${m.summary}</p>
      `;
      btn.addEventListener('click', function () {
        state.m3.selectedModel = m.id;
        const fb = $('m3-model-feedback');
        fb.classList.remove('hidden', 'ok', 'warn');
        if (m.status === 'valid') {
          state.m3.modelValidated = true;
          fb.classList.add('ok');
          fb.textContent = '✅ ' + m.feedback;
          AudioFX.good();
          addLogEntry('m3_model', 'Misión 3 · Modelado', 'Selección Modelo (200 Tickets IA)', 'Elegir ' + m.name + ' descartando Baseline, Overfitting y código_de_cierre', 'Brecha Train/Val 1.0 pt · Sin fuga temporal', 'Validado');
          setAssistant('¡Bien elegido! Ahora desliza el umbral (<code>0.35</code>, <code>0.50</code>, <code>0.70</code>) para calibrar la Matriz 2×2.', 'happy', 'happy', 'Modelo Validado', 'success');
        } else {
          fb.classList.add('warn');
          fb.textContent = '🚨 ' + m.feedback;
          updateKPIs({ integrity: -5 });
          AudioFX.bad();
          setAssistant(m.feedback, 'alert', 'alert', m.badge, 'alert');
        }
        renderM3Models();
      });
      host.appendChild(btn);
    });
  }

  function renderM3Threshold() {
    $('btn-m3-cost-soc').classList.toggle('active', state.m3.costMode === 'soc');
    $('btn-m3-cost-ransom').classList.toggle('active', state.m3.costMode === 'ransom');

    const th = state.m3.threshold;
    $('m3-threshold-slider').value = th.toFixed(2);
    $('m3-threshold-val').textContent = th.toFixed(2);

    const m = evaluateTickets(th);
    $('cm-tp').textContent = m.tp;
    $('cm-fp').textContent = m.fp;
    $('cm-fn').textContent = m.fn;
    $('cm-tn').textContent = m.tn;

    $('m3-acc').textContent = (m.acc * 100).toFixed(1) + '%';
    $('m3-prec').textContent = (m.prec * 100).toFixed(1) + '%';
    $('m3-rec').textContent = (m.rec * 100).toFixed(1) + '%';
    $('m3-f1').textContent = (m.f1 * 100).toFixed(1) + '%';
    $('m3-queue').textContent = m.queue;
    $('m3-cost-est').textContent = '$' + m.cost.toLocaleString('es-CO');

    const qStatus = $('m3-queue-status');
    if (m.queue > 45) {
      qStatus.textContent = '⚠️ Satura SOC (>45)';
      qStatus.className = 'mini-tag tag-red';
    } else if (m.fn >= 10) {
      qStatus.textContent = '⚠️ Omite muchos críticos (FN alto)';
      qStatus.className = 'mini-tag tag-orange';
    } else {
      qStatus.textContent = '✅ Dentro de cupo (≤45)';
      qStatus.className = 'mini-tag tag-teal';
    }

    // Actualizar desglose por canal en tiempo real
    $('m3-chat-detail').textContent = m.chatTp + ' TP / ' + m.chatEsc + ' escalados';
    $('m3-correo-detail').textContent = m.corTp + ' TP / ' + m.corEsc + ' escalados';
    $('m3-chat-prec').textContent = (m.chatPrec * 100).toFixed(1) + '%';
    $('m3-correo-prec').textContent = (m.corPrec * 100).toFixed(1) + '%';
    $('m3-chat-bar').style.width = (m.chatPrec * 100).toFixed(1) + '%';
    $('m3-correo-bar').style.width = (m.corPrec * 100).toFixed(1) + '%';

    if (state.m3.channelAudited) {
      $('m3-channel-audit-box').classList.remove('hidden');
    }
  }

  function lockM3Threshold() {
    const th = state.m3.threshold;
    const m = evaluateTickets(th);
    const fb = $('m3-threshold-feedback');
    fb.classList.remove('hidden', 'ok', 'warn');

    if (state.m3.costMode === 'soc') {
      if (m.queue <= 45 && m.rec >= 0.73) {
        state.m3.thresholdLocked = true;
        fb.classList.add('ok');
        fb.innerHTML = '✅ <strong>¡Calibración óptima para Cupo SOC!</strong> En umbral <code>' + th.toFixed(2) + '</code> escalas <strong>' + m.queue + '</strong> tickets (≤ 45), capturando <strong>' + (m.rec * 100).toFixed(1) + '%</strong> de Recall con <strong>' + (m.prec * 100).toFixed(1) + '%</strong> de Precisión.';
        AudioFX.good();
        updateKPIs({ recall: 10, health: 4 });
        addLogEntry('m3_threshold', 'Misión 3 · Umbral 2×2', '200 Tickets IA (Cupo ≤ 45)', 'Fijar umbral en ' + th.toFixed(2) + ' (' + m.queue + ' escalados)', 'TP=' + m.tp + ', FP=' + m.fp + ', FN=' + m.fn + ', TN=' + m.tn + ' · Recall ' + (m.rec * 100).toFixed(1) + '%', 'Validado');
      } else if (m.queue > 45) {
        fb.classList.add('warn');
        fb.innerHTML = '⚠️ <strong>Fatiga de Alertas:</strong> con umbral <code>' + th.toFixed(2) + '</code> generas ' + m.queue + ' escalamientos (excede el cupo de 45/sem). Sube el umbral cerca de <code>0.50</code>.';
        updateKPIs({ health: -6 });
        AudioFX.bad();
      } else {
        fb.classList.add('warn');
        fb.innerHTML = '⚠️ <strong>Cobertura demasiado baja:</strong> en <code>' + th.toFixed(2) + '</code> omites ' + m.fn + ' tickets críticos (Recall ' + (m.rec * 100).toFixed(1) + '%). Baja el umbral cerca de <code>0.50</code>.';
        AudioFX.bad();
      }
    } else {
      // Modo Ransomware (FN altísimo): conviene umbral ~0.35
      if (m.rec >= 0.90) {
        state.m3.thresholdLocked = true;
        fb.classList.add('ok');
        fb.innerHTML = '✅ <strong>¡Alineado a matriz de costo Ransomware!</strong> Bajar el umbral a <code>' + th.toFixed(2) + '</code> eleva el Recall a <strong>' + (m.rec * 100).toFixed(1) + '%</strong> (solo ' + m.fn + ' FN), minimizando pérdidas catastróficas.';
        AudioFX.good();
        updateKPIs({ recall: 12 });
        addLogEntry('m3_threshold', 'Misión 3 · Umbral 2×2', '200 Tickets IA (Modo Ransomware)', 'Fijar umbral agresivo en ' + th.toFixed(2), 'Recall ' + (m.rec * 100).toFixed(1) + '% · FN=' + m.fn + ' · Costo $' + m.cost.toLocaleString('es-CO'), 'Validado');
      } else {
        fb.classList.add('warn');
        fb.innerHTML = '⚠️ En Modo Ransomware un Falso Negativo cuesta $4,000. Baja el umbral cerca de <code>0.35</code> para alcanzar Recall ≥ 90%.';
        AudioFX.bad();
      }
    }
    renderMission3();
  }

  function renderM3BiasChoices() {
    const opts = [
      {
        id: 'hide_bias',
        text: 'Reportar solo la precisión global (60%) y no mencionar la diferencia entre Chat y Correo.',
        correct: false,
        fb: '❌ ¡Ocultamiento de sesgo! Evaluar únicamente métricas agregadas esconde fallas graves en subgrupos específicos.'
      },
      {
        id: 'fix_channel',
        text: 'Documentar la brecha (Chat 75% vs. Correo 50%), revisar características/calibración específica para Correo y mantener revisión humana.',
        correct: true,
        fb: '✅ ¡Auditoría de sesgo ejemplar! Desagregar por canal permite calibrar umbrales diferenciados o enriquecer variables de Correo sin saturar al equipo.'
      }
    ];
    const host = $('m3-bias-choices');
    host.innerHTML = '';
    opts.forEach(function (o) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'choice-btn';
      if (state.m3.biasChoice === o.id) {
        btn.classList.add(o.correct ? 'selected-good' : 'selected-bad');
      }
      btn.textContent = o.text;
      btn.addEventListener('click', function () {
        state.m3.biasChoice = o.id;
        const fb = $('m3-bias-feedback');
        fb.classList.remove('hidden', 'ok', 'warn');
        if (o.correct) {
          state.m3.biasSolved = true;
          fb.classList.add('ok');
          fb.textContent = o.fb;
          AudioFX.good();
          addLogEntry('m3_bias', 'Misión 3 · Sesgo', 'Auditoría por Canal (Chat vs. Correo)', 'Documentar brecha Chat 75% vs. Correo 50% y recalibrar Correo', 'Desagregación evita sesgo operativo oculto por métrica global', 'Validado');
          setAssistant('¡Gran ojo clínico! Ahora pasa a la pestaña <strong>Parte 3B: Sandbox de Clustering 2D en Canvas</strong>.', 'celebrate', 'happy', 'Sesgo Detectado', 'success');
        } else {
          fb.classList.add('warn');
          fb.textContent = o.fb;
          updateKPIs({ integrity: -5 });
          AudioFX.bad();
        }
        renderM3BiasChoices();
        renderMission3();
      });
      host.appendChild(btn);
    });
  }

  // ------------------------------------------------------------------------
  // 8. MISIÓN 3B: MOTOR REAL DE K-MEANS & DBSCAN + SILHOUETTE EN CANVAS 2D
  // ------------------------------------------------------------------------
  function computeStandardizedCoords(pts) {
    const n = pts.length;
    let mx = 0, my = 0;
    pts.forEach(function (p) { mx += p.x; my += p.y; });
    mx /= n; my /= n;
    let vx = 0, vy = 0;
    pts.forEach(function (p) {
      vx += (p.x - mx) * (p.x - mx);
      vy += (p.y - my) * (p.y - my);
    });
    const sx = Math.sqrt(vx / n) || 1;
    const sy = Math.sqrt(vy / n) || 1;
    return pts.map(function (p) {
      return { zx: (p.x - mx) / sx, zy: (p.y - my) / sy };
    });
  }

  function runKMeans(coords, K) {
    const n = coords.length;
    // Inicialización determinista espaciada por índice ordenado en x
    const sortedIdx = coords.map(function (_, i) { return i; }).sort(function (a, b) {
      return coords[a][0] - coords[b][0];
    });
    const centroids = [];
    for (let c = 0; c < K; c++) {
      const idx = sortedIdx[Math.floor(((c + 0.5) / K) * n)];
      centroids.push([coords[idx][0], coords[idx][1]]);
    }

    const labels = new Array(n).fill(0);
    for (let iter = 0; iter < 25; iter++) {
      let changed = false;
      for (let i = 0; i < n; i++) {
        let bestC = 0, bestD = Infinity;
        for (let c = 0; c < K; c++) {
          const dx = coords[i][0] - centroids[c][0];
          const dy = coords[i][1] - centroids[c][1];
          const d = dx * dx + dy * dy;
          if (d < bestD) { bestD = d; bestC = c; }
        }
        if (labels[i] !== bestC) { labels[i] = bestC; changed = true; }
      }
      if (!changed) break;

      const sumX = new Array(K).fill(0);
      const sumY = new Array(K).fill(0);
      const cnt = new Array(K).fill(0);
      for (let i = 0; i < n; i++) {
        const c = labels[i];
        sumX[c] += coords[i][0];
        sumY[c] += coords[i][1];
        cnt[c]++;
      }
      for (let c = 0; c < K; c++) {
        if (cnt[c] > 0) {
          centroids[c][0] = sumX[c] / cnt[c];
          centroids[c][1] = sumY[c] / cnt[c];
        }
      }
    }
    return { labels: labels, centroids: centroids };
  }

  function runDBSCAN(coords, eps, minPts) {
    const n = coords.length;
    const labels = new Array(n).fill(-2); // -2 unvisited, -1 noise
    const eps2 = eps * eps;
    let clusterId = 0;

    function regionQuery(i) {
      const res = [];
      const xi = coords[i][0], yi = coords[i][1];
      for (let j = 0; j < n; j++) {
        const dx = xi - coords[j][0];
        const dy = yi - coords[j][1];
        if (dx * dx + dy * dy <= eps2) res.push(j);
      }
      return res;
    }

    for (let i = 0; i < n; i++) {
      if (labels[i] !== -2) continue;
      const neighbors = regionQuery(i);
      if (neighbors.length < minPts) {
        labels[i] = -1;
      } else {
        labels[i] = clusterId;
        let qIdx = 0;
        while (qIdx < neighbors.length) {
          const p = neighbors[qIdx++];
          if (labels[p] === -1) labels[p] = clusterId;
          if (labels[p] !== -2) continue;
          labels[p] = clusterId;
          const pNeighbors = regionQuery(p);
          if (pNeighbors.length >= minPts) {
            for (let k = 0; k < pNeighbors.length; k++) {
              neighbors.push(pNeighbors[k]);
            }
          }
        }
        clusterId++;
      }
    }
    return { labels: labels, clustersCount: clusterId };
  }

  // Silhouette Score evaluado en el espacio normalizado 2D real (mide calidad geométrica real)
  function computeSilhouette(zCoords, labels) {
    const uniqueClusters = [];
    labels.forEach(function (l) {
      if (l >= 0 && uniqueClusters.indexOf(l) === -1) uniqueClusters.push(l);
    });
    if (uniqueClusters.length < 2) return 0;

    let totalSil = 0;
    let validPts = 0;
    const n = zCoords.length;

    for (let i = 0; i < n; i++) {
      const ci = labels[i];
      if (ci < 0) continue;
      let aSum = 0, aCnt = 0;
      const bMap = {};
      const bCnt = {};

      for (let j = 0; j < n; j++) {
        if (i === j || labels[j] < 0) continue;
        const dx = zCoords[i].zx - zCoords[j].zx;
        const dy = zCoords[i].zy - zCoords[j].zy;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (labels[j] === ci) {
          aSum += d; aCnt++;
        } else {
          const cj = labels[j];
          bMap[cj] = (bMap[cj] || 0) + d;
          bCnt[cj] = (bCnt[cj] || 0) + 1;
        }
      }

      if (aCnt === 0) continue;
      const a = aSum / aCnt;
      let b = Infinity;
      Object.keys(bMap).forEach(function (ck) {
        const avg = bMap[ck] / bCnt[ck];
        if (avg < b) b = avg;
      });
      if (!isFinite(b)) continue;
      totalSil += (b - a) / Math.max(a, b);
      validPts++;
    }
    return validPts > 0 ? totalSil / validPts : 0;
  }

  function renderM3ClusteringUI() {
    const scalerOn = state.m3.scalerOn;
    const algo = state.m3.algo;

    $('m3-scaler-badge').textContent = scalerOn ? 'StandardScaler: ON (Z-Score)' : 'StandardScaler: OFF (Sin Escalar)';
    $('m3-scaler-badge').className = 'leak-badge ' + (scalerOn ? 'leak-low' : 'leak-high');
    $('btn-m3-scaler-toggle').textContent = scalerOn ? '🔓 Desactivar StandardScaler (Ver Colapso)' : '⚡ Activar StandardScaler: ON';
    $('btn-m3-scaler-toggle').className = 'btn ' + (scalerOn ? 'btn-teal' : 'btn-yellow');

    $('btn-m3-algo-kmeans').classList.toggle('active', algo === 'kmeans');
    $('btn-m3-algo-dbscan').classList.toggle('active', algo === 'dbscan');

    const slider = $('m3-cluster-param');
    if (algo === 'kmeans') {
      $('m3-cluster-param-label').textContent = 'Número de clusters (K)';
      slider.min = '2'; slider.max = '6'; slider.step = '1';
      slider.value = state.m3.k;
      $('m3-cluster-param-val').textContent = state.m3.k;
    } else {
      $('m3-cluster-param-label').textContent = 'Radio de vecindad (eps)';
      slider.min = '0.20'; slider.max = '0.80'; slider.step = '0.02';
      slider.value = state.m3.eps.toFixed(2);
      $('m3-cluster-param-val').textContent = state.m3.eps.toFixed(2);
    }

    drawClusteringCanvas();
    renderM3ClusterDiagnosis();
  }

  function drawClusteringCanvas() {
    const canvas = $('m3-clustering-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = 640, H = 380;
    const dpr = window.devicePixelRatio || 1;
    if (canvas.width !== W * dpr || canvas.height !== H * dpr) {
      canvas.width = W * dpr;
      canvas.height = H * dpr;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const pts = DATA.mission3.network2D;
    const zCoords = computeStandardizedCoords(pts);
    const workCoords = state.m3.scalerOn
      ? zCoords.map(function (z) { return [z.zx, z.zy]; })
      : pts.map(function (p) { return [p.x, p.y]; });

    let labels, centroids = [], clustersFound = 0, anomaliesCount = 0;
    if (state.m3.algo === 'kmeans') {
      const km = runKMeans(workCoords, state.m3.k);
      labels = km.labels;
      centroids = km.centroids;
      clustersFound = state.m3.k;
      anomaliesCount = 0;
    } else {
      // En modo sin escalar, eps actúa en escala de bytes (ignorando duration!)
      const effEps = state.m3.scalerOn ? state.m3.eps : state.m3.eps * 900000;
      const db = runDBSCAN(workCoords, effEps, 5);
      labels = db.labels;
      clustersFound = db.clustersCount;
      anomaliesCount = labels.filter(function (l) { return l === -1; }).length;
    }

    const sil = computeSilhouette(zCoords, labels);
    $('m3-silhouette').textContent = sil.toFixed(2);
    $('m3-clusters-found').textContent = clustersFound;
    $('m3-anomalies-found').textContent = anomaliesCount;

    const noteEl = $('m3-cluster-note');
    if (!state.m3.scalerOn) {
      noteEl.innerHTML = '🚨 <strong>¡Colapso por Magnitud (Sin Escalar)!</strong> Como <code>bytes_sent</code> llega a 4.8 millones y <code>duration</code> a 300 s, los grupos se parten en franjas verticales ignorando la duración (<em>Silhouette = ' + sil.toFixed(2) + '</em>). ¡Enciende <strong>StandardScaler: ON</strong>!';
    } else if (state.m3.algo === 'kmeans') {
      noteEl.innerHTML = '✨ <strong>StandardScaler ON + K-Means:</strong> ¡Ahora sí emergen los 3 grupos reales (Web corto, SSH largo y Backup) con <em>Silhouette = ' + sil.toFixed(2) + '</em>! Pero K-Means fuerza a las anomalías dentro de algún centroide. Prueba <strong>DBSCAN</strong> para aislar ruido Zero-Day.';
    } else {
      noteEl.innerHTML = '🛡️ <strong>StandardScaler ON + DBSCAN:</strong> ¡Detectados <strong>' + clustersFound + '</strong> grupos densos y <strong>' + anomaliesCount + '</strong> anomalías/ruido aisladas (cruces rojas ✕) con <em>Silhouette = ' + sil.toFixed(2) + '</em>!';
    }

    // Dibujo del plano 2D
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, W, H);

    const padL = 62, padR = 24, padT = 26, padB = 46;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    // Grilla blueprint
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 5; i++) {
      const gx = padL + (i / 5) * plotW;
      const gy = padT + (i / 5) * plotH;
      ctx.beginPath(); ctx.moveTo(gx, padT); ctx.lineTo(gx, padT + plotH); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(padL, gy); ctx.lineTo(padL + plotW, gy); ctx.stroke();
    }

    // Ejes
    ctx.strokeStyle = '#18222f';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(padL, padT);
    ctx.lineTo(padL, padT + plotH);
    ctx.lineTo(padL + plotW, padT + plotH);
    ctx.stroke();

    // Etiquetas de ejes
    ctx.fillStyle = '#18222f';
    ctx.font = 'bold 11px Segoe UI, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(
      state.m3.scalerOn ? 'bytes_sent (StandardScaler Z-Score)' : 'bytes_sent (Bytes crudos: 0 a 5,000,000)',
      padL + plotW / 2, H - 10
    );
    ctx.save();
    ctx.translate(16, padT + plotH / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText(
      state.m3.scalerOn ? 'duration (Z-Score)' : 'duration (seg: 0–300)',
      0, 0
    );
    ctx.restore();

    // Ticks
    ctx.fillStyle = '#475569';
    ctx.font = '700 10px monospace';
    for (let i = 0; i <= 5; i++) {
      const valX = (i * 1.0).toFixed(0) + 'M';
      const valY = (300 - i * 60).toString() + 's';
      ctx.textAlign = 'center';
      ctx.fillText(valX, padL + (i / 5) * plotW, padT + plotH + 16);
      ctx.textAlign = 'right';
      ctx.fillText(valY, padL - 7, padT + (i / 5) * plotH + 4);
    }

    // Funciones de mapeo a pantalla (mantenemos posición visual real de los datos para ver cómo cambian las asignaciones de cluster!)
    function px(xRaw) { return padL + (xRaw / 5000000) * plotW; }
    function py(yRaw) { return padT + plotH - (yRaw / 300) * plotH; }

    // Si está sin escalar, dibujar franjas verticales suaves ilustrando cómo domina X
    if (!state.m3.scalerOn) {
      ctx.fillStyle = 'rgba(239, 68, 68, 0.05)';
      ctx.fillRect(padL, padT, plotW, plotH);
      ctx.fillStyle = '#b91c1c';
      ctx.font = 'bold 11px Segoe UI, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText('⚠️ Sin escalar: la distancia solo ve bytes_sent (eje X)', padL + plotW - 6, padT + 14);
    }

    const palette = ['#0ea5a4', '#7c3aed', '#f97316', '#eab308', '#2563eb', '#ec4899'];

    pts.forEach(function (p, i) {
      const cx = px(p.x);
      const cy = py(p.y);
      const lbl = labels[i];

      if (lbl === -1) {
        // Anomalía / Ruido DBSCAN: halo rojo + X
        ctx.fillStyle = 'rgba(239, 68, 68, 0.22)';
        ctx.beginPath(); ctx.arc(cx, cy, 9, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#dc2626';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(cx - 5, cy - 5); ctx.lineTo(cx + 5, cy + 5);
        ctx.moveTo(cx + 5, cy - 5); ctx.lineTo(cx - 5, cy + 5);
        ctx.stroke();
      } else {
        ctx.fillStyle = palette[lbl % palette.length];
        ctx.strokeStyle = '#18222f';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(cx, cy, p.isAnomaly ? 5.6 : 4.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    });

    // Dibujar centroides si es K-Means
    if (state.m3.algo === 'kmeans' && centroids.length) {
      // Calcular media/std para proyectar centroides Z a coordenadas visuales
      let mx = 0, my = 0;
      pts.forEach(function (p) { mx += p.x; my += p.y; });
      mx /= pts.length; my /= pts.length;
      let vx = 0, vy = 0;
      pts.forEach(function (p) {
        vx += (p.x - mx) * (p.x - mx);
        vy += (p.y - my) * (p.y - my);
      });
      const sx = Math.sqrt(vx / pts.length) || 1;
      const sy = Math.sqrt(vy / pts.length) || 1;

      centroids.forEach(function (c, idx) {
        const rawX = state.m3.scalerOn ? c[0] * sx + mx : c[0];
        const rawY = state.m3.scalerOn ? c[1] * sy + my : c[1];
        const cx = px(rawX);
        const cy = py(rawY);
        ctx.fillStyle = '#fde047';
        ctx.strokeStyle = '#18222f';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(cx, cy, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#18222f';
        ctx.font = 'bold 11px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('★', cx, cy + 4);
      });
    }
  }

  function renderM3ClusterDiagnosis() {
    const opts = [
      {
        id: 'wrong_noscale',
        text: 'El escalamiento no cambia los clusters; K-Means sin escalar ya detecta todas las anomalías Zero-Day.',
        correct: false,
        fb: '❌ Observa el Canvas con StandardScaler OFF vs. ON: sin escalar, bytes_sent aplasta a duration y colapsa los clusters (Silhouette bajo). Además, K-Means asigna los atípicos a un centroide en vez de aislarlos.'
      },
      {
        id: 'correct_scale_dbscan',
        text: 'Escalar con StandardScaler evita el colapso por magnitud (subiendo el Silhouette Score) y DBSCAN logra aislar las anomalías Zero-Day como ruido.',
        correct: true,
        fb: '✅ ¡Diagnóstico impecable! StandardScaler equilibra bytes_sent y duration, recuperando los 3 grupos reales, mientras DBSCAN marca automáticamente los eventos aislados como ruido/anomalía.'
      }
    ];

    const host = $('m3-cluster-diagnosis-choices');
    host.innerHTML = '';
    opts.forEach(function (o) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'choice-btn';
      if (state.m3.clusterDiagChoice === o.id) {
        btn.classList.add(o.correct ? 'selected-good' : 'selected-bad');
      }
      btn.textContent = o.text;
      btn.addEventListener('click', function () {
        if (!state.m3.triedScaledOn) {
          AudioFX.bad();
          setAssistant('¡Primero experimenta en vivo! Haz clic en el interruptor <strong>«Activar StandardScaler: ON»</strong> para ver cómo cambian los clusters.', 'thinking', 'thinking', 'Experimenta primero', 'alert');
          return;
        }
        state.m3.clusterDiagChoice = o.id;
        const fb = $('m3-cluster-diagnosis-feedback');
        fb.classList.remove('hidden', 'ok', 'warn');
        if (o.correct) {
          state.m3.clusterDiagnosisSolved = true;
          fb.classList.add('ok');
          fb.textContent = o.fb;
          AudioFX.good();
          updateKPIs({ recall: 6 });
          addLogEntry('m3_clustering', 'Misión 3 · No Supervisado', 'Clustering 2D Tráfico Red (160 pts)', 'Aplicar StandardScaler + DBSCAN para separar Web/SSH/Backup y aislar ruido Zero-Day', 'Salto de Silhouette Score al escalar + detección de anomalías por densidad', 'Validado');
        } else {
          fb.classList.add('warn');
          fb.textContent = o.fb;
          updateKPIs({ integrity: -5 });
          AudioFX.bad();
        }
        renderMission3();
      });
      host.appendChild(btn);
    });
  }

  function validateMission3() {
    if (!state.m3.modelValidated || !state.m3.thresholdLocked || !state.m3.biasSolved) {
      state.m3.activeTab = 'a';
      renderMission3();
      AudioFX.bad();
      setAssistant('Completa la <strong>Parte 3A</strong>: elige el modelo validado, confirma el umbral y audita el sesgo por canal (Chat vs. Correo).', 'thinking', 'thinking', 'Falta Parte 3A', 'alert');
      return;
    }
    if (!state.m3.clusterDiagnosisSolved) {
      state.m3.activeTab = 'b';
      renderMission3();
      AudioFX.bad();
      setAssistant('Completa la <strong>Parte 3B</strong>: enciende <code>StandardScaler: ON</code> en el Canvas, prueba DBSCAN y registra el diagnóstico.', 'thinking', 'thinking', 'Falta Parte 3B', 'alert');
      return;
    }

    state.completed.m3 = true;
    unlockBadge('b_bias');
    AudioFX.fanfare();
    emitBridgeEvent('MISSION_COMPLETE', { mission: 'm3' });
    showScreen('m4');
  }

  // ------------------------------------------------------------------------
  // 9. MISIÓN 4: GUARDIA MLOPS DE 4 MESES CONTRA DATA / CONCEPT DRIFT
  // ------------------------------------------------------------------------
  function renderMission4() {
    renderM4Policy();
    renderM4Timeline();

    const pill = $('m4-status-pill');
    pill.textContent = state.completed.m4 ? 'Misión Validada ✓' : 'En progreso';
    pill.className = 'status-pill ' + (state.completed.m4 ? 'done' : 'pending');
  }

  function renderM4Policy() {
    const host = $('m4-policy-cards');
    host.innerHTML = '';
    DATA.mission4.firewallPolicyOptions.forEach(function (opt) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'policy-card';
      if (state.m4.policyChoice === opt.id) {
        btn.classList.add(opt.correct ? 'selected-good' : 'selected-bad');
      }
      btn.innerHTML = `<strong>${opt.title}</strong><p>${opt.desc}</p>`;
      btn.addEventListener('click', function () {
        const firstTime = !state.m4.policyChoice;
        state.m4.policyChoice = opt.id;
        const fb = $('m4-policy-feedback');
        fb.classList.remove('hidden', 'ok', 'warn');
        if (opt.correct) {
          state.m4.policySolved = true;
          fb.classList.add('ok');
          fb.textContent = '✅ ' + opt.feedback;
          AudioFX.good();
          if (firstTime) updateKPIs(opt.kpiDelta);
          addLogEntry('m4_policy', 'Misión 4 · Scoring', 'Isolation Forest Logs Firewall', 'Política escalonada P1 (<15m), P2 Human-in-the-Loop (<4h), P3 Batch', 'Evita automatización ciega y bloqueo de usuarios legítimos', 'Validado');
        } else {
          fb.classList.add('warn');
          fb.textContent = '⚠️ ' + opt.feedback;
          updateKPIs(opt.kpiDelta);
          AudioFX.bad();
        }
        renderM4Policy();
      });
      host.appendChild(btn);
    });
  }

  function renderM4Timeline() {
    const idx = state.m4.currentMonthIdx;
    const m = DATA.mission4.months[idx];

    // Stepper
    const stepper = $('m4-month-stepper');
    stepper.innerHTML = '';
    DATA.mission4.months.forEach(function (item, i) {
      const sp = document.createElement('span');
      const isDone = !!state.m4.monthChoices[i];
      sp.className = 'month-step-pill' + (i === idx ? ' current' : isDone ? ' done' : '');
      sp.textContent = 'Mes ' + item.month + (isDone ? ' ✓' : '');
      stepper.appendChild(sp);
    });

    $('m4-month-badge').textContent = m.badge;
    $('m4-month-badge').className = 'mini-tag ' + m.badgeClass;
    $('m4-month-title').textContent = m.title;
    $('m4-month-briefing').textContent = m.briefing;

    // Ajuste dinámico en Mes 3 si en Mes 2 el estudiante ignoró el Data Drift
    const ignoredM2 = state.m4.monthChoices[1] === 'm2_ignore';
    const effRecall = idx === 2 && ignoredM2 ? m.recall - 14 : m.recall;
    const effPsi = idx === 2 && ignoredM2 ? +(m.psi + 0.09).toFixed(2) : m.psi;
    const effLat = idx === 2 && ignoredM2 ? m.p95Latency + 32 : m.p95Latency;

    $('m4-tel-words').textContent = m.wordsMean + ' palabras';
    $('m4-tel-latency').textContent = effLat + ' ms';
    $('m4-tel-psi').textContent = effPsi.toFixed(2) + (effPsi > 0.2 ? ' 🚨' : ' ✓');
    $('m4-tel-recall').textContent = effRecall + '%';
    $('m4-tel-alerts').textContent = m.alertsP1 + ' / ' + m.alertsP2 + ' / ' + m.alertsP3;

    renderM4DistSVG(m.refDist, m.curDist, effPsi);
    renderM4TrendSVG(idx, ignoredM2);

    const choicesHost = $('m4-month-choices');
    choicesHost.innerHTML = '';
    const chosenId = state.m4.monthChoices[idx];
    const fb = $('m4-month-feedback');
    const nextBtn = $('btn-m4-next-month');

    m.choices.forEach(function (ch) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'choice-btn';
      if (chosenId === ch.id) {
        btn.classList.add(ch.optimal ? 'selected-good' : 'selected-bad');
      }
      btn.innerHTML = `<span>${ch.label}</span><span class="mini-tag ${chosenId ? (ch.optimal ? 'tag-teal' : 'tag-red') : ''}">${chosenId ? ch.tag : 'Elegir'}</span>`;
      btn.disabled = !!chosenId;
      btn.addEventListener('click', function () {
        if (state.m4.monthChoices[idx]) return;
        state.m4.monthChoices[idx] = ch.id;
        updateKPIs(ch.kpiDelta);
        if (ch.optimal) {
          AudioFX.good();
          setAssistant('<strong>Mes ' + m.month + ' controlado:</strong> ' + ch.feedback, 'celebrate', 'happy', 'Guardia Exitosa', 'success');
        } else {
          AudioFX.alarm();
          setAssistant('<strong>Impacto en Mes ' + m.month + ':</strong> ' + ch.feedback, 'alert', 'drift', 'Alerta MLOps', 'alert');
        }
        addLogEntry(
          'm4_month_' + m.month,
          'Misión 4 · Mes ' + m.month,
          m.badge,
          ch.label,
          'Texto ' + m.wordsMean + ' pal · p95 ' + effLat + ' ms · PSI ' + effPsi.toFixed(2) + ' · Recall ' + effRecall + '%',
          ch.optimal ? 'Óptimo' : 'Con riesgo'
        );
        renderM4Timeline();
      });
      choicesHost.appendChild(btn);
    });

    if (chosenId) {
      const chosenObj = m.choices.find(function (c) { return c.id === chosenId; });
      fb.classList.remove('hidden', 'ok', 'warn');
      fb.classList.add(chosenObj.optimal ? 'ok' : 'warn');
      fb.textContent = (chosenObj.optimal ? '✅ ' : '⚠️ ') + chosenObj.feedback;
      if (idx < DATA.mission4.months.length - 1) {
        nextBtn.classList.remove('hidden');
      } else {
        nextBtn.classList.add('hidden');
      }
    } else {
      fb.classList.add('hidden');
      nextBtn.classList.add('hidden');
    }
  }

  function renderM4DistSVG(refDist, curDist, psi) {
    const W = 400, H = 170, padL = 28, padR = 14, padT = 22, padB = 26;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const slot = plotW / refDist.length;
    const maxV = 34;

    let bars = '';
    refDist.forEach(function (rv, i) {
      const cv = curDist[i];
      const rh = (rv / maxV) * plotH;
      const ch = (cv / maxV) * plotH;
      const x = padL + i * slot;
      bars += `<rect x="${(x + 4).toFixed(1)}" y="${(padT + plotH - rh).toFixed(1)}" width="${(slot * 0.42).toFixed(1)}" height="${rh.toFixed(1)}" rx="3" fill="#0ea5a4" stroke="#18222f" stroke-width="1.3"/>`;
      bars += `<rect x="${(x + slot * 0.48).toFixed(1)}" y="${(padT + plotH - ch).toFixed(1)}" width="${(slot * 0.42).toFixed(1)}" height="${ch.toFixed(1)}" rx="3" fill="${psi > 0.2 ? '#ef4444' : '#f97316'}" stroke="#18222f" stroke-width="1.3"/>`;
      bars += `<text x="${(x + slot / 2).toFixed(1)}" y="${H - 8}" text-anchor="middle" font-size="9" font-weight="700" fill="#475569">B${i + 1}</text>`;
    });

    $('m4-dist-svg').innerHTML = `
      <svg viewBox="0 0 ${W} ${H}">
        <rect x="28" y="4" width="10" height="10" fill="#0ea5a4" stroke="#18222f"/>
        <text x="43" y="13" font-size="9.5" font-weight="800" fill="#18222f">Referencia (Train)</text>
        <rect x="155" y="4" width="10" height="10" fill="${psi > 0.2 ? '#ef4444' : '#f97316'}" stroke="#18222f"/>
        <text x="170" y="13" font-size="9.5" font-weight="800" fill="#18222f">Producción Actual (PSI=${psi.toFixed(2)})</text>
        <line x1="${padL}" y1="${padT + plotH}" x2="${W - padR}" y2="${padT + plotH}" stroke="#18222f" stroke-width="1.8"/>
        ${bars}
      </svg>
    `;
  }

  function renderM4TrendSVG(currentIdx, ignoredM2) {
    const W = 380, H = 170, padL = 36, padR = 40, padT = 22, padB = 26;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const months = DATA.mission4.months.slice(0, currentIdx + 1);

    function sx(i) { return padL + (i / 3) * plotW; }
    function syPsi(v) { return padT + plotH - (Math.min(0.4, v) / 0.4) * plotH; }
    function syLat(v) { return padT + plotH - ((v - 120) / 180) * plotH; }

    const psiPts = [];
    const latPts = [];
    let dots = '';

    months.forEach(function (m, i) {
      const psi = i === 2 && ignoredM2 ? +(m.psi + 0.09).toFixed(2) : m.psi;
      const lat = i === 2 && ignoredM2 ? m.p95Latency + 32 : m.p95Latency;
      const x = sx(i);
      const yp = syPsi(psi);
      const yl = syLat(lat);
      psiPts.push(x.toFixed(1) + ',' + yp.toFixed(1));
      latPts.push(x.toFixed(1) + ',' + yl.toFixed(1));

      dots += `<circle cx="${x}" cy="${yp}" r="5" fill="${psi > 0.2 ? '#ef4444' : '#7c3aed'}" stroke="#18222f" stroke-width="1.8"/>`;
      dots += `<text x="${x}" y="${yp - 8}" text-anchor="middle" font-size="9" font-weight="900" fill="#5b21b6">${psi.toFixed(2)}</text>`;
      dots += `<circle cx="${x}" cy="${yl}" r="4.5" fill="#f97316" stroke="#18222f" stroke-width="1.6"/>`;
      dots += `<text x="${x}" y="${H - 8}" text-anchor="middle" font-size="9.5" font-weight="800" fill="#18222f">Mes ${m.month}</text>`;
    });

    const critY = syPsi(0.20);
    $('m4-trend-svg').innerHTML = `
      <svg viewBox="0 0 ${W} ${H}">
        <line x1="${padL}" y1="${critY}" x2="${W - padR}" y2="${critY}" stroke="#ef4444" stroke-width="2" stroke-dasharray="5,4"/>
        <text x="${W - padR - 4}" y="${critY - 5}" text-anchor="end" font-size="9" font-weight="900" fill="#dc2626">Umbral Crítico PSI = 0.20</text>
        <line x1="${padL}" y1="${padT + plotH}" x2="${W - padR}" y2="${padT + plotH}" stroke="#18222f" stroke-width="1.8"/>
        <polyline points="${psiPts.join(' ')}" fill="none" stroke="#7c3aed" stroke-width="2.8"/>
        <polyline points="${latPts.join(' ')}" fill="none" stroke="#f97316" stroke-width="2.4" stroke-dasharray="4,2"/>
        ${dots}
        <text x="${padL}" y="12" font-size="9" font-weight="900" fill="#7c3aed">● PSI</text>
        <text x="${padL + 46}" y="12" font-size="9" font-weight="900" fill="#ea580c">● Latencia p95 (ms)</text>
      </svg>
    `;
  }

  function validateMission4() {
    if (!state.m4.policySolved) {
      AudioFX.bad();
      setAssistant('Primero configura correctamente la <strong>Política Escalonada P1/P2/P3 + Human-in-the-Loop</strong> en logs de Firewall.', 'thinking', 'thinking', 'Falta Política P1/P2/P3', 'alert');
      return;
    }
    const monthsDone = Object.keys(state.m4.monthChoices).length;
    if (monthsDone < 4) {
      AudioFX.bad();
      setAssistant('Completa las decisiones de los <strong>4 meses de guardia MLOps</strong> (te faltan ' + (4 - monthsDone) + ' mes/meses).', 'thinking', 'drift', 'Guardia en curso', 'alert');
      return;
    }

    state.completed.m4 = true;
    unlockBadge('b_drift');
    AudioFX.fanfare();
    emitBridgeEvent('MISSION_COMPLETE', { mission: 'm4' });
    emitBridgeEvent('LAB_COMPLETE', getScoreSummary());
    showScreen('report');
    launchConfetti();
  }

  // ------------------------------------------------------------------------
  // 10. REPORTE FINAL, RADAR SVG, CONFETI Y BITÁCORA IMPRIMIBLE
  // ------------------------------------------------------------------------
  function renderIntroBadges() {
    const host = $('intro-badges-preview');
    if (!host) return;
    host.innerHTML = '';
    DATA.badges.forEach(function (b) {
      const unlocked = !!state.badges[b.id];
      const chip = document.createElement('div');
      chip.className = 'badge-chip' + (unlocked ? ' unlocked' : '');
      chip.innerHTML = `<span>${b.icon}</span><span>${b.name}</span><small>(${unlocked ? 'Desbloqueada' : b.mission})</small>`;
      host.appendChild(chip);
    });
  }

  function renderReport() {
    const summary = getScoreSummary();
    $('rep-student-name').textContent = state.studentName.trim() || 'Científico/a de Datos FET';
    $('rep-date').textContent = new Date().toLocaleDateString('es-CO', { year: 'numeric', month: 'long', day: 'numeric' });
    $('rep-score').textContent = summary.score + ' / 100';
    $('rep-rank').textContent = summary.rank;

    $('rep-kpi-integrity').textContent = state.kpis.integrity + '%';
    $('rep-kpi-recall').textContent = state.kpis.recall + '%';
    $('rep-kpi-health').textContent = state.kpis.health + '%';
    $('rep-kpi-budget').textContent = '$' + state.kpis.budget.toLocaleString('es-CO');

    // Radar 4 ejes
    const scores = [
      state.completed.m1 ? 95 : (state.m1.denomSolved || state.m1.verdictSolved ? 55 : 20),
      state.completed.m2 ? 95 : (state.m2.pipelineSolved ? 65 : 20),
      state.completed.m3 ? 95 : (state.m3.thresholdLocked || state.m3.clusterDiagnosisSolved ? 55 : 20),
      state.completed.m4 ? 95 : (Object.keys(state.m4.monthChoices).length * 20 + 15)
    ];
    renderReportRadar(scores);

    // Insignias
    const bg = $('rep-badges-grid');
    bg.innerHTML = '';
    DATA.badges.forEach(function (b) {
      const unlocked = !!state.badges[b.id];
      const el = document.createElement('div');
      el.className = 'badge-rep-card' + (unlocked ? ' unlocked' : '');
      el.innerHTML = `<strong>${b.icon} ${b.name} ${unlocked ? '✓' : '🔒'}</strong><p>${b.desc}</p>`;
      bg.appendChild(el);
    });

    // Tabla de Bitácora
    const tbody = $('rep-logbook-body');
    tbody.innerHTML = '';
    if (!state.logbook.length) {
      tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;color:#64748b;">Aún no has registrado decisiones técnicas en las misiones. Completa las misiones para poblar tu bitácora trazable.</td></tr>';
    } else {
      state.logbook.forEach(function (row) {
        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td><strong>${row.mission}</strong></td>
          <td>${row.caseName}</td>
          <td>${row.decision}</td>
          <td>${row.finding}</td>
          <td><span class="mini-tag ${row.status === 'Con riesgo' ? 'tag-red' : 'tag-teal'}">${row.status}</span></td>
        `;
        tbody.appendChild(tr);
      });
    }
  }

  function renderReportRadar(vals) {
    const cx = 160, cy = 115, R = 76;
    const labels = ['EDA & Extremos (M1)', 'Anti-Fuga & Prob (M2)', 'Umbral & Clustering (M3)', 'MLOps & Drift (M4)'];
    const angles = [-Math.PI / 2, 0, Math.PI / 2, Math.PI];

    let rings = '';
    [0.25, 0.5, 0.75, 1].forEach(function (f) {
      const pts = angles.map(function (a) {
        return (cx + Math.cos(a) * R * f).toFixed(1) + ',' + (cy + Math.sin(a) * R * f).toFixed(1);
      }).join(' ');
      rings += `<polygon points="${pts}" fill="none" stroke="#cbd5e1" stroke-width="1.4"/>`;
    });

    const dataPts = angles.map(function (a, i) {
      const r = (vals[i] / 100) * R;
      return (cx + Math.cos(a) * r).toFixed(1) + ',' + (cy + Math.sin(a) * r).toFixed(1);
    }).join(' ');

    $('rep-radar-svg').innerHTML = `
      <svg viewBox="0 0 320 230">
        ${rings}
        <line x1="${cx}" y1="${cy - R}" x2="${cx}" y2="${cy + R}" stroke="#94a3b8" stroke-width="1.3"/>
        <line x1="${cx - R}" y1="${cy}" x2="${cx + R}" y2="${cy}" stroke="#94a3b8" stroke-width="1.3"/>
        <polygon points="${dataPts}" fill="rgba(14, 165, 164, 0.35)" stroke="#0f766e" stroke-width="3"/>
        <text x="${cx}" y="22" text-anchor="middle" font-size="10.5" font-weight="900" fill="#18222f">${labels[0]}</text>
        <text x="${cx + R + 8}" y="${cy + 4}" text-anchor="start" font-size="10" font-weight="900" fill="#18222f">M2 Anti-Fuga</text>
        <text x="${cx}" y="214" text-anchor="middle" font-size="10.5" font-weight="900" fill="#18222f">${labels[2]}</text>
        <text x="${cx - R - 8}" y="${cy + 4}" text-anchor="end" font-size="10" font-weight="900" fill="#18222f">M4 Drift</text>
      </svg>
    `;
  }

  function launchConfetti() {
    const canvas = $('confetti-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const colors = ['#0ea5a4', '#f97316', '#7c3aed', '#eab308', '#16a34a', '#ef4444'];
    const pieces = [];
    for (let i = 0; i < 110; i++) {
      pieces.push({
        x: Math.random() * canvas.width,
        y: -20 - Math.random() * 240,
        w: 7 + Math.random() * 7,
        h: 5 + Math.random() * 6,
        vx: (Math.random() - 0.5) * 4,
        vy: 2.5 + Math.random() * 4.5,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.2,
        color: colors[i % colors.length]
      });
    }

    let frames = 0;
    function tick() {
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
      frames++;
      if (frames < 190) requestAnimationFrame(tick);
      else ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    requestAnimationFrame(tick);
  }

  // ------------------------------------------------------------------------
  // 11. EVENTOS Y ARRANQUE DEL LABORATORIO
  // ------------------------------------------------------------------------
  function resetAll() {
    if (!window.confirm('¿Reiniciar todo el progreso de ML Pipeline Lab y empezar una nueva simulación?')) return;
    localStorage.removeItem(STORAGE_KEY);
    state = defaultState();
    hadSavedSession = false;
    $('resume-banner').classList.add('hidden');
    $('input-student-name').value = '';
    updateKPIs();
    emitBridgeEvent('RESET', {});
    showScreen('intro');
  }

  function bindEvents() {
    // HUD Controls
    $('btn-sound').addEventListener('click', function () {
      state.soundEnabled = !state.soundEnabled;
      $('btn-sound').textContent = state.soundEnabled ? '🔊' : '🔇';
      saveState();
      if (state.soundEnabled) AudioFX.click();
    });

    $('btn-fullscreen').addEventListener('click', function () {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(function () {});
      } else {
        document.exitFullscreen().catch(function () {});
      }
    });

    $('btn-print-hud').addEventListener('click', function () {
      AudioFX.click();
      showScreen('report');
    });

    $('btn-reset').addEventListener('click', resetAll);

    // Nav Pills
    document.querySelectorAll('.nav-pill').forEach(function (btn) {
      btn.addEventListener('click', function () {
        AudioFX.click();
        showScreen(btn.dataset.screen);
      });
    });

    // Intro Setup
    $('input-student-name').addEventListener('input', function (e) {
      state.studentName = e.target.value;
      saveState();
    });

    document.querySelectorAll('.mode-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.mode = btn.dataset.mode;
        document.querySelectorAll('.mode-btn').forEach(function (b) {
          b.classList.toggle('active', b === btn);
        });
        AudioFX.click();
        updateNavPills();
        saveState();
      });
    });

    $('btn-start-lab').addEventListener('click', function () {
      state.studentName = $('input-student-name').value.trim();
      saveState();
      AudioFX.good();
      showScreen('m1');
    });

    $('btn-resume').addEventListener('click', function () {
      AudioFX.click();
      showScreen(state.currentScreen === 'intro' ? 'm1' : state.currentScreen);
    });

    $('btn-new-run').addEventListener('click', resetAll);

    document.querySelectorAll('.cycle-card').forEach(function (card) {
      card.addEventListener('click', function () {
        const dest = card.dataset.jump;
        if (isMissionUnlocked(dest)) {
          AudioFX.click();
          showScreen(dest);
        } else {
          state.mode = 'free';
          document.querySelectorAll('.mode-btn').forEach(function (b) {
            b.classList.toggle('active', b.dataset.mode === 'free');
          });
          AudioFX.click();
          showScreen(dest);
        }
      });
    });

    // Misión 1 Events
    $('btn-m1-clase').addEventListener('click', function () {
      state.m1.variant = 'clase';
      state.m1.denomChoice = null;
      AudioFX.click();
      renderMission1();
    });
    $('btn-m1-taller').addEventListener('click', function () {
      state.m1.variant = 'taller';
      state.m1.denomChoice = null;
      AudioFX.click();
      renderMission1();
    });
    $('btn-m1-keep-extreme').addEventListener('click', function () {
      state.m1.dropExtreme = false;
      AudioFX.good();
      setAssistant('¡Bien! Al conservar el pico extremo, la ventana crítica sigue visible sobre la cerca de Tukey.', 'happy', 'happy', 'Extremo Visible', 'success');
      renderMission1();
    });
    $('btn-m1-drop-extreme').addEventListener('click', function () {
      state.m1.dropExtreme = true;
      AudioFX.alarm();
      setAssistant('¡ALERTA! Mira cómo cayó la media artificialmente al borrar el extremo... ¡pero ahora el SOC está CIEGO ante un posible ataque real!', 'alert', 'alert', 'Riesgo de Ceguera', 'alert');
      renderMission1();
    });
    $('btn-m1-view-counts').addEventListener('click', function () {
      state.m1.denomView = 'counts';
      AudioFX.click();
      renderMission1();
    });
    $('btn-m1-view-rates').addEventListener('click', function () {
      state.m1.denomView = 'rates';
      AudioFX.good();
      renderMission1();
    });
    $('btn-m1-complete').addEventListener('click', validateMission1);

    // Misión 2 Events
    $('btn-m2-split-random').addEventListener('click', function () {
      state.m2.splitStrategy = 'random';
      AudioFX.click();
      renderMission2();
    });
    $('btn-m2-split-group').addEventListener('click', function () {
      state.m2.splitStrategy = 'group';
      AudioFX.click();
      renderMission2();
    });
    $('btn-m2-scale-all').addEventListener('click', function () {
      state.m2.scaleMode = 'all';
      AudioFX.click();
      renderMission2();
    });
    $('btn-m2-scale-train').addEventListener('click', function () {
      state.m2.scaleMode = 'train';
      AudioFX.click();
      renderMission2();
    });
    $('btn-m2-shuffle').addEventListener('click', function () {
      state.m2.order = ['train_model', 'fit_scaler', 'split_data', 'transform_test', 'hash_dedup'];
      state.m2.pipelineRan = false;
      AudioFX.click();
      renderM2PipelineList();
    });
    $('btn-m2-run').addEventListener('click', runSpambasePipeline);
    $('m2-bin-p').addEventListener('input', function (e) {
      state.m2.binP = parseFloat(e.target.value);
      renderM2Binomial();
      saveState();
    });
    $('m2-bin-n').addEventListener('input', function (e) {
      state.m2.binN = parseInt(e.target.value, 10);
      renderM2Binomial();
      saveState();
    });
    $('btn-m2-bin-reset').addEventListener('click', function () {
      state.m2.binP = 0.394;
      state.m2.binN = 10;
      AudioFX.click();
      renderM2Binomial();
      saveState();
    });
    $('btn-m2-check-assumptions').addEventListener('click', checkM2Assumptions);
    $('btn-m2-complete').addEventListener('click', validateMission2);

    // Misión 3 Events
    $('btn-m3-tab-a').addEventListener('click', function () {
      state.m3.activeTab = 'a';
      AudioFX.click();
      renderMission3();
    });
    $('btn-m3-tab-b').addEventListener('click', function () {
      state.m3.activeTab = 'b';
      AudioFX.click();
      renderMission3();
    });
    $('btn-m3-cost-soc').addEventListener('click', function () {
      state.m3.costMode = 'soc';
      AudioFX.click();
      renderM3Threshold();
    });
    $('btn-m3-cost-ransom').addEventListener('click', function () {
      state.m3.costMode = 'ransom';
      AudioFX.click();
      renderM3Threshold();
    });
    $('m3-threshold-slider').addEventListener('input', function (e) {
      state.m3.threshold = parseFloat(e.target.value);
      renderM3Threshold();
      saveState();
    });
    document.querySelectorAll('.m3-preset-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.m3.threshold = parseFloat(btn.dataset.th);
        AudioFX.click();
        renderM3Threshold();
        saveState();
      });
    });
    $('btn-m3-lock-threshold').addEventListener('click', lockM3Threshold);
    $('btn-m3-audit-channel').addEventListener('click', function () {
      state.m3.channelAudited = true;
      $('m3-channel-audit-box').classList.remove('hidden');
      AudioFX.good();
      setAssistant('¡Mira esa brecha oculta! En umbral 0.50 el canal <strong>Chat</strong> logra 75% de precisión, pero <strong>Correo</strong> cae al 50%.', 'thinking', 'thinking', 'Sesgo Revelado', 'alert');
      renderM3Threshold();
      saveState();
    });

    // Misión 3B Clustering Events
    $('btn-m3-scaler-toggle').addEventListener('click', function () {
      state.m3.scalerOn = !state.m3.scalerOn;
      if (state.m3.scalerOn) {
        state.m3.triedScaledOn = true;
        AudioFX.good();
        setAssistant('✨ <strong>¡StandardScaler ACTIVADO!</strong> Ahora <code>bytes_sent</code> y <code>duration</code> pesan igual: mira cómo se separan los 3 grupos reales y sube el Silhouette Score.', 'celebrate', 'happy', 'Escalado Activo', 'success');
      } else {
        AudioFX.bad();
        setAssistant('⚠️ Sin escalar, <code>bytes_sent</code> (millones) destruye el eje <code>duration</code> (segundos).', 'alert', 'alert', 'Colapso Escala', 'alert');
      }
      renderM3ClusteringUI();
      saveState();
    });
    $('btn-m3-algo-kmeans').addEventListener('click', function () {
      state.m3.algo = 'kmeans';
      AudioFX.click();
      renderM3ClusteringUI();
      saveState();
    });
    $('btn-m3-algo-dbscan').addEventListener('click', function () {
      state.m3.algo = 'dbscan';
      if (state.m3.scalerOn) state.m3.triedDbscanScaled = true;
      AudioFX.click();
      renderM3ClusteringUI();
      saveState();
    });
    $('m3-cluster-param').addEventListener('input', function (e) {
      if (state.m3.algo === 'kmeans') {
        state.m3.k = parseInt(e.target.value, 10);
      } else {
        state.m3.eps = parseFloat(e.target.value);
      }
      renderM3ClusteringUI();
      saveState();
    });
    $('btn-m3-complete').addEventListener('click', validateMission3);

    // Misión 4 Events
    $('btn-m4-next-month').addEventListener('click', function () {
      if (state.m4.currentMonthIdx < DATA.mission4.months.length - 1) {
        state.m4.currentMonthIdx++;
        AudioFX.click();
        renderM4Timeline();
        saveState();
      }
    });
    $('btn-m4-complete').addEventListener('click', validateMission4);

    // Report Events
    $('btn-rep-print').addEventListener('click', function () {
      AudioFX.click();
      window.print();
    });
    $('btn-rep-back').addEventListener('click', function () {
      AudioFX.click();
      showScreen('intro');
    });
    $('btn-rep-restart').addEventListener('click', resetAll);
  }

  function init() {
    loadState();
    $('intro-ada-art').innerHTML = DATA.getAdaSVG('happy');
    $('intro-bot-art').innerHTML = DATA.getBotSVG('happy');
    $('btn-sound').textContent = state.soundEnabled ? '🔊' : '🔇';
    $('input-student-name').value = state.studentName || '';

    document.querySelectorAll('.mode-btn').forEach(function (b) {
      b.classList.toggle('active', b.dataset.mode === state.mode);
    });

    if (hadSavedSession && (state.logbook.length > 0 || state.studentName)) {
      const sum = getScoreSummary();
      $('resume-summary').textContent =
        (state.studentName ? state.studentName + ' · ' : '') +
        sum.missionsCompleted + '/4 misiones completadas · Puntaje actual: ' + sum.score + '/100.';
      $('resume-banner').classList.remove('hidden');
    }

    updateKPIs();
    renderIntroBadges();
    bindEvents();
    showScreen('intro');
  }

  document.addEventListener('DOMContentLoaded', init);
})();
