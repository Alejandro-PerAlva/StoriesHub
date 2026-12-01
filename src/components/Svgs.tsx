import React from 'react'

/* ===== Assets SVG del Caso 01 (100% offline). Las pistas son reales y coherentes con los puzles. ===== */

const mono = 'ui-monospace, Menlo, Consolas, monospace'
const sans = '-apple-system, Segoe UI, Roboto, sans-serif'

const Ticket = () => (
  <svg viewBox="0 0 300 470" xmlns="http://www.w3.org/2000/svg" style={{ background: '#2a2a30' }}>
    <defs><filter id="sh"><feDropShadow dx="0" dy="3" stdDeviation="4" floodOpacity=".5" /></filter></defs>
    <path d="M30 14 H270 V450 L255 440 L240 450 L225 440 L210 450 L195 440 L180 450 L165 440 L150 450 L135 440 L120 450 L105 440 L90 450 L75 440 L60 450 L45 440 L30 450 Z" fill="#f6f1e4" filter="url(#sh)" />
    <g fontFamily={mono} fill="#222" textAnchor="middle">
      <text x="150" y="52" fontSize="20" fontWeight="bold">CAFÉ ANDÉN</text>
      <text x="150" y="70" fontSize="9">Estación Norte · Local 4 · Vestíbulo</text>
      <text x="150" y="82" fontSize="7.5">CIF B-28 441 907 · Tel. 91 555 01 42</text>
      <text x="150" y="102" fontSize="9">- - - - - - - - - - - - - - - - - - - - -</text>
    </g>
    <g fontFamily={mono} fill="#222" fontSize="10.5">
      <text x="46" y="124">TICKET Nº 0382</text><text x="254" y="124" textAnchor="end">CAMARERO 03</text>
      <text x="46" y="142">FECHA 12/11</text><text x="254" y="142" textAnchor="end">CAJA 1</text>
      <text x="46" y="160" fontWeight="bold" fontSize="13">MESA 14</text>
      <text x="254" y="160" textAnchor="end" fontWeight="bold" fontSize="13">HORA 20:09</text>
      <text x="46" y="180" fontSize="9">- - - - - - - - - - - - - - - - - - - - -</text>
      <text x="46" y="202">2  Café con leche</text><text x="254" y="202" textAnchor="end">4,40</text>
      <text x="46" y="220">1  Tostada tomate</text><text x="254" y="220" textAnchor="end">3,10</text>
      <text x="46" y="238">1  Zumo naranja</text><text x="254" y="238" textAnchor="end">2,90</text>
      <text x="46" y="256">1  Agua 50cl</text><text x="254" y="256" textAnchor="end">1,60</text>
      <text x="46" y="274" fontSize="9">- - - - - - - - - - - - - - - - - - - - -</text>
      <text x="46" y="296">SUBTOTAL</text><text x="254" y="296" textAnchor="end">11,00</text>
      <text x="46" y="314">IVA 10%</text><text x="254" y="314" textAnchor="end">1,10</text>
      <text x="46" y="340" fontWeight="bold" fontSize="15">TOTAL</text><text x="254" y="340" textAnchor="end" fontWeight="bold" fontSize="15">12,10 €</text>
      <text x="46" y="364" fontSize="9">PAGO: TARJETA ****2207 · AUT 449313</text>
      <text x="46" y="378" fontSize="9">HORA COBRO 21:47</text>
    </g>
    <g fontFamily={mono} fill="#555" textAnchor="middle">
      <text x="150" y="404" fontSize="8">Gracias por su visita. Conserve este ticket.</text>
      <text x="150" y="416" fontSize="6.5">Emitido en mesa a las 20:09 · Reimpresión no válida como factura</text>
    </g>
    <path d="M60 428 C 90 418, 120 436, 150 426 S 210 420, 240 430" stroke="#1d4ed8" strokeWidth="1.4" fill="none" opacity=".55" />
    <text x="196" y="388" fontFamily="'Bradley Hand', cursive" fontSize="12" fill="#1d4ed8" transform="rotate(-6 196 388)">con E. ♥</text>
  </svg>
)

