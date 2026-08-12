import React from "react";
import { CheckCircle2, RotateCcw, Rocket } from "lucide-react";

interface PlayModeControlsBarProps {
  isManualEvaluation: boolean;
  hasBeenEvaluated?: boolean;
  hasIncorrectItems?: boolean;
  onCheckManualAnswers: () => void;
  onResetItems: (resetOnlyIncorrect?: boolean) => void;
  hasPlacedItems?: boolean;
}

export const PlayModeControlsBar: React.FC<PlayModeControlsBarProps> = ({
  isManualEvaluation,
  hasBeenEvaluated = false,
  hasIncorrectItems = false,
  onCheckManualAnswers,
  onResetItems,
  hasPlacedItems = false,
}) => {
  return (
    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2.5 bg-slate-900/95 p-2 rounded-2xl border border-slate-700/80 shadow-2xl backdrop-blur-md select-none animate-in fade-in slide-in-from-bottom-3 duration-200">
      {hasBeenEvaluated ? (
        <>
          {hasIncorrectItems ? (
            <button
              type="button"
              onClick={() => onResetItems(true)}
              className="px-4 py-2 bg-gradient-to-r from-amber-600 via-orange-600 to-amber-600 hover:from-amber-500 hover:to-orange-500 text-white font-extrabold text-xs rounded-xl shadow-lg shadow-amber-950/80 flex items-center gap-2 transition-all hover:scale-105 active:scale-95 cursor-pointer border border-amber-400/40"
              title="Keluarkan HANYA jawaban salah ❌ dari Dropzone kembali ke Answer Bank. Jawaban benar ✅ tetap terkunci."
            >
              <RotateCcw className="w-4 h-4 text-amber-200" />
              <span>🔄 Coba Lagi / Reset Jawaban Salah</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onResetItems(false)}
              className="px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-extrabold text-xs rounded-xl shadow-lg shadow-emerald-950/80 flex items-center gap-2 transition-all hover:scale-105 active:scale-95 cursor-pointer border border-emerald-400/40"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-200" />
              <span>🎉 Sempurna! Mainkan Lagi</span>
            </button>
          )}

          <button
            type="button"
            onClick={onCheckManualAnswers}
            className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-extrabold text-xs rounded-xl flex items-center gap-1.5 transition-all cursor-pointer border border-slate-700 hover:border-slate-500"
            title="Periksa Kembali Jawaban"
          >
            <Rocket className="w-3.5 h-3.5 text-indigo-400" />
            <span>🚀 Periksa Jawaban</span>
          </button>
        </>
      ) : (
        <>
          {isManualEvaluation && (
            <button
              type="button"
              onClick={onCheckManualAnswers}
              className="px-5 py-2.5 bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-600 hover:from-indigo-500 hover:to-purple-500 text-white font-extrabold text-xs rounded-xl shadow-xl shadow-indigo-950/80 flex items-center gap-2 transition-all hover:scale-105 active:scale-95 cursor-pointer border border-indigo-400/40"
            >
              <Rocket className="w-4 h-4 text-cyan-200 animate-pulse" />
              <span>🚀 Periksa Semua Jawaban</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => onResetItems(false)}
            className={`px-3 py-2 text-xs font-extrabold rounded-xl flex items-center gap-1.5 transition-all cursor-pointer border ${
              hasPlacedItems
                ? "bg-slate-800 hover:bg-slate-700 border-amber-500/50 text-amber-300 shadow-md"
                : "bg-slate-800/80 hover:bg-slate-700/80 border-slate-700 text-slate-400"
            }`}
            title="Reset Seluruh Posisi Jawaban ke Answer Bank"
          >
            <RotateCcw className="w-3.5 h-3.5 text-amber-400" />
            <span>Reset Posisi</span>
          </button>
        </>
      )}
    </div>
  );
};
