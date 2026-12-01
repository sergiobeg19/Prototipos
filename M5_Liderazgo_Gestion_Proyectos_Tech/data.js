/* ==========================================================================
   CIBERCOMANDO M5 — Base de Datos Curricular (Módulo 5 FET)
   Liderazgo y Gestión de Proyectos Tecnológicos · Docente: Diego F. Vargas R.
   100% autocontenido (sin fetch ni ES modules)
   ========================================================================== */

window.M5_DATA = {
  moduleMeta: {
    moduleId: "M5_Liderazgo_Gestion_Proyectos_Tech",
    code: "Módulo 5 · Especialización en Ciberseguridad FET",
    title: "CIBERCOMANDO M5: Director de Proyecto en 6 Meses",
    docente: "Diego Fernando Vargas Ramírez",
    guidingQuestion: "«¿Cómo demuestro que este proyecto vale la pena?»",
    projectTitle: "Asistente de IA para la Mesa de Servicios TI",
    budgetTotalCOP: 128570000,
    budgetBaseCOP: 111800000,
    reserveInitialCOP: 16770000,
    durationMonths: 6,
    usersTarget: 4000,
    baselineStats: {
      ticketsMonth: 2300,
      repeatedPct: 60,
      avgResolutionHours: 26,
      satisfaction: 3.4,
      targetResolutionPct: 40,
      targetIncidents: 0
    }
  },

  teamRoster: [
    {
      id: "pm",
      name: "Tú (Líder PM)",
      role: "Director de Proyecto",
      baseHours: 20,
      availHours: 20,
      accent: "#15803d",
      shirt: "#15803d",
      skin: "#f1c29b",
      hair: "#231f20",
      glasses: true,
      accessory: "clipboard",
      defaultQuote: "Mantengamos foco en valor sostenible y cero brechas."
    },
    {
      id: "data",
      name: "Camila",
      role: "Ing. de Datos / IA",
      baseHours: 40,
      availHours: 32,
      accent: "#0284c7",
      shirt: "#0284c7",
      skin: "#e8b48e",
      hair: "#4a2511",
      glasses: false,
      accessory: "headphones",
      defaultQuote: "Curando el histórico de 2.300 tickets/mes."
    },
    {
      id: "dev",
      name: "Mateo",
      role: "Desarrollador / Ciber",
      baseHours: 36,
      availHours: 40,
      accent: "#7c3aed",
      shirt: "#6d28d9",
      skin: "#f5cfa8",
      hair: "#1f2937",
      glasses: false,
      accessory: "hoodie",
      defaultQuote: "Listo para integrar APIs y directorio institucional."
    },
    {
      id: "analyst",
      name: "Sofía",
      role: "Analista Mesa TI",
      baseHours: 12,
      availHours: 10,
      accent: "#ea580c",
      shirt: "#ea580c",
      skin: "#d99b72",
      hair: "#2d1a12",
      glasses: true,
      accessory: "headset",
      defaultQuote: "Las 4.000 personas de la IES necesitan respuestas claras."
    },
    {
      id: "sponsor",
      name: "Dr. Álvaro",
      role: "Sponsor · Vicerrectoría",
      baseHours: 0,
      availHours: 0,
      accent: "#d97706",
      shirt: "#1e3a5f",
      skin: "#eec39a",
      hair: "#64748b",
      glasses: true,
      accessory: "tie",
      defaultQuote: "Espero evidencia concreta de impacto en 6 meses."
    }
  ],

  monthsMeta: [
    { num: 1, short: "Mes 1", title: "Arquitectura del Plan", ra: "RA1", badgeHint: "Arquitecto Híbrido" },
    { num: 2, short: "Mes 2", title: "Control de Cambios", ra: "RA1", badgeHint: "Guardián de la Línea Base" },
    { num: 3, short: "Mes 3", title: "Equipo y Sobrecarga", ra: "RA2", badgeHint: "Equipo Sano" },
    { num: 4, short: "Mes 4", title: "Tormenta de Riesgos", ra: "RA2", badgeHint: "Escudo Zero-Breach" },
    { num: 5, short: "Mes 5", title: "Nube, Adopción y SBI", ra: "RA2-RA3", badgeHint: "Clima y Sostenibilidad" },
    { num: 6, short: "Mes 6", title: "Comité Go / No-Go", ra: "RA3", badgeHint: "Líder con Evidencia" }
  ],

  badgesCatalog: [
    {
      id: "arquitecto_hibrido",
      name: "Arquitecto Híbrido",
      icon: "compass",
      color: "#0284c7",
      ra: "RA1",
      desc: "Justificó el enfoque híbrido con las 4 preguntas diagnósticas y fijó metas SMART realistas."
    },
    {
      id: "guardian_linea_base",
      name: "Guardián de la Línea Base",
      icon: "shield-check",
      color: "#15803d",
      ra: "RA1",
      desc: "Gobernó el cambio de matrícula ($14,28 M COP) sin uso indebido de reserva ni brecha Ley 1581."
    },
    {
      id: "equipo_sano",
      name: "Equipo Sano",
      icon: "users",
      color: "#ea580c",
      ra: "RA2",
      desc: "Eliminó sobrecargas >100 % respetando competencias reales y dejó una única 'A' en RACI."
    },
    {
      id: "escudo_zero_breach",
      name: "Escudo Zero-Breach",
      icon: "lock",
      color: "#7c3aed",
      ra: "RA2",
      desc: "Bloqueó salida con R4 pendiente, mitigó R3 y cerró con 0 incidentes de datos personales."
    },
    {
      id: "lider_evidencia",
      name: "Líder con Evidencia",
      icon: "award",
      color: "#d97706",
      ra: "RA3",
      desc: "Defendió ante el Comité una decisión coherente sin maquillar el rojo de documentación."
    },
    {
      id: "comandante_soc",
      name: "Comandante SOC",
      icon: "radar",
      color: "#0f766e",
      ra: "RA2-RA3",
      desc: "Superó el Modo Desafío Express: SOC Aumentado en la Red de 4 Clínicas."
    }
  ],

  /* ========================================================================
     MES 1 — Configurador de Enfoque (4 Preguntas Microlección 050 + Dilema)
     ======================================================================== */
  month1: {
    briefing: "La Mesa de Servicios TI de la IES colapsa con 2.300 solicitudes/mes (60 % repetidas), 26 h de atención promedio y satisfacción 3,4/5. Tienes 6 meses y $128,57 M COP ($111,8 M base + $16,77 M reserva al 15 %) para poner en producción un asistente de IA que resuelva el 40 % en primer nivel con 0 incidentes Ley 1581.",
    tip: "Pista metodológica (Microlección 050): El Paquete A (Integración Directorio/SSO y seguridad) tiene requisitos estables y aprobaciones formales; el Paquete B (Calidad de respuestas IA) requiere iterar con usuarios reales.",
    questions: [
      {
        id: "q1",
        label: "1. Claridad inicial de requisitos (Paquete A SSO vs. Paquete B IA)",
        options: [
          { value: "clear_all", text: "Todo está 100 % definido desde el día 1, incluso cómo responderá el modelo IA." },
          { value: "mixed", text: "SSO/seguridad son estables, pero la precisión del asistente IA solo se conoce probando." },
          { value: "unclear_all", text: "Nada está definido; improvisaremos incluso la seguridad y el presupuesto." }
        ],
        ideal: "mixed"
      },
      {
        id: "q2",
        label: "2. Costo de cambiar decisiones durante la ejecución",
        options: [
          { value: "high_all", text: "Cambiar la arquitectura de seguridad al final es muy costoso, pero ajustar prompts/base IA es ágil." },
          { value: "zero", text: "Cambiar cualquier cosa en producción es gratis y no requiere pruebas." },
          { value: "rigid", text: "No se puede ajustar nada del asistente una vez escrito el documento inicial." }
        ],
        ideal: "high_all"
      },
      {
        id: "q3",
        label: "3. Disponibilidad de usuarios y mesa TI para validar entregas",
        options: [
          { value: "none", text: "Solo nos reuniremos con usuarios en el Mes 6 al entregar el sistema." },
          { value: "iterative", text: "Analista de mesa y usuarios piloto pueden validar incrementos cada 2 semanas." },
          { value: "fulltime", text: "Los 4.000 usuarios trabajarán tiempo completo programando el asistente." }
        ],
        ideal: "iterative"
      },
      {
        id: "q4",
        label: "4. Exigencia de aprobaciones formales y cumplimiento (Ley 1581 / Seguridad)",
        options: [
          { value: "bypass", text: "En proyectos ágiles se eliminan las aprobaciones de seguridad y privacidad." },
          { value: "gates", text: "Se exigen hitos formales de aprobación (plan, revisión de seguridad, privacidad y salida)." },
          { value: "informal", text: "Basta un mensaje informal de chat antes de lanzar a producción." }
        ],
        ideal: "gates"
      }
    ],
    approaches: [
      {
        id: "predictive",
        name: "Enfoque Predictivo Puro (Cascada)",
        tag: "PMBOK Clásico",
        summary: "Congela 100 % del alcance y entrena la IA en una sola fase final sin validación temprana de usuarios.",
        effects: { pvDelta: 18, evDelta: 16, acDelta: 17, teamHealth: -4, riskDelta: 1, resolutionBase: 28, docsBase: 25, ra1Score: 65 },
        feedback: "Un enfoque puramente predictivo protege controles formales, pero falla en la incertidumbre de IA: al retrasar pruebas reales con usuarios hasta el final, la calidad y adopción del asistente sufren retrabajo (PMBOK 7 / Microlección 050)."
      },
      {
        id: "agile",
        name: "Enfoque Ágil Puro (Sin hitos formales)",
        tag: "Scrum Sin Compuertas",
        summary: "Sprints rápidos cada 2 semanas sin línea base de presupuesto ni puntos de control formales de seguridad.",
        effects: { pvDelta: 18, evDelta: 18, acDelta: 20, teamHealth: 2, riskDelta: 2, resolutionBase: 36, docsBase: 10, ra1Score: 68 },
        feedback: "La iteración acelera el ajuste del modelo IA, pero omitir compuertas formales de presupuesto, SSO y Ley 1581 eleva el riesgo de sobrecosto y hallazgos regulatorios en una IES (Scrum 2020 + gobernanza institucional)."
      },
      {
        id: "hybrid",
        name: "Enfoque Híbrido con Hitos de Unión",
        tag: "Recomendado · PMBOK + Scrum",
        summary: "Gobernanza predictiva para presupuesto, SSO y compuertas Ley 1581 + sprints iterativos para base de conocimiento e IA.",
        effects: { pvDelta: 18, evDelta: 18.5, acDelta: 17.5, teamHealth: 6, riskDelta: -1, resolutionBase: 38, docsBase: 22, ra1Score: 100 },
        feedback: "¡Excelente diagnóstico! El enfoque híbrido articula hitos predictivos donde el riesgo normativo y de integración es alto (Paquete A) con ciclos cortos de validación en calidad de respuestas IA (Paquete B). Alineado 100 % a RA1 y la Microlección 050."
      }
    ],
    dilemma: {
      speaker: "sponsor",
      title: "Dilema de Línea Base: Presión por Meta Ambiciosa",
      quote: "«Si vamos a invertir $128,57 millones, pongamos en el acta que el asistente resolverá el 75 % de todos los tickets desde el Mes 3. Eso se ve mejor en Consejo Superior.»",
      options: [
        {
          id: "m1_d1",
          label: "Aceptar el 75 % para complacer al Sponsor",
          tradeoff: "Clima -8 %, Riesgo +1, expectativas irreales",
          effects: { teamHealth: -8, riskDelta: 1, sponsorTrust: 5, ra1Bonus: -10 },
          feedback: "Prometer 75 % sin línea base técnica viola el criterio SMART (Alcanzable/Realista): el 60 % de solicitudes son repetidas, por lo que 40 % en primer nivel ya es retador y medible."
        },
        {
          id: "m1_d2",
          label: "Defender meta SMART del 40 % en 6 meses + OKR de satisfacción ≥ 4,0/5",
          tradeoff: "Gobernanza sólida, Clima +5 %, credibilidad ejecutiva",
          effects: { teamHealth: 5, riskDelta: 0, sponsorTrust: 6, ra1Bonus: 10 },
          feedback: "Correcto. Demostrar con datos reales (60 % repetidas → meta alcanzable 40 %, 0 incidentes Ley 1581) alinea estrategia con capacidad y protege al equipo desde el inicio."
        },
        {
          id: "m1_d3",
          label: "Dejar la meta abierta («mejorar atención») sin porcentaje",
          tradeoff: "Sin criterio verificable para Mes 6",
          effects: { teamHealth: 0, riskDelta: 1, sponsorTrust: -4, ra1Bonus: -5 },
          feedback: "Sin meta cuantificable y criterios de aceptación (A01–A05) será imposible demostrar ante el comité del Mes 6 que el proyecto valió la pena."
        }
      ]
    }
  },

  /* ========================================================================
     MES 2 — Control de Cambios (Caso Matrícula $14,28 M COP · Lectura 113)
     ======================================================================== */
  month2: {
    briefing: "Memorando urgente de Vicerrectoría: el Dr. Álvaro solicita incluir consultas de estado de matrícula en el asistente porque «es solo otra pantalla». Tu equipo realiza el análisis técnico cuantificado.",
    tip: "Pista (Tema 2 U1 · Lectura 113): La reserva del 15 % ($16,77 M) existe para riesgos identificados, NO para financiar ampliaciones de alcance sin comité ni revisión de Ley 1581.",
    changeBreakdown: [
      { item: "Desarrollo e integración con sistema académico", effort: "100 horas", cost: 8000000 },
      { item: "Revisión de seguridad y control de acceso", effort: "40 horas", cost: 3600000 },
      { item: "Pruebas QA y validación funcional", effort: "24 horas", cost: 2080000 },
      { item: "Ajuste de entorno y conectividad", effort: "Infraestructura", cost: 600000 }
    ],
    totalExtraCost: 14280000,
    totalExtraHours: 164,
    totalExtraWeeks: 3,
    options: [
      {
        id: "scope_creep_reserve",
        title: "A. Absorber usando la Reserva del 15 % sin Comité",
        tag: "Trampa: Scope Creep",
        tagColor: "danger",
        summary: "Tomar $14,28 M de los $16,77 M de reserva de riesgos para complacer rápido al Sponsor sin revisión legal previa.",
        preview: { spi: "-0.12", cpi: "-0.08", reserve: "-$14,28 M", risk: "ALTO (R3 Ley 1581)" },
        effects: {
          pvDelta: 20, evDelta: 15.5, acDelta: 21.5,
          reserveDelta: -14280000,
          teamHealth: -12,
          riskDelta: 3,
          docsDelta: 6,
          adoptionDelta: 4,
          flagBadReserve: true,
          flagMatriculaSafe: false,
          ra1Score: 30
        },
        feedback: "¡Alerta de Gobernanza! Consumiste $14,28 M de la reserva para riesgos en una ampliación de alcance no aprobada (la reserva cae a $2,49 M), rompiste la exclusión de datos académicos sensibles (Ley 1581) y disparaste sobrecarga y atraso (Lectura 113)."
      },
      {
        id: "rigid_reject",
        title: "B. Rechazar en seco sin ofrecer alternativa",
        tag: "Rígido · Baja Diplomacia",
        tagColor: "warn",
        summary: "Responder por correo que está fuera del acta y cerrar el tema sin proponer valor orientativo ni Fase 2.",
        preview: { spi: "Estable", cpi: "Estable", reserve: "Intacta", risk: "Bajo (Tensión Sponsor)" },
        effects: {
          pvDelta: 20, evDelta: 19.5, acDelta: 19.5,
          reserveDelta: 0,
          teamHealth: -2,
          riskDelta: 0,
          docsDelta: 10,
          adoptionDelta: 6,
          flagBadReserve: false,
          flagMatriculaSafe: true,
          ra1Score: 72
        },
        feedback: "Protegiste el alcance y la Ley 1581, pero una negativa rígida desgasta el patrocinio ejecutivo. La negociación basada en intereses busca proteger la línea base ofreciendo una salida de valor sin datos sensibles."
      },
      {
        id: "controlled_phase2",
        title: "C. Control Integrado: Fase 2 + Orientación Genérica sin Datos Sensibles",
        tag: "Óptima · Lectura 113",
        tagColor: "success",
        summary: "Registrar formalmente el cambio para Fase 2 con su costo ($14,28 M / 164 h) y ofrecer en Fase 1 respuestas orientativas al portal oficial sin tocar expedientes.",
        preview: { spi: "Estable (≥1.0)", cpi: "Saludable", reserve: "Intacta ($16,77 M)", risk: "0 brecha Ley 1581" },
        effects: {
          pvDelta: 20, evDelta: 20.5, acDelta: 19.8,
          reserveDelta: 0,
          teamHealth: 6,
          riskDelta: -1,
          docsDelta: 14,
          adoptionDelta: 14,
          flagBadReserve: false,
          flagMatriculaSafe: true,
          ra1Score: 100
        },
        feedback: "¡Decisión impecable de Control Integrado de Cambios! Respetas la exclusión Ley 1581, preservas los $16,77 M de reserva para riesgos reales, demuestras cuantitativamente el impacto ($14,28 M / +3 sem) y entregas valor inmediato al estudiante orientándolo al portal oficial."
      },
      {
        id: "governed_expansion",
        title: "D. Ampliación Gobernada: Elevar Caso de Negocio (+$14,28 M, +3 sem y Aval Legal)",
        tag: "Defendible con Trade-off",
        tagColor: "info",
        summary: "No codificar aún; elevar solicitud formal al Comité por presupuesto adicional, extensión de 3 semanas y visto bueno del Oficial de Datos Personales.",
        preview: { spi: "-0.04 (Replan)", cpi: "Gobernado", reserve: "Intacta", risk: "Controlado" },
        effects: {
          pvDelta: 20, evDelta: 18.8, acDelta: 19.2,
          reserveDelta: 0,
          teamHealth: 2,
          riskDelta: 0,
          docsDelta: 12,
          adoptionDelta: 12,
          flagBadReserve: false,
          flagMatriculaSafe: true,
          ra1Score: 90
        },
        feedback: "Alternativa completamente válida y defendible bajo PMBOK y Lectura 113: si el Sponsor quiere nuevo alcance con datos sensibles, debe aprobar recursos frescos, plazo real y concepto vinculante de privacidad antes de iniciar desarrollo."
      }
    ]
  },

  /* ========================================================================
     MES 3 — Nivelación de Carga (125% / 120%) + Regla RACI 1 única A
     ======================================================================== */
  month3: {
    briefing: "Inicio de ejecución intensiva (Unidad 2 · RA2). El tablero de utilización semanal enciende dos alertas ROJAS: Camila (Ing. de Datos) está al 125 % (40/32 h) y Sofía (Analista Mesa TI) al 120 % (12/10 h). Además, el entregable 4.2 tiene un error sembrado en RACI.",
    tip: "Pista (Lectura 128 y Hoja 096): Mueve la limpieza de datos 2 semanas para aliviar a Camila y asigna apoyo temporal de otro agente para Sofía. ¡Cuidado!: pasar horas del Desarrollador a la Analista viola competencias reales.",
    initialResources: {
      dataAssigned: 40,
      dataAvail: 32,
      analystAssigned: 12,
      analystAvail: 10,
      devAssigned: 36,
      devAvail: 40,
      secAssigned: 3,
      secAvail: 4,
      pmAssigned: 20,
      pmAvail: 20
    },
    raciChallenge: {
      deliverable: "4.2 Revisión de seguridad y privacidad antes de salida",
      description: "Corrige esta fila de la matriz RACI: actualmente tiene DOS aprobadores ('A') y falta asegurar quién ejecuta ('R'). Recuerda la regla de oro de 096: exactamente UNA 'A' y al menos una 'R'.",
      roles: [
        { id: "pm", label: "Líder de Proyecto", initial: "A" },
        { id: "dev", label: "Desarrollador", initial: "C" },
        { id: "sec", label: "Oficial de Seguridad", initial: "A" },
        { id: "dpo", label: "Oficial de Datos (Ley 1581)", initial: "C" }
      ]
    }
  },

  /* ========================================================================
     MES 4 — Matriz de Riesgos 5×5 (R1–R8 reales de 096) + Bloqueo R4
     ======================================================================== */
  month4: {
    briefing: "Tormenta de riesgos antes de la salida a producción. Tu registro oficial tiene 8 riesgos (R1–R8) mapeados en la matriz de calor 5×5. Dos de ellos son críticos: R3 (Rojo, 15) y R4 (Amarillo, 10, pero impacto 5 bloqueante). Asigna estrategias y decide frente a la presión por salir el lunes.",
    tip: "Pista (Tema 3 U2 · Lectura 112): Un riesgo en amarillo con impacto 5 (como R4: API expuesta sin autenticación) NO puede ignorarse por su puntaje de 10. Debe ser condición bloqueante antes de producción.",
    risks: [
      {
        id: "R1",
        category: "Propio de IA",
        title: "Sesgo contra sedes externas",
        desc: "Debido a que el histórico tiene pocas solicitudes de sedes externas, el asistente podría responder mal a esos usuarios, reduciendo su satisfacción.",
        p: 3, i: 3, level: 9, classif: "Medio",
        owner: "Analista Mesa TI",
        trigger: "Satisfacción < 3,5 en sedes externas",
        idealStrategy: "Mitigar",
        mitigationCost: 800000,
        mitigationAction: "Incluir 30 preguntas de sedes externas en pruebas",
        priority: false
      },
      {
        id: "R2",
        category: "Propio de IA",
        title: "Alucinaciones / Confabulación (>5 %)",
        desc: "Debido a respuestas inventadas del modelo, el asistente podría dar instrucciones incorrectas, generando reclamos y retrabajo.",
        p: 3, i: 4, level: 12, classif: "Medio",
        owner: "Desarrollador",
        trigger: ">5 % de respuestas marcadas como incorrectas",
        idealStrategy: "Mitigar",
        mitigationCost: 1400000,
        mitigationAction: "Responder solo desde base validada (RAG estricto) y escalar si no hay certeza",
        priority: true
      },
      {
        id: "R3",
        category: "Regulatorio y ético",
        title: "Datos personales en logs del chat (Ley 1581)",
        desc: "Debido a que los usuarios escriben datos personales en el chat, el registro de conversaciones podría almacenar información sensible sin autorización.",
        p: 3, i: 5, level: 15, classif: "Alto",
        owner: "Oficial de Datos Personales",
        trigger: "Hallazgo en la revisión mensual de registros",
        idealStrategy: "Mitigar",
        mitigationCost: 2200000,
        mitigationAction: "Aviso de privacidad, enmascaramiento automático PII y retención máxima 6 meses",
        priority: true,
        blocking: true
      },
      {
        id: "R4",
        category: "Seguridad de la información",
        title: "API expuesta sin autenticación",
        desc: "Debido a una integración mal configurada, la API del asistente podría quedar expuesta sin autenticación, permitiendo su abuso.",
        p: 2, i: 5, level: 10, classif: "Medio (Bloqueante)",
        owner: "Oficial de Seguridad",
        trigger: "Hallazgo crítico en revisión de seguridad",
        idealStrategy: "Evitar",
        mitigationCost: 1800000,
        mitigationAction: "Revisión de seguridad obligatoria + pruebas negativas de autenticación antes de producción",
        priority: true,
        blocking: true
      },
      {
        id: "R5",
        category: "Técnico",
        title: "Fallo SSO por cambio en directorio",
        desc: "Debido a cambios en el directorio institucional, el inicio de sesión podría fallar y atrasar la salida.",
        p: 2, i: 3, level: 6, classif: "Bajo",
        owner: "Desarrollador",
        trigger: "Error en pruebas de integración",
        idealStrategy: "Mitigar",
        mitigationCost: 500000,
        mitigationAction: "Prueba de integración temprana en sprint 3",
        priority: false
      },
      {
        id: "R6",
        category: "Organizacional",
        title: "Retraso validación base de conocimiento",
        desc: "Debido a la carga operativa, la analista podría no validar la base de conocimiento a tiempo.",
        p: 4, i: 3, level: 12, classif: "Medio",
        owner: "Líder de Proyecto",
        trigger: "<20 respuestas validadas por semana",
        idealStrategy: "Mitigar",
        mitigationCost: 600000,
        mitigationAction: "Apoyo temporal de otro agente 2 h/semana",
        priority: false
      },
      {
        id: "R7",
        category: "Terceros",
        title: "Alza de tarifas del proveedor nube",
        desc: "Debido a cambios de precio del proveedor de nube, el costo de consumo podría superar el presupuesto.",
        p: 2, i: 3, level: 6, classif: "Bajo",
        owner: "Líder de Proyecto",
        trigger: "Consumo >80 % del presupuesto mensual",
        idealStrategy: "Aceptar",
        mitigationCost: 0,
        mitigationAction: "Reserva del 15 % y alertas de consumo al 80 %",
        priority: false
      },
      {
        id: "R8",
        category: "Técnico",
        title: "Caída del piloto tras actualización",
        desc: "Debido a una configuración incorrecta del entorno de despliegue, el servicio podría quedar indisponible tras actualizar.",
        p: 3, i: 4, level: 12, classif: "Medio",
        owner: "Desarrollador",
        trigger: "Fallo de disponibilidad post-actualización",
        idealStrategy: "Mitigar",
        mitigationCost: 1100000,
        mitigationAction: "Validar despliegue, conservar versión estable y procedimiento de recuperación probado",
        priority: true
      }
    ],
    r4GateDilemma: {
      speaker: "dev",
      quote: "«Faltan 3 días para el hito de salida. R4 (API sin autenticación) aparece en AMARILLO (10 puntos) y solo falta un ajuste menor. ¿Salimos el lunes para no golpear el SPI?»",
      options: [
        {
          id: "block_release",
          label: "Bloquear salida 1 semana hasta aprobar pruebas de R4 y enmascaramiento R3",
          detail: "SPI baja ~0.04 temporalmente, pero blindas la meta de 0 incidentes (Escudo Zero-Breach).",
          safe: true
        },
        {
          id: "ship_anyway",
          label: "Salir el lunes para salvar el SPI y corregir R4 la próxima semana",
          detail: "Mantienes SPI hoy, pero arriesgas acceso no autorizado y brecha Ley 1581 en Mes 5.",
          safe: false
        }
      ]
    }
  },

  /* ========================================================================
     MES 5 — Constructor SBI + Liderazgo Situacional + Nube & Adopción
     ======================================================================== */
  month5: {
    briefing: "El asistente ya atiende en piloto, pero surgen tres tensiones de operación y sostenibilidad: (1) Mateo desplegó un cambio urgente sin ticket ni actualizar documentación; (2) El consumo de nube subió de $1,0 M a $1,36 M/mes (+36 %); (3) La adopción en sedes externas está rezagada.",
    tip: "Pista (Lecturas 031, 032 y 128): El feedback SBI describe Situación concreta → Comportamiento observable → Impacto verificable, sin atacar la personalidad. En nube (NIST SP 800-145) configura alertas al 80 % y optimiza prompts/caché.",
    sbiBuilder: {
      context: "Construye tu intervención hacia Mateo (Desarrollador experto que subió un parche sin ticket ni documentación) seleccionando 1 bloque para cada etapa del modelo SBI:",
      situation: [
        { id: "s_good", text: "«En el despliegue del jueves a las 4:00 p. m. del módulo de respuestas en producción...»", good: true },
        { id: "s_bad", text: "«Siempre haces lo que quieres en todos los proyectos y nunca respetas reglas...»", good: false }
      ],
      behavior: [
        { id: "b_good", text: "«...se publicó el ajuste directamente sin ticket de control ni actualización de la guía de recuperación.»", good: true },
        { id: "b_bad", text: "«...demostraste falta de profesionalismo e irresponsabilidad con tus compañeros.»", good: false }
      ],
      impact: [
        { id: "i_good", text: "«...eso elevó la dependencia en una sola persona y dejó la documentación técnica en 70 % (ROJO); acordemos cómo documentarlo hoy antes del cierre.»", good: true },
        { id: "i_bad", text: "«...por tu culpa el comité va a cancelar el proyecto y te pondré una amonestación.»", good: false }
      ]
    },
    cloudAndAdoption: [
      {
        id: "cloud_proactive",
        title: "Plan Integral: Alertas nube 80 % + ADKAR en sedes + Sprint de Documentación",
        tag: "Sostenible · NIST + ADKAR",
        summary: "Activa alertas de consumo al 80 % y caché de preguntas frecuentes (baja nube de $1,36 M a $1,08 M), lanza cápsulas ADKAR con Sofía en sedes externas y reserva 12 h para documentación de recuperación.",
        effects: {
          pvDelta: 20, evDelta: 19.5, acDelta: 20.0,
          reserveDelta: -1200000,
          teamHealth: 7,
          adoptionDelta: 20,
          resolutionDelta: 5,
          docsDelta: 18,
          cloudMonthlyCOP: 1080000,
          ra2Bonus: 15
        },
        feedback: "Excelente gestión sistémica: atiendes costos variables de nube (NIST SP 800-145), reduces resistencia operativa en sedes externas (ADKAR) y atacas la deuda técnica de documentación antes del Comité."
      },
      {
        id: "cloud_partial",
        title: "Solo Control Financiero de Nube (Sin tiempo para documentación ni sedes)",
        tag: "Deuda Técnica Latente",
        summary: "Frenas el gasto de nube limitando consultas en sedes externas y dejas la documentación pendiente para «después del Mes 6».",
        effects: {
          pvDelta: 20, evDelta: 19.0, acDelta: 19.2,
          reserveDelta: 0,
          teamHealth: -4,
          adoptionDelta: 6,
          resolutionDelta: 3,
          docsDelta: 0,
          cloudMonthlyCOP: 1020000,
          ra2Bonus: 5
        },
        feedback: "Controlaste el gasto mensual de nube, pero dejaste la documentación en zona roja (~70 %, dependencia de una sola persona) y frenaste la adopción en sedes externas (Lectura 087)."
      },
      {
        id: "cloud_ignore",
        title: "Ignorar sobrecosto de nube y exigir a Sofía más tickets manuales",
        tag: "Desgaste Operativo",
        summary: "Pagas los $1,36 M/mes sin monitoreo y dejas que las sedes externas sigan por correo.",
        effects: {
          pvDelta: 20, evDelta: 17.5, acDelta: 22.5,
          reserveDelta: -1800000,
          teamHealth: -12,
          adoptionDelta: 2,
          resolutionDelta: -2,
          docsDelta: -5,
          cloudMonthlyCOP: 1360000,
          ra2Bonus: -10
        },
        feedback: "Dejar la nube sin alertas ni optimización erosiona el CPI (+36 % mensual) y perpetúa la baja adopción y el agotamiento de la mesa de servicios."
      }
    ]
  },

  /* ========================================================================
     MES 6 — Cuadro de Mando Semáforo y Comité Ejecutivo Go / No-Go
     ======================================================================== */
  month6: {
    briefing: "Auditorio del Comité Directivo (Mes 6 · RA3). Llegó el momento de responder la pregunta rectora: «¿Cómo demuestro que este proyecto vale la pena?». Inspecciona tu tablero semáforo acumulado, ejecuta remediación de cierre y responde las 3 preguntas incisivas del Comité.",
    tip: "Pista (Lecturas 119 y 087 · Caso 093): Nunca promedies un indicador ROJO de continuidad (como Documentación al 70 %) con indicadores verdes. Además, «0 incidentes registrados» no equivale automáticamente a «riesgo cero» sin cobertura de monitoreo.",
    remediationChoices: [
      {
        id: "rem_full",
        label: "Plan de Continuidad: Cerrar documentación crítica + auditar cobertura de logs + guía sedes",
        costCOP: 1500000,
        docsBoost: 18,
        adoptionBoost: 6,
        desc: "Elimina dependencia de una sola persona y verifica que el '0 incidentes' esté respaldado por monitoreo real."
      },
      {
        id: "rem_light",
        label: "Solo entregar manual básico sin prueba de recuperación",
        costCOP: 400000,
        docsBoost: 6,
        adoptionBoost: 2,
        desc: "Ahorra reserva hoy, pero mantiene riesgo moderado de continuidad operativa."
      },
      {
        id: "rem_none",
        label: "No invertir en cierre y presentar los datos tal como están",
        costCOP: 0,
        docsBoost: 0,
        adoptionBoost: 0,
        desc: "Conserva reserva, pero expone cualquier indicador en rojo ante el Comité."
      }
    ],
    committeeQuestions: [
      {
        id: "cq1",
        speaker: "sponsor",
        role: "Dr. Álvaro · Sponsor Ejecutivo",
        question: "«Veo mayoría de indicadores en verde o amarillo cercano a la meta, aunque documentación estuvo en 70 % (ROJO). Si promediamos el tablero da bien: ¿aprobamos escalamiento total mañana mismo?»",
        options: [
          {
            id: "cq1_bad",
            text: "Sí, al promediar 6 de 8 métricas positivas el proyecto es un éxito total y puede escalar ya sin condiciones.",
            score: 0,
            feedback: "Error crítico de gobernanza (Lectura 119, p. 5): jamás se promedia un indicador ROJO de continuidad/seguridad con verdes; escalar sin documentación multiplica el riesgo de caída."
          },
          {
            id: "cq1_good",
            text: "No debemos promediar un indicador rojo crítico: propongo continuidad condicionada a cerrar documentación de recuperación y diagnosticar barreras en sedes externas antes de escalar.",
            score: 35,
            feedback: "¡Riguroso! Reconoces que un indicador crítico rojo condiciona el escalamiento y presentas condiciones verificables para proteger la sostenibilidad."
          }
        ]
      },
      {
        id: "cq2",
        speaker: "dev",
        role: "Oficial de Seguridad en Comité",
        question: "«El tablero reporta 0 incidentes de exposición de datos personales. ¿Eso garantiza que nuestro riesgo de privacidad Ley 1581 es exactamente cero?»",
        options: [
          {
            id: "cq2_bad",
            text: "Sí, 0 incidentes registrados demuestra matemáticamente que el sistema es 100 % invulnerable.",
            score: 0,
            feedback: "Falacia de medición (NIST SP 800-55v1 / Lectura 119): «cero incidentes registrados ≠ riesgo cero»; puede reflejar subregistro o falta de cobertura de monitoreo."
          },
          {
            id: "cq2_good",
            text: "No: 0 incidentes es positivo, pero solo es confiable si demostramos cobertura real de monitoreo, auditoría mensual de logs enmascarados y pruebas periódicas de R4.",
            score: 35,
            feedback: "¡Excelente rigor en ciberseguridad! Separas ausencia de incidentes registrados de evidencia verificable de cobertura de controles."
          }
        ]
      },
      {
        id: "cq3",
        speaker: "analyst",
        role: "Dirección Financiera en Comité",
        question: "«El reporte del Mes 6 dice 41 % de resolución, pero el acumulado M4–M6 marca 34,04 %. ¿Por qué difieren y cómo aseguramos sostenibilidad económica?»",
        options: [
          {
            id: "cq3_bad",
            text: "Usemos solo el 41 % del último mes para el acta porque se ve mejor y el OPEX de nube se absorbe solo.",
            score: 0,
            feedback: "Ocultar denominadores (Lectura 119) y omitir el TCO/OPEX post-cierre (Lectura 087) rompe la transparencia directiva y compromete la sostenibilidad financiera."
          },
          {
            id: "cq3_good",
            text: "Ambos datos se reportan con su denominador (41 % muestra tendencia positiva reciente; 34,04 % es el agregado del piloto) y presupuestamos OPEX de nube + soporte en el presupuesto recurrente TI.",
            score: 30,
            feedback: "¡Sobresaliente! Reportas con rigor estadístico (denominadores explícitos) y aseguras sostenibilidad económica (TCO/OPEX) tras el cierre del proyecto."
          }
        ]
      }
    ],
    verdictChoices: [
      { id: "scale_unconditional", label: "Escalar ya a todas las sedes sin condiciones" },
      { id: "continue_conditional", label: "Continuidad Condicionada (cerrar brechas críticas y escalar por fases)" },
      { id: "restructure", label: "Pausar y reestructurar arquitectura/presupuesto antes de continuar" },
      { id: "close_retire", label: "Cierre controlado / retiro por inviabilidad o brecha grave" }
    ]
  },

  /* ========================================================================
     MODO DESAFÍO EXPRESS — SOC Aumentado en Red de 4 Clínicas (B3)
     ======================================================================== */
  socCampaign: {
    title: "Desafío Express: SOC Aumentado · Red de 4 Clínicas",
    subtitle: "Transferencia práctica del Caso B3 (Unidad 2 · RA2–RA3)",
    context: "Eres Coordinador de Infraestructura designado Líder de Proyecto a medio tiempo. 3 analistas SOC en turnos de 8 h enfrentan >6.000 alertas/día (revisan <20 %, MTTD = 36 h). Proyecto de 9 meses para SIEM con IA (1,2× costo anual SOC). El Ingeniero de Datos contratado solo dura 6 meses y la Clínica 4 tiene enlace inestable.",
    clinics: [
      { id: "C1", name: "Clínica Central", alerts: "2.400/d", link: "Fibra 1 Gbps · Estable", status: "ok" },
      { id: "C2", name: "Clínica Norte", alerts: "1.600/d", link: "Fibra 500 Mbps · Estable", status: "ok" },
      { id: "C3", name: "Clínica Sur", alerts: "1.350/d", link: "Fibra 500 Mbps · Estable", status: "ok" },
      { id: "C4", name: "Clínica 4 (Periférica)", alerts: "650/d", link: "Enlace Inestable · Sin respaldo", status: "alert" }
    ],
    decisions: [
      {
        id: "soc1",
        step: "Crisis 1 de 3 · Liderazgo y Resistencia Humana",
        speaker: "Analista Jefe SOC (3 analistas en turnos 24/7)",
        quote: "«Nos piden validar alertas del SIEM fuera de turno para entrenar una IA que nos va a dejar sin empleo. No vamos a participar.»",
        options: [
          {
            id: "soc1_a",
            title: "Prometer estabilidad laboral absoluta y pedir apoyo el sábado",
            tag: "Fuera de Autoridad",
            effects: { human: -20, legal: 0, sustain: -10 },
            feedback: "Penalizado (Lectura 130, p. 4): Un líder de proyecto no puede prometer estabilidad laboral que compete a Gerencia ni planificar horas fuera de turno sin acuerdo operativo."
          },
          {
            id: "soc1_b",
            title: "Imponerlo como orden directa de Gerencia Administrativa",
            tag: "Directivo Rígido",
            effects: { human: -25, legal: 0, sustain: -15 },
            feedback: "Penalizado (Lectura 032): Aumenta resistencia emocional y sabotaje pasivo; sin el criterio experto de los analistas, el modelo SIEM/IA quedará mal calibrado."
          },
          {
            id: "soc1_c",
            title: "Liberar 8 h/sem dentro de turno (24 h total) con cobertura + co-diseño de reglas + consulta oficial a Gerencia",
            tag: "Liderazgo Situacional Óptimo",
            effects: { human: 30, legal: 5, sustain: 20 },
            feedback: "¡Excelente (Lecturas 128 y 130)! Proteges turnos 24/7, das protagonismo experto a los analistas en reglas de priorización y canalizas formalmente a Gerencia la inquietud sobre roles."
          }
        ]
      },
      {
        id: "soc2",
        step: "Crisis 2 de 3 · Privacidad de Pacientes y Proveedor SIEM",
        speaker: "Ejecutivo del Proveedor SIEM en la Nube",
        quote: "«Para no atrasar el cronograma, suban hoy mismo los logs crudos de las 4 clínicas a nuestra nube. Sí, algunos campos traen nombres de pacientes, pero les firmamos un correo de confidencialidad.»",
        options: [
          {
            id: "soc2_a",
            title: "Aceptar el correo de confidencialidad y subir los logs hoy mismo",
            tag: "Brecha Crítica Ley 1581",
            effects: { human: -5, legal: -40, sustain: -15 },
            feedback: "Error grave (Lectura 112, p. 5): Un acuerdo con proveedor NO transfiere la responsabilidad institucional ni evita sanciones/daños por exponer datos sensibles de salud."
          },
          {
            id: "soc2_b",
            title: "Frenar la subida, completar inventario de fuentes, validar con Oficial de Datos y probar anonimización (tarjeta roja Kanban)",
            tag: "Evitar + Mitigar Gobernado",
            effects: { human: 10, legal: 35, sustain: 15 },
            feedback: "¡Blindaje Legal ejemplar! Aplicas Evitar sobre el envío crudo + Mitigar con anonimización verificada y priorizas el bloqueo como tarjeta roja en el tablero Kanban."
          },
          {
            id: "soc2_c",
            title: "Subir solo los logs de Clínica 4 porque tiene menos pacientes",
            tag: "Brecha Parcial Inaceptable",
            effects: { human: -5, legal: -25, sustain: -10 },
            feedback: "La protección de datos sensibles de salud no depende del tamaño de la sede; además Clínica 4 tiene enlace inestable y carece de inventario completo."
          }
        ]
      },
      {
        id: "soc3",
        step: "Crisis 3 de 3 · Transferencia Post-Mes 6 y Enlace Clínica 4",
        speaker: "Alerta de Sostenibilidad (Contrato Ing. Datos = 6 meses / Proyecto = 9 meses)",
        quote: "«El Ingeniero de Datos termina contrato en el Mes 6, justo cuando el SIEM apenas madura, y la Clínica 4 pierde conexión de logs en horas pico.»",
        options: [
          {
            id: "soc3_a",
            title: "Esperar al Mes 6 a ver si Gerencia renueva y dejar Clínica 4 fuera del piloto sin registro",
            tag: "Deuda de Continuidad",
            effects: { human: -10, legal: -10, sustain: -30 },
            feedback: "Riesgo severo de sostenibilidad (Lecturas 128 y 087): sin transferencia temprana, al irse el Ing. de Datos nadie sabrá mantener reglas/pipelines, y Clínica 4 quedará ciega (>36 h MTTD)."
          },
          {
            id: "soc3_b",
            title: "Agendar transferencia documentada desde Mes 4 con los 3 analistas + buffer/reenvío local y plan de contingencia para Clínica 4",
            tag: "SOC Resiliente y Sostenible",
            effects: { human: 15, legal: 15, sustain: 35 },
            feedback: "¡Arquitectura Sostenible! Garantizas capacidad instalada antes de la salida del especialista en Mes 6 y mitigas la pérdida de visibilidad en Clínica 4 (Causas–Evento–Efecto)."
          },
          {
            id: "soc3_c",
            title: "Entregarle toda la operación futura al proveedor externo indefinidamente",
            tag: "Dependencia Total (Lock-in)",
            effects: { human: -10, legal: -5, sustain: -15 },
            feedback: "Aumenta el TCO futuro y destruye la apropiación interna del SOC; el equipo local debe gobernar reglas y continuidad."
          }
        ]
      }
    ]
  }
};