const towers = [
  { id: 'T-014', x: 110, y: 110, r: 135 },
  { id: 'T-221', x: 310, y: 120, r: 142 },
  { id: 'T-087', x: 60, y: 260, r: 149 },
]
const Antenas = () => (
  <svg viewBox="0 0 440 340" xmlns="http://www.w3.org/2000/svg">
    <rect width="440" height="340" fill="#0b1418" />
    <g transform="translate(26,22)">
      <rect width="400" height="300" fill="#0f1f26" stroke="#2c5560" />
      {[1, 2, 3, 4].map(i => <line key={'v' + i} x1={i * 80} y1="0" x2={i * 80} y2="300" stroke="#1f3b44" strokeWidth="1" />)}
      {[1, 2, 3, 4].map(i => <line key={'h' + i} x1="0" y1={i * 60} x2="400" y2={i * 60} stroke="#1f3b44" strokeWidth="1" />)}
      {['A', 'B', 'C', 'D', 'E'].map((c, i) => <text key={c} x={i * 80 + 40} y="-8" textAnchor="middle" fontFamily={mono} fontSize="13" fill="#7dd3c8">{c}</text>)}
      {[1, 2, 3, 4, 5].map((n, i) => <text key={n} x="-12" y={i * 60 + 34} textAnchor="middle" fontFamily={mono} fontSize="13" fill="#7dd3c8">{n}</text>)}
      <path d="M0 150 C 80 120, 120 180, 210 150 S 330 90, 400 120" stroke="#22404b" strokeWidth="6" fill="none" opacity=".8" />
      <path d="M170 0 L190 300" stroke="#22404b" strokeWidth="3" fill="none" opacity=".7" />
      {towers.map((t, i) => (
        <g key={t.id}>
          <circle cx={t.x} cy={t.y} r={t.r} fill={['#38bdf8', '#f59e0b', '#a78bfa'][i]} fillOpacity=".06" stroke={['#38bdf8', '#f59e0b', '#a78bfa'][i]} strokeWidth="1.6" />
          <path d={`M${t.x} ${t.y - 9} L${t.x - 8} ${t.y + 8} H${t.x + 8} Z`} fill="#e5e7eb" />
          <text x={t.x + 12} y={t.y + 4} fontFamily={mono} fontSize="10" fill="#e5e7eb">{t.id}</text>
          <text x={t.x + 12} y={t.y + 16} fontFamily={mono} fontSize="8" fill="#94a3b8">r≈{t.r} m</text>
        </g>
      ))}
      <circle cx="200" cy="210" r="2.4" fill="#ef4444" />
      <text x="206" y="226" fontFamily={mono} fontSize="7.5" fill="#fca5a5">ping 03:14</text>
    </g>
    <text x="26" y="334" fontFamily={mono} fontSize="9" fill="#94a3b8">TRIANGULACIÓN HISTÓRICA · IMEI ***4471 · 1 celda = 80 m × 60 m</text>
  </svg>
)

