import React, { useState } from "react";
import { QuizElement, SingleQuizQuestion, QuizTeam, QuizPresetTheme, QuizQuestionTransition } from "../../types";
import { ColorAndRadiusInspectorSection } from "./ColorAndRadiusInspectorSection";
import { Plus, CheckCircle2, X, Sparkles, Trash2, Gamepad2, FastForward, Palette, Users, Shield, Wand2, Film, BookOpen } from "lucide-react";

interface QuizInspectorSectionProps {
  element: QuizElement;
  isLight?: boolean;
  onUpdateElement: (element: QuizElement) => void;
  onOpenBatchQuizModal?: () => void;
}

const DEFAULT_TEAMS: QuizTeam[] = [
  { id: "team_1", name: "Tim Merah 🔴", color: "#ef4444", score: 0 },
  { id: "team_2", name: "Tim Biru 🔵", color: "#3b82f6", score: 0 },
];

const THEME_PRESETS: {
  id: QuizPresetTheme;
  name: string;
  badge: string;
  gradient: string;
  border: string;
  swatch: string[];
}[] = [
  {
    id: "modernDark",
    name: "Modern Dark",
    badge: "🌌 Indigo",
    gradient: "from-slate-950 via-indigo-950 to-slate-900",
    border: "border-indigo-500/50",
    swatch: ["#090d16", "#6366f1", "#3b82f6"],
  },
  {
    id: "neonDark",
    name: "Neon Cyberpunk",
    badge: "⚡ Neon",
    gradient: "from-slate-950 via-cyan-950 to-slate-950",
    border: "border-cyan-400",
    swatch: ["#020617", "#06b6d4", "#ec4899"],
  },
  {
    id: "softPastel",
    name: "Soft Pastel",
    badge: "🌸 Rose Light",
    gradient: "from-rose-100 via-pink-50 to-purple-100",
    border: "border-rose-300",
    swatch: ["#fff1f2", "#f43f5e", "#a855f7"],
  },
  {
    id: "retroArcade",
    name: "Retro Arcade",
    badge: "🎮 Pixel Gold",
    gradient: "from-amber-950 via-yellow-950 to-slate-950",
    border: "border-amber-400",
    swatch: ["#451a03", "#f59e0b", "#fbbf24"],
  },
  {
    id: "playful",
    name: "Playful Kids",
    badge: "🎨 Vivid Pink",
    gradient: "from-purple-950 via-indigo-900 to-pink-950",
    border: "border-pink-400",
    swatch: ["#3b0764", "#ec4899", "#8b5cf6"],
  },
  {
    id: "emeraldMint",
    name: "Emerald Mint",
    badge: "🌿 Fresh Glass",
    gradient: "from-emerald-950 via-teal-950 to-slate-950",
    border: "border-emerald-400",
    swatch: ["#022c22", "#10b981", "#14b8a6"],
  },
  {
    id: "classic",
    name: "Classic Slate",
    badge: "🏛️ Deep Navy",
    gradient: "from-slate-900 via-slate-800 to-slate-900",
    border: "border-slate-600",
    swatch: ["#0f172a", "#64748b", "#cbd5e1"],
  },
];

const TRANSITIONS: {
  id: QuizQuestionTransition;
  label: string;
  icon: string;
  desc: string;
}[] = [
  { id: "fadeSlide", label: "Fade & Slide", icon: "➔", desc: "Geser halus ke kanan" },
  { id: "flipCard", label: "Flip Card 3D", icon: "🔄", desc: "Putar 3D kartu" },
  { id: "bounceZoom", label: "Bounce Zoom", icon: "✨", desc: "Membal & membesar" },
  { id: "smoothExpand", label: "Smooth Expand", icon: "🔽", desc: "Mengembang lembut" },
];

