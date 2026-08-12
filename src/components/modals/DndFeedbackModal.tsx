import React, { useState } from "react";
import { CheckCircle2, XCircle, RotateCcw, Trophy, Sparkles, Eye, X, Star, HelpCircle, Lightbulb, ListFilter } from "lucide-react";

export interface DndItemDetail {
  id: string;
  dragLabel: string;
  targetZoneLabel?: string;
  isCorrect: boolean;
  isUnplaced: boolean;
  feedbackText?: string;
}

interface DndFeedbackModalProps {
  isOpen: boolean;
  correctCount: number;
  totalCount: number;
  unplacedCount: number;
  details?: DndItemDetail[];
  onClose: () => void;
  onResetAndRetry: () => void;
}

export const DndFeedbackModal: React.FC<DndFeedbackModalProps> = ({
  isOpen,
  correctCount,
  totalCount,
  unplacedCount,
  details = [],
  onClose,
  onResetAndRetry,
}) => {
  const [filterMode, setFilterMode] = useState<"all" | "incorrect" | "correct">("all");

  if (!isOpen) return null;

  const wrongCount = totalCount - correctCount - unplacedCount;
  const isAllCorrect = totalCount > 0 && correctCount === totalCount;
  const percentage = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;

  const starsCount = percentage === 100 ? 3 : percentage >= 50 ? 2 : 1;

  const filteredDetails = details.filter((item) => {
    if (filterMode === "incorrect") return !item.isCorrect;
    if (filterMode === "correct") return item.isCorrect;
    return true;
  });

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-slate-900 border-2 border-slate-700/80 rounded-3xl p-6 max-w-lg w-full shadow-2xl text-slate-100 flex flex-col gap-4 animate-in zoom-in-95 duration-200 relative overflow-hidden max-h-[92vh]">
        {/* Decorative Top Ambient Glow */}
        <div
          className={`absolute -top-24 left-1/2 -translate-x-1/2 w-80 h-80 rounded-full blur-3xl opacity-35 pointer-events-none ${
            isAllCorrect
              ? "bg-emerald-500"
              : percentage >= 50
              ? "bg-amber-500"
              : "bg-red-500"
          }`}
        />

        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3 relative z-10 shrink-0">
          <div className="flex items-center gap-2.5">
            <div
              className={`w-10 h-10 rounded-2xl flex items-center justify-center text-xl shadow-lg border ${
                isAllCorrect
                  ? "bg-emerald-950/90 border-emerald-500 text-emerald-400"
                  : percentage >= 50
                  ? "bg-amber-950/90 border-amber-500 text-amber-400"
                  : "bg-red-950/90 border-red-500 text-red-400"
              }`}
            >
              {isAllCorrect ? <Trophy className="w-5 h-5 text-amber-300 animate-bounce" /> : <Sparkles className="w-5 h-5" />}
            </div>
            <div>
              <h3 className="font-black text-base text-white tracking-wide">Hasil Evaluasi D&D</h3>
              <p className="text-xs text-slate-400">Pemeriksaan Jawaban Game Pencocokan</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl hover:bg-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer text-xs font-bold"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Score Banner & Star Rating */}
        <div className="text-center space-y-2 relative z-10 py-1 shrink-0">
          {/* Star Badges */}
          <div className="flex items-center justify-center gap-2 py-1">
            {[1, 2, 3].map((starIdx) => {
              const active = starIdx <= starsCount;
              return (
                <div
                  key={starIdx}
                  className={`p-2 rounded-2xl border transition-all transform ${
                    active
                      ? "bg-amber-500/20 border-amber-400 text-amber-300 scale-110 shadow-lg shadow-amber-950/50"
                      : "bg-slate-950 border-slate-800 text-slate-600 scale-90"
                  }`}
                >
                  <Star className={`w-7 h-7 ${active ? "fill-amber-400 text-amber-300 drop-shadow" : ""}`} />
                </div>
              );
            })}
          </div>

          <div className="inline-flex items-center justify-center px-4 py-1.5 rounded-full bg-slate-950 border border-slate-800 text-2xl font-black font-mono shadow-inner">
            <span
              className={
                isAllCorrect
                  ? "text-emerald-400"
                  : percentage >= 50
                  ? "text-amber-400"
                  : "text-red-400"
              }
            >
              {correctCount}
            </span>
            <span className="text-slate-600 mx-1">/</span>
            <span className="text-slate-300">{totalCount}</span>
            <span className="ml-2 text-xs font-bold text-slate-400 font-sans">
              ({percentage}%)
            </span>
          </div>

          <h4
            className={`text-lg font-extrabold ${
              isAllCorrect
                ? "text-emerald-400"
                : percentage >= 50
                ? "text-amber-300"
                : "text-red-400"
            }`}
          >
            {isAllCorrect
              ? "🎉 Sempurna! Semua Pasangan Tepat!"
              : percentage >= 50
              ? "⚡ Sangat Bagus! Sebagian Besar Tepat!"
              : "❌ Belum Tepat, Pelajari Pembahasannya!"}
          </h4>
        </div>

        {/* Summary Stats Grid */}
        <div className="grid grid-cols-3 gap-2 relative z-10 text-center text-xs font-bold shrink-0">
          <div className="p-2.5 bg-slate-950 rounded-2xl border border-emerald-500/30 space-y-0.5">
            <div className="flex items-center justify-center gap-1 text-emerald-400">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Benar</span>
            </div>
            <strong className="text-emerald-300 text-base font-mono block font-black">
              {correctCount}
            </strong>
          </div>

          <div className="p-2.5 bg-slate-950 rounded-2xl border border-red-500/30 space-y-0.5">
            <div className="flex items-center justify-center gap-1 text-red-400">
              <XCircle className="w-3.5 h-3.5" />
              <span>Salah</span>
            </div>
            <strong className="text-red-300 text-base font-mono block font-black">
              {wrongCount}
            </strong>
          </div>

          <div className="p-2.5 bg-slate-950 rounded-2xl border border-slate-700 space-y-0.5">
            <div className="flex items-center justify-center gap-1 text-slate-400">
              <HelpCircle className="w-3.5 h-3.5" />
              <span>Kosong</span>
            </div>
            <strong className="text-slate-300 text-base font-mono block font-black">
              {unplacedCount}
            </strong>
          </div>
        </div>

        {/* Detailed Item Breakdown & Explanation Notes Section */}
        {details.length > 0 && (
          <div className="space-y-2 relative z-10 min-h-0 flex-1 flex flex-col overflow-hidden pt-1">
            <div className="flex items-center justify-between border-t border-slate-800 pt-2 shrink-0">
              <span className="text-xs font-bold text-indigo-300 flex items-center gap-1">
                <ListFilter className="w-3.5 h-3.5 text-amber-400" />
                Rincian & Pembahasan ({details.length} Item)
              </span>

              {/* Filter Tabs */}
              <div className="flex gap-1 p-0.5 bg-slate-950 rounded-lg border border-slate-800 text-[10px]">
                <button
                  type="button"
                  onClick={() => setFilterMode("all")}
                  className={`px-2 py-0.5 rounded font-bold cursor-pointer ${
                    filterMode === "all" ? "bg-indigo-600 text-white" : "text-slate-400 hover:text-white"
                  }`}
                >
                  Semua
                </button>
                <button
                  type="button"
                  onClick={() => setFilterMode("incorrect")}
                  className={`px-2 py-0.5 rounded font-bold cursor-pointer ${
                    filterMode === "incorrect" ? "bg-red-600 text-white" : "text-slate-400 hover:text-white"
                  }`}
                >
                  Salah ({wrongCount + unplacedCount})
                </button>
                <button
                  type="button"
                  onClick={() => setFilterMode("correct")}
                  className={`px-2 py-0.5 rounded font-bold cursor-pointer ${
                    filterMode === "correct" ? "bg-emerald-600 text-white" : "text-slate-400 hover:text-white"
                  }`}
                >
                  Benar ({correctCount})
                </button>
              </div>
            </div>

            {/* Item List with Explanations */}
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-2.5 overflow-y-auto space-y-2 flex-1">
              {filteredDetails.length === 0 ? (
                <p className="text-xs text-slate-500 text-center py-4">
                  Tidak ada item dalam kategori ini.
                </p>
              ) : (
                filteredDetails.map((item, idx) => (
                  <div
                    key={idx}
                    className={`p-2.5 rounded-xl border text-xs space-y-1.5 transition-all ${
                      item.isCorrect
                        ? "bg-emerald-950/30 border-emerald-500/30 text-emerald-200"
                        : item.isUnplaced
                        ? "bg-slate-900 border-slate-800 text-slate-300"
                        : "bg-red-950/40 border-red-500/40 text-red-200"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="font-extrabold flex items-center gap-1.5 text-white">
                        <span>🧩</span>
                        <span>{item.dragLabel}</span>
                      </div>

                      <div className="shrink-0 flex items-center gap-1 font-bold text-[11px]">
                        {item.isCorrect ? (
                          <span className="inline-flex items-center gap-1 bg-emerald-950 border border-emerald-500/50 text-emerald-400 px-2 py-0.5 rounded-full">
                            <CheckCircle2 className="w-3 h-3" /> Benar
                          </span>
                        ) : item.isUnplaced ? (
                          <span className="inline-flex items-center gap-1 bg-slate-950 border border-slate-700 text-slate-400 px-2 py-0.5 rounded-full">
                            <HelpCircle className="w-3 h-3" /> Belum Ditempatkan
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 bg-red-950 border border-red-500/50 text-red-400 px-2 py-0.5 rounded-full">
                            <XCircle className="w-3 h-3" /> Salah
                          </span>
                        )}
                      </div>
                    </div>

                    {item.targetZoneLabel && (
                      <div className="text-[11px] text-slate-300 flex items-center gap-1">
                        <span className="text-slate-400">Target Dropzone:</span>
                        <strong className="text-amber-300 font-bold">{item.targetZoneLabel}</strong>
                      </div>
                    )}

                    {/* Feedback explanation note */}
                    {item.feedbackText && (!item.isCorrect || filterMode === "all") && (
                      <div className="p-2 bg-slate-900/90 rounded-lg border border-amber-500/30 text-[11px] text-amber-200 flex items-start gap-1.5 leading-relaxed">
                        <Lightbulb className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                        <div>
                          <strong className="text-amber-300 block font-bold text-[10px] uppercase tracking-wide">
                            Pembahasan Evaluasi:
                          </strong>
                          <span>{item.feedbackText}</span>
                        </div>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="space-y-2 relative z-10 shrink-0 pt-1">
          <button
            type="button"
            onClick={onResetAndRetry}
            className="w-full py-2.5 bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-600 hover:from-indigo-500 hover:to-purple-500 text-white font-extrabold text-xs rounded-xl shadow-xl transition-all hover:scale-102 active:scale-98 flex items-center justify-center gap-2 cursor-pointer border border-indigo-400/40"
          >
            <RotateCcw className="w-4 h-4 text-amber-300" />
            <span>🔄 Reset Jawaban & Coba Lagi</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white font-bold text-xs rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer border border-slate-700"
          >
            <Eye className="w-4 h-4 text-slate-400" />
            <span>Lihat Posisi Evaluasi di Slide</span>
          </button>
        </div>
      </div>
    </div>
  );
};