const sectorNaves: Record<string, number> = {
  A1: 3, B1: 8, C1: 15, D1: 21, E1: 30,
  A2: 27, B2: 9, C2: 4, D2: 19, E2: 22,
  A3: 6, B3: 14, C3: 25, D3: 2, E3: 17,
  A4: 11, B4: 29, C4: 12, D4: 7, E4: 23,
  A5: 20, B5: 5, C5: 16, D5: 28, E5: 1,
}
const Sectores = () => {
  const cols = ['A', 'B', 'C', 'D', 'E']
  return (
    <svg viewBox="0 0 440 400" xmlns="http://www.w3.org/2000/svg">
      <rect width="440" height="400" fill="#e9e6da" />
      <text x="20" y="26" fontFamily={sans} fontSize="15" fontWeight="bold" fill="#33302a">POLÍGONO INDUSTRIAL LAS ERAS</text>
      <text x="20" y="42" fontFamily={sans} fontSize="9" fill="#6b665a">Plano de sectores y naves · Ayto. · Esc. 1:2.500</text>
      <g transform="translate(30,60)">
        <rect width="400" height="300" fill="#d8d4c4" stroke="#8c8672" />
        {cols.map((c, ci) => [1, 2, 3, 4, 5].map(r => {
          const k = c + r; const x = ci * 80; const y = (r - 1) * 60
          return (
            <g key={k}>
              <rect x={x + 4} y={y + 4} width="72" height="52" fill="#f3f0e4" stroke="#a39d86" />
              <text x={x + 9} y={y + 15} fontFamily={mono} fontSize="8.5" fill="#6b665a">{k}</text>
              <text x={x + 40} y={y + 38} textAnchor="middle" fontFamily={sans} fontSize="8" fill="#555">NAVE</text>
              <text x={x + 40} y={y + 50} textAnchor="middle" fontFamily={sans} fontSize="12" fontWeight="bold" fill="#222">{sectorNaves[k]}</text>
            </g>
          )
        }))}
        {cols.map((c, i) => <text key={c} x={i * 80 + 40} y="-6" textAnchor="middle" fontFamily={mono} fontSize="12" fill="#6b665a">{c}</text>)}
        {[1, 2, 3, 4, 5].map((n, i) => <text key={n} x="-12" y={i * 60 + 34} textAnchor="middle" fontFamily={mono} fontSize="12" fill="#6b665a">{n}</text>)}
        <rect x="0" y="302" width="400" height="14" fill="#555" opacity=".7" />
        <text x="200" y="313" textAnchor="middle" fontFamily={mono} fontSize="8" fill="#eee">VÍA FÉRREA · CERCANÍAS NORTE</text>
      </g>
      <text x="30" y="392" fontFamily={mono} fontSize="8" fill="#6b665a">Cada sector = 80 × 60 m. Mismo cuadrante que cartografía de telefonía.</text>
    </svg>
  )
}

