import React, { useState } from "react";
import { ProjectTheme, QuizTheme } from "../types";
import { X, Palette, Sparkles, Eye, Check } from "lucide-react";
import { MiniParticleCanvas, ParticleThemeType } from "./MiniParticleCanvas";

interface ThemeModalProps {
  isOpen: boolean;
  onClose: () => void;
  theme: ProjectTheme;
  onUpdateTheme: (newTheme: ProjectTheme) => void;
}

interface ThemePresetOption {
  id: string;
  name: string;
  badge: string;
  description: string;
  particleType: ParticleThemeType;
  gradient: string;
  borderColor: string;
  swatch: string[];
  quizTheme: QuizTheme;
}

const THEME_PRESET_OPTIONS: ThemePresetOption[] = [
  {
    id: "modernDark",
    name: "Modern Dark",
    badge: "🌌 Cosmic Indigo",
    description: "Nuansa indigo kosmik dengan kilau bintang",
    particleType: "indigo",
    gradient: "from-slate-950 via-indigo-950 to-slate-900",
    borderColor: "border-indigo-500",
    swatch: ["#090d16", "#6366f1", "#3b82f6"],
    quizTheme: {
      backgroundColor: "#090d16",
      borderRadius: 16,
      textColor: "#f8fafc",
      buttonColor: "#1e1b4b",
      buttonHoverColor: "#312e81",
      correctColor: "#6366f1",
      incorrectColor: "#ef4444",
    },
  },
  {
    id: "neonDark",
    name: "Neon Cyberpunk",
    badge: "⚡ Neon Cyber",
    description: "Layar cyberpunk dengan percikan laser neon",
    particleType: "neon",
    gradient: "from-slate-950 via-cyan-950 to-slate-950",
    borderColor: "border-cyan-400",
    swatch: ["#020617", "#06b6d4", "#ec4899"],
    quizTheme: {
      backgroundColor: "#020617",
      borderRadius: 16,
      textColor: "#ecfeff",
      buttonColor: "#155e75",
      buttonHoverColor: "#0e7490",
      correctColor: "#06b6d4",
      incorrectColor: "#f43f5e",
    },
  },
  {
    id: "firestrike",
    name: "Firestrike Inferno",
    badge: "🔥 Firestrike",
    description: "Bara api & percikan spark berenergi tinggi",
    particleType: "fire",
    gradient: "from-amber-950 via-rose-950 to-slate-950",
    borderColor: "border-amber-500",
    swatch: ["#18080a", "#f97316", "#ef4444"],
    quizTheme: {
      backgroundColor: "#18080a",
      borderRadius: 12,
      textColor: "#fff1f2",
      buttonColor: "#881337",
      buttonHoverColor: "#9f1239",
      correctColor: "#f97316",
      incorrectColor: "#dc2626",
    },
  },
  {
    id: "retroArcade",
    name: "Retro Arcade",
    badge: "🎮 Pixel 8-Bit",
    description: "Efek piksel 8-bit & scanline CRT jadul",
    particleType: "retro",
    gradient: "from-amber-950 via-yellow-950 to-slate-950",
    borderColor: "border-amber-400",
    swatch: ["#451a03", "#f59e0b", "#fbbf24"],
    quizTheme: {
      backgroundColor: "#451a03",
      borderRadius: 8,
      textColor: "#fef3c7",
      buttonColor: "#78350f",
      buttonHoverColor: "#92400e",
      correctColor: "#f59e0b",
      incorrectColor: "#ef4444",
    },
  },
  {
    id: "softPastel",
    name: "Soft Pastel",
    badge: "🌸 Rose Light",
    description: "Gelembung lembut & kelopak mawar",
    particleType: "pastel",
    gradient: "from-rose-100 via-pink-50 to-purple-100",
    borderColor: "border-rose-300",
    swatch: ["#fff1f2", "#f43f5e", "#a855f7"],
    quizTheme: {
      backgroundColor: "#fff1f2",
      borderRadius: 24,
      textColor: "#1e293b",
      buttonColor: "#fecdd3",
      buttonHoverColor: "#fda4af",
      correctColor: "#f43f5e",
      incorrectColor: "#94a3b8",
    },
  },
  {
    id: "playful",
    name: "Playful Kids",
    badge: "🎨 Vivid Pink",
    description: "Letupan konfeti warna-warni ceria",
    particleType: "playful",
    gradient: "from-purple-950 via-indigo-900 to-pink-950",
    borderColor: "border-pink-400",
    swatch: ["#3b0764", "#ec4899", "#8b5cf6"],
    quizTheme: {
      backgroundColor: "#3b0764",
      borderRadius: 24,
      textColor: "#fdf4ff",
      buttonColor: "#701a75",
      buttonHoverColor: "#86198f",
      correctColor: "#ec4899",
      incorrectColor: "#f43f5e",
    },
  },
  {
    id: "emeraldMint",
    name: "Emerald Mint",
    badge: "🌿 Fresh Mint",
    description: "Kilau zamrud & daun segar berputar",
    particleType: "emerald",
    gradient: "from-emerald-950 via-teal-950 to-slate-950",
    borderColor: "border-emerald-400",
    swatch: ["#022c22", "#10b981", "#14b8a6"],
    quizTheme: {
      backgroundColor: "#022c22",
      borderRadius: 16,
      textColor: "#ecfdf5",
      buttonColor: "#064e3b",
      buttonHoverColor: "#047857",
      correctColor: "#10b981",
      incorrectColor: "#e11d48",
    },
  },
  {
    id: "classic",
    name: "Classic Slate",
    badge: "🏛️ Deep Navy",
    description: "Gaya bersih dengan partikel perak",
    particleType: "classic",
    gradient: "from-slate-900 via-slate-800 to-slate-900",
    borderColor: "border-slate-600",
    swatch: ["#0f172a", "#64748b", "#cbd5e1"],
    quizTheme: {
      backgroundColor: "#0f172a",
      borderRadius: 12,
      textColor: "#f8fafc",
      buttonColor: "#334155",
      buttonHoverColor: "#475569",
      correctColor: "#3b82f6",
      incorrectColor: "#ef4444",
    },
  },
];

