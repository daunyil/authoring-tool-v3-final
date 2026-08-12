import React, { useState, useEffect, useMemo } from "react";
import { MemoryMatchElement, EditorMode, SlideElement } from "../../types";
import { Gamepad2, RotateCcw, Trophy, Sparkles, Brain, Award, Zap } from "lucide-react";
import confetti from "canvas-confetti";
import { playDropSfx, playMatchSfx, playVictorySfx, playIncorrectSfx } from "../../utils/sfx";
import { ElementResizeHandles } from "./ElementResizeHandles";

interface MemoryMatchCard {
  id: string;
  pairId: string;
  cardType: "A" | "B";
  content: string;
}

interface MemoryMatchElementViewProps {
  element: MemoryMatchElement;
  mode: EditorMode;
  isSelected: boolean;
  selectedCount: number;
  memData: {
    flippedCards: { id: string; pairId: string; cardType: "A" | "B"; content: string }[];
    matchedPairIds: string[];
  };
  setMemoryState: React.Dispatch<
    React.SetStateAction<
      Record<
        string,
        {
          flippedCards: { id: string; pairId: string; cardType: "A" | "B"; content: string }[];
          matchedPairIds: string[];
        }
      >
    >
  >;
  onPointerDown: (e: React.PointerEvent, element: SlideElement, x: number, y: number) => void;
  onEditElement?: (element: SlideElement) => void;
  onDeleteElement?: (elementId: string) => void;
}