export const QuizInspectorSection: React.FC<QuizInspectorSectionProps> = ({
  element,
  isLight = false,
  onUpdateElement,
  onOpenBatchQuizModal,
}) => {
  const [activeQIdx, setActiveQIdx] = useState(0);

  // Ensure questions array is initialized
  const questions: SingleQuizQuestion[] =
    element.questions && element.questions.length > 0
      ? element.questions
      : [
          {
            id: element.id,
            question: element.question,
            explanation: element.explanation,
            options: element.options,
          },
        ];

  const currentQIdx = Math.min(activeQIdx, questions.length - 1);
  const activeQ = questions[currentQIdx] || questions[0];

  const teams: QuizTeam[] =
    element.teams && element.teams.length >= 2 ? element.teams : DEFAULT_TEAMS;

  const handleUpdateActiveQuestion = (updatedQ: SingleQuizQuestion) => {
    const updatedQuestions = questions.map((q, idx) =>
      idx === currentQIdx ? updatedQ : q
    );

    onUpdateElement({
      ...element,
      question: updatedQuestions[0].question,
      options: updatedQuestions[0].options,
      explanation: updatedQuestions[0].explanation,
      questions: updatedQuestions,
    });
  };

  const handleAddQuestion = () => {
    const newQ: SingleQuizQuestion = {
      id: `q_${Date.now()}`,
      question: `Pertanyaan Kuis ${questions.length + 1}`,
      options: [
        { id: `opt_a_${Date.now()}`, text: "Pilihan A", isCorrect: true },
        { id: `opt_b_${Date.now()}`, text: "Pilihan B", isCorrect: false },
        { id: `opt_c_${Date.now()}`, text: "Pilihan C", isCorrect: false },
      ],
      explanation: "Penjelasan untuk soal ini...",
    };

    const updatedQuestions = [...questions, newQ];
    onUpdateElement({
      ...element,
      questions: updatedQuestions,
    });
    setActiveQIdx(updatedQuestions.length - 1);
  };

  const handleDeleteQuestion = (indexToDelete: number) => {
    if (questions.length <= 1) return;
    const updatedQuestions = questions.filter((_, idx) => idx !== indexToDelete);
    onUpdateElement({
      ...element,
      question: updatedQuestions[0].question,
      options: updatedQuestions[0].options,
      explanation: updatedQuestions[0].explanation,
      questions: updatedQuestions,
    });
    setActiveQIdx(Math.max(0, indexToDelete - 1));
  };

  const handleAddTeam = () => {
    const teamColors = ["#ef4444", "#3b82f6", "#10b981", "#f59e0b", "#8b5cf6", "#ec4899"];
    const defaultAvatars = ["🐉", "⚡", "🦅", "🔥", "👑", "🚀", "💎", "🦊"];
    const newIndex = teams.length + 1;
    const color = teamColors[(newIndex - 1) % teamColors.length];
    const avatar = defaultAvatars[(newIndex - 1) % defaultAvatars.length];
    const newTeam: QuizTeam = {
      id: `team_${Date.now()}`,
      name: `Tim ${newIndex}`,
      color,
      avatar,
      score: 0,
    };

    onUpdateElement({
      ...element,
      teams: [...teams, newTeam],
    });
  };

  const handleUpdateTeam = (teamId: string, name: string, color: string, avatar?: string) => {
    const updatedTeams = teams.map((t) =>
      t.id === teamId ? { ...t, name, color, avatar: avatar !== undefined ? avatar : t.avatar } : t
    );
    onUpdateElement({
      ...element,
      teams: updatedTeams,
    });
  };

  const handleDeleteTeam = (teamIdToDelete: string) => {
    if (teams.length <= 2) return; // Maintain at least 2 teams for team mode
    const updatedTeams = teams.filter((t) => t.id !== teamIdToDelete);
    onUpdateElement({
      ...element,
      teams: updatedTeams,
    });
  };

  return (
    <div className="space-y-4">
      {onOpenBatchQuizModal && (
        <button
          onClick={onOpenBatchQuizModal}
          className="w-full p-2.5 bg-gradient-to-r from-indigo-900/60 via-purple-900/60 to-slate-900 border border-indigo-500/40 hover:border-indigo-400 text-indigo-200 font-bold text-xs rounded-xl flex items-center justify-center gap-2 transition-all hover:scale-101 cursor-pointer shadow-md"
        >
          <Sparkles className="w-4 h-4 text-amber-300 animate-pulse" />
          <span>⚡ Batch Generator Soal (Teks Pipe)</span>
        </button>
      )}

      {/* Mode Kuis Selector: Standard vs Turn-Based Team Game */}
      <div className="p-3 bg-slate-800/80 rounded-xl border border-indigo-500/40 space-y-2.5">
        <div className="flex items-center gap-2">
          <Users className="w-4.5 h-4.5 text-amber-400" />
          <div>
            <span className="text-xs font-bold text-slate-200 block">Mode Permainan Kuis</span>
            <span className="text-[10px] text-slate-400 block">Pilih mode kuis individual atau game bertanding tim</span>
          </div>
        </div>

        <select
          value={element.quizMode || "team"}
          onChange={(e) => {
            const val = e.target.value as "standard" | "team";
            onUpdateElement({
              ...element,
              quizMode: val,
              teams: val === "team" ? teams : element.teams,
            });
          }}
          className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white font-medium focus:border-indigo-500 focus:outline-none cursor-pointer"
        >
          <option value="team">👥 Game Tim Interaktif (Turn-Based)</option>
          <option value="standard">🎯 Kuis Standar (Individu)</option>
        </select>
      </div>

      {/* Team Game Configuration Panel (When Team Mode active) */}
      {(element.quizMode !== "standard") && (
        <div className="p-3 bg-slate-800/80 rounded-xl border border-amber-500/40 space-y-3">
          {/* Variant Selector: Arcade Battle Arena vs Classic */}
          <div className="p-2 bg-amber-950/30 rounded-lg border border-amber-500/30 space-y-1.5">
            <span className="text-[11px] font-extrabold text-amber-300 block">Gaya Visual Game Tim</span>
            <select
              value={element.variant || element.gamifiedVariant || "arcade"}
              onChange={(e) => {
                const v = e.target.value as "classic" | "arcade";
                onUpdateElement({
                  ...element,
                  variant: v,
                  gamifiedVariant: v,
                });
              }}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2 py-1 text-xs text-amber-200 font-bold focus:border-amber-400 focus:outline-none cursor-pointer"
            >
              <option value="arcade">⚔️ Arcade Battle Arena (Maskot, Power Bar, Combo, 3D Podium)</option>
              <option value="classic">🏛️ Classic Standard (Tampilan Standar)</option>
            </select>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold text-amber-300 flex items-center gap-1.5 uppercase tracking-wider">
              <Shield className="w-4 h-4 text-amber-400" />
              <span>Kelola Tim Bertanding ({teams.length} Tim)</span>
            </span>
            <button
              onClick={handleAddTeam}
              className="text-[10px] font-bold text-amber-300 bg-amber-950/80 border border-amber-500/40 hover:bg-amber-900 px-2 py-1 rounded-lg flex items-center gap-1 transition-all cursor-pointer"
            >
              <Plus className="w-3 h-3" /> Tambah Tim
            </button>
          </div>

          <div className="space-y-2">
            {teams.map((t, idx) => {
              const defaultAvatars = ["🐉", "⚡", "🦅", "🔥", "👑", "🚀", "💎", "🦊"];
              const currentAvatar = t.avatar || defaultAvatars[idx % defaultAvatars.length];

              return (
                <div
                  key={t.id}
                  className="flex items-center gap-1.5 bg-slate-900/90 p-2 rounded-lg border border-slate-800"
                >
                  <input
                    type="color"
                    value={t.color || "#3b82f6"}
                    onChange={(e) => handleUpdateTeam(t.id, t.name, e.target.value, currentAvatar)}
                    className="w-6 h-6 rounded cursor-pointer border-0 bg-transparent shrink-0"
                    title="Warna Tim"
                  />
                  <input
                    type="text"
                    value={currentAvatar}
                    onChange={(e) => handleUpdateTeam(t.id, t.name, t.color, e.target.value)}
                    className="w-8 bg-slate-800 border border-slate-700/80 rounded px-1 py-1 text-xs text-center font-bold text-white focus:border-indigo-500 focus:outline-none shrink-0"
                    title="Emoji / Maskot Tim"
                    maxLength={4}
                  />
                  <input
                    type="text"
                    value={t.name}
                    onChange={(e) => handleUpdateTeam(t.id, e.target.value, t.color, currentAvatar)}
                    className="flex-1 bg-slate-800 border border-slate-700/80 rounded px-2 py-1 text-xs text-white font-semibold focus:border-indigo-500 focus:outline-none"
                    placeholder={`Nama Tim ${idx + 1}`}
                  />
                  {teams.length > 2 && (
                    <button
                      onClick={() => handleDeleteTeam(t.id)}
                      className="p-1 text-red-400 hover:text-red-300 hover:bg-red-950/50 rounded transition-colors shrink-0 cursor-pointer"
                      title="Hapus Tim"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          <div className="pt-2 border-t border-slate-800 flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold text-slate-300">Poin Per Soal Benar</span>
            <input
              type="number"
              min={10}
              max={1000}
              step={10}
              value={element.pointsPerQuestion || 100}
              onChange={(e) => {
                const val = parseInt(e.target.value, 10);
                if (!isNaN(val) && val > 0) {
                  onUpdateElement({
                    ...element,
                    pointsPerQuestion: val,
                  });
                }
              }}
              className="w-20 bg-slate-900 border border-slate-700 rounded-lg px-2 py-1 text-xs text-amber-300 font-mono font-bold text-center focus:border-indigo-500 focus:outline-none"
            />
          </div>
        </div>
      )}

      {/* Standalone Themed Animation & VFX Package Panel */}
      <div className="p-3 bg-slate-800/80 rounded-xl border border-amber-500/40 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-amber-300">
            <Sparkles className="w-4 h-4 text-amber-400 animate-pulse" />
            <div>
              <span className="text-[11px] font-black uppercase tracking-wider block">
                Paket Animasi & VFX Berdasarkan Tema
              </span>
              <span className="text-[10px] text-slate-400 block">
                Pilih paket tema animasi 1-klik atau atur sakelar per kelompok
              </span>
            </div>
          </div>
        </div>

        {/* 1-Click Theme VFX Bundle Quick Selectors */}
        <div className="space-y-1.5">
          <span className="text-[10px] font-extrabold text-slate-300 uppercase tracking-wider block">
            Pilih Paket Animasi Tema (1-Klik):
          </span>
          <div className="grid grid-cols-2 gap-1.5">
            {/* Retro Arcade Bundle */}
            <button
              onClick={() =>
                onUpdateElement({
                  ...element,
                  vfxStyle: "retro_pixel",
                  enableRetroVfx: true,
                  enableScreenShake: true,
                  enableComboPop: true,
                  enableStreakFlame: true,
                  presetTheme: "cyberpunk",
                  themePreset: "cyberpunk",
                  questionTransition: "cardFlip",
                })
              }
              className={`p-2 rounded-lg border text-left transition-all flex flex-col gap-0.5 cursor-pointer ${
                (element.vfxStyle === "retro_pixel" || (!element.vfxStyle && element.enableRetroVfx))
                  ? "bg-purple-950/80 border-purple-400 shadow-md ring-1 ring-purple-400"
                  : "bg-slate-900 border-slate-800 hover:border-slate-700"
              }`}
            >
              <span className="text-xs font-bold text-purple-300 flex items-center gap-1">
                👾 Retro Pixel 8-Bit
              </span>
              <span className="text-[9px] text-slate-400">CRT Scanline + Pixel Stars + Chiptune SFX</span>
            </button>

            {/* Firestrike Inferno Bundle */}
            <button
              onClick={() =>
                onUpdateElement({
                  ...element,
                  vfxStyle: "fire_strike",
                  enableRetroVfx: false,
                  enableScreenShake: true,
                  enableComboPop: true,
                  enableStreakFlame: true,
                  presetTheme: "sunsetNeon",
                  themePreset: "sunsetNeon",
                  questionTransition: "bounce",
                })
              }
              className={`p-2 rounded-lg border text-left transition-all flex flex-col gap-0.5 cursor-pointer ${
                element.vfxStyle === "fire_strike" || (element.enableStreakFlame && !element.enableRetroVfx)
                  ? "bg-amber-950/80 border-amber-400 shadow-md ring-1 ring-amber-400"
                  : "bg-slate-900 border-slate-800 hover:border-slate-700"
              }`}
            >
              <span className="text-xs font-bold text-amber-300 flex items-center gap-1">
                🔥 Firestrike Inferno
              </span>
              <span className="text-[9px] text-slate-400">Ember Sparks + Neon Aura + High Energy</span>
            </button>

            {/* Minimalist Clean Bundle */}
            <button
              onClick={() =>
                onUpdateElement({
                  ...element,
                  vfxStyle: "fire_strike",
                  enableRetroVfx: false,
                  enableScreenShake: false,
                  enableComboPop: true,
                  enableStreakFlame: true,
                  questionTransition: "fadeSlide",
                })
              }
              className={`p-2 rounded-lg border text-left transition-all flex flex-col gap-0.5 cursor-pointer ${
                !element.enableRetroVfx && !element.enableScreenShake && element.enableComboPop
                  ? "bg-sky-950/80 border-sky-400 shadow-md ring-1 ring-sky-400"
                  : "bg-slate-900 border-slate-800 hover:border-slate-700"
              }`}
            >
              <span className="text-xs font-bold text-sky-300 flex items-center gap-1">
                ⚡ Minimalist Clean
              </span>
              <span className="text-[9px] text-slate-400">Combo Pop + Flame (Tanpa Shake)</span>
            </button>

            {/* Formal Exam Bundle */}
            <button
              onClick={() =>
                onUpdateElement({
                  ...element,
                  vfxStyle: undefined,
                  enableRetroVfx: false,
                  enableScreenShake: false,
                  enableComboPop: false,
                  enableStreakFlame: false,
                  questionTransition: "fade",
                })
              }
              className={`p-2 rounded-lg border text-left transition-all flex flex-col gap-0.5 cursor-pointer ${
                !element.enableRetroVfx &&
                !element.enableScreenShake &&
                !element.enableComboPop &&
                !element.enableStreakFlame
                  ? "bg-emerald-950/80 border-emerald-400 shadow-md ring-1 ring-emerald-400"
                  : "bg-slate-900 border-slate-800 hover:border-slate-700"
              }`}
            >
              <span className="text-xs font-bold text-emerald-300 flex items-center gap-1">
                🎓 Ujian / Formal
              </span>
              <span className="text-[9px] text-slate-400">Tanpa VFX (Tenang & Fokus)</span>
            </button>
          </div>
        </div>

        {/* Dual VFX Engine Selector Toggle */}
        <div className="pt-2 border-t border-slate-800/80 space-y-1.5">
          <span className="text-[10px] font-extrabold text-amber-300 uppercase tracking-wider block">
            ⚡ Gaya Engine VFX Utama:
          </span>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => onUpdateElement({ ...element, vfxStyle: "retro_pixel", enableRetroVfx: true })}
              className={`py-1.5 px-2 rounded-lg text-xs font-bold transition-all border flex items-center justify-center gap-1 cursor-pointer ${
                element.vfxStyle === "retro_pixel" || (!element.vfxStyle && element.enableRetroVfx)
                  ? "bg-purple-900/80 border-purple-400 text-purple-200 shadow"
                  : "bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200"
              }`}
            >
              👾 Retro Pixel 8-Bit
            </button>
            <button
              type="button"
              onClick={() => onUpdateElement({ ...element, vfxStyle: "fire_strike", enableRetroVfx: false })}
              className={`py-1.5 px-2 rounded-lg text-xs font-bold transition-all border flex items-center justify-center gap-1 cursor-pointer ${
                element.vfxStyle === "fire_strike" || (!element.vfxStyle && !element.enableRetroVfx)
                  ? "bg-amber-900/80 border-amber-400 text-amber-200 shadow"
                  : "bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200"
              }`}
            >
              🔥 Firestrike Inferno
            </button>
          </div>
        </div>

        {/* Group 1: Kelompok Tema Retro & Visual Display */}
        <div className="pt-2 border-t border-slate-800/80 space-y-1.5">
          <span className="text-[10px] font-extrabold text-purple-300 uppercase tracking-wider block">
            🕹️ Kelompok Tema Retro & Visual CRT:
          </span>
          <label className="flex items-start justify-between gap-2 p-2 bg-slate-900/90 rounded-lg border border-purple-500/30 cursor-pointer hover:border-purple-500/60 transition-colors">
            <div>
              <span className="text-xs font-bold text-slate-200 block">
                🕹️ Retro Arcade CRT Scanline Overlay
              </span>
              <span className="text-[10px] text-slate-400 block leading-tight">
                Garis scanline retro & bar animasi ala layar monitor arcade jadul
              </span>
            </div>
            <input
              type="checkbox"
              checked={!!element.enableRetroVfx}
              onChange={(e) =>
                onUpdateElement({
                  ...element,
                  enableRetroVfx: e.target.checked,
                })
              }
              className="w-4 h-4 rounded border-slate-700 text-purple-500 focus:ring-purple-500 cursor-pointer accent-purple-500 mt-0.5 shrink-0"
            />
          </label>
        </div>

        {/* Group 2: Kelompok Tema Gamifikasi & Aksi */}
        <div className="pt-2 border-t border-slate-800/80 space-y-1.5">
          <span className="text-[10px] font-extrabold text-amber-300 uppercase tracking-wider block">
            💥 Kelompok Tema Gamifikasi & Aksi Arcade:
          </span>

          {/* Screen Shake Toggle */}
          <label className="flex items-start justify-between gap-2 p-2 bg-slate-900/90 rounded-lg border border-slate-800 cursor-pointer hover:border-slate-700 transition-colors">
            <div>
              <span className="text-xs font-bold text-slate-200 block">📳 Screen Shake & Red Glow</span>
              <span className="text-[10px] text-slate-400 block leading-tight">
                Getarkan kartu & pancarkan aura merah saat jawaban salah
              </span>
            </div>
            <input
              type="checkbox"
              checked={element.enableScreenShake !== false}
              onChange={(e) =>
                onUpdateElement({
                  ...element,
                  enableScreenShake: e.target.checked,
                })
              }
              className="w-4 h-4 rounded border-slate-700 text-amber-500 focus:ring-amber-500 cursor-pointer accent-amber-500 mt-0.5 shrink-0"
            />
          </label>

          {/* Combo Pop Toggle */}
          <label className="flex items-start justify-between gap-2 p-2 bg-slate-900/90 rounded-lg border border-slate-800 cursor-pointer hover:border-slate-700 transition-colors">
            <div>
              <span className="text-xs font-bold text-slate-200 block">💥 Combo & Floating Score (+100 PTS!)</span>
              <span className="text-[10px] text-slate-400 block leading-tight">
                Tampilkan animasi skor melayang & bertumpuk saat benar
              </span>
            </div>
            <input
              type="checkbox"
              checked={element.enableComboPop !== false}
              onChange={(e) =>
                onUpdateElement({
                  ...element,
                  enableComboPop: e.target.checked,
                })
              }
              className="w-4 h-4 rounded border-slate-700 text-amber-500 focus:ring-amber-500 cursor-pointer accent-amber-500 mt-0.5 shrink-0"
            />
          </label>

          {/* Streak Flame Toggle */}
          <label className="flex items-start justify-between gap-2 p-2 bg-slate-900/90 rounded-lg border border-slate-800 cursor-pointer hover:border-slate-700 transition-colors">
            <div>
              <span className="text-xs font-bold text-slate-200 block">🔥 Win Streak Flame Indicator</span>
              <span className="text-[10px] text-slate-400 block leading-tight">
                Aktifkan lencana api membara & efek pulse saat streak 2+
              </span>
            </div>
            <input
              type="checkbox"
              checked={element.enableStreakFlame !== false}
              onChange={(e) =>
                onUpdateElement({
                  ...element,
                  enableStreakFlame: e.target.checked,
                })
              }
              className="w-4 h-4 rounded border-slate-700 text-amber-500 focus:ring-amber-500 cursor-pointer accent-amber-500 mt-0.5 shrink-0"
            />
          </label>
        </div>
      </div>

      {/* Preset Tema & Warna Kuis (1-Click Theme Presets) */}
      <div className="p-3 bg-slate-800/80 rounded-xl border border-indigo-500/30 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Palette className="w-4 h-4 text-indigo-400" />
            <div>
              <span className="text-xs font-extrabold text-slate-100 block">Preset Tema & Warna Kuis</span>
              <span className="text-[10px] text-slate-400 block">Terapkan skema warna instan dengan 1 klik</span>
            </div>
          </div>
          <span className="text-[10px] font-bold text-indigo-300 bg-indigo-950/80 px-2 py-0.5 rounded-full border border-indigo-500/30">
            {THEME_PRESETS.find((p) => p.id === (element.presetTheme || element.themePreset || "modernDark"))?.badge || "🌌 Indigo"}
          </span>
        </div>

        {/* Preset Cards Grid */}
        <div className="grid grid-cols-2 gap-2">
          {THEME_PRESETS.map((p) => {
            const isSelected = (element.presetTheme || element.themePreset || "modernDark") === p.id;
            return (
              <button
                key={p.id}
                onClick={() => {
                  onUpdateElement({
                    ...element,
                    presetTheme: p.id,
                    themePreset: p.id,
                  });
                }}
                className={`relative p-2 rounded-xl text-left border transition-all flex flex-col gap-1.5 cursor-pointer ${
                  isSelected
                    ? `${p.border} bg-indigo-950/60 ring-2 ring-indigo-500 shadow-md`
                    : "border-slate-800 bg-slate-900/60 hover:border-slate-700 hover:bg-slate-900"
                }`}
              >
                <div className="flex items-center justify-between gap-1 w-full">
                  <span className="text-[11px] font-bold text-white truncate">{p.name}</span>
                  {isSelected && <Wand2 className="w-3 h-3 text-indigo-400 shrink-0" />}
                </div>

                {/* Swatch color dots preview */}
                <div className="flex items-center gap-1">
                  {p.swatch.map((c, idx) => (
                    <span
                      key={idx}
                      style={{ backgroundColor: c }}
                      className="w-3.5 h-3.5 rounded-full border border-white/20 shadow-sm"
                    />
                  ))}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Manual Fine-Tuning: Color & Border Radius Customization for Quiz */}
      <ColorAndRadiusInspectorSection
        isLight={isLight}
        values={{
          borderRadius: element.themeOverride?.borderRadius,
          backgroundColor: element.themeOverride?.backgroundColor,
          textColor: element.themeOverride?.textColor,
          buttonColor: element.themeOverride?.buttonColor,
        }}
        defaultRadius={16}
        showButtonColor={true}
        title="Kustomisasi Detil Warna & Radius Kuis"
        onChange={(updatedStyles) =>
          onUpdateElement({
            ...element,
            themeOverride: {
              ...(element.themeOverride || {}),
              borderRadius: updatedStyles.borderRadius,
              backgroundColor: updatedStyles.backgroundColor,
              textColor: updatedStyles.textColor,
              buttonColor: updatedStyles.buttonColor,
            },
          })
        }
      />

      {/* Animasi Transisi Pergantian Soal */}
      <div className="p-3 bg-slate-800/80 rounded-xl border border-purple-500/30 space-y-2.5">
        <div className="flex items-center gap-2">
          <Film className="w-4 h-4 text-purple-400" />
          <div>
            <span className="text-xs font-bold text-slate-200 block">Animasi Transisi Soal</span>
            <span className="text-[10px] text-slate-400 block">Efek visual pergantian antar soal</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-1.5">
          {TRANSITIONS.map((t) => {
            const isSelected = (element.questionTransition || "fadeSlide") === t.id;
            return (
              <button
                key={t.id}
                onClick={() => {
                  onUpdateElement({
                    ...element,
                    questionTransition: t.id,
                  });
                }}
                className={`p-2 rounded-lg text-left border text-xs transition-all flex flex-col gap-0.5 cursor-pointer ${
                  isSelected
                    ? "bg-purple-950/80 border-purple-500 text-purple-200 font-bold ring-1 ring-purple-400"
                    : "bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-800"
                }`}
              >
                <div className="flex items-center gap-1 font-extrabold text-[11px]">
                  <span>{t.icon}</span>
                  <span>{t.label}</span>
                </div>
                <span className="text-[9px] opacity-75 font-normal leading-tight">{t.desc}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Settings Panel: Auto-Next Toggle & Timing Delay */}
      <div className="p-3 bg-slate-800/80 rounded-xl border border-slate-700/80 space-y-2.5">
        <label className="flex items-center justify-between cursor-pointer select-none">
          <div className="flex items-center gap-2">
            <FastForward className="w-4 h-4 text-emerald-400" />
            <div>
              <span className="text-xs font-bold text-slate-200 block">Lanjut Soal Otomatis</span>
              <span className="text-[10px] text-slate-400 block">
                Pindah ke soal berikutnya otomatis setelah menjawab
              </span>
            </div>
          </div>
          <input
            type="checkbox"
            checked={!!element.autoNext}
            onChange={(e) =>
              onUpdateElement({
                ...element,
                autoNext: e.target.checked,
              })
            }
            className="w-4 h-4 rounded border-slate-700 text-indigo-600 focus:ring-indigo-500 cursor-pointer accent-indigo-600"
          />
        </label>

        {element.autoNext && (
          <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between gap-3">
            <div className="flex flex-col">
              <span className="text-[11px] font-bold text-slate-300">Durasi Jeda (Detik)</span>
              <span className="text-[10px] text-slate-400">Waktu baca sebelum pindah otomatis</span>
            </div>
            <div className="flex items-center gap-1.5">
              <input
                type="number"
                min={1}
                max={15}
                step={0.5}
                value={((element.autoNextDelay ?? 3000) / 1000)}
                onChange={(e) => {
                  const val = parseFloat(e.target.value);
                  if (!isNaN(val) && val >= 0.5) {
                    onUpdateElement({
                      ...element,
                      autoNextDelay: Math.round(val * 1000),
                    });
                  }
                }}
                className="w-16 bg-slate-900 border border-slate-700 rounded-lg px-2 py-1 text-xs text-white font-bold text-center focus:border-indigo-500 focus:outline-none"
              />
              <span className="text-xs text-slate-400 font-medium">detik</span>
            </div>
          </div>
        )}
      </div>

      {/* Mode Tampilkan Pembahasan (Toggle: Langsung vs On-Demand/Pop-up) */}
      <div className="p-3 bg-slate-800/80 rounded-xl border border-slate-700/80 space-y-2">
        <div className="flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-amber-400 shrink-0" />
          <div className="min-w-0 flex-1">
            <span className="text-xs font-bold text-slate-200 block">Mode Tampilan Pembahasan</span>
            <span className="text-[10px] text-slate-400 block truncate">
              {element.autoNext
                ? "Dikunci ke 'Langsung' (karena fitur Kuis Otomatis aktif)"
                : "Pilih cara pembahasan dimunculkan setelah menjawab"}
            </span>
          </div>
        </div>

        {element.autoNext ? (
          <div className="p-2 rounded-lg bg-indigo-950/40 border border-indigo-500/30 text-[11px] text-indigo-300 font-medium leading-tight">
            ⚡ <b>Kuis Otomatis Aktif:</b> Pembahasan otomatis ditampilkan selama jeda timer sebelum berpindah ke soal berikutnya.
          </div>
        ) : (
          <select
            value={element.explanationDisplayMode || "paged_step"}
            onChange={(e) => {
              const val = e.target.value as "paged_step" | "review_only" | "direct" | "ondemand";
              onUpdateElement({
                ...element,
                explanationDisplayMode: val,
              });
            }}
            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white font-medium focus:border-indigo-500 focus:outline-none cursor-pointer"
          >
            <option value="paged_step">📖 Step Ganti Halaman (Rapi, Tanpa Scroll, Kontainer Tetap)</option>
            <option value="review_only">🏆 Hanya di Modal Review Akhir (Soal Full 100% Kontainer)</option>
            <option value="direct">👇 Inline di Bawah Opsi (Format Langsung)</option>
            <option value="ondemand">🔍 Pop-up On-Demand (Klik Tombol 'Lihat Pembahasan')</option>
          </select>
        )}
      </div>

      {/* Multi Question Sequence Manager Header */}
      <div className="p-3 bg-slate-800/80 rounded-xl border border-purple-500/30 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-extrabold text-purple-300 flex items-center gap-1.5 uppercase tracking-wider">
            <Gamepad2 className="w-3.5 h-3.5" />
            <span>Daftar Soal Game ({questions.length})</span>
          </span>
          <button
            onClick={handleAddQuestion}
            className="text-[10px] font-bold text-indigo-300 bg-indigo-950 border border-indigo-500/40 hover:bg-indigo-900 px-2 py-1 rounded-lg flex items-center gap-1 transition-all cursor-pointer"
          >
            <Plus className="w-3 h-3" /> Tambah Soal
          </button>
        </div>

        {/* Question Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pt-1 pb-1">
          {questions.map((q, idx) => (
            <div key={q.id || idx} className="flex items-center shrink-0">
              <button
                onClick={() => setActiveQIdx(idx)}
                className={`px-2.5 py-1 text-[11px] font-bold rounded-lg transition-all cursor-pointer ${
                  currentQIdx === idx
                    ? "bg-indigo-600 text-white border border-indigo-400 shadow-md"
                    : "bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800"
                }`}
              >
                Soal {idx + 1}
              </button>
              {questions.length > 1 && currentQIdx === idx && (
                <button
                  onClick={() => handleDeleteQuestion(idx)}
                  className="ml-1 p-1 text-slate-500 hover:text-rose-400 transition-colors cursor-pointer"
                  title="Hapus Soal Ini"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Active Question Field */}
      <div>
        <label className="block text-[11px] font-bold text-slate-400 mb-1">
          Teks Pertanyaan (Soal {currentQIdx + 1})
        </label>
        <textarea
          rows={3}
          value={activeQ.question}
          onChange={(e) =>
            handleUpdateActiveQuestion({ ...activeQ, question: e.target.value })
          }
          className="w-full bg-slate-800/80 border border-slate-700/80 rounded-lg p-2.5 text-white font-medium focus:border-indigo-500 focus:outline-none"
        />
      </div>

      {/* Options List */}
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label className="text-[11px] font-bold text-slate-400">
            Pilihan Jawaban (Tandai yang Benar)
          </label>
          <button
            onClick={() => {
              const newOpt = {
                id: `opt_${Date.now()}`,
                text: `Pilihan ${activeQ.options.length + 1}`,
                isCorrect: false,
              };
              handleUpdateActiveQuestion({
                ...activeQ,
                options: [...activeQ.options, newOpt],
              });
            }}
            className="text-[10px] font-bold text-indigo-400 hover:text-indigo-300 flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-3 h-3" /> Opsi
          </button>
        </div>

        <div className="space-y-2">
          {activeQ.options.map((opt) => (
            <div
              key={opt.id}
              className="flex items-center gap-2 bg-slate-800/80 p-2 rounded-lg border border-slate-700/80"
            >
              <button
                onClick={() => {
                  const updatedOpts = activeQ.options.map((o) => ({
                    ...o,
                    isCorrect: o.id === opt.id,
                  }));
                  handleUpdateActiveQuestion({ ...activeQ, options: updatedOpts });
                }}
                className={`p-1 rounded-full transition-colors cursor-pointer ${
                  opt.isCorrect
                    ? "text-emerald-400 bg-emerald-950/80"
                    : "text-slate-600 hover:text-slate-400"
                }`}
                title={opt.isCorrect ? "Jawaban Benar" : "Tandai sebagai Jawaban Benar"}
              >
                <CheckCircle2 className="w-4 h-4" />
              </button>

              <input
                type="text"
                value={opt.text}
                onChange={(e) => {
                  const updatedOpts = activeQ.options.map((o) =>
                    o.id === opt.id ? { ...o, text: e.target.value } : o
                  );
                  handleUpdateActiveQuestion({ ...activeQ, options: updatedOpts });
                }}
                className="flex-1 bg-transparent text-xs text-white focus:outline-none"
              />

              {activeQ.options.length > 2 && (
                <button
                  onClick={() => {
                    const updatedOpts = activeQ.options.filter(
                      (o) => o.id !== opt.id
                    );
                    handleUpdateActiveQuestion({ ...activeQ, options: updatedOpts });
                  }}
                  className="text-slate-500 hover:text-red-400 p-1 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Explanation Field */}
      <div>
        <label className="block text-[11px] font-bold text-slate-400 mb-1">
          Penjelasan / Edukasi Jawaban
        </label>
        <textarea
          rows={2}
          value={activeQ.explanation || ""}
          onChange={(e) =>
            handleUpdateActiveQuestion({ ...activeQ, explanation: e.target.value })
          }
          placeholder="Penjelasan muncul setelah siswa menjawab..."
          className="w-full bg-slate-800/80 border border-slate-700/80 rounded-lg p-2.5 text-white font-medium focus:border-indigo-500 focus:outline-none text-xs"
        />
      </div>
    </div>
  );
};
