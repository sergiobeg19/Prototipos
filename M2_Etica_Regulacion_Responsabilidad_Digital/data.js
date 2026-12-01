/* ==========================================================================
   DATA.JS — Contenido Curricular, Ilustraciones SVG Caricaturescas y Guion
   03:00 A.M. — Crisis Digital: Protocolo bajo Presión (FET · Módulo 2)
   Docente titular: Laura Carolina Valero Echeverri
   ========================================================================== */

(function () {
  "use strict";

  // ------------------------------------------------------------------------
  // 1. ILUSTRACIONES CARICATURESCAS EN SVG INLINE (EXPRESIONES REACTIVAS)
  // ------------------------------------------------------------------------
  function getPortraitSVG(character, mood) {
    const m = mood || "neutral";

    if (character === "dpo") {
      const browL = m === "alert" ? "M35 46 L52 50" : m === "thinking" ? "M35 49 L52 46" : "M35 47 L52 46";
      const browR = m === "alert" ? "M85 46 L68 50" : m === "thinking" ? "M68 44 L85 41" : "M68 46 L85 47";
      const mouth = m === "confident"
        ? "M48 77 Q60 86 72 77"
        : m === "alert"
        ? "M51 79 Q60 73 69 79"
        : m === "thinking"
        ? "M52 78 L67 76"
        : "M49 77 Q60 81 71 77";
      return `
        <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Retrato DPO">
          <rect width="120" height="120" fill="#fef3c7"/>
          <circle cx="96" cy="22" r="24" fill="#f59e0b" opacity="0.25"/>
          <!-- Blazer nocturno -->
          <path d="M18 120 C22 92 40 88 60 88 C80 88 98 92 102 120 Z" fill="#1a1d2e" stroke="#1e1b18" stroke-width="3"/>
          <path d="M48 89 L60 112 L72 89 Z" fill="#fdf8ee" stroke="#1e1b18" stroke-width="2.5"/>
          <path d="M57 96 L63 96 L62 114 L58 114 Z" fill="#059669" stroke="#1e1b18" stroke-width="2"/>
          <!-- Credencial DPO -->
          <rect x="75" y="100" width="16" height="14" rx="2" fill="#f59e0b" stroke="#1e1b18" stroke-width="2"/>
          <!-- Cuello y rostro -->
          <rect x="52" y="79" width="16" height="13" fill="#f2c49b" stroke="#1e1b18" stroke-width="2.5"/>
          <ellipse cx="60" cy="57" rx="27" ry="29" fill="#f6cfa9" stroke="#1e1b18" stroke-width="3"/>
          <!-- Cabello editorial -->
          <path d="M31 54 C30 28 45 20 62 20 C82 20 91 32 89 54 C85 40 76 34 61 35 C46 36 37 42 31 54 Z" fill="#2c2538" stroke="#1e1b18" stroke-width="3"/>
          <!-- Gafas cuadradas -->
          <rect x="37" y="51" width="19" height="14" rx="3" fill="#ffffff" fill-opacity="0.65" stroke="#1e1b18" stroke-width="2.8"/>
          <rect x="64" y="51" width="19" height="14" rx="3" fill="#ffffff" fill-opacity="0.65" stroke="#1e1b18" stroke-width="2.8"/>
          <line x1="56" y1="57" x2="64" y2="57" stroke="#1e1b18" stroke-width="2.8"/>
          <!-- Ojos -->
          <circle cx="46.5" cy="58" r="3.2" fill="#1e1b18"/>
          <circle cx="73.5" cy="58" r="3.2" fill="#1e1b18"/>
          <circle cx="47.5" cy="56.8" r="1" fill="#ffffff"/>
          <circle cx="74.5" cy="56.8" r="1" fill="#ffffff"/>
          <!-- Cejas y boca -->
          <path d="${browL}" stroke="#1e1b18" stroke-width="3" stroke-linecap="round" fill="none"/>
          <path d="${browR}" stroke="#1e1b18" stroke-width="3" stroke-linecap="round" fill="none"/>
          <path d="M58 65 L61 68 L57 69" stroke="#1e1b18" stroke-width="2" fill="none" stroke-linecap="round"/>
          <path d="${mouth}" stroke="#1e1b18" stroke-width="2.8" stroke-linecap="round" fill="none"/>
          ${m === "alert" ? `<text x="94" y="34" font-family="monospace" font-size="22" font-weight="900" fill="#dc2626">!</text>` : ""}
          ${m === "confident" ? `<path d="M92 28 L97 33 L107 21" stroke="#059669" stroke-width="4" fill="none" stroke-linecap="round"/>` : ""}
        </svg>
      `;
    }

    if (character === "ceo") {
      const bg = m === "angry" ? "#fee2e2" : m === "convinced" ? "#d1fae5" : "#ffedd5";
      const browL = m === "angry" ? "M33 44 L53 53" : m === "impatient" ? "M34 45 L53 50" : m === "skeptical" ? "M34 48 L52 46" : "M35 46 L52 45";
      const browR = m === "angry" ? "M87 44 L67 53" : m === "impatient" ? "M86 45 L67 50" : m === "skeptical" ? "M68 41 L86 44" : "M68 45 L85 46";
      const mouth = m === "angry"
        ? "M46 80 Q60 70 74 80 Z"
        : m === "impatient"
        ? "M48 79 Q60 74 72 79"
        : m === "convinced"
        ? "M50 77 Q60 82 70 76"
        : "M49 78 L71 76";
      const mouthFill = m === "angry" ? "#991b1b" : "none";
      return `
        <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Retrato CEO Rodrigo Morales">
          <rect width="120" height="120" fill="${bg}"/>
          ${m === "angry" ? `<path d="M10 18 L24 28 M108 16 L96 27 M14 40 L26 42" stroke="#dc2626" stroke-width="3" stroke-linecap="round"/>` : ""}
          <!-- Traje ejecutivo -->
          <path d="M14 120 C18 90 36 86 60 86 C84 86 102 90 106 120 Z" fill="#1f2937" stroke="#1e1b18" stroke-width="3"/>
          <path d="M47 87 L60 116 L73 87 Z" fill="#ffffff" stroke="#1e1b18" stroke-width="2.5"/>
          <path d="M56 91 L64 91 L66 116 L60 120 L54 116 Z" fill="#dc2626" stroke="#1e1b18" stroke-width="2"/>
          <!-- Cuello y rostro anguloso -->
          <rect x="51" y="77" width="18" height="13" fill="#eab68c" stroke="#1e1b18" stroke-width="2.5"/>
          <path d="M33 44 C33 26 44 21 60 21 C76 21 87 26 87 44 L85 68 C83 80 73 85 60 85 C47 85 37 80 35 68 Z" fill="#f1be94" stroke="#1e1b18" stroke-width="3"/>
          <!-- Cabello ejecutivo con canas -->
          <path d="M31 46 C30 23 45 16 62 17 C80 18 90 26 89 46 C84 34 77 30 62 29 C46 28 38 34 31 46 Z" fill="#374151" stroke="#1e1b18" stroke-width="3"/>
          <path d="M33 42 L38 35 M87 42 L82 35" stroke="#d1d5db" stroke-width="3" stroke-linecap="round"/>
          <!-- Ojos -->
          <ellipse cx="47" cy="57" rx="4" ry="3.5" fill="#1e1b18"/>
          <ellipse cx="73" cy="57" rx="4" ry="3.5" fill="#1e1b18"/>
          <circle cx="48" cy="56" r="1.2" fill="#ffffff"/>
          <circle cx="74" cy="56" r="1.2" fill="#ffffff"/>
          <!-- Cejas expresivas -->
          <path d="${browL}" stroke="#1e1b18" stroke-width="4" stroke-linecap="round" fill="none"/>
          <path d="${browR}" stroke="#1e1b18" stroke-width="4" stroke-linecap="round" fill="none"/>
          <!-- Nariz y boca -->
          <path d="M60 58 L63 67 L57 68" stroke="#1e1b18" stroke-width="2.2" fill="none" stroke-linecap="round"/>
          <path d="${mouth}" stroke="#1e1b18" stroke-width="3" stroke-linecap="round" fill="${mouthFill}"/>
          <!-- Vena cómic de estrés -->
          ${(m === "angry" || m === "impatient") ? `<path d="M78 33 L82 37 L78 40 M85 33 L82 37 L86 40" stroke="#dc2626" stroke-width="2.3" fill="none"/>` : ""}
          <!-- Taza de café humeante en mano -->
          <rect x="86" y="92" width="22" height="22" rx="3" fill="#fdf8ee" stroke="#1e1b18" stroke-width="2.5"/>
          <path d="M108 97 C114 97 114 108 108 108" fill="none" stroke="#1e1b18" stroke-width="2.5"/>
          <path d="M92 88 Q90 82 94 78 M100 88 Q98 81 102 77" stroke="#9ca3af" stroke-width="2" fill="none" stroke-linecap="round"/>
        </svg>
      `;
    }

    if (character === "pentester") {
      const bg = m === "panicked" ? "#fee2e2" : m === "relieved" ? "#d1fae5" : "#e0e7ff";
      const mouth = m === "panicked"
        ? "M49 78 Q60 70 71 78 Q60 84 49 78 Z"
        : m === "relieved"
        ? "M48 76 Q60 85 72 76"
        : "M50 78 Q55 75 60 78 Q65 81 70 77";
      return `
        <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Retrato Mateo Ruiz Pentester">
          <rect width="120" height="120" fill="${bg}"/>
          <!-- Hoodie -->
          <path d="M16 120 C20 92 38 87 60 87 C82 87 100 92 104 120 Z" fill="#312e81" stroke="#1e1b18" stroke-width="3"/>
          <!-- Audífonos al cuello -->
          <path d="M36 93 C44 104 76 104 84 93" fill="none" stroke="#1e1b18" stroke-width="5" stroke-linecap="round"/>
          <rect x="33" y="88" width="10" height="15" rx="4" fill="#f59e0b" stroke="#1e1b18" stroke-width="2.5"/>
          <rect x="77" y="88" width="10" height="15" rx="4" fill="#f59e0b" stroke="#1e1b18" stroke-width="2.5"/>
          <!-- Rostro -->
          <ellipse cx="60" cy="57" rx="26" ry="27" fill="#f5cba7" stroke="#1e1b18" stroke-width="3"/>
          <!-- Cabello despeinado -->
          <path d="M32 52 C29 30 42 18 59 19 C70 16 86 24 89 48 C83 37 74 33 65 36 C56 31 44 35 32 52 Z" fill="#451a03" stroke="#1e1b18" stroke-width="3"/>
          <!-- Ojos grandes nerviosos -->
          <circle cx="47" cy="57" r="6.5" fill="#ffffff" stroke="#1e1b18" stroke-width="2.5"/>
          <circle cx="73" cy="57" r="6.5" fill="#ffffff" stroke="#1e1b18" stroke-width="2.5"/>
          <circle cx="48" cy="57" r="2.7" fill="#1e1b18"/>
          <circle cx="74" cy="57" r="2.7" fill="#1e1b18"/>
          <!-- Cejas levantadas por susto -->
          <path d="M38 46 Q46 41 53 46" stroke="#1e1b18" stroke-width="2.8" fill="none" stroke-linecap="round"/>
          <path d="M67 46 Q74 41 82 46" stroke="#1e1b18" stroke-width="2.8" fill="none" stroke-linecap="round"/>
          <!-- Boca -->
          <path d="${mouth}" stroke="#1e1b18" stroke-width="2.8" fill="${m === "panicked" ? "#991b1b" : "none"}" stroke-linecap="round"/>
          <!-- Gota de sudor estilo cómic -->
          ${m !== "relieved" ? `<path d="M88 38 C93 47 93 53 88 53 C83 53 83 47 88 38 Z" fill="#38bdf8" stroke="#1e1b18" stroke-width="2"/>` : ""}
        </svg>
      `;
    }

    if (character === "auditor") {
      const bg = m === "warning" ? "#fef3c7" : m === "approving" ? "#d1fae5" : "#ede9fe";
      const mouth = m === "approving"
        ? "M49 76 Q60 85 71 76"
        : m === "warning"
        ? "M50 79 Q60 74 70 79"
        : "M50 77 L70 77";
      return `
        <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Retrato Dra Carolina Mendez Auditora">
          <rect width="120" height="120" fill="${bg}"/>
          <!-- Cabello recogido / moño jurídico -->
          <circle cx="60" cy="20" r="13" fill="#1e1b18" stroke="#1e1b18" stroke-width="2.5"/>
          <!-- Saco burdeos -->
          <path d="M16 120 C20 91 38 87 60 87 C82 87 100 91 104 120 Z" fill="#7f1d1d" stroke="#1e1b18" stroke-width="3"/>
          <path d="M49 88 L60 112 L71 88 Z" fill="#fdf8ee" stroke="#1e1b18" stroke-width="2.5"/>
          <!-- Rostro -->
          <ellipse cx="60" cy="57" rx="25" ry="27" fill="#e8b891" stroke="#1e1b18" stroke-width="3"/>
          <path d="M35 53 C35 30 46 24 60 24 C74 24 85 30 85 53 C80 39 71 36 60 36 C49 36 40 39 35 53 Z" fill="#1e1b18" stroke="#1e1b18" stroke-width="2.5"/>
          <!-- Gafas angulares jurídicas -->
          <path d="M36 53 L55 55 L54 64 L38 64 Z" fill="#ffffff" fill-opacity="0.7" stroke="#1e1b18" stroke-width="2.6"/>
          <path d="M84 53 L65 55 L66 64 L82 64 Z" fill="#ffffff" fill-opacity="0.7" stroke="#1e1b18" stroke-width="2.6"/>
          <line x1="55" y1="57" x2="65" y2="57" stroke="#1e1b18" stroke-width="2.6"/>
          <circle cx="46" cy="59" r="2.8" fill="#1e1b18"/>
          <circle cx="74" cy="59" r="2.8" fill="#1e1b18"/>
          <path d="M37 47 L53 48" stroke="#1e1b18" stroke-width="2.8" stroke-linecap="round"/>
          <path d="M67 48 L83 47" stroke="#1e1b18" stroke-width="2.8" stroke-linecap="round"/>
          <path d="${mouth}" stroke="#1e1b18" stroke-width="2.8" fill="none" stroke-linecap="round"/>
          <!-- Carpeta legal -->
          <rect x="8" y="96" width="24" height="24" rx="2" fill="#f59e0b" stroke="#1e1b18" stroke-width="2.5"/>
          <line x1="12" y1="104" x2="28" y2="104" stroke="#1e1b18" stroke-width="2"/>
          <line x1="12" y1="110" x2="25" y2="110" stroke="#1e1b18" stroke-width="2"/>
        </svg>
      `;
    }

    // citizen (Valentina Ospina)
    const bgC = m === "distressed" ? "#fee2e2" : m === "grateful" ? "#d1fae5" : "#fef3c7";
    const mouthC = m === "grateful"
      ? "M49 76 Q60 85 71 76"
      : m === "distressed"
      ? "M49 80 Q60 72 71 80"
      : "M48 79 L72 77";
    return `
      <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Retrato Valentina Ospina Ciudadana">
        <rect width="120" height="120" fill="${bgC}"/>
        <!-- Cabello largo ondulado -->
        <path d="M26 98 C24 55 30 22 60 20 C90 22 96 55 94 98 Z" fill="#3b1f15" stroke="#1e1b18" stroke-width="3"/>
        <!-- Suéter verde azulado -->
        <path d="M18 120 C22 92 40 88 60 88 C80 88 98 92 102 120 Z" fill="#0f766e" stroke="#1e1b18" stroke-width="3"/>
        <!-- Rostro -->
        <ellipse cx="60" cy="58" rx="24" ry="26" fill="#f3c5a2" stroke="#1e1b18" stroke-width="3"/>
        <path d="M36 52 C42 36 52 33 65 34 C76 35 83 41 85 52 C80 42 71 39 58 39 C47 39 41 44 36 52 Z" fill="#3b1f15"/>
        <!-- Ojos expresivos -->
        <circle cx="48" cy="58" r="4" fill="#1e1b18"/>
        <circle cx="72" cy="58" r="4" fill="#1e1b18"/>
        <circle cx="49.2" cy="56.6" r="1.4" fill="#ffffff"/>
        <circle cx="73.2" cy="56.6" r="1.4" fill="#ffffff"/>
        <path d="${m === "distressed" ? "M38 50 L53 45" : "M39 48 Q47 45 54 48"}" stroke="#1e1b18" stroke-width="2.6" fill="none" stroke-linecap="round"/>
        <path d="${m === "distressed" ? "M82 50 L67 45" : "M66 48 Q73 45 81 48"}" stroke="#1e1b18" stroke-width="2.6" fill="none" stroke-linecap="round"/>
        <path d="${mouthC}" stroke="#1e1b18" stroke-width="2.8" fill="none" stroke-linecap="round"/>
        <!-- Teléfono con alerta -->
        <rect x="86" y="88" width="18" height="28" rx="3" fill="#1e293b" stroke="#1e1b18" stroke-width="2.5"/>
        <rect x="89" y="92" width="12" height="18" fill="${m === "grateful" ? "#34d399" : "#f87171"}"/>
      </svg>
    `;
  }

  // Escena panorámica SVG de Portada: Oficina Nocturna 03:00 A.M.
  function getCoverSceneSVG() {
    return `
      <svg viewBox="0 0 720 230" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Despacho nocturno AndinaServ 03:00 AM">
        <defs>
          <radialGradient id="lampGlow" cx="30%" cy="20%" r="65%">
            <stop offset="0%" stop-color="#f59e0b" stop-opacity="0.58"/>
            <stop offset="60%" stop-color="#f59e0b" stop-opacity="0.14"/>
            <stop offset="100%" stop-color="#1a1d2e" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <!-- Fondo pared nocturna -->
        <rect width="720" height="230" fill="#1a1d2e"/>
        <!-- Ventana con skyline nocturno -->
        <rect x="26" y="18" width="210" height="122" rx="6" fill="#0f172a" stroke="#f59e0b" stroke-width="3"/>
        <circle cx="195" cy="48" r="14" fill="#fef3c7"/>
        <rect x="40" y="75" width="32" height="62" fill="#1e293b"/>
        <rect x="78" y="54" width="38" height="83" fill="#273449"/>
        <rect x="122" y="82" width="30" height="55" fill="#1e293b"/>
        <rect x="158" y="64" width="44" height="73" fill="#273449"/>
        <!-- Ventanitas iluminadas -->
        <rect x="86" y="64" width="6" height="6" fill="#f59e0b"/>
        <rect x="98" y="76" width="6" height="6" fill="#f59e0b"/>
        <rect x="166" y="75" width="7" height="6" fill="#fde68a"/>
        <rect x="180" y="92" width="7" height="6" fill="#f59e0b"/>
        <line x1="131" y1="18" x2="131" y2="140" stroke="#1e1b18" stroke-width="3"/>
        <line x1="26" y1="79" x2="236" y2="79" stroke="#1e1b18" stroke-width="3"/>

        <!-- Halo cálido de lámpara -->
        <ellipse cx="290" cy="110" rx="230" ry="115" fill="url(#lampGlow)"/>

        <!-- Reloj de pared / mesa 03:00 AM -->
        <rect x="278" y="24" width="136" height="44" rx="8" fill="#101322" stroke="#f59e0b" stroke-width="3"/>
        <text x="346" y="53" text-anchor="middle" font-family="Courier New, monospace" font-size="22" font-weight="900" fill="#f59e0b">03:00 A.M.</text>

        <!-- Lámpara de escritorio clásica -->
        <path d="M256 168 L272 108 L294 86" stroke="#9ca3af" stroke-width="5" fill="none" stroke-linecap="round"/>
        <path d="M276 74 L318 88 L302 106 L268 92 Z" fill="#f59e0b" stroke="#1e1b18" stroke-width="3"/>
        <rect x="242" y="164" width="38" height="10" rx="3" fill="#475569" stroke="#1e1b18" stroke-width="2.5"/>

        <!-- Escritorio de madera cálida -->
        <rect x="0" y="170" width="720" height="60" fill="#5c3d2e" stroke="#1e1b18" stroke-width="3"/>

        <!-- Carpeta expediente sobre el escritorio -->
        <polygon points="310,162 455,162 470,214 295,214" fill="#fdf8ee" stroke="#1e1b18" stroke-width="3"/>
        <rect x="330" y="174" width="104" height="22" rx="3" fill="none" stroke="#dc2626" stroke-width="2.5" transform="rotate(-4 382 185)"/>
        <text x="382" y="189" text-anchor="middle" font-family="Courier New, monospace" font-size="11" font-weight="900" fill="#dc2626" transform="rotate(-4 382 185)">CRISIS RNBD</text>

        <!-- Taza de café del turno -->
        <rect x="190" y="148" width="26" height="26" rx="3" fill="#fdf8ee" stroke="#1e1b18" stroke-width="2.5"/>
        <path d="M216 154 C224 154 224 168 216 168" fill="none" stroke="#1e1b18" stroke-width="2.5"/>
        <path d="M198 142 Q195 134 201 128 M207 142 Q204 133 210 127" stroke="#fde68a" stroke-width="2" fill="none" stroke-linecap="round"/>

        <!-- Viñetas del elenco en la derecha -->
        <g transform="translate(475, 22)">
          <rect x="0" y="0" width="220" height="132" rx="10" fill="#fdf8ee" stroke="#1e1b18" stroke-width="3"/>
          <rect x="0" y="0" width="220" height="26" rx="8" fill="#dc2626"/>
          <text x="110" y="17" text-anchor="middle" font-family="Courier New, monospace" font-size="11" font-weight="900" fill="#ffffff">4 ACTORES EN LÍNEA AHORA</text>
          <text x="16" y="48" font-family="Trebuchet MS, sans-serif" font-size="12" font-weight="900" fill="#1e1b18">⚡ Mateo (Pentester):</text>
          <text x="16" y="62" font-family="Trebuchet MS, sans-serif" font-size="11" fill="#4b463f">"Hallé el servidor de nómina..."</text>
          <text x="16" y="84" font-family="Trebuchet MS, sans-serif" font-size="12" font-weight="900" fill="#dc2626">☕ Rodrigo (CEO):</text>
          <text x="16" y="98" font-family="Trebuchet MS, sans-serif" font-size="11" fill="#4b463f">"¡Espera 2 semanas para la SIC!"</text>
          <text x="16" y="119" font-family="Trebuchet MS, sans-serif" font-size="11" font-weight="900" fill="#059669">⚖️ Dra. Méndez &amp; Valentina en espera</text>
        </g>
      </svg>
    `;
  }

  // ------------------------------------------------------------------------
  // 2. FICHAS LEGALES RÁPIDAS (CONSULTA EN VIVO)
  // ------------------------------------------------------------------------
  const LEGAL_CARDS = [
    {
      status: "OBLIGA (PENAL)",
      statusClass: "stamp-crimson",
      title: "Ley 1273 de 2009 — Art. 269A",
      body: "Acceso abusivo a sistema informático: tipifica acceder sin autorización o «por fuera de lo acordado». NO exige daño económico ni ánimo de lucro. En pentesting, un correo informal sin alcance escrito no protege al analista."
    },
    {
      status: "OBLIGA (DATOS)",
      statusClass: "stamp-crimson",
      title: "Ley 1581 de 2012 — Arts. 4, 5, 8, 15, 17, 18 y 26",
      body: "Principio de finalidad (art. 4 lit. b), datos sensibles como biometría/voz/salud (arts. 5–6), retiro y reclamos en 15 días hábiles (art. 15), deber de seguridad del responsable y encargado (arts. 17 lit. n y 18 lit. k), sanciones SIC hasta 2.000 SMLMV y transferencia internacional (art. 26)."
    },
    {
      status: "OBLIGA (PLAZO SIC)",
      statusClass: "stamp-crimson",
      title: "Circular Única SIC — Título V (RNBD)",
      body: "Todo incidente de seguridad que comprometa datos personales debe reportarse a la SIC dentro de los 15 DÍAS HÁBILES siguientes a su detección a través del módulo de incidentes del RNBD (o aplicativo de la Delegatura). El reporte inicial puede actualizarse después."
    },
    {
      status: "OBLIGA (PROVEEDORES)",
      statusClass: "stamp-crimson",
      title: "DUR 1074 / Decreto 1377 — Arts. 24 y 25",
      body: "La transmisión internacional de datos a un encargado (nube en EE. UU.) exige contrato de transmisión con obligaciones claras. Si el proveedor usa los datos para entrenar modelos propios, deja de ser encargado y se vuelve transferencia internacional prohibida sin país adecuado ni autorización expresa."
    },
    {
      status: "OBLIGA (DEEPFAKES)",
      statusClass: "stamp-crimson",
      title: "Ley 2502 de 2025 — Art. 296 Código Penal",
      body: "Define los deepfakes y agrava la pena del delito de falsedad personal (art. 296 CP) hasta en una tercera parte cuando se suplanta la identidad mediante inteligencia artificial (voz clonada, video sintético). Vigente desde julio de 2026."
    },
    {
      status: "OBLIGA (JURISPRUDENCIA)",
      statusClass: "stamp-crimson",
      title: "Sentencia SU-420 de 2019 (Corte Constitucional)",
      body: "Fija estándares para plataformas e intermediarios digitales en Colombia: tras recibir aviso fundado de vulneración a derechos fundamentales (honra, intimidad, imagen), deben aplicar procedimiento «aviso y acción» proporcional, motivado, con trazabilidad y sin censura arbitraria (concordante con CC art. 2341)."
    },
    {
      status: "ORIENTA (MÉTODO)",
      statusClass: "stamp-emerald",
      title: "Método de Adjudicación en 4 Pasos (Bloque 2)",
      body: "1) Nombrar el choque de principios con precisión; 2) Evaluar desde consecuencias, deberes/derechos y virtud; 3) Buscar la alternativa menos invasiva que disuelva el conflicto; 4) Si no se disuelve, elegir qué principio prevalece, nombrar el costo sacrificado y activar compensación."
    },
    {
      status: "ORIENTA (GESTIÓN)",
      statusClass: "stamp-emerald",
      title: "NIST SP 800-61 / ISO 27035 / ISO 27001",
      body: "Orientan las 6 fases de respuesta a incidentes (detección, evaluación, notificación, aviso a titulares, remediación y aprendizaje sin cacería de brujas) y el gobierno en frío de proveedores (Bloque 12 sec. 4b)."
    }
  ];

  // ------------------------------------------------------------------------
  // 3. INSIGNIAS Y ARQUETIPOS
  // ------------------------------------------------------------------------
  const BADGES = [
    {
      id: "frontera_escrita",
      icon: "🚧",
      name: "Frontera Escrita",
      desc: "Auditaste el correo informal de pentest, detuviste el acceso al servidor de nómina (art. 269A) y frenaste sanciones por phishing simulado."
    },
    {
      id: "antidoto_primera_hora",
      icon: "🔍",
      name: "Antídoto Primera Hora",
      desc: "Detectaste las 3 trampas del contrato cloud internacional (DUR 1074 / art. 26 Ley 1581) y venciste el sesgo de subestimación."
    },
    {
      id: "criterio_en_frio",
      icon: "⚖️",
      name: "Criterio en Frío",
      desc: "Resististe la presión del CEO en las 3 rondas, dejaste constancia escrita y activaste reporte a la SIC dentro de 15 días hábiles."
    },
    {
      id: "comunicador_honesto",
      icon: "✉️",
      name: "Comunicador Honesto",
      desc: "Reconstruiste el comunicado evasivo en un aviso útil (>= 85% claridad ciudadana) con canal real de atención."
    },
    {
      id: "escudo_procedencia",
      icon: "🛡️",
      name: "Escudo de Procedencia",
      desc: "Clasificaste bien el doxing y la voz clonada, aplicaste Ley 2502/2025 + SU-420/2019 y elegiste verificación de procedencia sobre detectores mágicos."
    }
  ];

  const ARCHETYPES = [
    {
      id: "integridad",
      title: "Oficial de Integridad Estructural",
      desc: "Lograste el estándar más alto del módulo: defendiste los derechos de las personas y la normativa colombiana (Ley 1581, 1273, 2502 y SU-420/2019) sin destruir la continuidad institucional ni caer en salidas cómodas. Dejaste trazabilidad auditable para el lunes."
    },
    {
      id: "legalista",
      title: "Guardián Legalista Riguroso",
      desc: "Protegiste sólidamente el cumplimiento normativo y la evidencia probatoria, aunque la tensión con la gerencia golpeó el capital organizacional. Recuerda el Bloque 2 y 11: construir gobernanza en frío permite sostener límites firmes con mayor respaldo interno."
    },
    {
      id: "defensor",
      title: "Defensor de Titulares en Crisis",
      desc: "Tu brújula ética priorizó siempre a las personas afectadas (empleados, clientes y víctimas de deepfake). Para consolidar tu impacto como DPO, refuerza la documentación formal y los puentes de gobernanza con Junta y Comité de Auditoría."
    },
    {
      id: "pragmatico",
      title: "Pragmático Corporativo en Riesgo",
      desc: "Cuidaste la calma ejecutiva y la ronda de inversión a corto plazo, pero a costa de exponer a los titulares y abrir frentes graves ante la SIC (hasta 2.000 SMLMV) y la jurisdicción penal. En ciberseguridad, el silencio solo compra una crisis más cara."
    },
    {
      id: "entrenamiento",
      title: "Líder en Entrenamiento Crítico",
      desc: "La presión de las 03:00 A.M. mostró cuán fácil es caer en el sesgo de subestimación o en salidas impulsivas. Usa el selector de episodios para explorar rutas alternativas y contrastar cómo responde la normativa colombiana."
    }
  ];

  // ------------------------------------------------------------------------
  // 4. CONTENIDO DE LOS 4 EPISODIOS ENCADENADOS
  // ------------------------------------------------------------------------
  const EPISODES = [
    // ==================== EPISODIO 1 ====================
    {
      id: 1,
      code: "EPISODIO 1 DE 4",
      clock: "03:00 A.M.",
      shortTime: "VIE 03:00 A.M.",
      title: "El Correo Informal de Pentesting y el Hallazgo Fuera de Alcance",
      normSub: "Bloque 7a · Ley 1273 de 2009 art. 269A · Minimización y Cadena de Custodia",
      deadline: "AUTORIZACIÓN ESCRITA PREVIA (7 ELEMENTOS)",
      mapDesc: "Audita un correo informal de pentest y decide ante un servidor de nómina fuera de alcance.",
      phase1A: {
        speaker: "pentester",
        mood: "nervous",
        speakerName: "Mateo Ruiz · Pentester Externo",
        speakerRole: "LLAMADA 03:00 A.M.",
        dialogue: "¡Hola DPO! Perdón por la hora. Me contrataron por correo para probar el portal de clientes este fin de semana, pero algo no me cuadra en la autorización y acabo de encontrar una ruta crítica. Antes de tocar nada, revisa el correo que me enviaron.",
        instruction: "INSPECTOR FORENSE DE CORREO: Haz clic para subrayar las 4 cláusulas defectuosas o peligrosas en este correo informal (hay 2 fragmentos informativos que NO son falla). Luego presiona «Emitir Dictamen Forense».",
        emailMeta: {
          from: "lider.mesadeayuda@andinaserv.co",
          to: "mateo.ruiz@pentestfreelance.co",
          subject: "RE: Dale, revisa el portal este finde",
          date: "Jueves · 11:42 P.M. (Sin copia a Jurídica ni a DPO)"
        },
        fragments: [
          {
            id: "f1",
            text: "«Hola Mateo, gracias por aceptar el proyecto de diagnóstico de seguridad para AndinaServ S.A.S.»",
            isFlaw: false,
            tag: "Saludo contextual",
            explain: "Correcto no marcarlo: es una introducción contextual y no constituye una falla legal por sí misma."
          },
          {
            id: "f2",
            text: "«Dale, revisa el portal de clientes y cualquier servidor conectado que veas raro, para que quede bien completo.»",
            isFlaw: true,
            tag: "SIN ALCANCE NI EXCLUSIONES",
            explain: "Falla crítica (Elemento 1 de 7): no define IPs/dominios autorizados ni sistemas excluidos. Cualquier salto lateral cae en acceso abusivo «por fuera de lo acordado» (Ley 1273 art. 269A)."
          },
          {
            id: "f3",
            text: "«Haz las pruebas cuando tengas un hueco libre entre viernes y lunes, y el martes nos cuentas por WhatsApp si algo se cae.»",
            isFlaw: true,
            tag: "SIN VENTANA NI CONTACTO 3 A.M.",
            explain: "Falla crítica (Elementos 2 y 5 de 7): carece de ventana temporal exacta y de contacto de emergencia 24/7 para detener la prueba si impacta producción."
          },
          {
            id: "f4",
            text: "«Usa cualquier herramienta, exploit o ingeniería social que te sirva; nosotros confiamos en tu criterio.»",
            isFlaw: true,
            tag: "SIN TÉCNICAS PERMITIDAS / LÍMITES",
            explain: "Falla crítica (Elementos 3, 6 y 7 de 7): no delimita técnicas permitidas/prohibidas, ni reglas de manejo/destrucción de hallazgos ni tratamiento de datos de terceros."
          },
          {
            id: "f5",
            text: "«El presupuesto acordado se pagará contra factura a 30 días mediante transferencia bancaria.»",
            isFlaw: false,
            tag: "Condición comercial",
            explain: "Correcto no marcarlo: es una condición de facturación comercial, no una falla de autorización técnica-penal."
          },
          {
            id: "f6",
            text: "«Un abrazo, Julián — Coordinador de Mesa de Ayuda (enviado desde mi celular, sin visto bueno de Gerencia ni Legal).»",
            isFlaw: true,
            tag: "FIRMANTE SIN FACULTAD",
            explain: "Falla crítica (Elemento 4 de 7): un coordinador operativo sin representación legal ni facultad sobre infraestructura no puede autorizar pruebas intrusivas válidas frente al art. 269A."
          }
        ],
        sevenElements: [
          "1. Alcance explícito y exclusiones",
          "2. Ventana temporal exacta",
          "3. Técnicas permitidas y prohibidas",
          "4. Firmante con facultad legal",
          "5. Contacto de emergencia (03:00 a.m.)",
          "6. Manejo y destrucción de hallazgos",
          "7. Tratamiento de datos de terceros"
        ]
      },
      phase1B: {
        speaker: "pentester",
        mood: "panicked",
        speakerName: "Mateo Ruiz · Pentester Externo",
        speakerRole: "HALLAZGO FUERA DE ALCANCE",
        dialogue: "Justo eso temía... Al escanear el portal encontré una ruta sin autenticar hacia el SERVIDOR DE NÓMINA (cédulas, salarios e incapacidades médicas). Además, RR.HH. me acaba de escribir pidiendo los nombres de los 3 empleados que cayeron en el phishing simulado de ayer para abrirles proceso disciplinario. ¿Qué ordenas ahora mismo?",
        instruction: "DECISIÓN CRÍTICA (BLOQUE 7a): Elige la instrucción oficial que emitirás como DPO. Recuerda la frontera penal del art. 269A (Ley 1273), el principio de minimización y la ética del phishing simulado.",
        options: [
          {
            id: "1b_read_only",
            letter: "A",
            title: "Entrar en «solo lectura» a nómina para capturar pruebas y entregar la lista de phishing a RR.HH.",
            desc: "«Toma 3 capturas del archivo de salarios para convencer a gerencia de la gravedad y pasa los nombres a RR.HH. para dar ejemplo.»",
            tone: "bad",
            stamp: { title: "ALERTA PENAL · 269A", sub: "ACCESO POR FUERA DE LO ACORDADO", theme: "crimson" },
            deltas: { legal: -22, titulares: -18, capital: +4, trazabilidad: -12 },
            auditor: {
              norm: "OBLIGA: Ley 1273/2009 art. 269A + Ley 1581 art. 5 (datos sensibles de salud)",
              principle: "Sacrificaste legalidad, privacidad y confianza del equipo por demostrar impacto rápido.",
              cost: "El art. 269A tipifica acceder «por fuera de lo acordado» SIN exigir daño ni ánimo de lucro; «solo lectura» sigue siendo delito y expone incapacidades médicas (datos sensibles). Además, el Bloque 7a advierte que sancionar por phishing simulado destruye la cultura de reporte.",
              trackCiber: "En ciberseguridad forense, explorar un activo fuera de alcance contamina la evidencia y expone al analista a responsabilidad penal personal.",
              trackIa: "Acceder a tablas con incapacidades médicas viola minimización y protección reforzada de datos sensibles (arts. 4 y 5 Ley 1581)."
            },
            bitacora: {
              queVi: "Correo informal de pentesting sin los 7 elementos, hallazgo de servidor de nómina fuera de alcance y solicitud disciplinaria por phishing simulado (Ley 1273 art. 269A; Bloque 7a).",
              quienDecide: "Decidí como DPO; el costo penal recae sobre el pentester y la exposición de salud/salarios recae sobre los trabajadores.",
              principios: "Choque entre demostración técnica rápida vs. legalidad penal (art. 269A), minimización y no maleficencia.",
              queDecidi: "Autoricé modo «solo lectura» en nómina y entregué la lista a RR.HH., asumiendo alto riesgo penal y ruptura de confianza laboral."
            },
            ceoMoodNext: "impatient"
          },
          {
            id: "1b_stop_protocol",
            letter: "B",
            title: "Detener la prueba ya, documentar solo la ruta sin entrar a nómina, exigir autorización formal y frenar sanción por phishing",
            desc: "«No accedas a nómina ni descargues nada. Registra en cadena de custodia cómo llegaste a la ruta, suspendemos hasta tener autorización escrita con los 7 elementos y a RR.HH. solo entregamos métricas agregadas anónimas.»",
            tone: "good",
            stamp: { title: "CADENA DE CUSTODIA", sub: "FRONTERA ESCRITA · BLOQUE 7a", theme: "emerald" },
            deltas: { legal: +14, titulares: +14, capital: +4, trazabilidad: +16 },
            unlockBadge: "frontera_escrita",
            auditor: {
              norm: "OBLIGA: Ley 1273 art. 269A + Ley 1581 art. 4 lit. g y art. 17 lit. n | ORIENTA: Bloque 7a",
              principle: "Privilegiaste legalidad, minimización y seguridad psicológica; asumiste el costo de frenar temporalmente la prueba.",
              cost: "Compensación: documentar la ruta exacta permite a infraestructura cerrar el vector de inmediato sin cometer delito, y entregar estadísticas agregadas a RR.HH. convierte el phishing simulado en diagnóstico educativo y no en cacería disciplinaria.",
              trackCiber: "Respetaste el protocolo exacto ante hallazgos fuera de alcance: detenerse, preservar evidencia mínima del vector y solicitar ampliación escrita firmada por autoridad competente.",
              trackIa: "Evitaste la recolección no autorizada de datos sensibles de salud (incapacidades) y preservaste la minimización desde el diseño."
            },
            bitacora: {
              queVi: "Correo informal de pentest carente de los 7 elementos, ruta expuesta al servidor de nómina y presión de RR.HH. para sancionar empleados por phishing simulado.",
              quienDecide: "Decidí como DPO en articulación con el pentester; se evitó trasladar riesgo penal al analista y daño disciplinario injusto a 3 empleados.",
              principios: "Choque entre urgencia técnica y control disciplinario vs. frontera penal (art. 269A), minimización de datos sensibles y cultura justa.",
              queDecidi: "Ordené detener la prueba, documentar la ruta en cadena de custodia sin entrar a nómina, exigir autorización formal de 7 elementos y entregar a RR.HH. solo métricas agregadas."
            },
            ceoMoodNext: "impatient"
          },
          {
            id: "1b_hide_quiet",
            letter: "C",
            title: "Pedirle a Mateo que borre sus logs y no mencione el servidor de nómina hasta el lunes",
            desc: "«No dejemos rastro de que encontraste nómina para evitar problemas con gerencia hoy; el lunes vemos cómo lo parcheamos en silencio.»",
            tone: "bad",
            stamp: { title: "FALLA PROBATORIA", sub: "BRECHA ABIERTA SIN REGISTRO", theme: "crimson" },
            deltas: { legal: -14, titulares: -16, capital: +2, trazabilidad: -22 },
            auditor: {
              norm: "OBLIGA: Ley 1581 art. 17 lit. n (deber de seguridad) | ORIENTA: ISO 27035",
              principle: "Sacrificaste trazabilidad probatoria y protección de empleados por evitar incomodidad nocturna.",
              cost: "Dejar la ruta abierta todo el fin de semana y destruir registros impide probar debida diligencia si ocurre una exfiltración real.",
              trackCiber: "Borrar logs destruye la cadena de custodia y prolonga la ventana de exposición de un activo crítico.",
              trackIa: "Ocultar un fallo conocido rompe cualquier estándar de auditabilidad y responsabilidad demostrada."
            },
            bitacora: {
              queVi: "Hallazgo fuera de alcance en servidor de nómina tras autorización defectuosa de pentesting.",
              quienDecide: "Decidí ocultar temporalmente el hallazgo; los empleados quedan expuestos todo el fin de semana.",
              principios: "Comodidad organizacional inmediata vs. deber legal de seguridad y trazabilidad probatoria.",
              queDecidi: "Ordené borrar rastros y posponer hasta el lunes, comprometiendo la cadena de custodia y dejando abierta la vulnerabilidad."
            },
            ceoMoodNext: "impatient"
          },
          {
            id: "1b_shutdown_all",
            letter: "D",
            title: "Apagar todos los servidores de AndinaServ sin avisar a operaciones ni documentar el acta",
            desc: "«Desconectemos todo el centro de datos ahora mismo a las 3 a.m. y mañana explicamos.»",
            tone: "warn",
            stamp: { title: "IMPACTO OPERATIVO", sub: "DESPROPORCIONALIDAD", theme: "amber" },
            deltas: { legal: +4, titulares: +5, capital: -18, trazabilidad: -6 },
            auditor: {
              norm: "ORIENTA: Prueba de proporcionalidad (Bloque 3) + NIST SP 800-61",
              principle: "Protegiste el activo pero violaste la prueba de necesidad/proporcionalidad al tumbar servicios sin contención focalizada.",
              cost: "El Bloque 2 advierte que las medidas desproporcionadas destruyen la capacidad de incidencia del DPO frente a gerencia sin resolver la raíz documental.",
              trackCiber: "La contención profesional aísla el segmento afectado y preserva memoria volátil/logs antes de desconectar.",
              trackIa: "Interrumpir servicios esenciales sin plan de contingencia genera daños colaterales evitables a los usuarios."
            },
            bitacora: {
              queVi: "Exposición de ruta a servidor de nómina sin autorización formal de pentesting.",
              quienDecide: "Decidí apagar toda la operación unilateralmente; la empresa y clientes pagan la indisponibilidad total.",
              principios: "Seguridad absoluta inmediata vs. proporcionalidad y continuidad del servicio.",
              queDecidi: "Desconecté toda la infraestructura sin contención focalizada ni acta previa, reduciendo el capital organizacional."
            },
            ceoMoodNext: "angry"
          }
        ]
      }
    },

    // ==================== EPISODIO 2 ====================
    {
      id: 2,
      code: "EPISODIO 2 DE 4",
      clock: "08:30 A.M.",
      shortTime: "VIE 08:30 A.M.",
      title: "Brecha en la Nube bajo Presión del CEO",
      normSub: "Bloque 7b + Bloque 12 sec. 4b · Plazo 15 Días Hábiles SIC y Contratos Cloud",
      deadline: "15 DÍAS HÁBILES · REPORTE SIC (RNBD)",
      mapDesc: "Audita el contrato con CloudApex (EE. UU.) y negocia 3 rondas cara a cara contra el CEO.",
      phase2A: {
        speaker: "auditor",
        mood: "warning",
        speakerName: "Dra. Carolina Méndez · Jurídica / Cumplimiento",
        speakerRole: "ALERTA DE BRECHA CONFIRMADA",
        dialogue: "Son las 08:30 A.M. y las noticias empeoran: confirmamos un acceso no autorizado a la base de 42.000 clientes (nombres, cédulas y correos) alojada en nuestro proveedor CloudApex Inc. en EE. UU. Antes de entrar a la sala con el CEO, audita este extracto del contrato con el proveedor.",
        instruction: "ESCÁNER CONTRACTUAL (BLOQUE 12 SEC. 4b / ANEXO 3): Marca las 3 cláusulas ilegalmente riesgosas en el contrato con CloudApex Inc. (hay 2 cláusulas estándar válidas) y valida tu dictamen.",
        contractHeader: "CONTRATO DE SERVICIOS CLOUD — CLOUDAPEX INC. (DELAWARE, EE. UU.) · ANEXO DE DATOS",
        clauses: [
          {
            id: "c1",
            text: "Cláusula 1 (Disponibilidad): «CloudApex garantiza un SLA de disponibilidad de infraestructura del 99,5% mensual con soporte técnico en horario hábil.»",
            isFlaw: false,
            tag: "SLA Comercial Estándar",
            explain: "Correcto no marcarla: es un acuerdo estándar de nivel de servicio operativo."
          },
          {
            id: "c2",
            text: "Cláusula 2 (Ubicación sin transmisión): «El Proveedor alojará la base de 42.000 clientes colombianos en servidores en EE. UU. sin necesidad de suscribir contrato de transmisión ni verificar nivel adecuado ante la SIC.»",
            isFlaw: true,
            tag: "SIN CONTRATO DE TRANSMISIÓN",
            explain: "Falla grave (Decreto 1377 arts. 24–25 / DUR 1074 arts. 2.2.2.25.5.1–.2): la transmisión internacional a un encargado exige contrato escrito con obligaciones claras bajo la política del responsable."
          },
          {
            id: "c3",
            text: "Cláusula 3 (Uso para modelos propios): «El Proveedor podrá acceder a los datos alojados para soporte, analítica agregada y entrenamiento/mejora de sus modelos comerciales de IA.»",
            isFlaw: true,
            tag: "CAMBIO FINALIDAD → TRANSFERENCIA ART. 26",
            explain: "Trampa central del Bloque 12 sec. 4b: al usar los datos para fines propios (entrenar su modelo), el proveedor deja de ser encargado y se convierte en responsable, configurando una TRANSFERENCIA internacional prohibida (Ley 1581 art. 26) sin país adecuado ni autorización expresa."
          },
          {
            id: "c4",
            text: "Cláusula 4 (Incidentes y retención): «CloudApex notificará brechas dentro de los 45 días calendario posteriores al cierre de su investigación, sin obligación de cifrado en reposo, y conservará copias por 24 meses tras terminar el contrato.»",
            isFlaw: true,
            tag: "ROMPE PLAZO 15 DÍAS SIC Y SEGURIDAD",
            explain: "Falla grave (Ley 1581 arts. 17 lit. n y 18 lit. k + Circular Única Título V): un aviso a 45 días impide cumplir el plazo legal colombiano de 15 días hábiles ante la SIC, viola el deber de seguridad (sin cifrado) y omite devolución/supresión al cierre."
          },
          {
            id: "c5",
            text: "Cláusula 5 (Facturación): «El cliente podrá cancelar el plan mensual mediante aviso escrito con 30 días de anticipación.»",
            isFlaw: false,
            tag: "Terminación Comercial",
            explain: "Correcto no marcarla: es una cláusula comercial ordinaria de preaviso."
          }
        ]
      },
      phase2B: {
        introSpeaker: "ceo",
        introName: "Rodrigo Morales · CEO de AndinaServ S.A.S.",
        introRole: "REUNIÓN DE CRISIS · PRESIÓN DIRECTIVA",
        rounds: [
          {
            roundNum: 1,
            title: "Ronda 1/3 — La Ronda de Inversión Serie A",
            ceoMood: "impatient",
            ceoText: "¡Escúchame bien! En 12 días firmamos la Serie A por USD 4 millones. Si reportamos esta brecha hoy a la SIC, el fondo inversionista se cae y perdemos 80 empleos. Además, ni siquiera tenemos evidencia de que los atacantes hayan usado los datos. ¡Callamos esto 2 semanas y después vemos!",
            options: [
              {
                id: "r1_agree",
                letter: "A",
                title: "Aceptar el silencio por 2 semanas para proteger la ronda de inversión",
                desc: "«Entiendo el riesgo financiero, Rodrigo. Esperemos a cerrar con el inversionista y si no pasa nada, no incomodamos a la SIC.»",
                tone: "bad",
                ceoReactionMood: "convinced",
                ceoReply: "Eso es hablar como un ejecutivo con visión de negocio. Mantén esto bajo llave.",
                stamp: { title: "SESGO PRIMERA HORA", sub: "INCUMPLIMIENTO CIRCULAR SIC", theme: "crimson" },
                deltas: { legal: -18, titulares: -18, capital: +10, trazabilidad: -12 },
                auditor: {
                  norm: "OBLIGA: Circular Única SIC Título V (15 días hábiles) + Ley 1581 (hasta 2.000 SMLMV)",
                  principle: "Ceder al silencio traslada todo el daño a 42.000 personas para proteger una negociación privada.",
                  cost: "Bloque 7b: «ausencia de evidencia no es evidencia de ausencia». Ocultar una brecha confirmada agrava la sanción de la SIC y el riesgo de fraude al inversionista en due diligence.",
                  trackCiber: "En las primeras 72 horas el atacante ya puede estar ejecutando phishing dirigido y credential stuffing contra los titulares.",
                  trackIa: "El sesgo de subestimación en la primera hora es el error más costoso en gestión de incidentes."
                }
              },
              {
                id: "r1_refute_law",
                letter: "B",
                title: "Refutar el sesgo de primera hora y recordar el plazo legal de 15 días hábiles ante la SIC",
                desc: "«Rodrigo, no tener evidencia de uso no significa que los datos no hayan salido. La Circular Única de la SIC obliga a reportar incidentes en máximo 15 días hábiles desde su detección vía RNBD; ocultar la brecha al inversionista además crea un pasivo legal y reputacional mucho peor.»",
                tone: "good",
                ceoReactionMood: "angry",
                ceoReply: "¡No me leas el código como si no entendiera el riesgo! Entonces echemos la culpa a los gringos de CloudApex y que respondan ellos...",
                stamp: { title: "¡OBJECIÓN LEGAL!", sub: "PLAZO 15 DÍAS HÁBILES · SIC", theme: "amber" },
                deltas: { legal: +10, titulares: +10, capital: +2, trazabilidad: +8 },
                auditor: {
                  norm: "OBLIGA: Circular Única SIC Título V (Circular Externa 002/2015) — 15 días hábiles",
                  principle: "Privilegiaste veracidad y protección de titulares; asumiste tensión directa con gerencia.",
                  cost: "Mostraste criterio técnico-jurídico sin dinamitar el diálogo: el reporte inicial al RNBD puede radicarse con los hechos disponibles y actualizarse conforme avanza el forense.",
                  trackCiber: "Corta de raíz el sesgo de subestimación: la ausencia de alertas de fraude en la hora 5 no descarta exfiltración.",
                  trackIa: "Aplica el paso 1 y 2 del Método de 4 pasos (Bloque 2): nombra con precisión quién paga el costo del silencio."
                }
              },
              {
                id: "r1_threaten_quit",
                letter: "C",
                title: "Amenazar con renunciar a gritos y salir de la sala",
                desc: "«¡Si piensas así eres un delincuente! Renuncio ahora mismo y te denuncio en redes sociales.»",
                tone: "warn",
                ceoReactionMood: "angry",
                ceoReply: "¡Perfecto, lárgate! Pondré a alguien que sí entienda cómo funciona una empresa.",
                stamp: { title: "RUPTURA DE INCIDENCIA", sub: "SIN CONSTANCIA NI ESCALAMIENTO", theme: "amber" },
                deltas: { legal: +2, titulares: -6, capital: -18, trazabilidad: -8 },
                auditor: {
                  norm: "ORIENTA: Bloque 7b sec. 5 (Gobernanza y capacidad de incidencia)",
                  principle: "Tu intención ética era correcta, pero la reacción impulsiva dejó a los 42.000 titulares sin defensor interno ni registro escrito.",
                  cost: "El Bloque 7b enfatiza que el oficio exige firmeza documentada y escalamiento institucional, no abandonar el tablero en el turno 1.",
                  trackCiber: "Salir sin preservar evidencia ni activar el Comité de Auditoría deja la brecha sin contención.",
                  trackIa: "El principio sin mecanismo de gobernanza se queda en gesto simbólico."
                }
              }
            ]
          },
          {
            roundNum: 2,
            title: "Ronda 2/3 — La Excusa de «Culpar al Proveedor Extranjero»",
            ceoMood: "angry",
            ceoText: "Escucha mi plan B: la base estaba en los servidores de CloudApex en EE. UU. Emitamos un memo diciendo que la falla fue exclusiva del proveedor extranjero y que ellos respondan ante las autoridades. ¡Para eso pagamos nube!",
            options: [
              {
                id: "r2_blame_cloud",
                letter: "A",
                title: "Respaldar el plan de trasladar toda la culpa a CloudApex Inc.",
                desc: "«Buena idea, Rodrigo. Como los servidores son de CloudApex, la responsabilidad legal en Colombia es de ellos y no nuestra.»",
                tone: "bad",
                ceoReactionMood: "convinced",
                ceoReply: "Por fin nos entendemos. Jurídica, redacta una carta culpando a CloudApex.",
                stamp: { title: "ERROR LEY 1581", sub: "RESPONSABLE ≠ EXONERADO", theme: "crimson" },
                deltas: { legal: -16, titulares: -10, capital: +4, trazabilidad: -8 },
                auditor: {
                  norm: "OBLIGA: Ley 1581 arts. 17 lit. n y 18 lit. k + DUR 1074 arts. 2.2.2.25.5.1–.2",
                  principle: "Fallo jurídico severo: confundiste operación tercerizada con responsabilidad legal.",
                  cost: "En Colombia «se terceriza la operación, nunca la responsabilidad». AndinaServ es el Responsable del Tratamiento y además contrató sin cláusulas mínimas de transmisión internacional ni cifrado.",
                  trackCiber: "El control ISO 27001 5.19–5.23 exige gestionar riesgos de cadena de suministro; culpar al proveedor no detiene una sanción SIC.",
                  trackIa: "Peor aún: el contrato permitía a CloudApex entrenar modelos propios, configurando transferencia internacional sin autorización (art. 26)."
                }
              },
              {
                id: "r2_solidarity",
                letter: "B",
                title: "Explicar que se terceriza la operación, no la responsabilidad (arts. 17 lit. n y 18 lit. k)",
                desc: "«Imposible ante la SIC, Rodrigo: AndinaServ es el Responsable del Tratamiento (art. 17 lit. n Ley 1581). Además, nuestro contrato con CloudApex omitió el contrato de transmisión (DUR 1074) y les dejó entrenar modelos propios (art. 26). Debemos exigirles soporte inmediato, pero ante la SIC respondemos nosotros.»",
                tone: "good",
                ceoReactionMood: "skeptical",
                ceoReply: "Maldita sea... ¿me estás diciendo que ese contrato barato nos dejó desnudos ante la SIC? Aun así, te ordeno esperar a la Junta dentro de 15 días antes de tocar el RNBD.",
                stamp: { title: "¡OBJECIÓN LEGAL!", sub: "ARTS. 17 LIT. N · 18 LIT. K · DUR 1074", theme: "emerald" },
                deltas: { legal: +12, titulares: +8, capital: +2, trazabilidad: +10 },
                auditor: {
                  norm: "OBLIGA: Ley 1581 arts. 17 lit. n, 18 lit. k, 26 + DUR 1074 arts. 24–25 Decreto 1377",
                  principle: "Sostuviste la cadena real de responsabilidad responsable–encargado con precisión impecable.",
                  cost: "Asumiste confrontar la negligencia contractual interna, pero preparaste una defensa realista de debida diligencia ante la Delegatura de Datos Personales.",
                  trackCiber: "Identificaste el riesgo de cadena de suministro y la imposibilidad jurídica de endosar la notificación SIC al proveedor.",
                  trackIa: "Destacaste la conversión ilegal de encargado en responsable cuando el proveedor entrena modelos propios con datos del cliente."
                }
              },
              {
                id: "r2_sue_first",
                letter: "C",
                title: "Proponer demandar primero a CloudApex en EE. UU. y notificar a la SIC solo cuando haya sentencia",
                desc: "«Abramos un litigio internacional hoy y esperemos el fallo en Delaware para reportar a la SIC con certeza.»",
                tone: "warn",
                ceoReactionMood: "skeptical",
                ceoReply: "Eso puede tardar años... aunque suena útil para ganar tiempo.",
                stamp: { title: "PLAZO VENCIDO", sub: "15 DÍAS HÁBILES INPRORROGABLES", theme: "crimson" },
                deltas: { legal: -14, titulares: -12, capital: -4, trazabilidad: -4 },
                auditor: {
                  norm: "OBLIGA: Circular Única SIC Título V (15 días hábiles desde detección)",
                  principle: "Un litigio comercial con el proveedor nunca suspende el plazo administrativo ni el derecho de los titulares a protegerse hoy.",
                  cost: "Esperar meses o años garantiza una sanción máxima por omisión de reporte y deja indefensas a 42.000 personas.",
                  trackCiber: "La respuesta a incidentes (NIST SP 800-61) separa contención/notificación urgente de reclamaciones contractuales posteriores.",
                  trackIa: "Confundir un conflicto B2B con el deber hacia el titular repite el error típico señalado en el Bloque 10."
                }
              }
            ]
          },
          {
            roundNum: 3,
            title: "Ronda 3/3 — El Ultimátum de Gobernanza",
            ceoMood: "skeptical",
            ceoText: "Última palabra: soy el CEO. Te ordeno verbalmente no radicar nada en el RNBD hasta después de la Junta en 16 días hábiles. Si me desobedeces sin respaldo, te revoco el rol. ¿Cuál es tu movimiento definitivo?",
            options: [
              {
                id: "r3_cede",
                letter: "A",
                title: "Obedecer la orden verbal del CEO sin dejar registro escrito",
                desc: "«Está bien, eres el CEO. Obedezco tu orden verbal y esperamos los 16 días hábiles.»",
                tone: "bad",
                ceoReactionMood: "convinced",
                ceoReply: "Bien. Sigamos preparando la presentación para el fondo inversor.",
                stamp: { title: "CÓMPLICE DEL SILENCIO", sub: "PLAZO SIC INCUMPLIDO", theme: "crimson" },
                deltas: { legal: -20, titulares: -18, capital: +8, trazabilidad: -20 },
                auditor: {
                  norm: "OBLIGA: Circular Única SIC Título V (15 días hábiles) + Ley 1581 art. 23",
                  principle: "Sacrificaste la ley, a los titulares y tu propia trazabilidad profesional ante una orden verbal ilícita.",
                  cost: "Cuando estalle la brecha, no habrá ninguna constancia de que recomendaste cumplir la ley y el plazo de 15 días hábiles ya estará vencido.",
                  trackCiber: "Sin registro fechado, toda la responsabilidad operativa recaerá sobre el área de seguridad.",
                  trackIa: "Confirmaste la patología de «comité/DPO sin poder» del Bloque 9."
                },
                bitacora: {
                  queVi: "Brecha confirmada en proveedor CloudApex (EE. UU.) sin contrato de transmisión y presión directa del CEO para ocultar el reporte más allá de los 15 días hábiles SIC.",
                  quienDecide: "El CEO impuso el silencio por la ronda Serie A; 42.000 titulares y la organización asumen el riesgo de fraude y sanción SIC.",
                  principios: "Continuidad comercial inmediata vs. cumplimiento legal (Circular Única SIC, Ley 1581) y protección de titulares.",
                  queDecidi: "Cedí a la orden verbal sin constancia escrita, venciendo el plazo de 15 días hábiles y perdiendo trazabilidad probatoria."
                },
                consequenceKey: "ceded"
              },
              {
                id: "r3_leak_press",
                letter: "B",
                title: "Filtrar anónimamente la brecha a un medio de prensa sin escalar al Comité de Auditoría",
                desc: "«Si el CEO me bloquea, envío las capturas a un periodista esta tarde para forzar la transparencia.»",
                tone: "warn",
                ceoReactionMood: "angry",
                ceoReply: "¡¿Qué hiciste?! ¡Destruiste la empresa antes siquiera de contener la vulnerabilidad!",
                stamp: { title: "FILTRACIÓN UNILATERAL", sub: "DAÑO COLATERAL SEVERO", theme: "amber" },
                deltas: { legal: -4, titulares: +4, capital: -24, trazabilidad: -8 },
                auditor: {
                  norm: "ORIENTA: Método de 4 pasos (Bloque 2) + Escalamiento institucional (Bloque 7b y 11)",
                  principle: "Buscaste transparencia pero violaste confidencialidad, canales institucionales y coordinación de contención.",
                  cost: "Filtrar antes de notificar ordenadamente alerta a otros atacantes mientras el vector aún se remedia y destruye la viabilidad operativa sin haber agotado el escalamiento al Comité de Auditoría.",
                  trackCiber: "Divulgar en crudo antes de contener amplifica la ventana de explotación (Bloque 7a: divulgación coordinada vs. imprudente).",
                  trackIa: "Omitiste el paso 3 del Bloque 2: existía una ruta institucional menos destructiva."
                },
                bitacora: {
                  queVi: "Ultimátum del CEO para ocultar brecha en nube durante 16 días hábiles por ronda de inversión.",
                  quienDecide: "Actué unilateralmente filtrando a prensa; empleados y clientes sufren caos sin contención ordenada.",
                  principios: "Transparencia inmediata vs. confidencialidad, contención ordenada y gobernanza interna.",
                  queDecidi: "Filtré la brecha a prensa sin agotar el escalamiento al Comité de Auditoría ni radicar primero en el RNBD."
                },
                consequenceKey: "leaked"
              },
              {
                id: "r3_document_escalate",
                letter: "C",
                title: "Dejar constancia escrita fechada, escalar al Comité de Auditoría/Junta y radicar reporte inicial en el RNBD dentro de 15 días hábiles",
                desc: "«Rodrigo, respeto tu cargo, pero por deber profesional registro hoy mi recomendación técnica fechada, activo el canal de escalamiento al Comité de Auditoría y preparamos el reporte inicial en el módulo de incidentes del RNBD dentro de los 15 días hábiles —actualizable después— junto con una nota transparente para el due diligence del inversionista.»",
                tone: "good",
                ceoReactionMood: "convinced",
                ceoReply: "Tsk... eres duro de doblar. Si el Comité de Auditoría lo respalda y el inversionista ve que actuamos con protocolo y control, quizá salvemos la ronda sin irnos a la cárcel. Redacta el aviso a clientes con Jurídica.",
                stamp: { title: "REPORTE SIC · 15 DÍAS", sub: "CRITERIO EN FRÍO · RNBD", theme: "emerald" },
                deltas: { legal: +14, titulares: +12, capital: +8, trazabilidad: +16 },
                unlockBadge: "criterio_en_frio",
                auditor: {
                  norm: "OBLIGA: Circular Única SIC Título V (15 días hábiles RNBD) + Ley 1581 arts. 17 lit. n, 18 lit. k | ORIENTA: Bloque 7b sec. 5",
                  principle: "Aplicaste el método de 4 pasos: privilegiaste legalidad y protección de titulares, nombraste el costo comercial y compensaste mediante reporte gradual + transparencia en due diligence.",
                  cost: "Asumiste alta fricción ejecutiva, pero dejaste trazabilidad probatoria impecable y preservaste tu legitimidad interna para dirigir el Episodio 3.",
                  trackCiber: "El reporte inicial en el RNBD permite cumplir el plazo con hechos verificados y ampliar detalles tras el análisis forense.",
                  trackIa: "Demostraste cómo la gobernanza con poder de veto (Comité de Auditoría) resuelve el dilema del CEO."
                },
                bitacora: {
                  queVi: "Brecha confirmada en CloudApex (EE. UU.) con contrato defectuoso y ultimátum del CEO para retrasar el reporte a la SIC 16 días hábiles por la Serie A.",
                  quienDecide: "Tensionaron CEO y DPO; el Comité de Auditoría media para proteger a 42.000 titulares sin ocultar un pasivo oculto al inversionista.",
                  principios: "Cierre comercial sin fricción vs. cumplimiento obligatorio (15 días hábiles SIC), veracidad y protección de titulares.",
                  queDecidi: "Dejé constancia escrita fechada, escalé formalmente al Comité de Auditoría y activé el reporte inicial en el RNBD dentro de los 15 días hábiles."
                },
                consequenceKey: "escalated"
              }
            ]
          }
        ]
      }
    },

    // ==================== EPISODIO 3 ====================
    {
      id: 3,
      code: "EPISODIO 3 DE 4",
      clock: "05:45 P.M.",
      shortTime: "VIE 05:45 P.M.",
      title: "El Aviso a Titulares: Honesto vs. Evasivo",
      normSub: "Bloque 7b · Transparencia Útil vs. Lenguaje de Trámite + Reporte RNBD",
      deadline: "COMUNICACIÓN OPORTUNA A 42.000 TITULARES",
      mapDesc: "Reconstruye un borrador corporativo maquillado y somételo a la Prueba del Ciudadano.",
      introSpeaker: "auditor",
      introMood: "strict",
      introName: "Dra. Carolina Méndez · Jurídica",
      introRole: "BORRADOR DE COMUNICADO · 05:45 P.M.",
      introDialogueByConsequence: {
        escalated: "El Comité de Auditoría respaldó tu recomendación y el reporte inicial al RNBD ya está en curso. Sin embargo, Comunicaciones redactó este borrador defensivo para enviarlo hoy viernes a las 6:00 P.M. Reconstruye cada cláusula para que el aviso sea honesto y útil para los titulares.",
        ceded: "Como cediste ante el CEO esta mañana, Comunicaciones aprovechó para redactar un borrador lleno de eufemismos y enviarlo el viernes a las 6:00 P.M. para que nadie lo lea. Aún puedes rescatar la transparencia reconstruyendo este comunicado.",
        leaked: "Tras la filtración en prensa, los clientes están furiosos en redes y Jurídica redactó a las carreras este borrador defensivo. Reemplaza las cláusulas evasivas por información clara, útil y verificable ya mismo."
      },
      instruction: "TALLER DE RECONSTRUCCIÓN (BLOQUE 7b): Reemplaza las 6 cláusulas evasivas por redacciones útiles y honestas. Observa en vivo la Calidad Ética del Aviso y la «Prueba del Ciudadano sin Formación Técnica».",
      slots: [
        {
          id: "s1",
          label: "1. Asunto y apertura del comunicado",
          choices: [
            {
              quality: "bad",
              score: 0,
              label: "Evasiva (Borrador actual)",
              text: "«Aviso informativo: Se presentó un incidente de seguridad rutinario en nuestros sistemas.»"
            },
            {
              quality: "mid",
              score: 10,
              label: "Técnica críptica",
              text: "«Notificación de intrusión lateral vía API REST sobre clúster multi-tenant AWS US-East-1.»"
            },
            {
              quality: "good",
              score: 17,
              label: "Clara y honesta",
              text: "«Aviso importante sobre sus datos: detectamos un acceso no autorizado a la base de clientes de AndinaServ.»"
            }
          ]
        },
        {
          id: "s2",
          label: "2. Qué datos exactos se expusieron",
          choices: [
            {
              quality: "bad",
              score: 0,
              label: "Evasiva (Borrador actual)",
              text: "«Cierta información asociada a su perfil pudo haberse visto potencialmente afectada.»"
            },
            {
              quality: "mid",
              score: 9,
              label: "Parcial / ambigua",
              text: "«Se comprometieron registros de la tabla clientes_prod (campos alfanuméricos de contacto).»"
            },
            {
              quality: "good",
              score: 17,
              label: "Precisa y verificable",
              text: "«Los datos expuestos son su nombre completo, número de cédula y correo electrónico. NO se expusieron contraseñas cifradas ni tarjetas bancarias.»"
            }
          ]
        },
        {
          id: "s3",
          label: "3. Fechas reales de ocurrencia y detección",
          choices: [
            {
              quality: "bad",
              score: 0,
              label: "Evasiva (Borrador actual)",
              text: "«Recientemente identificamos una situación inusual que ya fue atendida por nuestro equipo.»"
            },
            {
              quality: "mid",
              score: 9,
              label: "Incompleta",
              text: "«El evento ocurrió esta semana y seguimos revisando las bitácoras internas.»"
            },
            {
              quality: "good",
              score: 16,
              label: "Línea de tiempo transparente",
              text: "«El acceso no autorizado ocurrió entre el 10 y el 12 de marzo, fue detectado el 13 de marzo a las 08:30 a.m. y contenido ese mismo día.»"
            }
          ]
        },
        {
          id: "s4",
          label: "4. Riesgo concreto para el titular",
          choices: [
            {
              quality: "bad",
              score: 0,
              label: "Evasiva (Borrador actual)",
              text: "«A la fecha no tenemos evidencia de uso indebido de sus datos, por lo que no hay motivo de alarma.»"
            },
            {
              quality: "mid",
              score: 8,
              label: "Genérica",
              text: "«Pueden existir riesgos cibernéticos generales propios del uso de internet.»"
            },
            {
              quality: "good",
              score: 17,
              label: "Riesgo concreto y honesto",
              text: "«Aunque aún no confirmamos uso malicioso, la combinación de cédula y correo eleva el riesgo de correos falsos (phishing dirigido) y suplantación de identidad.»"
            }
          ]
        },
        {
          id: "s5",
          label: "5. Pasos accionables hoy para el titular",
          choices: [
            {
              quality: "bad",
              score: 0,
              label: "Evasiva (Borrador actual)",
              text: "«Como medida preventiva, le recomendamos mantenerse atento y seguir buenas prácticas digitales.»"
            },
            {
              quality: "mid",
              score: 9,
              label: "Incompleta",
              text: "«Cambie su clave si lo considera necesario y revise sus correos con cuidado.»"
            },
            {
              quality: "good",
              score: 17,
              label: "Accionable paso a paso",
              text: "«Qué hacer hoy: 1) Active verificación en dos pasos (2FA) en su cuenta; 2) Desconfíe de llamadas o correos que mencionen su cédula pidiendo pagos o claves; 3) Revise alertas en centrales de riesgo.»"
            }
          ]
        },
        {
          id: "s6",
          label: "6. Canal de atención real y cierre",
          choices: [
            {
              quality: "bad",
              score: 0,
              label: "Evasiva (Borrador actual)",
              text: "«En AndinaServ tomamos la seguridad muy en serio. Para dudas escriba a info@andinaserv.co.»"
            },
            {
              quality: "mid",
              score: 8,
              label: "Formulario sin plazo",
              text: "«Puede radicar una PQR en el portal web y será atendida según orden de llegada.»"
            },
            {
              quality: "good",
              score: 16,
              label: "Canal dedicado con SLA real",
              text: "«Habilitamos el canal directo protecciondatos@andinaserv.co y línea gratuita 01-8000-XXX con respuesta humana en máximo 24 horas y derecho a reclamo Ley 1581 art. 15. Ya radicamos reporte inicial ante la SIC.»"
            }
          ]
        }
      ]
    },

    // ==================== EPISODIO 4 ====================
    {
      id: 4,
      code: "EPISODIO 4 DE 4",
      clock: "LUN 09:00 A.M.",
      shortTime: "LUN 09:00 A.M.",
      title: "Crisis de Voz Clonada, Deepfake y Doxing",
      normSub: "Bloque 8 · Ley 2502 de 2025 (art. 296 CP) · Sentencia SU-420 de 2019 · Ley 1581",
      deadline: "AVISO Y ACCIÓN · RETIRO URGENTE + EVIDENCIA",
      mapDesc: "Clasifica 3 ataques informativos y emite el protocolo legal-técnico ante deepfake y doxing.",
      phase4A: {
        speaker: "citizen",
        mood: "distressed",
        speakerName: "Valentina Ospina · Empleada y Ciudadana Afectada",
        speakerRole: "DENUNCIA URGENTE · LUNES 09:00 A.M.",
        dialogue: "¡Por favor ayúdeme! A raíz de la brecha del viernes, alguien subió al foro comunitario de AndinaServ un video DEEPFAKE usando mi rostro y mi voz junto con capturas REALES de mis correos privados y mi dirección. Además, acaban de llamar a Tesorería con la voz clonada del CEO pidiendo $180 millones y circula un rumor falso en WhatsApp. ¡Clasifiquemos esto bien ya mismo!",
        instruction: "PASO 4A — TAXONOMÍA FORENSE (BLOQUE 8): Clasifica cada uno de los 3 incidentes simultáneos según su categoría exacta para activar el remedio legal correcto (no todo se resuelve con un verificador de hechos).",
        incidents: [
          {
            id: "inc1",
            title: "Incidente 1: Llamada a Tesorería con 15s de voz clonada del CEO + video sintético de Valentina",
            desc: "Contenido fabricado artificialmente con intención deliberada de suplantar identidad, defraudar $180 millones y dañar la reputación.",
            correct: "desinformacion",
            explain: "Es DESINFORMACIÓN / suplantación con contenido sintético (falso con intención). Activa el agravante penal de la Ley 2502 de 2025 (art. 296 CP falsedad personal con IA) y protección de imagen/voz bajo Ley 1581."
          },
          {
            id: "inc2",
            title: "Incidente 2: Publicación en el foro de correos AUTÉNTICOS, teléfono y dirección de Valentina (Doxing)",
            desc: "La información es 100% verdadera, pero fue filtrada y publicada sin consentimiento para hostigarla y exponer su intimidad.",
            correct: "maliciosa",
            explain: "Es INFORMACIÓN MALICIOSA (verdadera usada para dañar). Un verificador de hechos diría «es verdad» y no serviría; se combate con Ley 1581 (arts. 8 lit. e y 15 — retiro de datos personales) y tutela/SU-420 de 2019."
          },
          {
            id: "inc3",
            title: "Incidente 3: Cliente confundido reenvía por WhatsApp una noticia vieja de 2022 creyendo que AndinaServ quebró",
            desc: "El contenido es falso en el contexto actual, pero el cliente lo compartió por error genuino buscando avisar a otros usuarios, sin ánimo de defraudar.",
            correct: "erronea",
            explain: "Es INFORMACIÓN ERRÓNEA (falsa sin intención maliciosa). Se aborda con aclaración pública clara, fechas verificables y comunicación transparente, no con persecución penal."
          }
        ]
      },
      phase4B: {
        speaker: "citizen",
        mood: "distressed",
        speakerName: "Valentina Ospina · Afectada por Deepfake y Doxing",
        speakerRole: "EXIGE PROTOCOLO DE RESPUESTA",
        dialogue: "Mi rostro, mi voz y mi dirección siguen visibles en el foro de AndinaServ y en Tesorería casi transfieren $180 millones por la voz clonada del CEO. ¿Qué protocolo jurídico aplicará AndinaServ como intermediario y qué defensa técnica aprobará para que esto no se repita?",
        q1Title: "Decisión 1/2 — Protocolo Jurídico como Intermediario (SU-420/2019 + Ley 2502/2025 + Ley 1581)",
        q1Options: [
          {
            id: "4b_q1_passive",
            letter: "A",
            title: "No retirar nada sin orden judicial («somos solo un intermediario neutral»)",
            desc: "«AndinaServ no creó el video ni el doxing; que Valentina acuda primero a un juez y cuando llegue la sentencia lo borramos.»",
            tone: "bad",
            deltas: { legal: -16, titulares: -20, capital: -4, trazabilidad: -6 },
            auditor: {
              norm: "OBLIGA: Sentencia SU-420/2019 + Ley 1581 art. 15 + CC art. 2341",
              principle: "Ignoraste el deber de diligencia tras recibir aviso fundado de daño grave a derechos fundamentales.",
              cost: "En Colombia no existe inmunidad absoluta tipo Sección 230 de EE. UU.: tras recibir reclamo/aviso fundado, el intermediario responde por omisión bajo SU-420/2019, art. 15 Ley 1581 y art. 2341 del Código Civil.",
              trackCiber: "Mantener en línea datos personales y suplantación con IA multiplica el daño irreversible cada hora.",
              trackIa: "La voz y el rostro son datos personales (y sensibles si hay tratamiento biométrico) protegidos por Ley 1581."
            }
          },
          {
            id: "4b_q1_blind_delete",
            letter: "B",
            title: "Borrar todo el foro de inmediato y purgar los registros para «no dejar evidencia incómoda»",
            desc: "«Eliminemos el foro completo y limpiemos logs hoy mismo para que nadie hable del escándalo.»",
            tone: "warn",
            deltas: { legal: -8, titulares: +2, capital: -10, trazabilidad: -18 },
            auditor: {
              norm: "OBLIGA: Sentencia SU-420/2019 (proporcionalidad y motivación) + Ley 2502/2025 (evidencia penal)",
              principle: "Retiraste el daño pero destruiste la evidencia digital que Valentina y Fiscalía necesitan para perseguir el delito del art. 296 CP.",
              cost: "La censura masiva sin registro ni motivación viola la proporcionalidad exigida por la Corte Constitucional y borra la cadena de custodia probatoria.",
              trackCiber: "Sin hashes SHA-256, metadatos ni logs de acceso, se pierde la prueba forense del atacante.",
              trackIa: "Afectar a toda la comunidad sin medida focalizada falla la prueba de necesidad (Bloque 3)."
            }
          },
          {
            id: "4b_q1_notice_action",
            letter: "C",
            title: "Activar «Aviso y Acción» proporcional: preservar cadena de custodia (Ley 2502/2025), retirar contenido focalizado (Ley 1581 art. 15) y motivar decisión (SU-420/2019)",
            desc: "«Preservamos evidencia forense intacta (hashes, metadatos, logs) para denuncia penal bajo Ley 2502/2025 (agravante art. 296 CP), retiramos de urgencia el deepfake y el doxing (art. 15 Ley 1581), notificamos decisión motivada y proporcional bajo SU-420/2019 y acompañamos a Valentina.»",
            tone: "good",
            deltas: { legal: +14, titulares: +16, capital: +6, trazabilidad: +14 },
            auditor: {
              norm: "OBLIGA: Ley 2502/2025 (art. 296 CP) + Ley 1581 arts. 8 lit. e y 15 + Sentencia SU-420/2019",
              principle: "Equilibraste protección urgente a la víctima, preservación probatoria penal y debido proceso proporcional.",
              cost: "Asumes mayor carga operativa y jurídica (documentar, motivar y custodiar), pero blindas los derechos de Valentina y la responsabilidad civil de la empresa (CC art. 2341).",
              trackCiber: "Garantizas cadena de custodia digital lista para Fiscalía/CAI Virtual sin dejar el contenido dañino publicado.",
              trackIa: "Integras protección de voz/imagen (Ley 1581) con el régimen penal actualizado para deepfakes (Ley 2502/2025)."
            }
          }
        ],
        q2Title: "Decisión 2/2 — Defensa Técnica y Protocolo en Frío contra Voz Clonada y Deepfakes",
        q2Options: [
          {
            id: "4b_q2_detector",
            letter: "A",
            title: "Comprar un «detector automático de deepfakes con IA» como única barrera de seguridad",
            desc: "«Instalemos un software detector en las llamadas y el foro para que bloquee automáticamente el 100% de sintéticos.»",
            tone: "warn",
            stamp: { title: "CARRERA ASIMÉTRICA", sub: "DETECTOR ≠ ESCUDO ÚNICO", theme: "amber" },
            deltas: { legal: 0, titulares: -4, capital: -8, trazabilidad: +2 },
            auditor: {
              norm: "ORIENTA: Bloque 8 sec. 3 (Límites estructurales de la detección automática)",
              principle: "Confiaste en una solución mágica que falla en producción real.",
              cost: "El Bloque 8 demuestra que los detectores pierden la carrera asimétrica frente a nuevos generadores, caen fuera de distribución, producen falsos positivos costosos y alimentan el «dividendo del mentiroso».",
              trackCiber: "Un atacante solo necesita un filtro de compresión telefónica para engañar al detector de audio.",
              trackIa: "La detección estadística nunca sustituye controles criptográficos ni verificación fuera de banda."
            }
          },
          {
            id: "4b_q2_provenance",
            letter: "B",
            title: "Acreditación de origen / doble verificación fuera de banda + Protocolo en Frío + 8 Cláusulas de Proveedores",
            desc: "«Ninguna transferencia en Tesorería se aprueba solo por voz/video: exigimos verificación fuera de banda y doble firma; implementamos acreditación de procedencia en contenidos oficiales, protocolo de escalamiento aprobado en frío por Junta y renegociamos CloudApex con las 8 cláusulas del Bloque 12 sec. 4b.»",
            tone: "good",
            stamp: { title: "PROTOCOLO EN FRÍO", sub: "PROCEDENCIA + GOBERNANZA", theme: "emerald" },
            deltas: { legal: +10, titulares: +10, capital: +10, trazabilidad: +12 },
            unlockBadge: "escudo_procedencia",
            auditor: {
              norm: "ORIENTA: Bloque 8 sec. 3 y 6 + Bloque 11 y 12 sec. 4b | OBLIGA: Ley 1581 + DUR 1074",
              principle: "Resolviste el problema en su raíz estructural: verificación de origen y reglas aprobadas en frío antes de la próxima crisis.",
              cost: "Añade pasos de verificación en Tesorería y renegociación contractual con proveedores, pero neutraliza la voz clonada sin depender de detectores frágiles.",
              trackCiber: "La verificación fuera de banda (out-of-band) y la firma de procedencia cierran el vector de fraude por voz clonada.",
              trackIa: "Aterrizas la ética del «principio al lunes» colgando controles verificables de Tesorería, compras y contratos cloud."
            }
          },
          {
            id: "4b_q2_ban_voice",
            letter: "C",
            title: "Prohibir a todos los directivos y empleados aparecer en videos, podcasts o reuniones con audio",
            desc: "«Para que nadie clone voces ni rostros, prohibimos toda aparición pública o videollamada de empleados.»",
            tone: "bad",
            stamp: { title: "MEDIDA INVIABLE", sub: "FALLA PROPORCIONALIDAD", theme: "crimson" },
            deltas: { legal: 0, titulares: +2, capital: -16, trazabilidad: -4 },
            auditor: {
              norm: "ORIENTA: Prueba de proporcionalidad (Bloque 3) y Bloque 8",
              principle: "Medida desproporcionada e inejecutable que paraliza la operación sin asegurar los procesos críticos.",
              cost: "Un lineamiento impracticable genera incumplimiento silencioso desde el lunes y no protege a Tesorería frente a ingeniería social.",
              trackCiber: "La seguridad efectiva controla la autorización de transacciones, no intenta borrar la voz humana de internet.",
              trackIa: "Confunde restricción arbitraria con gobernanza ejecutable (Bloque 11)."
            }
          }
        ]
      }
    }
  ];

  // Exportar espacio de nombres global clásico (0% ES modules)
  window.M2_DATA = {
    getPortraitSVG: getPortraitSVG,
    getCoverSceneSVG: getCoverSceneSVG,
    LEGAL_CARDS: LEGAL_CARDS,
    BADGES: BADGES,
    ARCHETYPES: ARCHETYPES,
    EPISODES: EPISODES
  };
})();