// Helper to shuffle card array
function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export const MemoryMatchElementView: React.FC<MemoryMatchElementViewProps> = ({
  element,
  mode,
  isSelected,
  selectedCount,
  memData,
  setMemoryState,
  onPointerDown,
  onEditElement,
  onDeleteElement,
}) => {
  const { x, y, width, height } = element.transform;

  // Local state for moves counter and wrong pair highlight ID
  const [movesCount, setMovesCount] = useState<number>(0);
  const [wrongFlippedIds, setWrongFlippedIds] = useState<string[]>([]);
  const [isShuffleSeed, setIsShuffleSeed] = useState<number>(0);

  // Generate and shuffle cards based on element pairs and shuffle seed
  const cards = useMemo<MemoryMatchCard[]>(() => {
    const rawCards: MemoryMatchCard[] = element.pairs.flatMap((p) => [
      { id: `${p.id}_A`, pairId: p.id, cardType: "A" as const, content: p.cardA },
      { id: `${p.id}_B`, pairId: p.id, cardType: "B" as const, content: p.cardB },
    ]);
    return shuffleArray(rawCards);
  }, [element.pairs, isShuffleSeed]);

  // Compute size scaling based on element dimensions
  const curWidth = width || 480;
  const curHeight = height || 360;
  const widthScale = curWidth / 480;
  const heightScale = curHeight > 100 ? curHeight / 360 : widthScale;
  const sizeRatio = Math.max(0.65, Math.min(2.0, widthScale * 0.55 + heightScale * 0.45));

  const totalPairs = element.pairs.length;
  const matchedPairs = memData.matchedPairIds.length;
  const isCompleted = totalPairs > 0 && matchedPairs === totalPairs;

  // Accuracy calculation
  const accuracyPercent =
    movesCount > 0 ? Math.min(100, Math.round((matchedPairs / movesCount) * 100)) : 100;

  // Grid columns layout based on total cards
  const gridColsClass =
    cards.length <= 4
      ? "grid-cols-2"
      : cards.length <= 8
      ? "grid-cols-3 sm:grid-cols-4"
      : cards.length <= 12
      ? "grid-cols-4"
      : "grid-cols-4 sm:grid-cols-6";

  const handleCardClick = (card: MemoryMatchCard) => {
    if (
      mode === "edit" ||
      memData.matchedPairIds.includes(card.pairId) ||
      memData.flippedCards.some((c) => c.id === card.id) ||
      memData.flippedCards.length >= 2 ||
      wrongFlippedIds.length > 0
    ) {
      return;
    }

    const newFlipped = [...memData.flippedCards, card];
    playDropSfx();

    if (newFlipped.length === 2) {
      setMovesCount((prev) => prev + 1);
      const [c1, c2] = newFlipped;

      if (c1.pairId === c2.pairId) {
        // MATCH FOUND!
        playMatchSfx();
        const newMatched = [...memData.matchedPairIds, c1.pairId];
        setMemoryState((prev) => ({
          ...prev,
          [element.id]: { flippedCards: [], matchedPairIds: newMatched },
        }));

        if (newMatched.length === totalPairs) {
          playVictorySfx();
          confetti({ particleCount: 120, spread: 90, origin: { y: 0.6 } });
        }
      } else {
        // WRONG MATCH
        playIncorrectSfx();
        setWrongFlippedIds([c1.id, c2.id]);
        setMemoryState((prev) => ({
          ...prev,
          [element.id]: { ...memData, flippedCards: newFlipped },
        }));

        setTimeout(() => {
          setWrongFlippedIds([]);
          setMemoryState((prev) => ({
            ...prev,
            [element.id]: { ...memData, flippedCards: [] },
          }));
        }, 900);
      }
    } else {
      setMemoryState((prev) => ({
        ...prev,
        [element.id]: { ...memData, flippedCards: newFlipped },
      }));
    }
  };

  const handleResetGame = () => {
    setMovesCount(0);
    setWrongFlippedIds([]);
    setIsShuffleSeed((prev) => prev + 1);
    setMemoryState((prev) => ({
      ...prev,
      [element.id]: { flippedCards: [], matchedPairIds: [] },
    }));
  };

  const isImageUrl = (text: string) =>
    typeof text === "string" && (text.startsWith("http://") || text.startsWith("https://") || text.startsWith("data:image"));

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
      className={`absolute rounded-3xl bg-gradient-to-b from-slate-900 via-indigo-950/95 to-slate-950 border-2 shadow-2xl flex flex-col justify-start overflow-hidden transition-all backdrop-blur-2xl w-full max-w-full ${
        isSelected ? "border-indigo-400 ring-2 ring-indigo-500 shadow-indigo-500/20" : "border-slate-800"
      }`}
    >
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3 shrink-0">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-gradient-to-tr from-emerald-600 to-teal-500 rounded-2xl shadow-md text-white shrink-0">
            <Brain style={{ width: `${Math.max(16, Math.round(20 * sizeRatio))}px`, height: `${Math.max(16, Math.round(20 * sizeRatio))}px` }} />
          </div>
          <div>
            <h3
              style={{ fontSize: `${Math.max(13, Math.round(16 * sizeRatio))}px` }}
              className="font-extrabold text-white tracking-tight flex items-center gap-1.5"
            >
              {(mode === "edit" || element.showTitle !== false) && (
                <span>{element.title || "Game Pasangkan Kartu Memori"}</span>
              )}
            </h3>
            <div className="flex items-center gap-2 text-[10px] sm:text-xs text-slate-400 font-medium">
              <span>Langkah: <strong className="text-white font-mono">{movesCount}</strong></span>
              <span>•</span>
              <span>Akurasi: <strong className="text-emerald-400 font-mono">{accuracyPercent}%</strong></span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <span
            style={{ fontSize: `${Math.max(10, Math.round(11 * sizeRatio))}px` }}
            className="font-extrabold bg-emerald-950/80 text-emerald-300 border border-emerald-500/40 px-3 py-1 rounded-full shadow-inner flex items-center gap-1"
          >
            <Trophy className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span>{matchedPairs} / {totalPairs} Pasang</span>
          </span>

          <button
            onClick={handleResetGame}
            title="Reset Game & Acak Kartu"
            className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-xl border border-slate-700 transition-all hover:scale-105 active:scale-95 cursor-pointer shadow-sm"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Completion Banner */}
      {isCompleted && (
        <div className="mb-3 p-3 bg-gradient-to-r from-emerald-950 via-teal-900 to-emerald-950 border border-emerald-500/50 rounded-2xl flex items-center justify-between text-emerald-200 animate-in fade-in duration-300 shadow-lg">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-300 animate-bounce shrink-0" />
            <div>
              <p className="font-extrabold text-xs sm:text-sm text-white">Luar Biasa! Semua Kartu Cocok! 🎉</p>
              <p className="text-[10px] text-emerald-300 font-medium">Selesai dalam {movesCount} langkah dengan akurasi {accuracyPercent}%.</p>
            </div>
          </div>
          <button
            onClick={handleResetGame}
            className="px-3 py-1.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-black rounded-xl text-xs transition-transform hover:scale-105 cursor-pointer shadow-md uppercase tracking-wider shrink-0"
          >
            Main Lagi 🔄
          </button>
        </div>
      )}

      {/* 3D Cards Grid */}
      <div className={`grid ${gridColsClass} gap-2.5 flex-1 items-center justify-center p-1 w-full`}>
        {cards.map((card) => {
          const isMatched = memData.matchedPairIds.includes(card.pairId);
          const isFlipped = memData.flippedCards.some((c) => c.id === card.id);
          const isWrong = wrongFlippedIds.includes(card.id);

          const isFaceUp = isMatched || isFlipped;

          return (
            <div
              key={card.id}
              style={{ perspective: "1000px" }}
              className="w-full h-20 sm:h-24 min-h-[70px] shrink-0"
            >
              <button
                disabled={mode === "edit" || isMatched}
                onClick={() => handleCardClick(card)}
                style={{
                  transformStyle: "preserve-3d",
                  transform: isFaceUp ? "rotateY(180deg)" : "rotateY(0deg)",
                  transition: "transform 0.5s cubic-bezier(0.4, 0, 0.2, 1)",
                }}
                className="relative w-full h-full cursor-pointer focus:outline-none group rounded-2xl"
              >
                {/* CARD BACK (FACE DOWN) */}
                <div
                  style={{ backfaceVisibility: "hidden" }}
                  className="absolute inset-0 rounded-2xl bg-gradient-to-br from-indigo-950 via-slate-900 to-purple-950 border-2 border-indigo-500/40 shadow-md flex flex-col items-center justify-center group-hover:border-indigo-400 group-hover:scale-[1.02] active:scale-95 transition-all overflow-hidden"
                >
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(99,102,241,0.2)_0,transparent_70%)]" />
                  <div className="w-8 h-8 rounded-2xl bg-indigo-950/80 border border-indigo-500/30 flex items-center justify-center text-indigo-300 group-hover:text-amber-300 font-extrabold text-sm shadow-inner transition-colors">
                    <Zap className="w-4 h-4 text-indigo-400 group-hover:text-amber-300" />
                  </div>
                  <span className="text-[9px] uppercase tracking-wider font-extrabold text-slate-400 mt-1">MEMORI</span>
                </div>

                {/* CARD FRONT (FACE UP) */}
                <div
                  style={{
                    backfaceVisibility: "hidden",
                    transform: "rotateY(180deg)",
                  }}
                  className={`absolute inset-0 rounded-2xl p-2 flex flex-col items-center justify-center text-center shadow-xl border-2 font-extrabold transition-all overflow-hidden ${
                    isMatched
                      ? "bg-gradient-to-br from-emerald-900/90 via-teal-950 to-emerald-900 border-emerald-400 text-emerald-100 shadow-emerald-900/50 scale-95"
                      : isWrong
                      ? "bg-gradient-to-br from-rose-950 via-slate-900 to-rose-900 border-rose-500 text-rose-200 shadow-rose-950/80 animate-pulse"
                      : "bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 border-indigo-400 text-white shadow-indigo-950"
                  }`}
                >
                  {isMatched && (
                    <span className="absolute top-1 right-1.5 text-[10px] bg-emerald-400 text-slate-950 font-black rounded-full w-4 h-4 flex items-center justify-center shadow">
                      ✓
                    </span>
                  )}

                  {isImageUrl(card.content) ? (
                    <img src={card.content} alt="Card" className="w-full h-full object-contain rounded-lg" />
                  ) : (
                    <span className="text-xs sm:text-sm font-black leading-snug break-words max-w-full px-1 text-slate-100">
                      {card.content}
                    </span>
                  )}
                </div>
              </button>
            </div>
          );
        })}
      </div>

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