const Factura = () => (
  <svg viewBox="0 0 420 520" xmlns="http://www.w3.org/2000/svg">
    <rect width="420" height="520" fill="#f8f8f5" />
    <rect x="0" y="0" width="420" height="64" fill="#1f3a5f" />
    <text x="22" y="30" fontFamily={sans} fontSize="18" fontWeight="bold" fill="#fff">LOGÍSTICA NORTE S.L.</text>
    <text x="22" y="48" fontFamily={sans} fontSize="9" fill="#cbd5e1">Pol. Las Eras, Nave 1 · CIF B-80 112 336</text>
    <text x="398" y="30" textAnchor="end" fontFamily={mono} fontSize="13" fill="#fff">FACTURA</text>
    <text x="398" y="48" textAnchor="end" fontFamily={mono} fontSize="11" fill="#fbbf24">2024-0731</text>
    <g fontFamily={sans} fontSize="10" fill="#222">
      <text x="22" y="92" fontWeight="bold">CLIENTE</text>
      <text x="22" y="107">Vértice Seguridad S.A.</text>
      <text x="22" y="120">Dpto. Operaciones Especiales</text>
      <text x="230" y="92" fontWeight="bold">ENTREGA / ALQUILER</text>
      <text x="230" y="107">Polígono Las Eras · Naves 12 y 27</text>
      <text x="230" y="120">Fecha entrega: hoy · 01:30 h</text>
    </g>
    <line x1="22" y1="136" x2="398" y2="136" stroke="#999" />
    <g fontFamily={mono} fontSize="9" fill="#111">
      <text x="22" y="152" fontWeight="bold">UD</text><text x="52" y="152" fontWeight="bold">CONCEPTO</text><text x="398" y="152" textAnchor="end" fontWeight="bold">IMPORTE</text>
      <text x="22" y="176">1</text><text x="52" y="176">Alquiler nave 27 · 72 h</text><text x="398" y="176" textAnchor="end">1.800,00</text>
      <text x="52" y="188" fill="#555">  → Racks de servidores y climatización (6 ud)</text>
      <text x="22" y="210">1</text><text x="52" y="210">Alquiler nave 12 · 72 h</text><text x="398" y="210" textAnchor="end">1.200,00</text>
      <text x="52" y="222" fill="#555">  → Habilitación sala interior con cerradura reforzada</text>
      <text x="22" y="244">2</text><text x="52" y="244">Catres plegables · nave 12</text><text x="398" y="244" textAnchor="end">86,00</text>
      <text x="22" y="266">24</text><text x="52" y="266">Agua 5 L · nave 12</text><text x="398" y="266" textAnchor="end">72,00</text>
      <text x="22" y="288">6</text><text x="52" y="288">Menús preparados (48 h) · nave 12</text><text x="398" y="288" textAnchor="end">54,00</text>
      <text x="22" y="310">1</text><text x="52" y="310">Cámaras IP + sensores puerta · nave 27</text><text x="398" y="310" textAnchor="end">640,00</text>
      <text x="22" y="332">1</text><text x="52" y="332">Mantenimiento puerta emergencia (05:00-07:00)</text><text x="398" y="332" textAnchor="end">95,00</text>
    </g>
    <line x1="22" y1="352" x2="398" y2="352" stroke="#999" />
    <g fontFamily={mono} fontSize="10" fill="#111">
      <text x="300" y="372" textAnchor="end">Base imponible</text><text x="398" y="372" textAnchor="end">3.947,00</text>
      <text x="300" y="388" textAnchor="end">IVA 21%</text><text x="398" y="388" textAnchor="end">828,87</text>
      <text x="300" y="410" textAnchor="end" fontWeight="bold" fontSize="12">TOTAL</text><text x="398" y="410" textAnchor="end" fontWeight="bold" fontSize="12">4.775,87 €</text>
    </g>
    <text x="22" y="450" fontFamily={sans} fontSize="8" fill="#666">Forma de pago: transferencia · Referencia interna V-OPE/CV. Doc. contabilidad: NO archivar en sede.</text>
    <text x="22" y="464" fontFamily={sans} fontSize="8" fill="#666">Observaciones: el cliente solicita acceso restringido a nave 12; llaves solo a dos personas.</text>
    <rect x="270" y="478" width="128" height="26" fill="none" stroke="#b91c1c" strokeWidth="2" transform="rotate(-4 334 491)" />
    <text x="334" y="496" textAnchor="middle" fontFamily={mono} fontSize="12" fontWeight="bold" fill="#b91c1c" transform="rotate(-4 334 491)">CONFIDENCIAL</text>
  </svg>
)

