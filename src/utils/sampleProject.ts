import { Project } from "../types";

// Helper SVG background generators to simulate Canva exported slides
const slide1Svg = `data:image/svg+xml;utf8,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720">
  <defs>
    <linearGradient id="bg1" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0f172a"/>
      <stop offset="50%" stop-color="#1e1b4b"/>
      <stop offset="100%" stop-color="#311042"/>
    </linearGradient>
    <radialGradient id="sun" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#fef08a"/>
      <stop offset="60%" stop-color="#f97316"/>
      <stop offset="100%" stop-color="#ea580c"/>
    </radialGradient>
  </defs>
  <rect width="1280" height="720" fill="url(#bg1)"/>
  <circle cx="100" cy="100" r="2" fill="#fff" opacity="0.8"/>
  <circle cx="300" cy="80" r="1.5" fill="#fff" opacity="0.6"/>
  <circle cx="800" cy="120" r="2.5" fill="#fff" opacity="0.9"/>
  <circle cx="1100" cy="200" r="2" fill="#fff" opacity="0.7"/>

  <!-- Title Banner -->
  <rect x="80" y="40" width="1120" height="90" rx="16" fill="rgba(255,255,255,0.07)" stroke="rgba(255,255,255,0.2)" stroke-width="2"/>
  <text x="640" y="92" font-family="Plus Jakarta Sans, sans-serif" font-size="34" font-weight="800" fill="#ffffff" text-anchor="middle">
    EXPLORASI TATA SURYA INTERAKTIF
  </text>
  <text x="640" y="118" font-family="Plus Jakarta Sans, sans-serif" font-size="15" fill="#cbd5e1" text-anchor="middle">
    Klik Matahari / Planet untuk Popup Info • Tekan Tombol Navigasi untuk Mulai
  </text>

  <!-- Sun Graphic -->
  <circle cx="240" cy="380" r="110" fill="url(#sun)"/>
  <text x="240" y="385" font-family="sans-serif" font-size="20" font-weight="bold" fill="#ffffff" text-anchor="middle">
    MATAHARI
  </text>

  <!-- Earth Graphic -->
  <circle cx="640" cy="380" r="70" fill="#38bdf8" stroke="#0284c7" stroke-width="6"/>
  <path d="M 610 350 Q 640 330 670 360 Q 660 400 620 400 Z" fill="#22c55e" opacity="0.8"/>
  <text x="640" y="385" font-family="sans-serif" font-size="18" font-weight="bold" fill="#ffffff" text-anchor="middle">
    BUMI
  </text>

  <!-- Mars Graphic -->
  <circle cx="1020" cy="380" r="55" fill="#ef4444" stroke="#dc2626" stroke-width="5"/>
  <text x="1020" y="385" font-family="sans-serif" font-size="16" font-weight="bold" fill="#ffffff" text-anchor="middle">
    MARS
  </text>

  <!-- Navigation Button -->
  <rect x="390" y="580" width="500" height="64" rx="32" fill="#4f46e5"/>
  <text x="640" y="620" font-family="sans-serif" font-size="18" font-weight="bold" fill="#ffffff" text-anchor="middle">
    MULAI LATIHAN: MATCHING GAME ➔
  </text>
</svg>
`)}`;

const slide2Svg = `data:image/svg+xml;utf8,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720">
  <defs>
    <linearGradient id="bg2" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0f172a"/>
      <stop offset="100%" stop-color="#1e293b"/>
    </linearGradient>
  </defs>
  <rect width="1280" height="720" fill="url(#bg2)"/>

  <!-- Title -->
  <rect x="80" y="40" width="1120" height="80" rx="16" fill="rgba(99,102,241,0.15)" stroke="#6366f1" stroke-width="2"/>
  <text x="640" y="90" font-family="sans-serif" font-size="30" font-weight="800" fill="#818cf8" text-anchor="middle">
    🎮 GAME 1: DRAG &amp; DROP COCOKKAN NAMA PLANET
  </text>

  <!-- Target zones -->
  <rect x="180" y="180" width="280" height="280" rx="20" fill="rgba(255,255,255,0.03)" stroke="rgba(255,255,255,0.15)" stroke-dasharray="8,8"/>
  <text x="320" y="220" font-family="sans-serif" font-size="15" fill="#94a3b8" text-anchor="middle">Target 1: Planet Tempat Tinggal Kita</text>
  <circle cx="320" cy="320" r="60" fill="#38bdf8"/>

  <rect x="820" y="180" width="280" height="280" rx="20" fill="rgba(255,255,255,0.03)" stroke="rgba(255,255,255,0.15)" stroke-dasharray="8,8"/>
  <text x="960" y="220" font-family="sans-serif" font-size="15" fill="#94a3b8" text-anchor="middle">Target 2: Planet Merah Berdebu</text>
  <circle cx="960" cy="320" r="50" fill="#ef4444"/>

  <!-- Nav button -->
  <rect x="920" y="620" width="280" height="56" rx="28" fill="#10b981"/>
  <text x="1060" y="655" font-family="sans-serif" font-size="15" font-weight="bold" fill="#ffffff" text-anchor="middle">
    Lanjut Game Memori ➔
  </text>
