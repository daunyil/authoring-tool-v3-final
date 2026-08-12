import React, { useEffect, useState } from "react";
import { ScoreboardElement, Project, EditorMode, SlideElement } from "../../types";
import {
  Trophy,
  Clock,
  Award,
  RotateCcw,
  CheckCircle2,
  Move,
  Brain,
  Sparkles,
  PartyPopper,
  Crown,
  Flame,
} from "lucide-react";
import confetti from "canvas-confetti";
import { playVictorySfx } from "../../utils/sfx";
import { ElementResizeHandles } from "./ElementResizeHandles";

interface ScoreboardElementViewProps {
  element: ScoreboardElement;
  project: Project;
  mode: EditorMode;
  isSelected: boolean;
  selectedCount: number;
  quizAnswers: Record<string, { selectedOptId: string; isCorrect: boolean }>;
  dragState: Record<string, { x: number; y: number; isPlaced: boolean }>;
  memoryState: Record<
    string,
    {
      flippedCards: { id: string; pairId: string; cardType: "A" | "B"; content: string }[];
      matchedPairIds: string[];
    }
  >;
  startTimeRef: React.MutableRefObject<number>;
  onResetScores: () => void;
  onPointerDown: (e: React.PointerEvent, element: SlideElement, x: number, y: number) => void;
  onEditElement?: (element: SlideElement) => void;
  onDeleteElement?: (elementId: string) => void;
}

// Custom hook for smooth number counter animation (easeOutCubic)
function useAnimatedNumber(targetValue: number, duration = 600): number {
  const [displayValue, setDisplayValue] = useState(targetValue);
  const startRef = React.useRef(targetValue);

  useEffect(() => {
    const start = startRef.current;
    const end = targetValue;
    if (start === end) return;

    const startTime = performance.now();
    let animationFrameId: number;

    const updateCounter = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(start + (end - start) * ease);

      setDisplayValue(current);

      if (progress < 1) {
        animationFrameId = requestAnimationFrame(updateCounter);
      } else {
        startRef.current = end;
      }
    };

    animationFrameId = requestAnimationFrame(updateCounter);

    return () => {
      cancelAnimationFrame(animationFrameId);
      startRef.current = end;
    };
  }, [targetValue, duration]);

  return displayValue;
}