const PlanoAlmacen = () => (
  <svg viewBox="0 0 460 360" xmlns="http://www.w3.org/2000/svg">
    <rect width="460" height="360" fill="#0d1117" />
    <text x="16" y="22" fontFamily={mono} fontSize="11" fill="#58a6ff">NAVE 12 · PLANTA · ESC. 1:200</text>
    <g transform="translate(30,40)">
      <rect width="400" height="270" fill="#161b22" stroke="#8b949e" strokeWidth="3" />
      <rect x="150" y="90" width="100" height="90" fill="#21262d" stroke="#8b949e" strokeDasharray="4 3" />
      <text x="200" y="130" textAnchor="middle" fontFamily={mono} fontSize="9" fill="#c9d1d9">SALA INTERIOR</text>
      <text x="200" y="144" textAnchor="middle" fontFamily={mono} fontSize="8" fill="#f0883e">★ CLARA</text>
      {[40, 80, 120].map(x => <rect key={x} x={x} y="200" width="22" height="50" fill="#30363d" />)}
      <text x="80" y="262" textAnchor="middle" fontFamily={mono} fontSize="7" fill="#8b949e">estanterías</text>
      {/* S1 muelle N */}
      <rect x="150" y="-3" width="100" height="7" fill="#f85149" />
      <text x="200" y="-8" textAnchor="middle" fontFamily={mono} fontSize="10" fill="#f85149">S1 · MUELLE DE CARGA</text>
      <path d="M200 6 L160 60 L240 60 Z" fill="#f85149" opacity=".18" /><circle cx="200" cy="8" r="3" fill="#f85149" />
      <text x="200" y="52" textAnchor="middle" fontFamily={mono} fontSize="7" fill="#fca5a5">cámara + guardia</text>
      {/* S2 oficinas W */}
      <rect x="-3" y="100" width="7" height="60" fill="#f85149" />
      <text x="-10" y="188" fontFamily={mono} fontSize="10" fill="#f85149">S2 · OFICINAS</text>
      <path d="M6 130 L70 90 L70 170 Z" fill="#f85149" opacity=".18" /><circle cx="8" cy="130" r="3" fill="#f85149" />
      <text x="14" y="212" fontFamily={mono} fontSize="7" fill="#fca5a5">cámara (cobertura total)</text>
      {/* S3 emergencia E */}
      <rect x="396" y="100" width="7" height="60" fill="#3fb950" />
      <text x="390" y="92" textAnchor="end" fontFamily={mono} fontSize="10" fill="#3fb950">S3 · PUERTA EMERGENCIA</text>
      <text x="390" y="176" textAnchor="end" fontFamily={mono} fontSize="7" fill="#7ee787">sensor en mantenimiento 05:00–07:00</text>
      <text x="390" y="187" textAnchor="end" fontFamily={mono} fontSize="7" fill="#7ee787">da a la vía · sin cámara</text>
      <rect x="403" y="102" width="26" height="56" fill="#30363d" /><text x="416" y="134" textAnchor="middle" fontFamily={mono} fontSize="6" fill="#8b949e" transform="rotate(90 416 134)">VÍA</text>
      {/* S4 sur */}
      <rect x="260" y="266" width="60" height="7" fill="#d29922" />
      <text x="290" y="288" textAnchor="middle" fontFamily={mono} fontSize="10" fill="#d29922">S4 · SALIDA DE GASES</text>
      <text x="290" y="300" textAnchor="middle" fontFamily={mono} fontSize="7" fill="#e3b341">reja soldada · cerrada</text>
      {/* guardia ronda */}
      <path d="M60 30 H340 V70" stroke="#f85149" strokeWidth="1.2" fill="none" strokeDasharray="5 4" />
      <text x="70" y="26" fontFamily={mono} fontSize="7" fill="#fca5a5">ronda de vigilancia (cada 8 min)</text>
    </g>
    <text x="16" y="350" fontFamily={mono} fontSize="8" fill="#6e7681">Rojo: vigilado · Verde: sin vigilancia · Ámbar: bloqueada</text>
  </svg>
)

const FotoAnden = () => (
  <svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg">
    <defs><linearGradient id="ng" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0a1220" /><stop offset="1" stopColor="#1b2335" /></linearGradient></defs>
    <rect width="400" height="300" fill="url(#ng)" />
    <rect y="210" width="400" height="90" fill="#222a3a" />
    <rect y="206" width="400" height="6" fill="#d4b44a" />
    {[60, 180, 300].map(x => <g key={x}><rect x={x} y="40" width="5" height="170" fill="#444b5e" /><circle cx={x + 2} cy="40" r="10" fill="#fef3c7" opacity=".85" /></g>)}
    <rect x="130" y="14" width="140" height="44" rx="6" fill="#0b0f18" stroke="#6b7280" />
    <text x="200" y="45" textAnchor="middle" fontFamily={mono} fontSize="26" fill="#ef4444">03:14</text>
    <text x="200" y="76" textAnchor="middle" fontFamily={sans} fontSize="9" fill="#9ca3af">ANDÉN 3 · ESTACIÓN NORTE</text>
    <rect x="236" y="176" width="90" height="8" fill="#5b4636" /><rect x="242" y="184" width="6" height="26" fill="#3a2e24" /><rect x="314" y="184" width="6" height="26" fill="#3a2e24" />
    <rect x="272" y="168" width="14" height="8" rx="1.5" fill="#111827" stroke="#60a5fa" strokeWidth="1" />
    <text x="279" y="164" textAnchor="middle" fontFamily={sans} fontSize="7" fill="#60a5fa">tu móvil</text>
    <path d="M0 230 L400 252" stroke="#6b7280" strokeWidth="2" /><path d="M0 252 L400 276" stroke="#6b7280" strokeWidth="2" />
  </svg>
)