</svg>
`)}`;

const slide3Svg = `data:image/svg+xml;utf8,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720">
  <defs>
    <linearGradient id="bg3" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#090d16"/>
      <stop offset="100%" stop-color="#111827"/>
    </linearGradient>
  </defs>
  <rect width="1280" height="720" fill="url(#bg3)"/>

  <!-- Header -->
  <rect x="80" y="40" width="1120" height="80" rx="16" fill="rgba(16,185,129,0.15)" stroke="#10b981" stroke-width="2"/>
  <text x="640" y="90" font-family="sans-serif" font-size="30" font-weight="800" fill="#34d399" text-anchor="middle">
    🧠 GAME 2: PASANGKAN KARTU MEMORI TATA SURYA
  </text>

  <!-- Nav button -->
  <rect x="920" y="620" width="280" height="56" rx="28" fill="#6366f1"/>
  <text x="1060" y="655" font-family="sans-serif" font-size="15" font-weight="bold" fill="#ffffff" text-anchor="middle">
    Lanjut ke Kuis Evaluasi ➔
  </text>
</svg>
`)}`;

const slide4Svg = `data:image/svg+xml;utf8,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720">
  <defs>
    <linearGradient id="bg4" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#18181b"/>
      <stop offset="100%" stop-color="#27272a"/>
    </linearGradient>
  </defs>
  <rect width="1280" height="720" fill="url(#bg4)"/>

  <!-- Header -->
  <rect x="80" y="40" width="1120" height="80" rx="16" fill="rgba(245,158,11,0.15)" stroke="#f59e0b" stroke-width="2"/>
  <text x="640" y="90" font-family="sans-serif" font-size="30" font-weight="800" fill="#fbbf24" text-anchor="middle">
    📝 KUIS EVALUASI PEMAHAMAN SISWA
  </text>

  <!-- Nav button -->
  <rect x="920" y="620" width="280" height="56" rx="28" fill="#ec4899"/>
  <text x="1060" y="655" font-family="sans-serif" font-size="15" font-weight="bold" fill="#ffffff" text-anchor="middle">
    Lihat Scoreboard ➔
  </text>
</svg>
`)}`;

