/* ==========================================================================
   ML PIPELINE LAB — Banco de Datos Curricular y Personajes SVG (Módulo 4 FET)
   Docente: Jhon Gerardo Vera Feria · Especialización en Ciberseguridad
   100% Autocontenido (sin fetch ni ES modules)
   ========================================================================== */

window.ML_LAB_DATA = (function () {
  'use strict';

  // PRNG determinista (Mulberry32, semilla 42 — alineado a random_state=42)
  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Distribución normal aproximada (Box-Muller) con PRNG determinista
  function randn(rng) {
    let u = 0, v = 0;
    while (u === 0) u = rng();
    while (v === 0) v = rng();
    return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
  }

  // ------------------------------------------------------------------------
  // 1. PERSONAJES CARICATURESCOS SVG (Dra. Ada Datos + Mini-Bot ML)
  // ------------------------------------------------------------------------
  function getAdaSVG(mood) {
    const m = mood || 'happy';
    const mouth =
      m === 'celebrate'
        ? '<path d="M40 62 Q50 73 60 62 Z" fill="#f97316" stroke="#18222f" stroke-width="2.2"/>'
        : m === 'alert'
        ? '<ellipse cx="50" cy="65" rx="5" ry="6" fill="#ef4444" stroke="#18222f" stroke-width="2.2"/>'
        : m === 'thinking'
        ? '<path d="M43 65 Q50 62 57 65" fill="none" stroke="#18222f" stroke-width="2.5" stroke-linecap="round"/>'
        : '<path d="M41 62 Q50 70 59 62" fill="none" stroke="#18222f" stroke-width="2.5" stroke-linecap="round"/>';

    const browLeft =
      m === 'alert'
        ? '<path d="M31 41 L42 44" stroke="#18222f" stroke-width="2.6" stroke-linecap="round"/>'
        : m === 'thinking'
        ? '<path d="M31 42 Q37 38 43 41" fill="none" stroke="#18222f" stroke-width="2.4" stroke-linecap="round"/>'
        : '<path d="M32 41 Q37 38 42 41" fill="none" stroke="#18222f" stroke-width="2.4" stroke-linecap="round"/>';

    const browRight =
      m === 'alert'
        ? '<path d="M69 41 L58 44" stroke="#18222f" stroke-width="2.6" stroke-linecap="round"/>'
        : m === 'thinking'
        ? '<path d="M57 40 Q63 36 69 40" fill="none" stroke="#18222f" stroke-width="2.4" stroke-linecap="round"/>'
        : '<path d="M58 41 Q63 38 68 41" fill="none" stroke="#18222f" stroke-width="2.4" stroke-linecap="round"/>';

    const sparkle =
      m === 'celebrate'
        ? '<polygon points="15,18 18,24 24,25 19,29 20,35 15,32 10,35 11,29 6,25 12,24" fill="#eab308" stroke="#18222f" stroke-width="1.6"/>' +
          '<polygon points="85,16 87,20 92,21 88,24 89,29 85,26 81,29 82,24 78,21 83,20" fill="#0ea5a4" stroke="#18222f" stroke-width="1.5"/>'
        : m === 'alert'
        ? '<circle cx="84" cy="22" r="10" fill="#ef4444" stroke="#18222f" stroke-width="2"/><text x="84" y="27" text-anchor="middle" fill="#fff" font-size="14" font-weight="900">!</text>'
        : '';

    return `
      <svg viewBox="0 0 100 106" class="char-svg" aria-label="Dra. Ada Datos">
        ${sparkle}
        <!-- Cabello trasero / Moño científico con lápiz -->
        <circle cx="50" cy="18" r="14" fill="#2d1e3e" stroke="#18222f" stroke-width="2.5"/>
        <line x1="60" y1="8" x2="77" y2="23" stroke="#eab308" stroke-width="4" stroke-linecap="round"/>
        <line x1="60" y1="8" x2="77" y2="23" stroke="#18222f" stroke-width="1.4" stroke-linecap="round"/>
        <circle cx="78" cy="24" r="2.6" fill="#f97316" stroke="#18222f" stroke-width="1.4"/>
        <!-- Bata de laboratorio -->
        <path d="M18 104 C18 82 32 76 50 76 C68 76 82 82 82 104 Z" fill="#ffffff" stroke="#18222f" stroke-width="2.5"/>
        <!-- Camisa turquesa y solapas -->
        <polygon points="41,77 59,77 50,98" fill="#0ea5a4" stroke="#18222f" stroke-width="2"/>
        <path d="M35 79 L46 94 L39 98 L28 84 Z" fill="#e2f7f6" stroke="#18222f" stroke-width="2"/>
        <path d="M65 79 L54 94 L61 98 L72 84 Z" fill="#e2f7f6" stroke="#18222f" stroke-width="2"/>
        <!-- Insignia bolsillo -->
        <rect x="61" y="90" width="12" height="8" rx="2" fill="#7c3aed" stroke="#18222f" stroke-width="1.8"/>
        <line x1="64" y1="94" x2="70" y2="94" stroke="#fff" stroke-width="1.8"/>
        <!-- Cuello -->
        <rect x="44" y="69" width="12" height="10" rx="4" fill="#f7c8a0" stroke="#18222f" stroke-width="2.2"/>
        <!-- Cabeza -->
        <circle cx="50" cy="50" r="24" fill="#f7c8a0" stroke="#18222f" stroke-width="2.5"/>
        <!-- Flequillo -->
        <path d="M26 47 C26 28 40 22 54 24 C67 25 74 34 74 47 C68 38 58 34 48 35 C38 36 32 40 26 47 Z" fill="#2d1e3e" stroke="#18222f" stroke-width="2.4"/>
        <!-- Orejas -->
        <circle cx="25" cy="52" r="4.5" fill="#f7c8a0" stroke="#18222f" stroke-width="2.2"/>
        <circle cx="75" cy="52" r="4.5" fill="#f7c8a0" stroke="#18222f" stroke-width="2.2"/>
        <!-- Mejillas -->
        <ellipse cx="34" cy="59" rx="4.2" ry="2.4" fill="#fb7185" opacity="0.45"/>
        <ellipse cx="66" cy="59" rx="4.2" ry="2.4" fill="#fb7185" opacity="0.45"/>
        <!-- Cejas -->
        ${browLeft}
        ${browRight}
        <!-- Gafas científicas -->
        <circle cx="38" cy="50" r="9.5" fill="#e0f2fe" fill-opacity="0.55" stroke="#18222f" stroke-width="2.5"/>
        <circle cx="62" cy="50" r="9.5" fill="#e0f2fe" fill-opacity="0.55" stroke="#18222f" stroke-width="2.5"/>
        <line x1="47.5" y1="50" x2="52.5" y2="50" stroke="#18222f" stroke-width="2.6"/>
        <line x1="25" y1="49" x2="28.5" y2="50" stroke="#18222f" stroke-width="2.4"/>
        <line x1="71.5" y1="50" x2="75" y2="49" stroke="#18222f" stroke-width="2.4"/>
        <!-- Ojos -->
        <circle cx="38" cy="50" r="3" fill="#18222f"/>
        <circle cx="62" cy="50" r="3" fill="#18222f"/>
        <circle cx="39.2" cy="48.8" r="1.1" fill="#ffffff"/>
        <circle cx="63.2" cy="48.8" r="1.1" fill="#ffffff"/>
        <!-- Boca -->
        ${mouth}
      </svg>
    `;
  }

  function getBotSVG(mood) {
    const m = mood || 'happy';
    const antennaColor =
      m === 'leakage' || m === 'alert'
        ? '#ef4444'
        : m === 'drift'
        ? '#f97316'
        : m === 'thinking'
        ? '#eab308'
        : '#0ea5a4';

    const screenColor =
      m === 'leakage' || m === 'alert'
        ? '#450a0a'
        : m === 'drift'
        ? '#431407'
        : '#0f172a';

    const faceContent =
      m === 'leakage' || m === 'alert'
        ? '<text x="37" y="55" fill="#f87171" font-size="14" font-weight="900">X</text>' +
          '<text x="55" y="55" fill="#f87171" font-size="14" font-weight="900">X</text>' +
          '<path d="M36 63 L42 60 L48 63 L54 60 L60 63" fill="none" stroke="#f87171" stroke-width="2.4" stroke-linecap="round"/>'
        : m === 'drift'
        ? '<circle cx="39" cy="51" r="4" fill="#fb923c"/><circle cx="61" cy="51" r="4" fill="#fb923c"/>' +
          '<path d="M36 62 Q43 57 50 62 T64 62" fill="none" stroke="#facc15" stroke-width="2.5" stroke-linecap="round"/>'
        : m === 'thinking'
        ? '<circle cx="39" cy="51" r="3.5" fill="#facc15"/><circle cx="61" cy="51" r="3.5" fill="#facc15"/>' +
          '<text x="50" y="64" text-anchor="middle" fill="#facc15" font-size="11" font-weight="900">? ? ?</text>'
        : m === 'celebrate'
        ? '<path d="M34 52 L39 46 L44 52" fill="none" stroke="#34d399" stroke-width="3" stroke-linecap="round"/>' +
          '<path d="M56 52 L61 46 L66 52" fill="none" stroke="#34d399" stroke-width="3" stroke-linecap="round"/>' +
          '<path d="M39 59 Q50 68 61 59" fill="none" stroke="#34d399" stroke-width="2.8" stroke-linecap="round"/>'
        : '<circle cx="39" cy="51" r="4" fill="#2dd4bf"/><circle cx="61" cy="51" r="4" fill="#2dd4bf"/>' +
          '<path d="M40 60 Q50 66 60 60" fill="none" stroke="#2dd4bf" stroke-width="2.6" stroke-linecap="round"/>';

    const alarmWaves =
      m === 'leakage' || m === 'alert' || m === 'drift'
        ? `<path d="M28 14 Q21 20 28 26" fill="none" stroke="${antennaColor}" stroke-width="2.5" stroke-linecap="round"/>
           <path d="M72 14 Q79 20 72 26" fill="none" stroke="${antennaColor}" stroke-width="2.5" stroke-linecap="round"/>`
        : '';

    return `
      <svg viewBox="0 0 100 106" class="char-svg bot-svg" aria-label="Mini-Bot ML">
        ${alarmWaves}
        <!-- Antena -->
        <line x1="50" y1="20" x2="50" y2="33" stroke="#18222f" stroke-width="3.2"/>
        <circle cx="50" cy="15" r="7" fill="${antennaColor}" stroke="#18222f" stroke-width="2.4"/>
        <circle cx="48" cy="13" r="2" fill="#ffffff" opacity="0.8"/>
        <!-- Cuerpo base -->
        <rect x="27" y="75" width="46" height="26" rx="8" fill="#7c3aed" stroke="#18222f" stroke-width="2.5"/>
        <!-- Panel pecho -->
        <rect x="35" y="81" width="30" height="14" rx="4" fill="#ffffff" stroke="#18222f" stroke-width="2"/>
        <text x="50" y="92" text-anchor="middle" fill="#18222f" font-size="9.5" font-weight="900" font-family="monospace">ML-04</text>
        <!-- Brazos -->
        <path d="M27 83 C16 83 14 73 19 69" fill="none" stroke="#18222f" stroke-width="3.5" stroke-linecap="round"/>
        <path d="M73 83 C84 83 86 73 81 69" fill="none" stroke="#18222f" stroke-width="3.5" stroke-linecap="round"/>
        <!-- Cabeza monitor -->
        <rect x="20" y="33" width="60" height="42" rx="12" fill="#e2e8f0" stroke="#18222f" stroke-width="2.6"/>
        <!-- Orejas laterales -->
        <rect x="13" y="46" width="7" height="16" rx="3" fill="#f97316" stroke="#18222f" stroke-width="2.2"/>
        <rect x="80" y="46" width="7" height="16" rx="3" fill="#f97316" stroke="#18222f" stroke-width="2.2"/>
        <!-- Pantalla rostro -->
        <rect x="27" y="40" width="46" height="28" rx="7" fill="${screenColor}" stroke="#18222f" stroke-width="2.2"/>
        ${faceContent}
      </svg>
    `;
  }

  // ------------------------------------------------------------------------
  // 2. MISIÓN 1: CASO VPN (12 VENTANAS) + FALACIA DENOMINADOR + CEROS/NULOS
  // ------------------------------------------------------------------------
  const mission1 = {
    datasets: {
      clase: {
        id: 'clase',
        label: 'Turno Clase (07:00–08:00 · Pico 23 fallos)',
        subtitle: 'Bitácora VPN · 12 ventanas de 5 min · 40 intentos/ventana (480 totales)',
        windows: [
          { time: '07:00', fails: 2, attempts: 40, latency: 82 },
          { time: '07:05', fails: 3, attempts: 40, latency: 85 },
          { time: '07:10', fails: 3, attempts: 40, latency: 84 },
          { time: '07:15', fails: 4, attempts: 40, latency: 88 },
          { time: '07:20', fails: 4, attempts: 40, latency: 90 },
          { time: '07:25', fails: 4, attempts: 40, latency: 89 },
          { time: '07:30', fails: 5, attempts: 40, latency: 92 },
          { time: '07:35', fails: 5, attempts: 40, latency: 94 },
          { time: '07:40', fails: 6, attempts: 40, latency: 96 },
          { time: '07:45', fails: 6, attempts: 40, latency: 98 },
          { time: '07:50', fails: 7, attempts: 40, latency: 102 },
          { time: '07:55', fails: 23, attempts: 40, latency: 195, isExtreme: true }
        ],
        denominatorItems: [
          { id: 'A', name: 'Servicio A (Portal)', fails: 2000, attempts: 20000, desc: '2,000 fallos en 20,000 intentos' },
          { id: 'B', name: 'Servicio B (VPN Admin)', fails: 100, attempts: 200, desc: '100 fallos en 200 intentos' }
        ],
        correctDenomId: 'B',
        extremeNote: 'Ventana 07:55: 23 fallos / 40 intentos = 57.5% · Latencia mediana 195 ms (cerca superior Tukey = 9.75).'
      },
      taller: {
        id: 'taller',
        label: 'Turno Taller (08:30–09:30 · Pico 18 fallos)',
        subtitle: 'Bitácora VPN Taller · 12 ventanas de 5 min · 420 intentos (pico 18/50 a las 09:25)',
        windows: [
          { time: '08:30', fails: 1, attempts: 30, latency: 78 },
          { time: '08:35', fails: 2, attempts: 32, latency: 81 },
          { time: '08:40', fails: 2, attempts: 34, latency: 82 },
          { time: '08:45', fails: 3, attempts: 34, latency: 84 },
          { time: '08:50', fails: 3, attempts: 35, latency: 86 },
          { time: '08:55', fails: 4, attempts: 35, latency: 88 },
          { time: '09:00', fails: 4, attempts: 35, latency: 90 },
          { time: '09:05', fails: 4, attempts: 35, latency: 91 },
          { time: '09:10', fails: 5, attempts: 35, latency: 93 },
          { time: '09:15', fails: 6, attempts: 35, latency: 95 },
          { time: '09:20', fails: 8, attempts: 30, latency: 104 },
          { time: '09:25', fails: 18, attempts: 50, latency: 180, isExtreme: true }
        ],
        denominatorItems: [
          { id: 'A', name: 'IP 203.0.113.10', fails: 16, attempts: 200, desc: '16 fallos en 200 intentos' },
          { id: 'B', name: 'IP 203.0.113.20', fails: 36, attempts: 120, desc: '36 fallos en 120 intentos' },
          { id: 'C', name: 'IP 198.51.100.7', fails: 8, attempts: 100, desc: '8 fallos en 100 intentos' }
        ],
        correctDenomId: 'B',
        extremeNote: 'Ventana 09:25: 18 fallos / 50 intentos = 36.0% · Latencia mediana 180 ms.'
      }
    },
    qualityCards: [
      {
        id: 'q_ric0',
        title: 'Caso 1 · Columna word_freq_free (Spambase)',
        badge: 'RIC = 0 · 72% ceros',
        prompt: 'En correos legítimos (no-spam), la mediana es 0 y el Rango Intercuartílico es RIC = 0. ¿Qué haces con los ceros y con la regla 1.5×RIC?',
        options: [
          {
            id: 'wrong_impute',
            label: 'Imputar los ceros por la media y borrar todo valor > Q3 + 1.5×RIC',
            correct: false,
            feedback: '¡Error crítico! Esos ceros son LEGÍTIMOS (ausencia de la palabra "free"). Además, cuando RIC=0, la cerca Q3+1.5×RIC marca casi cualquier valor positivo como atípico y borra la señal de spam.'
          },
          {
            id: 'correct_keep',
            label: 'Conservar los ceros legítimos y NO filtrar con 1.5×RIC cuando RIC=0',
            correct: true,
            feedback: '¡Exacto! Un 0.00 en frecuencia léxica es información real, no un dato faltante. Ante RIC=0 la regla de Tukey colapsa; se conserva y documenta en la bitácora.'
          }
        ]
      },
      {
        id: 'q_null',
        title: 'Caso 2 · Recolector VPN caído 5 minutos',
        badge: 'Celda vacía (NaN)',
        prompt: 'Entre las 07:35 y 07:40 el agente de logs se reinició y dejó el conteo de fallos vacío (NaN). ¿Cómo debe tratarse?',
        options: [
          {
            id: 'wrong_zero',
            label: 'Reemplazar NaN por 0 para mantener las 12 ventanas completas',
            correct: false,
            feedback: '¡Trampa de cobertura! Ausencia de medición (cobertura desconocida / MNAR) NO significa 0 fallos; inventar ceros oculta posibles ataques ocurridos durante la caída.'
          },
          {
            id: 'correct_flag',
            label: 'Marcar como cobertura desconocida / dato faltante y documentar en auditoría',
            correct: true,
            feedback: '¡Correcto! Distinguir "cero observado" de "dato no medido" es regla de oro en auditoría de calidad (Completitud).'
          }
        ]
      },
      {
        id: 'q_nominal',
        title: 'Caso 3 · Variable dirección IP y latencia entera',
        badge: 'Tipo analítico vs. dtype',
        prompt: 'Un analista propone calcular el promedio de las IPs atacantes y tratar latencia_ms (guardada como int64) como discreta. ¿Qué dictaminas?',
        options: [
          {
            id: 'wrong_ok',
            label: 'Aprobar ambos: si Python los guarda con números se pueden promediar',
            correct: false,
            feedback: '¡Error de tipificación! El dtype informático no define el tipo analítico. Las IPs son etiquetas nominales sin aritmética y la latencia es una magnitud continua redondeada.'
          },
          {
            id: 'correct_types',
            label: 'IP es cualitativa nominal (no se promedia) y latencia_ms es cuantitativa continua',
            correct: true,
            feedback: '¡Brillante! Las IPs/IDs son nominales (se cuentan frecuencias o tasas por denominador) y la latencia sigue siendo continua aunque se almacene como entero.'
          }
        ]
      }
    ]
  };

  // ------------------------------------------------------------------------
  // 3. MISIÓN 2: PIPELINE ANTI-FUGA (UCI SPAMBASE) + BINOMIAL n=10
  // ------------------------------------------------------------------------
  const mission2 = {
    corpusStats: {
      totalEmails: 4601,
      predictors: 57,
      focusPredictors: [
        'word_freq_free',
        'word_freq_remove',
        'word_freq_money',
        'char_freq_!',
        'char_freq_$',
        'capital_run_length_average',
        'capital_run_length_longest'
      ],
      repeatedVectors: 391,
      spamRate: 0.394,
      nulls: 0
    },
    // Orden inicial intencionalmente desordenado (con fuga clásica!) para que el estudiante lo corrija
    initialPipelineBlocks: [
      {
        id: 'fit_scaler',
        title: 'Ajustar Escalador (fit)',
        code: 'scaler.fit(X_train)',
        tag: 'Preprocesamiento',
        idealPos: 2,
        desc: 'Calcula media/desviación o mediana/RIC únicamente sobre el conjunto de desarrollo (Train).'
      },
      {
        id: 'hash_dedup',
        title: 'Hash SHA-256 + Agrupar 57 Predictoras',
        code: 'sha256(csv) + group_id(X_57)',
        tag: 'Ingesta & Trazabilidad',
        idealPos: 0,
        desc: 'Verifica integridad del archivo y agrupa vectores X idénticos (sin usar la etiqueta spam).'
      },
      {
        id: 'split_data',
        title: 'Dividir Desarrollo / Prueba (80/20)',
        code: 'GroupShuffleSplit(test_size=0.20, random_state=42)',
        tag: 'Partición',
        idealPos: 1,
        desc: 'Reserva el 20% de prueba garantizando que ningún vector X repetido quede en ambos lados.'
      },
      {
        id: 'train_model',
        title: 'Entrenar Modelo y Validar (CV)',
        code: 'model.fit(X_train_sc, y_train)',
        tag: 'Modelado',
        idealPos: 4,
        desc: 'Entrena y compara modelos en desarrollo sin espiar jamás el conjunto de prueba reservado.'
      },
      {
        id: 'transform_test',
        title: 'Transformar Prueba (transform)',
        code: 'X_test_sc = scaler.transform(X_test)',
        tag: 'Transformación Limpia',
        idealPos: 3,
        desc: 'Aplica los parámetros ya aprendidos en Train sobre Test (nunca fit_transform en Test).'
      }
    ],
    binomialAssumptions: [
      {
        id: 'assump_indep',
        label: 'Los 10 correos futuros pueden NO ser independientes (ej. campañas o hilos en ráfaga).',
        isCritical: true
      },
      {
        id: 'assump_1999',
        label: 'UCI Spambase es un corpus histórico de 1999: su proporción p̂=0.394 tiene sesgo temporal frente al correo actual.',
        isCritical: true
      },
      {
        id: 'assump_domain',
        label: 'Spam comercial genérico ≠ Phishing dirigido corporativo; extrapolarlo como "riesgo validado hoy" es inválido.',
        isCritical: true
      },
      {
        id: 'assump_distractor',
        label: 'La fórmula Binomial solo funciona si el dataset tiene menos de 1,000 filas.',
        isCritical: false
      }
    ]
  };

  // ------------------------------------------------------------------------
  // 4. MISIÓN 3A: 200 TICKETS IA (EXACTOS EN 0.35, 0.50, 0.70 Y CANAL 75% vs 50%)
  // ------------------------------------------------------------------------
  function generateTickets200() {
    const tickets = [];
    let id = 1;

    function pushBatch(count, y, channel, minP, maxP) {
      for (let i = 0; i < count; i++) {
        const frac = count === 1 ? 0.5 : i / (count - 1);
        const prob = +(minP + frac * (maxP - minP)).toFixed(4);
        tickets.push({ id: id++, y, channel, prob });
      }
    }

    // 30 Positivos (y = 1)
    // >= 0.70: 19 TP (10 Chat, 9 Correo)
    pushBatch(10, 1, 'Chat', 0.71, 0.96);
    pushBatch(9, 1, 'Correo', 0.71, 0.95);
    // [0.50, 0.70): 5 TP (2 Chat, 3 Correo) -> acum >=0.50: 12 Chat, 12 Correo = 24 TP
    pushBatch(2, 1, 'Chat', 0.52, 0.66);
    pushBatch(3, 1, 'Correo', 0.51, 0.68);
    // [0.35, 0.50): 4 TP (2 Chat, 2 Correo) -> acum >=0.35: 28 TP
    pushBatch(2, 1, 'Chat', 0.37, 0.47);
    pushBatch(2, 1, 'Correo', 0.36, 0.48);
    // < 0.35: 2 FN (1 Chat, 1 Correo) -> total 30 Positivos
    pushBatch(1, 1, 'Chat', 0.24, 0.24);
    pushBatch(1, 1, 'Correo', 0.18, 0.18);

    // 170 Negativos (y = 0)
    // >= 0.70: 6 FP (2 Chat, 4 Correo)
    pushBatch(2, 0, 'Chat', 0.72, 0.81);
    pushBatch(4, 0, 'Correo', 0.71, 0.85);
    // [0.50, 0.70): 10 FP (2 Chat, 8 Correo) -> acum >=0.50: 4 Chat, 12 Correo = 16 FP
    // => Chat Prec = 12/(12+4) = 75.0%, Correo Prec = 12/(12+12) = 50.0%
    pushBatch(2, 0, 'Chat', 0.52, 0.65);
    pushBatch(8, 0, 'Correo', 0.51, 0.68);
    // [0.35, 0.50): 16 FP (6 Chat, 10 Correo) -> acum >=0.35: 32 FP
    pushBatch(6, 0, 'Chat', 0.36, 0.48);
    pushBatch(10, 0, 'Correo', 0.36, 0.49);
    // < 0.35: 138 TN (68 Chat, 70 Correo) -> total 170 Negativos
    pushBatch(68, 0, 'Chat', 0.02, 0.33);
    pushBatch(70, 0, 'Correo', 0.02, 0.34);

    return tickets;
  }

  const mission3Models = [
    {
      id: 'baseline',
      name: 'Baseline "Nunca Escalar"',
      trainAcc: 85.0,
      valAcc: 85.0,
      recall: 0.0,
      status: 'trap_paradox',
      badge: 'Paradoja Accuracy',
      summary: '85% Accuracy · 0% Recall (0 TP, 30 FN). Ignora todos los incidentes críticos.',
      feedback: '¡Caíste en la Paradoja del Accuracy! Con 170/200 tickets negativos, decir siempre "No escalar" logra 85% de exactitud pero 0% de cobertura (Recall = 0%).'
    },
    {
      id: 'leak_model',
      name: 'Modelo con "código_de_cierre"',
      trainAcc: 99.5,
      valAcc: 98.8,
      recall: 97.0,
      status: 'trap_leak',
      badge: 'Fuga Temporal',
      summary: '98.8% aparente usando una columna que solo existe DESPUÉS de cerrar el ticket.',
      feedback: '¡Fuga de datos post-atención! La variable "código_de_cierre" no existe cuando llega un ticket nuevo. En producción el modelo colapsaría al instante.'
    },
    {
      id: 'overfit_tree',
      name: 'Árbol sin podar (max_depth=None)',
      trainAcc: 99.4,
      valAcc: 68.0,
      recall: 54.0,
      status: 'trap_overfit',
      badge: 'Overfitting',
      summary: 'Train 99.4% vs. Validación 68.0% (brecha de 31.4 pts por alta varianza).',
      feedback: '¡Sobreajuste severo (Overfitting)! Memorizó el ruido del entrenamiento pero falla en datos nuevos. Necesita poda (max_depth) o ensamble.'
    },
    {
      id: 'rf_valid',
      name: 'Regresión Logística / Random Forest (CV)',
      trainAcc: 89.5,
      valAcc: 88.5,
      recall: 80.0,
      status: 'valid',
      badge: 'Validado k-fold',
      summary: 'Train 89.5% vs. Validación 88.5% (brecha 1.0 pt). Sin fuga y calibrable por umbral.',
      feedback: '¡Selección metodológica sólida! Baja varianza, sin fuga de variables futuras y listo para calibrar el umbral según capacidad SOC (≤ 45 tickets/sem).'
    }
  ];

  // ------------------------------------------------------------------------
  // 5. MISIÓN 3B: DATASET 2D DE TRÁFICO DE RED (160 PUNTOS PARA K-MEANS / DBSCAN)
  // ------------------------------------------------------------------------
  function generateNetwork2D() {
    const rng = mulberry32(42);
    const points = [];

    function addCluster(count, cxBytes, sdBytes, cxDur, sdDur, labelName) {
      for (let i = 0; i < count; i++) {
        const bytes = Math.max(40000, Math.min(4800000, Math.round(cxBytes + randn(rng) * sdBytes)));
        const dur = Math.max(3, Math.min(295, +(cxDur + randn(rng) * sdDur).toFixed(1)));
        points.push({ x: bytes, y: dur, trueType: labelName, isAnomaly: false });
      }
    }

    // Cluster A: Tráfico Web / API corto (bytes ~ 1.15M, dur ~ 34s)
    addCluster(50, 1150000, 260000, 34, 11, 'Web/API');
    // Cluster B: Sesiones SSH / RDP largas con bytes similares a Web! (bytes ~ 1.25M, dur ~ 242s)
    // Clave pedagógica: SIN escalar se fusionan con Cluster A porque bytes domina 16,000:1!
    addCluster(48, 1250000, 260000, 242, 16, 'SSH/RDP');
    // Cluster C: Backups corporativos grandes y largos (bytes ~ 3.65M, dur ~ 218s)
    addCluster(50, 3650000, 300000, 218, 18, 'Backup');

    // 12 Anomalías Zero-Day / Exfiltración / Beaconing claramente aisladas al escalar
    const anomalies = [
      { x: 4450000, y: 14, trueType: 'Exfiltración Rápida' },
      { x: 4620000, y: 22, trueType: 'Exfiltración Rápida' },
      { x: 4280000, y: 31, trueType: 'Exfiltración Rápida' },
      { x: 4550000, y: 46, trueType: 'Exfiltración Rápida' },
      { x: 2550000, y: 128, trueType: 'Túnel DNS Sospechoso' },
      { x: 2680000, y: 145, trueType: 'Túnel DNS Sospechoso' },
      { x: 2420000, y: 110, trueType: 'Túnel DNS Sospechoso' },
      { x: 2650000, y: 18, trueType: 'Escaneo Masivo' },
      { x: 2890000, y: 28, trueType: 'Escaneo Masivo' },
      { x: 180000, y: 282, trueType: 'Beacon Low-and-Slow' },
      { x: 240000, y: 142, trueType: 'Beacon Low-and-Slow' },
      { x: 4680000, y: 118, trueType: 'Exfiltración Media' }
    ];
    anomalies.forEach(function (a) {
      points.push({ x: a.x, y: a.y, trueType: a.trueType, isAnomaly: true });
    });

    return points;
  }

  // ------------------------------------------------------------------------
  // 6. MISIÓN 4: GUARDIA MLOPS (POLÍTICA ISOLATION FOREST + 4 MESES DRIFT)
  // ------------------------------------------------------------------------
  const mission4 = {
    firewallPolicyOptions: [
      {
        id: 'blind_auto',
        title: 'Automatización Ciega Total (P1, P2 y P3 bloquean automático)',
        desc: 'Bloquea sin revisión humana cualquier score < 0 para ahorrar tiempo al equipo.',
        correct: false,
        kpiDelta: { integrity: -12, recall: 2, health: -24, budget: -18000 },
        feedback: '¡Riesgo crítico de sesgo de automatización! Bloquear automáticamente la banda P3 (-0.5 a 0) bloquea usuarios legítimos y dispara fatiga masiva de tickets.'
      },
      {
        id: 'hitl_tiered',
        title: 'Política Escalonada P1/P2/P3 + Human-in-the-Loop (Recomendada)',
        desc: 'P1 (Score < -0.8): bloqueo/guardia <15 min · P2 (-0.8 a -0.5): validación humana SOC <4 h · P3 (-0.5 a 0): auditoría batch semanal.',
        correct: true,
        kpiDelta: { integrity: 6, recall: 6, health: 8, budget: 0 },
        feedback: '¡Arquitectura socio-técnica ideal! Protege con SLA <15 min en P1, mantiene control humano (Human-in-the-Loop) en P2 y evita saturación con revisión batch en P3.'
      },
      {
        id: 'manual_all',
        title: 'Solo Revisión Batch Semanal para todas las bandas',
        desc: 'Guardar P1, P2 y P3 en log semanal sin alertas en tiempo real.',
        correct: false,
        kpiDelta: { integrity: -6, recall: -16, health: 4, budget: -22000 },
        feedback: '¡MTTD inaceptable! Los eventos críticos P1 (Score < -0.8, puertos 22/3389 o IP en blacklist) requieren respuesta en menos de 15 minutos, no una semana después.'
      }
    ],
    months: [
      {
        month: 1,
        title: 'Mes 1 · Línea Base Estable en Producción',
        badge: 'Operación Nominal',
        badgeClass: 'tag-teal',
        wordsMean: 38,
        p95Latency: 160,
        psi: 0.04,
        ks: 0.03,
        recall: 84,
        alertsP1: 4,
        alertsP2: 18,
        alertsP3: 62,
        // Distribución de referencia vs actual (8 bins de longitud de texto/score)
        refDist: [6, 18, 30, 24, 12, 6, 3, 1],
        curDist: [5, 19, 29, 25, 12, 6, 3, 1],
        briefing: 'El pipeline entra en producción. La longitud mediana de entrada se mantiene en 38 palabras, latencia p95 en 160 ms y PSI = 0.04 (< 0.10 estable). Los analistas procesan sin saturación las alertas P1/P2.',
        choices: [
          {
            id: 'm1_monitor',
            label: 'Mantener operación + fijar línea base de referencia (PSI, KS, latencia p95)',
            tag: 'Óptimo',
            optimal: true,
            kpiDelta: { integrity: 4, recall: 2, health: 4, budget: 0 },
            feedback: '¡Excelente disciplina MLOps! No se reentrena sin evidencia de deriva; documentar la línea base (38 palabras, 160 ms, PSI=0.04) habilita alertas tempranas.',
            nextMod: { psiBonus: 0, recallBonus: 0, latBonus: 0 }
          },
          {
            id: 'm1_retrain',
            label: 'Forzar reentrenamiento semanal completo aunque PSI sea 0.04',
            tag: 'Sobrecosto',
            optimal: false,
            kpiDelta: { integrity: -4, recall: 0, health: -8, budget: -8000 },
            feedback: 'Reentrenar sin señales de drift consume presupuesto y puede introducir inestabilidad innecesaria. Monitorea primero umbrales estadísticos (PSI > 0.20).'
          },
          {
            id: 'm1_nohitl',
            label: 'Desactivar Human-in-the-Loop en P2 para acelerar la cola',
            tag: 'Riesgo FP',
            optimal: false,
            kpiDelta: { integrity: -10, recall: -2, health: -12, budget: -12000 },
            feedback: 'Quitar la supervisión humana en P2 rompe el bucle de retroalimentación de etiquetas y dispara bloqueos erróneos a usuarios legítimos.'
          }
        ]
      },
      {
        month: 2,
        title: 'Mes 2 · Alerta Roja de Data Drift (P(X) cambió)',
        badge: 'DATA DRIFT · PSI > 0.20',
        badgeClass: 'tag-orange',
        wordsMean: 63,
        p95Latency: 245,
        psi: 0.28,
        ks: 0.24,
        recall: 74,
        alertsP1: 9,
        alertsP2: 39,
        alertsP3: 118,
        refDist: [6, 18, 30, 24, 12, 6, 3, 1],
        curDist: [1, 4, 10, 18, 27, 22, 12, 6],
        briefing: '¡Alerta de monitoreo! La longitud mediana saltó de 38 → 63 palabras (+66%), la latencia p95 subió de 160 → 245 ms y el PSI alcanzó 0.28 (> 0.20 cambio significativo). La distribución de entrada se desplazó a la derecha.',
        choices: [
          {
            id: 'm2_shadow',
            label: 'Auditar datos + reentrenar con Ventana Ponderada y desplegar en Shadow Mode',
            tag: 'Estrategia Segura',
            optimal: true,
            kpiDelta: { integrity: 6, recall: 10, health: 4, budget: -4000 },
            feedback: '¡Respuesta MLOps ejemplar! Shadow Mode permite validar el nuevo modelo en tráfico real sin afectar producción, y la Ventana Ponderada prioriza los patrones recientes (63 palabras) reduciendo latencia y drift.'
          },
          {
            id: 'm2_ignore',
            label: 'Mantener el modelo actual sin cambios (el Accuracy global aún es 82%)',
            tag: 'Negligencia',
            optimal: false,
            kpiDelta: { integrity: -14, recall: -18, health: -10, budget: -20000 },
            feedback: '¡Error grave! Ignorar PSI = 0.28 y latencia 245 ms provoca degradación silenciosa: el modelo pierde cobertura y los atacantes pasan inadvertidos en Mes 3.'
          },
          {
            id: 'm2_hotreplace',
            label: 'Reemplazar el modelo en producción en caliente sin Shadow Mode ni pruebas',
            tag: 'Sin Safety Net',
            optimal: false,
            kpiDelta: { integrity: -10, recall: 2, health: -16, budget: -14000 },
            feedback: 'Desplegar sin Shadow Mode ni plan de Rollback viola las salvaguardas MLOps (NIST AI RMF): una falla de esquema o calibración tumbaría el SOC.'
          }
        ]
      },
      {
        month: 3,
        title: 'Mes 3 · Concept Drift (Ataques Low-and-Slow)',
        badge: 'CONCEPT DRIFT · P(Y|X)',
        badgeClass: 'tag-red',
        wordsMean: 65,
        p95Latency: 215,
        psi: 0.23,
        ks: 0.21,
        recall: 69,
        alertsP1: 14,
        alertsP2: 52,
        alertsP3: 135,
        refDist: [6, 18, 30, 24, 12, 6, 3, 1],
        curDist: [2, 6, 13, 21, 24, 18, 10, 6],
        briefing: 'Adversarios adaptan sus tácticas con ataques sigilosos "low-and-slow" (cambia la relación P(Y|X) = Concept Drift). Aumentan los Falsos Negativos en P2 y se dispara la carga del equipo SOC.',
        choices: [
          {
            id: 'm3_hitl_promote',
            label: 'Activar Human-in-the-Loop reforzado en P2 + bucle de etiquetas + promover modelo Shadow validado',
            tag: 'Óptimo',
            optimal: true,
            kpiDelta: { integrity: 6, recall: 12, health: 6, budget: -3000 },
            feedback: '¡Precisión quirúrgica! El bucle de retroalimentación humana captura la nueva relación P(Y|X) de ataques low-and-slow, y promover el modelo validado en Shadow recupera el Recall.'
          },
          {
            id: 'm3_autoblock',
            label: 'Bajar umbral agresivamente y activar bloqueo automático en P2 y P3',
            tag: 'Fatiga Extrema',
            optimal: false,
            kpiDelta: { integrity: -10, recall: 4, health: -25, budget: -18000 },
            feedback: '¡Colapso por Alert Fatigue! El bloqueo masivo interrumpe servicios legítimos y quema al equipo humano gestionando falsos positivos.'
          },
          {
            id: 'm3_wait',
            label: 'Esperar hasta el cierre trimestral para revisar logs manualmente',
            tag: 'Ceguera',
            optimal: false,
            kpiDelta: { integrity: -12, recall: -15, health: -6, budget: -22000 },
            feedback: 'Ante Concept Drift activo en ciberseguridad, postergar meses multiplica el costo de incidentes no detectados (Falsos Negativos críticos).'
          }
        ]
      },
      {
        month: 4,
        title: 'Mes 4 · Resiliencia, Fallo de API y Gobernanza',
        badge: 'RESILIENCIA & ROLLBACK',
        badgeClass: 'tag-violet',
        wordsMean: 59,
        p95Latency: 174,
        psi: 0.09,
        ks: 0.07,
        recall: 86,
        alertsP1: 5,
        alertsP2: 21,
        alertsP3: 68,
        refDist: [4, 14, 26, 26, 16, 8, 4, 2],
        curDist: [4, 15, 25, 25, 17, 8, 4, 2],
        briefing: 'El modelo reentrenado estabilizó el PSI a 0.09 y bajó la latencia p95 a 174 ms. Sin embargo, la API externa de reputación IP sufre caídas intermitentes y gerencia pide blindar el pipeline para auditoría.',
        choices: [
          {
            id: 'm4_resilience',
            label: 'Activar Dead Letter Queue + Exponential Backoff + Versionado (Git/DVC) + Plan de Rollback',
            tag: 'Design for Failure',
            optimal: true,
            kpiDelta: { integrity: 6, recall: 6, health: 8, budget: 0 },
            feedback: '¡Nivel MLOps Certificado! "Design for Failure" (DLQ, reintentos, versionado de artefactos y rollback inmediato) garantiza trazabilidad y continuidad operativa.'
          },
          {
            id: 'm4_tune_test',
            label: 'Re-calibrar los umbrales usando el conjunto de prueba reservado de Semana 1',
            tag: 'Fuga Tardía',
            optimal: false,
            kpiDelta: { integrity: -18, recall: 0, health: 0, budget: -6000 },
            feedback: '¡Prohibido espiar el conjunto de prueba! El conjunto reservado se evalúa una sola vez al cierre; calibrar con él invalida la evaluación independiente.'
          },
          {
            id: 'm4_silence',
            label: 'Silenciar alertas P2 durante las caídas de API para evitar errores en consola',
            tag: 'Punto Ciego',
            optimal: false,
            kpiDelta: { integrity: -10, recall: -12, health: -8, budget: -16000 },
            feedback: 'Silenciar fallos oculta brechas activas. Los eventos fallidos deben enviarse a una Dead Letter Queue con alertas activas de salud del pipeline.'
          }
        ]
      }
    ]
  };

  // ------------------------------------------------------------------------
  // 7. INSIGNIAS DEL LABORATORIO
  // ------------------------------------------------------------------------
  const badges = [
    {
      id: 'b_extreme',
      name: 'Guardián del Extremo',
      mission: 'Misión 1',
      icon: '🔍',
      color: '#0ea5a4',
      desc: 'Conservaste el pico de 23 fallos VPN, desenmascaraste la falacia del denominador y protegiste los ceros legítimos (RIC=0).'
    },
    {
      id: 'b_zeroleak',
      name: 'Cero Fuga',
      mission: 'Misión 2',
      icon: '🛡️',
      color: '#7c3aed',
      desc: 'Ensamblaste el pipeline UCI Spambase con GroupShuffleSplit y fit exclusivo en Train + análisis Binomial n=10.'
    },
    {
      id: 'b_bias',
      name: 'Calibrador de Sesgos',
      mission: 'Misión 3',
      icon: '⚖️',
      color: '#f97316',
      desc: 'Calibraste el umbral 2×2 en 200 Tickets IA (detectando sesgo Chat 75% vs. Correo 50%) y escalaste el clustering 2D.'
    },
    {
      id: 'b_drift',
      name: 'Centinela Anti-Drift',
      mission: 'Misión 4',
      icon: '📡',
      color: '#eab308',
      desc: 'Contuviste Data Drift (38→63 palabras, PSI>0.2, 245 ms) y Concept Drift con Shadow Mode y Human-in-the-Loop.'
    },
    {
      id: 'b_rap1',
      name: 'Arquitecto Reproducible RAP1',
      mission: 'Sello Maestro',
      icon: '🏆',
      color: '#16a34a',
      desc: 'Completaste las 4 misiones del ciclo analítico reproducible con Integridad Metodológica ≥ 80%.'
    }
  ];

  return {
    moduleMeta: {
      id: 'M4_ML_PIPELINE_LAB',
      name: 'ML Pipeline Lab: El Simulador del Ciclo Analítico Reproducible',
      course: 'Módulo 4 · Análisis de Datos y Machine Learning',
      program: 'Especialización en Ciberseguridad · FET',
      teacher: 'Jhon Gerardo Vera Feria'
    },
    getAdaSVG: getAdaSVG,
    getBotSVG: getBotSVG,
    mission1: mission1,
    mission2: mission2,
    mission3: {
      tickets: generateTickets200(),
      models: mission3Models,
      network2D: generateNetwork2D()
    },
    mission4: mission4,
    badges: badges
  };
})();