const FotoClara = () => (
  <svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg">
    <rect width="400" height="300" fill="#fde9d0" />
    <rect y="210" width="400" height="90" fill="#e8c9a0" />
    <circle cx="140" cy="130" r="48" fill="#d9a67a" /><path d="M92 120 Q140 50 190 122 Q170 90 140 92 Q110 92 92 120Z" fill="#3b2a20" />
    <rect x="96" y="176" width="88" height="110" rx="30" fill="#0f766e" />
    <circle cx="272" cy="136" r="46" fill="#e8b891" /><path d="M226 140 Q228 66 276 70 Q320 74 318 140 Q300 100 272 100 Q246 100 226 140Z" fill="#7c2d12" />
    <rect x="228" y="180" width="90" height="106" rx="30" fill="#7c3aed" />
    <circle cx="126" cy="130" r="4" fill="#222" /><circle cx="154" cy="130" r="4" fill="#222" /><path d="M126 152 Q140 164 154 152" stroke="#222" strokeWidth="3" fill="none" />
    <circle cx="260" cy="136" r="4" fill="#222" /><circle cx="286" cy="136" r="4" fill="#222" /><path d="M260 158 Q273 170 286 158" stroke="#222" strokeWidth="3" fill="none" />
    <text x="200" y="26" textAnchor="middle" fontFamily="'Bradley Hand', cursive" fontSize="18" fill="#7c2d12">Clara &amp; Elena · Cumple de mamá</text>
  </svg>
)

const Contrato = () => (
  <svg viewBox="0 0 420 520" xmlns="http://www.w3.org/2000/svg">
    <rect width="420" height="520" fill="#f4f4f0" />
    <text x="210" y="38" textAnchor="middle" fontFamily={sans} fontSize="14" fontWeight="bold" fill="#111">VÉRTICE SEGURIDAD S.A.</text>
    <text x="210" y="54" textAnchor="middle" fontFamily={mono} fontSize="9" fill="#b91c1c">USO INTERNO · NIVEL 0 · NO COPIAR</text>
    <line x1="30" y1="66" x2="390" y2="66" stroke="#111" />
    <g fontFamily={mono} fontSize="10" fill="#111">
      <text x="30" y="92">EXPEDIENTE:  ARCHIVO CERO</text>
      <text x="30" y="110">OBJETIVO:    C. VEGA (periodista · El Faro)</text>
      <text x="30" y="128">SERVICIO:    interceptación de comunicaciones</text>
      <text x="30" y="146">AUTORIZACIÓN JUDICIAL:</text><rect x="196" y="136" width="120" height="12" fill="#111" />
      <text x="30" y="170">CLIENTES:</text><rect x="100" y="160" width="250" height="12" fill="#111" />
      <text x="30" y="194">FIRMANTE:</text><rect x="100" y="184" width="150" height="12" fill="#111" />
      <text x="30" y="226" fontWeight="bold">CLÁUSULA 4. Cualquier filtración será tratada</text>
      <text x="30" y="240" fontWeight="bold">como incidente de seguridad de Nivel 0 y</text>
      <text x="30" y="254" fontWeight="bold">gestionada por Operaciones Especiales («Sombra»).</text>
      <text x="30" y="290">Total de personas vigiladas: 41</text>
      <text x="30" y="308">Importe acumulado: 2.310.000 €</text>
    </g>
    <text x="30" y="470" fontFamily="'Bradley Hand', cursive" fontSize="16" fill="#1d4ed8">R. Aldaya</text>
    <line x1="30" y1="474" x2="150" y2="474" stroke="#111" />
  </svg>
)