export const ScoreboardElementView: React.FC<ScoreboardElementViewProps> = ({
  element,
  project,
  mode,
  isSelected,
  selectedCount,
  quizAnswers,
  dragState,
  memoryState,
  startTimeRef,
  onResetScores,
  onPointerDown,
  onEditElement,
  onDeleteElement,
}) => {
  const { x, y, width, height } = element.transform;

  const curWidth = width || 560;
  const curHeight = height || 360;
  const widthScale = curWidth / 560;
  const heightScale = curHeight > 100 ? curHeight / 360 : widthScale;
  const sizeRatio = Math.max(0.65, Math.min(2.0, widthScale * 0.55 + heightScale * 0.45));

  const [hasCelebrated, setHasCelebrated] = useState(false);

  // Compute student evaluation score across project
  let totalQuizzes = 0;
  let correctQuizzes = 0;
  let totalDraggables = 0;
  let correctDraggables = 0;
  let totalMemoryPairs = 0;
  let correctMemoryPairs = 0;

  project.slides.forEach((s) => {
    s.elements.forEach((el) => {
      if (el.type === "quiz") {
        totalQuizzes++;
        if (quizAnswers[el.id]?.isCorrect) correctQuizzes++;
      } else if (el.type === "draggable") {
        totalDraggables++;
        if (dragState[el.id]?.isPlaced) correctDraggables++;
      } else if (el.type === "memoryMatch") {
        totalMemoryPairs += el.pairs.length;
        const matched = memoryState[el.id]?.matchedPairIds.length || 0;
        correctMemoryPairs += matched;
      }
    });
  });

  const totalItems = totalQuizzes + totalDraggables + totalMemoryPairs;
  const totalCorrect = correctQuizzes + correctDraggables + correctMemoryPairs;
  const scorePercent = totalItems > 0 ? Math.round((totalCorrect / totalItems) * 100) : 100;

  // Smooth number counter animations
  const animatedScorePercent = useAnimatedNumber(scorePercent, 800);
  const animatedCorrectQuizzes = useAnimatedNumber(correctQuizzes, 500);
  const animatedCorrectDraggables = useAnimatedNumber(correctDraggables, 500);
  const animatedCorrectMemoryPairs = useAnimatedNumber(correctMemoryPairs, 500);

  // Auto-celebrate once if 100% score is reached in play mode
  useEffect(() => {
    if (mode === "play" && totalItems > 0 && totalCorrect === totalItems && !hasCelebrated) {
      setHasCelebrated(true);
      playVictorySfx();
      confetti({ particleCount: 100, spread: 80, origin: { y: 0.6 } });
    }
  }, [mode, totalItems, totalCorrect, hasCelebrated]);

  const elapsedSec = Math.max(0, Math.floor((Date.now() - startTimeRef.current) / 1000));
  const mins = Math.floor(elapsedSec / 60);
  const secs = elapsedSec % 60;
  const timeFormatted = `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;

  const iconPx = Math.max(12, Math.round(16 * sizeRatio));

  // Determine tier & color theme based on score percent
  const getScoreTheme = () => {
    if (scorePercent >= 90) {
      return {
        badge: "🥇 Master Interaktif",
        color: "from-amber-400 via-yellow-300 to-amber-500",
        border: "border-amber-400/60",
        glow: "shadow-[0_0_25px_rgba(251,191,36,0.4)]",
        ringStroke: "#f59e0b",
        textColor: "text-amber-300",
        bgBadge: "bg-amber-950/80 border-amber-500/50 text-amber-300",
      };
    }
    if (scorePercent >= 75) {
      return {
        badge: "🥈 Cepat & Akurat",
        color: "from-emerald-400 via-teal-300 to-cyan-400",
        border: "border-emerald-400/60",
        glow: "shadow-[0_0_20px_rgba(16,185,129,0.35)]",
        ringStroke: "#10b981",
        textColor: "text-emerald-300",
        bgBadge: "bg-emerald-950/80 border-emerald-500/50 text-emerald-300",
      };
    }
    if (scorePercent >= 50) {
      return {
        badge: "🌟 Baik & Tekun",
        color: "from-blue-400 via-indigo-300 to-sky-400",
        border: "border-blue-400/60",
        glow: "shadow-[0_0_18px_rgba(59,130,246,0.3)]",
        ringStroke: "#3b82f6",
        textColor: "text-blue-300",
        bgBadge: "bg-blue-950/80 border-blue-500/50 text-blue-300",
      };
    }
    return {
      badge: "🎯 Terus Berlatih",
      color: "from-rose-400 via-pink-300 to-orange-400",
      border: "border-rose-400/60",
      glow: "shadow-[0_0_18px_rgba(244,63,94,0.3)]",
      ringStroke: "#f43f5e",
      textColor: "text-rose-300",
      bgBadge: "bg-rose-950/80 border-rose-500/50 text-rose-300",
    };
  };

  const theme = getScoreTheme();

  // SVG Radial Gauge parameters
  const gaugeRadius = Math.max(30, Math.round(40 * sizeRatio));
  const strokeWidth = Math.max(5, Math.round(7 * sizeRatio));
  const circumference = 2 * Math.PI * gaugeRadius;
  const strokeDashoffset = circumference - (animatedScorePercent / 100) * circumference;
  const gaugeSize = (gaugeRadius + strokeWidth) * 2;

  const triggerCelebration = () => {
    playVictorySfx();
    confetti({ particleCount: 120, spread: 90, origin: { y: 0.5 } });
  };

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      onPointerDown={(e) => onPointerDown(e, element, x, y)}
      style={{
        left: `${x}px`,
        top: `${y}px`,
        width: `${width}px`,
        height: "auto",
        minHeight: height ? `${height}px` : "fit-content",
        padding: `${Math.max(10, Math.round(16 * sizeRatio))}px`,
        boxSizing: "border-box",
        borderRadius: element.borderRadius !== undefined ? `${element.borderRadius}px` : undefined,
        ...(element.backgroundColor ? { backgroundColor: element.backgroundColor, backgroundImage: "none" } : {}),
        ...(element.textColor ? { color: element.textColor } : {}),
        ...(element.borderColor ? { borderColor: element.borderColor } : {}),
      }}
      className={`absolute rounded-3xl bg-gradient-to-b from-slate-900 via-indigo-950/95 to-slate-950 border-2 border-indigo-500/50 shadow-2xl flex flex-col items-center justify-start text-center overflow-hidden transition-all backdrop-blur-2xl w-full max-w-full ${
        isSelected ? "ring-2 ring-indigo-400" : ""
      }`}
    >
      {/* Scoreboard Header */}
      <div className="space-y-1 w-full max-w-full min-w-0">
        <div className="inline-flex items-center gap-1.5 bg-amber-500/20 text-amber-300 border border-amber-500/40 px-3 py-1 rounded-full text-[10px] sm:text-xs font-black uppercase tracking-wider mb-0.5 max-w-full truncate shadow-sm">
          <Trophy style={{ width: `${iconPx}px`, height: `${iconPx}px` }} className="text-amber-400 shrink-0" />
          <span className="truncate">SCOREBOARD EVALUASI SISWA</span>
        </div>
        {(mode === "edit" || element.showTitle !== false) && (
          <h2
            style={{ fontSize: `${Math.max(16, Math.round(22 * sizeRatio))}px` }}
            className="font-black text-white tracking-tight truncate max-w-full px-1"
          >
            {element.title || "Rekap Hasil Pembelajaran"}
          </h2>
        )}
        <p
          style={{ fontSize: `${Math.max(10, Math.round(11 * sizeRatio))}px` }}
          className="text-slate-400 font-semibold truncate max-w-full px-1"
        >
          {element.subtitle || "Hasil performa kuis dan game interaktif kamu"}
        </p>
      </div>

      {/* SVG Radial Gauge & Big Percentage Display */}
      <div className="my-3 relative flex items-center justify-center shrink-0">
        <div className={`relative flex items-center justify-center rounded-full ${theme.glow}`}>
          <svg
            width={gaugeSize}
            height={gaugeSize}
            className="transform -rotate-90 transition-all duration-700"
          >
            {/* Background Track Circle */}
            <circle
              cx={gaugeSize / 2}
              cy={gaugeSize / 2}
              r={gaugeRadius}
              stroke="#1e293b"
              strokeWidth={strokeWidth}
              fill="transparent"
            />
            {/* Animated Progress Circle */}
            <circle
              cx={gaugeSize / 2}
              cy={gaugeSize / 2}
              r={gaugeRadius}
              stroke={theme.ringStroke}
              strokeWidth={strokeWidth}
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              fill="transparent"
              className="transition-all duration-1000 ease-out"
            />
          </svg>

          {/* Center Text Inside Circle */}
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-1">
            <span
              style={{ fontSize: `${Math.max(18, Math.round(28 * sizeRatio))}px` }}
              className={`font-black tracking-tight leading-none text-transparent bg-clip-text bg-gradient-to-r ${theme.color}`}
            >
              {animatedScorePercent}%
            </span>
            <span
              style={{ fontSize: `${Math.max(8, Math.round(9 * sizeRatio))}px` }}
              className="uppercase font-extrabold text-slate-400 tracking-wider mt-0.5"
            >
              SKOR AKHIR
            </span>
          </div>
        </div>
      </div>

      {/* Activity Breakdown Cards */}
      <div className="grid grid-cols-3 gap-2 w-full max-w-full shrink-0">
        {/* Kuis Card */}
        <div className="bg-slate-950/80 p-2.5 rounded-2xl border border-slate-800/80 flex flex-col items-center min-w-0 shadow-inner">
          <div className="flex items-center gap-1 text-slate-400 mb-1 truncate max-w-full">
            <CheckCircle2 className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
            <span
              style={{ fontSize: `${Math.max(8, Math.round(10 * sizeRatio))}px` }}
              className="font-black uppercase tracking-wider truncate"
            >
              KUIS
            </span>
          </div>
          <span
            style={{ fontSize: `${Math.max(12, Math.round(15 * sizeRatio))}px` }}
            className="font-black font-mono text-white leading-none mb-1.5 truncate"
          >
            {animatedCorrectQuizzes} / {totalQuizzes}
          </span>
          <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
            <div
              style={{
                width: `${totalQuizzes > 0 ? (animatedCorrectQuizzes / totalQuizzes) * 100 : 0}%`,
              }}
              className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full transition-all duration-500"
            />
          </div>
        </div>

        {/* Drag Match Card */}
        <div className="bg-slate-950/80 p-2.5 rounded-2xl border border-slate-800/80 flex flex-col items-center min-w-0 shadow-inner">
          <div className="flex items-center gap-1 text-slate-400 mb-1 truncate max-w-full">
            <Move className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
            <span
              style={{ fontSize: `${Math.max(8, Math.round(10 * sizeRatio))}px` }}
              className="font-black uppercase tracking-wider truncate"
            >
              DRAG MATCH
            </span>
          </div>
          <span
            style={{ fontSize: `${Math.max(12, Math.round(15 * sizeRatio))}px` }}
            className="font-black font-mono text-white leading-none mb-1.5 truncate"
          >
            {animatedCorrectDraggables} / {totalDraggables}
          </span>
          <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
            <div
              style={{
                width: `${totalDraggables > 0 ? (animatedCorrectDraggables / totalDraggables) * 100 : 0}%`,
              }}
              className="h-full bg-gradient-to-r from-cyan-500 to-teal-500 rounded-full transition-all duration-500"
            />
          </div>
        </div>

        {/* Memori Card */}
        <div className="bg-slate-950/80 p-2.5 rounded-2xl border border-slate-800/80 flex flex-col items-center min-w-0 shadow-inner">
          <div className="flex items-center gap-1 text-slate-400 mb-1 truncate max-w-full">
            <Brain className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span
              style={{ fontSize: `${Math.max(8, Math.round(10 * sizeRatio))}px` }}
              className="font-black uppercase tracking-wider truncate"
            >
              MEMORI
            </span>
          </div>
          <span
            style={{ fontSize: `${Math.max(12, Math.round(15 * sizeRatio))}px` }}
            className="font-black font-mono text-white leading-none mb-1.5 truncate"
          >
            {animatedCorrectMemoryPairs} / {totalMemoryPairs}
          </span>
          <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
            <div
              style={{
                width: `${totalMemoryPairs > 0 ? (animatedCorrectMemoryPairs / totalMemoryPairs) * 100 : 0}%`,
              }}
              className="h-full bg-gradient-to-r from-amber-500 to-yellow-400 rounded-full transition-all duration-500"
            />
          </div>
        </div>
      </div>

      {/* Time & Badge Badges */}
      <div className="flex flex-wrap items-center justify-center gap-2 mt-2.5 w-full max-w-full shrink-0">
        {element.showTime !== false && (
          <div
            style={{
              padding: `${Math.max(3, Math.round(5 * sizeRatio))}px ${Math.max(8, Math.round(12 * sizeRatio))}px`,
              fontSize: `${Math.max(10, Math.round(11 * sizeRatio))}px`,
            }}
            className="flex items-center gap-1.5 text-slate-300 font-bold bg-slate-900/90 rounded-xl border border-slate-700/80 shrink-0 shadow-sm"
          >
            <Clock style={{ width: `${iconPx}px`, height: `${iconPx}px` }} className="text-indigo-400 shrink-0" />
            <span>Waktu: <strong className="text-white font-mono">{timeFormatted}</strong></span>
          </div>
        )}

        {element.showBadges !== false && (
          <div
            style={{
              padding: `${Math.max(3, Math.round(5 * sizeRatio))}px ${Math.max(8, Math.round(12 * sizeRatio))}px`,
              fontSize: `${Math.max(10, Math.round(11 * sizeRatio))}px`,
            }}
            className={`flex items-center gap-1.5 font-black rounded-xl border shrink-0 shadow-sm ${theme.bgBadge}`}
          >
            <Award style={{ width: `${iconPx}px`, height: `${iconPx}px` }} className="shrink-0" />
            <span className="truncate uppercase tracking-wider">{theme.badge}</span>
          </div>
        )}
      </div>

      {/* Play Mode Action Buttons */}
      {mode === "play" && (
        <div className="flex items-center gap-2 mt-3 shrink-0 flex-wrap justify-center">
          <button
            onClick={triggerCelebration}
            style={{
              padding: `${Math.max(5, Math.round(7 * sizeRatio))}px ${Math.max(10, Math.round(14 * sizeRatio))}px`,
              fontSize: `${Math.max(10, Math.round(12 * sizeRatio))}px`,
            }}
            className="bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 hover:from-amber-300 hover:to-yellow-300 text-slate-950 font-black rounded-xl shadow-lg shadow-amber-500/20 flex items-center gap-1.5 transition-all hover:scale-105 active:scale-95 cursor-pointer border border-yellow-200 uppercase tracking-wider"
          >
            <PartyPopper style={{ width: `${iconPx}px`, height: `${iconPx}px` }} />
            <span>RAYAKAN 🎉</span>
          </button>

          <button
            onClick={() => {
              onResetScores();
              setHasCelebrated(false);
              triggerCelebration();
            }}
            style={{
              padding: `${Math.max(5, Math.round(7 * sizeRatio))}px ${Math.max(10, Math.round(14 * sizeRatio))}px`,
              fontSize: `${Math.max(10, Math.round(12 * sizeRatio))}px`,
            }}
            className="bg-slate-900/90 hover:bg-slate-800 text-slate-200 font-bold rounded-xl shadow-md flex items-center gap-1.5 transition-all hover:scale-105 active:scale-95 cursor-pointer border border-slate-700 uppercase tracking-wider"
          >
            <RotateCcw style={{ width: `${iconPx}px`, height: `${iconPx}px` }} />
            <span>RESET SKOR 🔄</span>
          </button>
        </div>
      )}

      <ElementResizeHandles
        element={element}
        transform={element.transform}
        mode={mode}
        isSelected={isSelected}
        selectedCount={selectedCount}
        onEditElement={onEditElement}
        onDeleteElement={onDeleteElement}
      />
    </div>
  );
};