const slide5Svg = `data:image/svg+xml;utf8,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720">
  <defs>
    <linearGradient id="bg5" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#020617"/>
      <stop offset="100%" stop-color="#0f172a"/>
    </linearGradient>
  </defs>
  <rect width="1280" height="720" fill="url(#bg5)"/>

  <!-- Decorative circles -->
  <circle cx="640" cy="360" r="300" fill="none" stroke="rgba(99,102,241,0.1)" stroke-width="2"/>
  <circle cx="640" cy="360" r="450" fill="none" stroke="rgba(16,185,129,0.05)" stroke-width="2"/>
</svg>
`)}`;

export const sampleProject: Project = {
  projectId: "proj_canva_interactive_demo",
  projectName: "Tata Surya Interaktif (Media Pembelajaran Canva V1)",
  canvasResolution: { width: 1280, height: 720 },
  theme: {
    quizDefault: {
      backgroundColor: "#1e1b4b",
      borderRadius: 16,
      textColor: "#ffffff",
      buttonColor: "#4f46e5",
      buttonHoverColor: "#4338ca",
      correctColor: "#16a34a",
      incorrectColor: "#dc2626",
    },
  },
  slides: [
    {
      id: "slide_1",
      title: "Slide 1: Pengenalan & Hotspot Info",
      order: 1,
      background: {
        src: slide1Svg,
        title: "Eksplorasi Tata Surya",
      },
      elements: [
        {
          id: "hotspot_sun_modal",
          type: "hotspot",
          label: "Matahari Info Modal",
          shape: "circle",
          hasPulse: true,
          tooltipTitle: "☀️ Matahari (Pusat Tata Surya)",
          tooltipContent: "Matahari adalah bintang di pusat Tata Surya. Massa Matahari menyumbang sekitar 99.86% dari total massa seluruh Tata Surya!",
          transform: { x: 130, y: 270, width: 220, height: 220, rotation: 0, zIndex: 10 },
          action: { type: "popup" },
        },
        {
          id: "hotspot_earth_modal",
          type: "hotspot",
          label: "Bumi Info Modal",
          shape: "circle",
          hasPulse: true,
          tooltipTitle: "🌍 Planet Bumi",
          tooltipContent: "Bumi adalah planet ketiga dari Matahari dan satu-satunya objek astronomi yang diketahui menampung kehidupan. 71% permukaannya tertutup air.",
          transform: { x: 570, y: 310, width: 140, height: 140, rotation: 0, zIndex: 10 },
          action: { type: "popup" },
        },
        {
          id: "hotspot_to_game",
          type: "hotspot",
          label: "Mulai Latihan -> Slide 2",
          shape: "rectangle",
          hasPulse: false,
          transform: { x: 390, y: 580, width: 500, height: 64, rotation: 0, zIndex: 12 },
          action: { type: "goToSlide", targetSlideId: "slide_2" },
        },
      ],
    },
    {
      id: "slide_2",
      title: "Slide 2: Game Drag & Drop Planet",
      order: 2,
      background: {
        src: slide2Svg,
        title: "Matching Game",
      },
      elements: [
        {
          id: "zone_earth",
          type: "dropZone",
          label: "Drop Zone Bumi",
          transform: { x: 180, y: 180, width: 280, height: 280, zIndex: 1 },
          acceptsDraggableId: "drag_earth",
        },
        {
          id: "zone_mars",
          type: "dropZone",
          label: "Drop Zone Mars",
          transform: { x: 820, y: 180, width: 280, height: 280, zIndex: 1 },
          acceptsDraggableId: "drag_mars",
        },
        {
          id: "drag_earth",
          type: "draggable",
          label: "🌍 BUMI (Planet Tempat Kita)",
          initialTransform: { x: 220, y: 500, width: 320, height: 70, zIndex: 2 },
          correctZoneId: "zone_earth",
        },
        {
          id: "drag_mars",
          type: "draggable",
          label: "🔴 MARS (Planet Merah)",
          initialTransform: { x: 740, y: 500, width: 320, height: 70, zIndex: 2 },
          correctZoneId: "zone_mars",
        },
        {
          id: "hotspot_to_memory",
          type: "hotspot",
          label: "Lanjut ke Game Memori ➔",
          transform: { x: 920, y: 620, width: 280, height: 56, zIndex: 5 },
          action: { type: "goToSlide", targetSlideId: "slide_3" },
        },
      ],
    },
    {
      id: "slide_3",
      title: "Slide 3: Game Kartu Memori",
      order: 3,
      background: {
        src: slide3Svg,
        title: "Memory Card Game",
      },
      elements: [
        {
          id: "memory_game_1",
          type: "memoryMatch",
          title: "Cocokkan Pasangan Kartu Tata Surya",
          transform: { x: 180, y: 150, width: 920, height: 440, zIndex: 5 },
          pairs: [
            { id: "pair_1", cardA: "🌍 BUMI", cardB: "Planet Kehidupan" },
            { id: "pair_2", cardA: "🔴 MARS", cardB: "Planet Merah" },
            { id: "pair_3", cardA: "☀️ MATAHARI", cardB: "Pusat Tata Surya" },
            { id: "pair_4", cardA: "🪐 YUPITER", cardB: "Planet Raksasa" },
          ],
        },
        {
          id: "hotspot_to_quiz",
          type: "hotspot",
          label: "Lanjut ke Kuis Evaluasi ➔",
          transform: { x: 920, y: 620, width: 280, height: 56, zIndex: 10 },
          action: { type: "goToSlide", targetSlideId: "slide_4" },
        },
      ],
    },
    {
      id: "slide_4",
      title: "Slide 4: Kuis Evaluasi",
      order: 4,
      background: {
        src: slide4Svg,
        title: "Kuis Pilihan Ganda",
      },
      elements: [
        {
          id: "quiz_1",
          type: "quiz",
          quizMode: "team",
          variant: "arcade",
          gamifiedVariant: "arcade",
          pointsPerQuestion: 100,
          teams: [
            { id: "team_1", name: "Tim Merah", avatar: "🐉", color: "#ef4444", score: 0 },
            { id: "team_2", name: "Tim Biru", avatar: "⚡", color: "#3b82f6", score: 0 },
          ],
          transform: { x: 140, y: 150, width: 1000, height: 450, zIndex: 10 },
          question: "Planet manakah yang terkenal dengan julukan 'Planet Merah' di Tata Surya?",
          explanation: "Mars dijuluki Planet Merah karena kandungan besi oksida (karat) yang melimpah di permukaannya.",
          options: [
            { id: "opt_1", text: "A. Bumi", isCorrect: false },
            { id: "opt_2", text: "B. Mars", isCorrect: true },
            { id: "opt_3", text: "C. Yupiter", isCorrect: false },
            { id: "opt_4", text: "D. Merkurius", isCorrect: false },
          ],
          themeOverride: null,
        },
        {
          id: "hotspot_to_scoreboard",
          type: "hotspot",
          label: "Lihat Scoreboard ➔",
          transform: { x: 920, y: 620, width: 280, height: 56, zIndex: 12 },
          action: { type: "goToSlide", targetSlideId: "slide_5" },
        },
      ],
    },
    {
      id: "slide_5",
      title: "Slide 5: Scoreboard Rekap",
      order: 5,
      background: {
        src: slide5Svg,
        title: "Scoreboard Final",
      },
      elements: [
        {
          id: "scoreboard_1",
          type: "scoreboard",
          title: "Laporan Performa Pembelajaran",
          subtitle: "Hasil evaluasi dari seluruh aktivitas interaktif kamu dalam modul ini",
          transform: { x: 240, y: 100, width: 800, height: 520, zIndex: 10 },
        },
      ],
    },
  ],
};
