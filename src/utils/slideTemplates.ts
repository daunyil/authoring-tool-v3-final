import { Slide, SlideElement } from "../types";

// Helper SVG background generators for customizable blank / gradient slides
export const generateBlankSlideSvg = (type: "dark" | "slate" | "sunset" | "emerald" | "light", titleText = "Judul Slide") => {
  let bgGradient = "";
  let textColor = "#ffffff";
  let subtitleColor = "#cbd5e1";

  switch (type) {
    case "dark":
      bgGradient = `<stop offset="0%" stop-color="#0f172a"/><stop offset="100%" stop-color="#1e1b4b"/>`;
      break;
    case "slate":
      bgGradient = `<stop offset="0%" stop-color="#18181b"/><stop offset="100%" stop-color="#27272a"/>`;
      break;
    case "sunset":
      bgGradient = `<stop offset="0%" stop-color="#311042"/><stop offset="100%" stop-color="#701a75"/>`;
      break;
    case "emerald":
      bgGradient = `<stop offset="0%" stop-color="#022c22"/><stop offset="100%" stop-color="#064e3b"/>`;
      break;
    case "light":
      bgGradient = `<stop offset="0%" stop-color="#f8fafc"/><stop offset="100%" stop-color="#e2e8f0"/>`;
      textColor = "#0f172a";
      subtitleColor = "#475569";
      break;
  }

  const svgContent = `
<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720">
  <defs>
    <linearGradient id="bg_grad" x1="0%" y1="0%" x2="100%" y2="100%">
      ${bgGradient}
    </linearGradient>
  </defs>
  <rect width="1280" height="720" fill="url(#bg_grad)"/>
  <rect x="80" y="40" width="1120" height="80" rx="16" fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.15)" stroke-width="2"/>
  <text x="640" y="90" font-family="Plus Jakarta Sans, sans-serif" font-size="28" font-weight="800" fill="${textColor}" text-anchor="middle">
    ${titleText.toUpperCase()}
  </text>
  <text x="640" y="112" font-family="Plus Jakarta Sans, sans-serif" font-size="14" fill="${subtitleColor}" text-anchor="middle">
    Tambahkan elemen interaktif dari toolbar di atas
  </text>
</svg>
`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svgContent.trim())}`;
};

export interface SlidePreset {
  id: string;
  name: string;
  category: "blank" | "template";
  iconName: string;
  description: string;
  createSlide: (order: number) => Slide;
}

export const slidePresets: SlidePreset[] = [
  {
    id: "blank_dark",
    name: "Slide Kosong Dark Space",
    category: "blank",
    iconName: "Palette",
    description: "Slide latar belakang gelap modern dengan nuansa ruang angkasa",
    createSlide: (order) => ({
      id: `slide_${Date.now()}`,
      title: `Slide ${order} (Dark Space)`,
      order,
      background: {
        src: generateBlankSlideSvg("dark", `Slide ${order}`),
        title: `Slide ${order}`,
      },
      elements: [],
    }),
  },
  {
    id: "blank_emerald",
    name: "Slide Kosong Emerald Dark",
    category: "blank",
    iconName: "Palette",
    description: "Slide nuansa hijau gelap elegan suitable untuk topik sains & alam",
    createSlide: (order) => ({
      id: `slide_${Date.now()}`,
      title: `Slide ${order} (Emerald)`,
      order,
      background: {
        src: generateBlankSlideSvg("emerald", `Slide ${order}`),
        title: `Slide ${order}`,
      },
      elements: [],
    }),
  },
  {
    id: "blank_sunset",
    name: "Slide Kosong Sunset Purple",
    category: "blank",
    iconName: "Palette",
    description: "Slide latar gradasi ungu lembayung yang estetik",
    createSlide: (order) => ({
      id: `slide_${Date.now()}`,
      title: `Slide ${order} (Sunset)`,
      order,
      background: {
        src: generateBlankSlideSvg("sunset", `Slide ${order}`),
        title: `Slide ${order}`,
      },
      elements: [],
    }),
  },
  {
    id: "blank_light",
    name: "Slide Kosong Clean Light",
    category: "blank",
    iconName: "Palette",
    description: "Slide latar cerah minimalis cocok untuk presentasi formal",
    createSlide: (order) => ({
      id: `slide_${Date.now()}`,
      title: `Slide ${order} (Clean Light)`,
      order,
      background: {
        src: generateBlankSlideSvg("light", `Slide ${order}`),
        title: `Slide ${order}`,
      },
      elements: [],
    }),
  },
  {
    id: "template_hotspot",
    name: "Template Hotspot & Tooltip",
    category: "template",
    iconName: "MousePointerClick",
    description: "Slide preset lengkap dengan hotspot berdenyut & modal tooltip",
    createSlide: (order) => {
      const ts = Date.now();
      return {
        id: `slide_${ts}`,
        title: `Slide ${order}: Hotspot Interaktif`,
        order,
        background: {
          src: generateBlankSlideSvg("dark", `Eksplorasi Materi Interaktif`),
          title: `Hotspot Slide`,
        },
        elements: [
          {
            id: `hotspot_1_${ts}`,
            type: "hotspot",
            label: "Info Pop-up Hotspot 1",
            shape: "circle",
            hasPulse: true,
            tooltipTitle: "💡 Poin Penting 1",
            tooltipContent: "Tuliskan penjelasan detail materi atau konsep penting di dalam pop-up modal ini.",
            transform: { x: 300, y: 300, width: 140, height: 140, rotation: 0, zIndex: 10 },
            action: { type: "popup" },
          },
          {
            id: `hotspot_2_${ts}`,
            type: "hotspot",
            label: "Info Pop-up Hotspot 2",
            shape: "circle",
            hasPulse: true,
            tooltipTitle: "🔍 Poin Penting 2",
            tooltipContent: "Informasi pendukung tambahan yang menarik minat siswa.",
            transform: { x: 840, y: 300, width: 140, height: 140, rotation: 0, zIndex: 10 },
            action: { type: "popup" },
          },
        ],
      };
    },
  },
  {
    id: "template_dragdrop",
    name: "Template Permainan Drag & Drop",
    category: "template",
    iconName: "Move",
    description: "Slide preset arena permainan menjodohkan objek drag ke drop zone",
    createSlide: (order) => {
      const ts = Date.now();
      return {
        id: `slide_${ts}`,
        title: `Slide ${order}: Drag & Drop Game`,
        order,
        background: {
          src: generateBlankSlideSvg("slate", `Permainan Mencocokkan`),
          title: `Drag Drop Slide`,
        },
        elements: [
          {
            id: `zone_1_${ts}`,
            type: "dropZone",
            label: "Target 1",
            transform: { x: 200, y: 200, width: 360, height: 260, zIndex: 1 },
            acceptsDraggableId: `drag_1_${ts}`,
          },
          {
            id: `zone_2_${ts}`,
            type: "dropZone",
            label: "Target 2",
            transform: { x: 720, y: 200, width: 360, height: 260, zIndex: 1 },
            acceptsDraggableId: `drag_2_${ts}`,
          },
          {
            id: `drag_1_${ts}`,
            type: "draggable",
            label: "📦 Objek Drag A",
            initialTransform: { x: 200, y: 520, width: 360, height: 70, zIndex: 2 },
            correctZoneId: `zone_1_${ts}`,
          },
          {
            id: `drag_2_${ts}`,
            type: "draggable",
            label: "📦 Objek Drag B",
            initialTransform: { x: 720, y: 520, width: 360, height: 70, zIndex: 2 },
            correctZoneId: `zone_2_${ts}`,
          },
        ],
      };
    },
  },
  {
    id: "template_memory",
    name: "Template Game Pasang Kartu Memori",
    category: "template",
    iconName: "Gamepad2",
    description: "Slide preset arena permainan membalik & mematchingkan kartu",
    createSlide: (order) => {
      const ts = Date.now();
      return {
        id: `slide_${ts}`,
        title: `Slide ${order}: Memory Match Game`,
        order,
        background: {
          src: generateBlankSlideSvg("sunset", `Latihan Memori Kartu`),
          title: `Memory Slide`,
        },
        elements: [
          {
            id: `mem_${ts}`,
            type: "memoryMatch",
            title: "Pasangkan Pasangan Kartu yang Cocok",
            transform: { x: 180, y: 160, width: 920, height: 450, zIndex: 5 },
            pairs: [
              { id: `p1_${ts}`, cardA: "🍎 Apel", cardB: "Fruit" },
              { id: `p2_${ts}`, cardA: "🥦 Brokoli", cardB: "Vegetable" },
              { id: `p3_${ts}`, cardA: "🐱 Kucing", cardB: "Animal" },
              { id: `p4_${ts}`, cardA: "🚗 Mobil", cardB: "Vehicle" },
            ],
          },
        ],
      };
    },
  },
  {
    id: "template_quiz",
    name: "Template Kuis Pilihan Ganda",
    category: "template",
    iconName: "HelpCircle",
    description: "Slide preset modul kuis interaktif dengan opsi dan penjelasan",
    createSlide: (order) => {
      const ts = Date.now();
      return {
        id: `slide_${ts}`,
        title: `Slide ${order}: Kuis Evaluasi`,
        order,
        background: {
          src: generateBlankSlideSvg("dark", `Kuis Evaluasi Pembelajaran`),
          title: `Quiz Slide`,
        },
        elements: [
          {
            id: `quiz_${ts}`,
            type: "quiz",
            transform: { x: 140, y: 160, width: 1000, height: 450, zIndex: 10 },
            question: "Ketikkan soal pertanyaan kuis di sini...",
            explanation: "Tuliskan pembahasan atau penjelasan jawaban benar di sini.",
            options: [
              { id: `opt_1_${ts}`, text: "A. Pilihan Jawaban A (Benar)", isCorrect: true },
              { id: `opt_2_${ts}`, text: "B. Pilihan Jawaban B", isCorrect: false },
              { id: `opt_3_${ts}`, text: "C. Pilihan Jawaban C", isCorrect: false },
              { id: `opt_4_${ts}`, text: "D. Pilihan Jawaban D", isCorrect: false },
            ],
            themeOverride: null,
          },
        ],
      };
    },
  },
  {
    id: "template_scoreboard",
    name: "Template Scoreboard / Rekap Hasil",
    category: "template",
    iconName: "Trophy",
    description: "Slide preset papan skor akhir untuk merangkum hasil aktivitas siswa",
    createSlide: (order) => {
      const ts = Date.now();
      return {
        id: `slide_${ts}`,
        title: `Slide ${order}: Scoreboard Final`,
        order,
        background: {
          src: generateBlankSlideSvg("emerald", `Rangkuman Hasil Latihan`),
          title: `Scoreboard Slide`,
        },
        elements: [
          {
            id: `scoreboard_${ts}`,
            type: "scoreboard",
            title: "Laporan Evaluasi Pembelajaran",
            subtitle: "Hasil pencapaian dari seluruh kuis dan permainan interaktif",
            transform: { x: 240, y: 120, width: 800, height: 500, zIndex: 10 },
            showTime: true,
            showBadges: true,
          },
        ],
      };
    },
  },
];