const CapturaSombra = () => (
  <svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg">
    <rect width="400" height="300" fill="#05090a" />
    <g fontFamily={mono} fontSize="10" fill="#34d399">
      <text x="14" y="24">VÉRTICE//TRACKER v4.2</text>
      <text x="14" y="46">DISPOSITIVO ........ CV-0314</text>
      <text x="14" y="62">ESTADO ............. ONLINE</text>
      <text x="14" y="78">LAT/LON ............ 40.4792, -3.6881</text>
      <text x="14" y="94">PRECISIÓN .......... 8 m</text>
      <text x="14" y="110">BATERÍA ............ 61%</text>
      <text x="14" y="140" fill="#fbbf24">&gt; ACCIÓN: ¿BLOQUEAR / BORRAR / OBSERVAR?</text>
      <text x="14" y="158" fill="#f87171">&gt; OBSERVAR SELECCIONADO (operador: SOMBRA)</text>
    </g>
    <circle cx="300" cy="200" r="60" fill="none" stroke="#34d399" opacity=".4" /><circle cx="300" cy="200" r="35" fill="none" stroke="#34d399" opacity=".6" /><circle cx="300" cy="200" r="5" fill="#ef4444" />
  </svg>
)


const Horarios = () => (
  <svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg">
    <rect width="400" height="300" fill="#0f172a" />
    <rect width="400" height="34" fill="#1d4ed8" />
    <text x="14" y="23" fontFamily={sans} fontSize="14" fontWeight="bold" fill="#fff">Cercanías · Estación Norte · Nocturnos</text>
    <g fontFamily={mono} fontSize="11" fill="#e2e8f0">
      <text x="14" y="58" fill="#94a3b8">HORA   DESTINO            VÍA   ESTADO</text>
      {[['23:40', 'Alcalá de Henares', '2', 'a la hora'], ['00:30', 'Aeropuerto T4', '1', 'a la hora'], ['01:15', 'Guadalajara', '3', 'retraso 5′'], ['02:20', 'Aeropuerto T4', '1', 'a la hora'], ['03:20', 'Las Eras (Polígono)', '3', 'último tren'], ['05:35', 'Alcalá de Henares', '2', 'primer tren']].map((r, i) => (
        <text key={i} x="14" y={84 + i * 26} fill={i === 4 ? '#fbbf24' : '#e2e8f0'}>{r[0]}  {r[1].padEnd(20, ' ')} {r[2]}     {r[3]}</text>
      ))}
    </g>
    <text x="14" y="270" fontFamily={sans} fontSize="9" fill="#94a3b8">Captura de pantalla · 20:31 · «Las Eras» subrayado a mano por Clara</text>
    <path d="M14 214 H 250" stroke="#fbbf24" strokeWidth="1.6" />
  </svg>
)
const Pizarra = () => (
  <svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg">
    <rect width="400" height="300" fill="#d6c7a8" />
    <rect x="16" y="16" width="368" height="268" fill="#f4f1ea" stroke="#8b7b5a" strokeWidth="6" />
    <text x="30" y="46" fontFamily="'Bradley Hand', cursive" fontSize="20" fill="#1e3a8a">EL FARO · cierre viernes</text>
    <g fontFamily="'Bradley Hand', cursive" fontSize="14" fill="#222">
      <text x="34" y="82">□ Portada: sanidad (Lucía)</text>
      <text x="34" y="106">□ Deportes: derbi</text>
      <text x="34" y="130" fill="#b91c1c">★ VÉRTICE — Clara — «lo gordo»</text>
      <text x="34" y="154">□ Cultura: feria del libro</text>
      <text x="34" y="178">□ Ricardo: reunión 17:30</text>
    </g>
    <rect x="262" y="70" width="100" height="70" fill="#fef08a" transform="rotate(4 312 105)" />
    <text x="276" y="96" fontFamily="'Bradley Hand', cursive" fontSize="13" fill="#444" transform="rotate(4 312 105)">¿quién sube</text>
    <text x="276" y="114" fontFamily="'Bradley Hand', cursive" fontSize="13" fill="#444" transform="rotate(4 312 105)">el café? C.</text>
    <text x="34" y="262" fontFamily={mono} fontSize="9" fill="#777">Foto de la pizarra de la redacción · 17:52</text>
  </svg>
)
const Postit = () => (
  <svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg">
    <rect width="400" height="300" fill="#3f3a34" />
    <rect x="90" y="40" width="220" height="220" fill="#fde047" transform="rotate(-3 200 150)" />
    <g fontFamily="'Bradley Hand', cursive" fill="#3b3b1c" transform="rotate(-3 200 150)">
      <text x="112" y="90" fontSize="22">NO OLVIDAR</text>
      <text x="112" y="130" fontSize="17">• tarta de manzana</text>
      <text x="112" y="158" fontSize="17">• llamar a mamá (!!)</text>
      <text x="112" y="186" fontSize="17">• cambiar de móvil</text>
      <text x="112" y="214" fontSize="17">• ¿Luciérnaga? no. NO.</text>
    </g>
  </svg>
)

