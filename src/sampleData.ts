import { Slide } from './types';

// Helper to generate encoded SVG Data URLs for zero-dependency local rendering
const createSvgDataUrl = (svgContent: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(svgContent.trim())}`;

const digestiveSvg = createSvgDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720">
  <defs>
    <linearGradient id="bg_dig" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0f172a"/>
      <stop offset="100%" stop-color="#1e1b4b"/>
    </linearGradient>
  </defs>
  <rect width="1280" height="720" fill="url(#bg_dig)"/>
  
  <!-- Header Banner -->
  <rect x="80" y="30" width="1120" height="70" rx="12" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.2)" stroke-width="2"/>
  <text x="640" y="72" font-family="Plus Jakarta Sans, sans-serif" font-size="28" font-weight="800" fill="#ffffff" text-anchor="middle">
    DIAGRAM SISTEM PENCERNAAN MANUSIA
  </text>

  <!-- Human Silhouette Outer Container -->
  <rect x="440" y="120" width="400" height="540" rx="24" fill="rgba(30, 41, 59, 0.7)" stroke="#38bdf8" stroke-width="2" stroke-dasharray="6,6"/>

  <!-- Organ Diagrams -->
  <!-- Mulut -->
  <circle cx="640" cy="180" r="30" fill="#f43f5e" opacity="0.8"/>
  <text x="640" y="185" font-family="sans-serif" font-size="14" font-weight="bold" fill="#ffffff" text-anchor="middle">MULUT</text>

  <!-- Kerongkongan -->
  <rect x="630" y="210" width="20" height="100" rx="10" fill="#fb923c"/>
  <text x="640" y="260" font-family="sans-serif" font-size="12" font-weight="bold" fill="#ffffff" text-anchor="middle">KERONGKONGAN</text>

  <!-- Lambung -->
  <path d="M 600 320 Q 640 300 680 340 Q 660 400 610 380 Z" fill="#eab308"/>
  <text x="640" y="355" font-family="sans-serif" font-size="14" font-weight="bold" fill="#1e293b" text-anchor="middle">LAMBUNG</text>

  <!-- Usus Halus & Besar -->
  <rect x="580" y="410" width="120" height="140" rx="20" fill="#10b981" opacity="0.85"/>
  <text x="640" y="480" font-family="sans-serif" font-size="14" font-weight="bold" fill="#ffffff" text-anchor="middle">USUS</text>
</svg>
`);

const indonesiaMapSvg = createSvgDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720">
  <defs>
    <linearGradient id="bg_map" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0284c7"/>
      <stop offset="100%" stop-color="#0f172a"/>
    </linearGradient>
  </defs>
  <rect width="1280" height="720" fill="url(#bg_map)"/>
  
  <text x="640" y="80" font-family="sans-serif" font-size="32" font-weight="800" fill="#ffffff" text-anchor="middle">
    PETA WILAYAH GEOGRAFI INDONESIA
  </text>

  <!-- Island Outlines -->
  <!-- Sumatera -->
  <path d="M 200 240 L 320 380 L 260 420 L 160 280 Z" fill="#22c55e" stroke="#166534" stroke-width="3"/>
  <text x="230" y="330" font-family="sans-serif" font-size="16" font-weight="bold" fill="#ffffff">Sumatera</text>

  <!-- Jawa -->
  <path d="M 320 480 L 520 490 L 510 520 L 310 510 Z" fill="#22c55e" stroke="#166534" stroke-width="3"/>
  <text x="400" y="505" font-family="sans-serif" font-size="14" font-weight="bold" fill="#ffffff">Jawa</text>

  <!-- Kalimantan -->
  <path d="M 420 220 Q 560 200 580 320 Q 500 380 400 320 Z" fill="#22c55e" stroke="#166534" stroke-width="3"/>
  <text x="480" y="290" font-family="sans-serif" font-size="16" font-weight="bold" fill="#ffffff">Kalimantan</text>

  <!-- Sulawesi -->
  <path d="M 640 250 L 700 250 L 680 320 L 730 320 L 720 360 L 660 350 Z" fill="#22c55e" stroke="#166534" stroke-width="3"/>
  <text x="670" y="300" font-family="sans-serif" font-size="15" font-weight="bold" fill="#ffffff">Sulawesi</text>

  <!-- Papua -->
  <path d="M 880 280 Q 1050 260 1100 380 Q 980 420 860 340 Z" fill="#22c55e" stroke="#166534" stroke-width="3"/>
  <text x="960" y="340" font-family="sans-serif" font-size="16" font-weight="bold" fill="#ffffff">Papua</text>