export const ThemeModal: React.FC<ThemeModalProps> = ({
  isOpen,
  onClose,
  theme,
  onUpdateTheme,
}) => {
  const [hoveredPresetId, setHoveredPresetId] = useState<string | null>(null);

  if (!isOpen) return null;

  const quiz = theme.quizDefault;

  // Determine active preview theme: hovered preset or actual quiz theme
  const activeHoverPreset = THEME_PRESET_OPTIONS.find((p) => p.id === hoveredPresetId);
  const previewQuiz = activeHoverPreset ? activeHoverPreset.quizTheme : quiz;

  const handleChange = (key: keyof typeof quiz, value: any) => {
    onUpdateTheme({
      quizDefault: {
        ...quiz,
        [key]: value,
      },
    });
  };

  const handleSelectPreset = (preset: ThemePresetOption) => {
    onUpdateTheme({
      quizDefault: {
        ...preset.quizTheme,
      },
    });
  };

  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl max-h-[90vh] bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Palette className="w-5 h-5 text-purple-400" />
            <div>
              <h3 className="font-bold text-base text-white">Theming & Visual Effects</h3>
              <p className="text-[11px] text-slate-400">
                Pilih preset tema dengan efek animasi partikel interaktif
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <div className="p-5 space-y-5 flex-1 overflow-y-auto">
          {/* Preset Theme Selection with Hover Particle Preview */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-black uppercase tracking-wider text-purple-300 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-purple-400 animate-pulse" />
                Pilih Preset Tema (Arahkan Kursor untuk Hover Preview VFX)
              </label>
              {hoveredPresetId && (
                <span className="text-[10px] font-bold text-amber-300 bg-amber-950/80 px-2 py-0.5 rounded-full border border-amber-500/40 animate-pulse flex items-center gap-1">
                  <Eye className="w-3 h-3" /> Hover Preview Aktif
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {THEME_PRESET_OPTIONS.map((preset) => {
                const isHovered = hoveredPresetId === preset.id;
                const isSelected =
                  quiz.backgroundColor === preset.quizTheme.backgroundColor &&
                  quiz.buttonColor === preset.quizTheme.buttonColor;

                return (
                  <button
                    type="button"
                    key={preset.id}
                    onMouseEnter={() => setHoveredPresetId(preset.id)}
                    onMouseLeave={() => setHoveredPresetId(null)}
                    onClick={() => handleSelectPreset(preset)}
                    className={`relative p-2.5 rounded-xl text-left border transition-all flex flex-col justify-between overflow-hidden cursor-pointer h-28 group ${
                      isSelected
                        ? `${preset.borderColor} bg-slate-950/90 ring-2 ring-purple-500 shadow-lg shadow-purple-950/50`
                        : "border-slate-800 bg-slate-950/60 hover:border-purple-400/80 hover:bg-slate-900"
                    }`}
                  >
                    {/* Mini Canvas Particle Preview Layer */}
                    <MiniParticleCanvas
                      themeType={preset.particleType}
                      isHovered={isHovered}
                      className="z-10"
                    />

                    {/* Card Content Top */}
                    <div className="relative z-20 flex items-start justify-between gap-1 w-full">
                      <span className="text-xs font-bold text-white group-hover:text-purple-300 transition-colors line-clamp-1">
                        {preset.name}
                      </span>
                      {isSelected && (
                        <span className="bg-purple-600 text-white rounded-full p-0.5 shrink-0">
                          <Check className="w-3 h-3" />
                        </span>
                      )}
                    </div>

                    {/* Card Description */}
                    <p className="relative z-20 text-[9px] text-slate-400 group-hover:text-slate-200 transition-colors leading-tight line-clamp-2 my-1">
                      {preset.description}
                    </p>

                    {/* Card Swatch Color Dots & Badge */}
                    <div className="relative z-20 flex items-center justify-between w-full pt-1 border-t border-slate-800/80">
                      <div className="flex items-center gap-1">
                        {preset.swatch.map((c, idx) => (
                          <span
                            key={idx}
                            style={{ backgroundColor: c }}
                            className="w-2.5 h-2.5 rounded-full border border-slate-700/60 shadow-sm"
                          />
                        ))}
                      </div>
                      <span className="text-[9px] font-bold text-slate-300">
                        {preset.badge.split(" ")[0]}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Color & Style Fine-Tuning */}
          <div className="pt-3 border-t border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-200">
                Kustomisasi Detil Warna & Border Radius
              </span>
              <span className="text-[10px] text-slate-400">Atur sesuai palet Canva Anda</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {/* Background Color */}
              <div>
                <label className="block text-[11px] font-bold text-slate-300 mb-1">
                  Warna Latar
                </label>
                <div className="flex items-center gap-1.5">
                  <input
                    type="color"
                    value={quiz.backgroundColor}
                    onChange={(e) => handleChange("backgroundColor", e.target.value)}
                    className="w-8 h-8 rounded border border-slate-700 cursor-pointer bg-slate-950 shrink-0"
                  />
                  <input
                    type="text"
                    value={quiz.backgroundColor}
                    onChange={(e) => handleChange("backgroundColor", e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-[11px] font-mono text-white"
                  />
                </div>
              </div>

              {/* Text Color */}
              <div>
                <label className="block text-[11px] font-bold text-slate-300 mb-1">
                  Warna Teks
                </label>
                <div className="flex items-center gap-1.5">
                  <input
                    type="color"
                    value={quiz.textColor}
                    onChange={(e) => handleChange("textColor", e.target.value)}
                    className="w-8 h-8 rounded border border-slate-700 cursor-pointer bg-slate-950 shrink-0"
                  />
                  <input
                    type="text"
                    value={quiz.textColor}
                    onChange={(e) => handleChange("textColor", e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-[11px] font-mono text-white"
                  />
                </div>
              </div>

              {/* Button Color */}
              <div>
                <label className="block text-[11px] font-bold text-slate-300 mb-1">
                  Warna Tombol
                </label>
                <div className="flex items-center gap-1.5">
                  <input
                    type="color"
                    value={quiz.buttonColor}
                    onChange={(e) => handleChange("buttonColor", e.target.value)}
                    className="w-8 h-8 rounded border border-slate-700 cursor-pointer bg-slate-950 shrink-0"
                  />
                  <input
                    type="text"
                    value={quiz.buttonColor}
                    onChange={(e) => handleChange("buttonColor", e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-[11px] font-mono text-white"
                  />
                </div>
              </div>

              {/* Correct Color */}
              <div>
                <label className="block text-[11px] font-bold text-slate-300 mb-1">
                  Warna Benar
                </label>
                <div className="flex items-center gap-1.5">
                  <input
                    type="color"
                    value={quiz.correctColor}
                    onChange={(e) => handleChange("correctColor", e.target.value)}
                    className="w-8 h-8 rounded border border-slate-700 cursor-pointer bg-slate-950 shrink-0"
                  />
                  <input
                    type="text"
                    value={quiz.correctColor}
                    onChange={(e) => handleChange("correctColor", e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-[11px] font-mono text-white"
                  />
                </div>
              </div>

              {/* Incorrect Color */}
              <div>
                <label className="block text-[11px] font-bold text-slate-300 mb-1">
                  Warna Salah
                </label>
                <div className="flex items-center gap-1.5">
                  <input
                    type="color"
                    value={quiz.incorrectColor}
                    onChange={(e) => handleChange("incorrectColor", e.target.value)}
                    className="w-8 h-8 rounded border border-slate-700 cursor-pointer bg-slate-950 shrink-0"
                  />
                  <input
                    type="text"
                    value={quiz.incorrectColor}
                    onChange={(e) => handleChange("incorrectColor", e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-[11px] font-mono text-white"
                  />
                </div>
              </div>

              {/* Border Radius Slider */}
              <div>
                <label className="block text-[11px] font-bold text-slate-300 mb-1">
                  Border Radius ({quiz.borderRadius}px)
                </label>
                <input
                  type="range"
                  min={0}
                  max={32}
                  value={quiz.borderRadius}
                  onChange={(e) => handleChange("borderRadius", parseInt(e.target.value))}
                  className="w-full accent-purple-500 mt-1 cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Live Preview Box */}
          <div className="p-3.5 rounded-xl border border-slate-800 bg-slate-950 space-y-2.5">
            <div className="flex items-center justify-between text-xs font-bold text-purple-300">
              <span className="flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-purple-400" /> Live Preview Tampilan Kuis
              </span>
              {hoveredPresetId && activeHoverPreset && (
                <span className="text-[10px] text-amber-300 font-normal">
                  Memantau Tema: <strong className="font-bold">{activeHoverPreset.name}</strong>
                </span>
              )}
            </div>

            <div
              style={{
                backgroundColor: previewQuiz.backgroundColor,
                borderRadius: `${previewQuiz.borderRadius}px`,
                color: previewQuiz.textColor,
              }}
              className="p-3.5 shadow-xl space-y-2.5 transition-all duration-300 border border-white/10"
            >
              <div className="font-bold text-xs sm:text-sm">
                Berapakah hasil keliling lingkaran dengan jari-jari 7 cm?
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div
                  style={{ backgroundColor: previewQuiz.buttonColor }}
                  className="p-2 rounded-lg text-xs font-medium text-white text-center shadow"
                >
                  Opsi A (44 cm)
                </div>
                <div
                  style={{ backgroundColor: previewQuiz.correctColor }}
                  className="p-2 rounded-lg text-xs font-medium text-white text-center shadow"
                >
                  Opsi B (Jawaban Benar)
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-3.5 bg-slate-950 border-t border-slate-800 flex justify-between items-center">
          <span className="text-[11px] text-slate-400">
            Arahkan kursor ke tema untuk melihat efek partikel
          </span>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs rounded-xl shadow-lg transition-colors cursor-pointer flex items-center gap-1.5"
          >
            <Check className="w-3.5 h-3.5" /> Selesai & Terapkan Tema
          </button>
        </div>
      </div>
    </div>
  );
};