export const IMAGE_COMPONENTS: Record<string, () => JSX.Element> = {
  ticket_cafe: Ticket, mapa_antenas: Antenas, plano_sectores: Sectores, factura_almacen: Factura,
  plano_almacen: PlanoAlmacen, foto_anden: FotoAnden, foto_clara: FotoClara, doc_contrato: Contrato, captura_sombra: CapturaSombra, horarios_tren: Horarios, pizarra_redaccion: Pizarra, postit: Postit,
}

export function ImageView({ id, className }: { id: string; className?: string }) {
  const C = IMAGE_COMPONENTS[id]
  return <div className={className}>{C ? <C /> : <div className="p-4 text-red-400">Falta SVG: {id}</div>}</div>
}

/* ===== Avatares SVG ===== */
export function Avatar({ name, color, size = 40, id }: { name: string; color: string; size?: number; id: string }) {
  const initials = name.split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase()
  const variant = Array.from(id).reduce((a, c) => a + c.charCodeAt(0), 0) % 3
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" className="shrink-0 rounded-full">
      <defs><linearGradient id={'g' + id} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={color} /><stop offset="1" stopColor="#0b0b12" /></linearGradient></defs>
      <rect width="48" height="48" fill={`url(#g${id})`} />
      {variant === 0 && <path d="M8 48 Q8 30 24 30 Q40 30 40 48Z" fill="#000" opacity=".28" />}
      {variant === 1 && <circle cx="24" cy="18" r="9" fill="#000" opacity=".25" />}
      {variant === 2 && <path d="M6 48 L24 22 L42 48Z" fill="#000" opacity=".22" />}
      <text x="24" y="30" textAnchor="middle" fontFamily={sans} fontSize="17" fontWeight="700" fill="#fff">{initials}</text>
    </svg>
  )
}

export function Wallpaper() {
  return (
    <svg className="absolute inset-0 w-full h-full" viewBox="0 0 390 820" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="wp" x1="0" y1="0" x2="0.4" y2="1"><stop offset="0" stopColor="#0b1f2a" /><stop offset=".55" stopColor="#10222f" /><stop offset="1" stopColor="#05070b" /></linearGradient>
        <radialGradient id="glow" cx=".72" cy=".28" r=".5"><stop offset="0" stopColor="#14b8a6" stopOpacity=".45" /><stop offset="1" stopColor="#14b8a6" stopOpacity="0" /></radialGradient>
      </defs>
      <rect width="390" height="820" fill="url(#wp)" /><rect width="390" height="820" fill="url(#glow)" />
      <g stroke="#2dd4bf" strokeOpacity=".18" fill="none"><path d="M0 640 L390 600" /><path d="M0 664 L390 626" /><path d="M0 688 L390 652" /></g>
      <g fill="#fef3c7" opacity=".5">{[40, 120, 210, 300].map((x, i) => <circle key={i} cx={x} cy={560 - i * 8} r="1.6" />)}</g>
      <path d="M0 560 L40 520 L70 540 L110 490 L150 530 L200 480 L240 520 L290 470 L340 520 L390 490 V820 H0Z" fill="#050a10" opacity=".85" />
      <g fill="#fbbf24" opacity=".7">{[58, 98, 128, 170, 212, 262, 300].map((x, i) => <rect key={i} x={x} y={540 - (i % 3) * 14} width="3" height="3" />)}</g>
    </svg>
  )
}