</svg>
`);

const solarSystemSvg = createSvgDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720">
  <defs>
    <linearGradient id="bg_space" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#090d16"/>
      <stop offset="100%" stop-color="#1e1b4b"/>
    </linearGradient>
  </defs>
  <rect width="1280" height="720" fill="url(#bg_space)"/>
  
  <text x="640" y="70" font-family="sans-serif" font-size="32" font-weight="800" fill="#ffffff" text-anchor="middle">
    DIAGRAM TATA SURYA &amp; ORBIT PLANET
  </text>

  <!-- Sun -->
  <circle cx="150" cy="380" r="110" fill="#f97316" stroke="#fef08a" stroke-width="6"/>
  <text x="150" y="385" font-family="sans-serif" font-size="18" font-weight="bold" fill="#ffffff" text-anchor="middle">MATAHARI</text>

  <!-- Earth -->
  <circle cx="580" cy="380" r="65" fill="#38bdf8" stroke="#0284c7" stroke-width="4"/>
  <text x="580" y="385" font-family="sans-serif" font-size="16" font-weight="bold" fill="#ffffff" text-anchor="middle">BUMI</text>

  <!-- Mars -->
  <circle cx="980" cy="380" r="50" fill="#ef4444" stroke="#dc2626" stroke-width="4"/>
  <text x="980" y="385" font-family="sans-serif" font-size="15" font-weight="bold" fill="#ffffff" text-anchor="middle">MARS</text>
</svg>
`);

const cellAnatomySvg = createSvgDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720">
  <defs>
    <linearGradient id="bg_cell" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#064e3b"/>
      <stop offset="100%" stop-color="#022c22"/>
    </linearGradient>
  </defs>
  <rect width="1280" height="720" fill="url(#bg_cell)"/>
  
  <text x="640" y="70" font-family="sans-serif" font-size="32" font-weight="800" fill="#ffffff" text-anchor="middle">
    DIAGRAM STRUKTUR ANATOMI SEL
  </text>

  <!-- Cell Membrane -->
  <ellipse cx="640" cy="400" rx="420" ry="240" fill="rgba(16, 185, 129, 0.2)" stroke="#10b981" stroke-width="6"/>

  <!-- Nucleus -->
  <circle cx="520" cy="380" r="100" fill="#a855f7" stroke="#7e22ce" stroke-width="5"/>
  <text x="520" y="385" font-family="sans-serif" font-size="18" font-weight="bold" fill="#ffffff" text-anchor="middle">NUKLEUS</text>

  <!-- Mitochondria -->
  <ellipse cx="820" cy="340" rx="60" ry="35" fill="#f43f5e" stroke="#be123c" stroke-width="3"/>
  <text x="820" y="345" font-family="sans-serif" font-size="12" font-weight="bold" fill="#ffffff" text-anchor="middle">MITOKONDRIA</text>
</svg>
`);

export const PRESET_DIAGRAMS = [
  {
    id: 'pencernaan',
    name: 'Diagram Sistem Pencernaan',
    url: digestiveSvg,
    description: 'Diagram organ manusia (Mulut, Kerongkongan, Lambung, Usus)'
  },
  {
    id: 'peta',
    name: 'Peta Wilayah Indonesia',
    url: indonesiaMapSvg,
    description: 'Peta pulau & wilayah geografis'
  },
  {
    id: 'tata-surya',
    name: 'Diagram Tata Surya',
    url: solarSystemSvg,
    description: 'Orbit planet-planet di tata surya'
  },
  {
    id: 'sel',
    name: 'Diagram Anatomi Sel',
    url: cellAnatomySvg,
    description: 'Struktur sel dan organel'
  }
];

export const INITIAL_SLIDES: Slide[] = [
  {
    id: 'slide-1',
    title: 'Aktivitas Drag & Drop Organ Manusia',
    order: 1,
    background: {
      src: digestiveSvg,
      title: 'Organ Manusia',
    },
    elements: [
      {
        id: 'zone-1',
        type: 'dropZone',
        label: 'Area Mulut (Atas)',
        transform: { x: 400, y: 150, width: 220, height: 120, zIndex: 1 },
        acceptsDraggableId: 'drag-1',
        boardImage: digestiveSvg,
        evaluationMode: 'instant',
        onWrongDrop: 'bounce',
        lockOnCorrect: true,
        showInstructionBanner: true,
        instructionText: 'Tariklah pasangan item ke area yang sesuai!',
      },
      {
        id: 'drag-1',
        type: 'draggable',
        label: 'Mulut',
        initialTransform: { x: 100, y: 500, width: 200, height: 60, zIndex: 2 },
        correctZoneId: 'zone-1',
        boardImage: digestiveSvg,
        evaluationMode: 'instant',
        onWrongDrop: 'bounce',
        lockOnCorrect: true,
        showInstructionBanner: true,
        instructionText: 'Tariklah pasangan item ke area yang sesuai!',
      },
    ],
  },
];
