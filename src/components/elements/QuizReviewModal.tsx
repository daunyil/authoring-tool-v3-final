import React, { useState } from "react";
import { CheckCircle, XCircle, Sparkles, X, Volume2, HelpCircle, Trophy, Users } from "lucide-react";
import { SingleQuizQuestion, QuizTeam } from "../../types";

interface UserAnswerRecord {
  selectedOptionId: string;
  isCorrect: boolean;
  teamId?: string;
  teamName?: string;
}

interface QuizReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  questions: SingleQuizQuestion[];
  userAnswers: Record<number, UserAnswerRecord>;
  teamList?: QuizTeam[];
  isTeamMode?: boolean;
  onSpeakText?: (text: string) => void;
}

export const QuizReviewModal: React.FC<QuizReviewModalProps> = ({
  isOpen,
  onClose,
  questions,
  userAnswers,
  teamList = [],
  isTeamMode = false,
  onSpeakText,
}) => {
  const [filter, setFilter] = useState<"all" | "incorrect" | "correct">("all");

  if (!isOpen) return null;

  const totalQuestions = questions.length;
  const answeredCount = Object.keys(userAnswers).length;
  const correctCount = Object.values(userAnswers).filter((a: UserAnswerRecord) => a.isCorrect).length;
  const incorrectCount = answeredCount - correctCount;

  const filteredQuestions = questions.map((q, idx) => ({ q, idx })).filter(({ idx }) => {
    const ans = userAnswers[idx];
    if (filter === "correct") return ans?.isCorrect;
    if (filter === "incorrect") return ans && !ans.isCorrect;
    return true;
  });

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-2 sm:p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl bg-slate-900/95 border-2 border-slate-700/70 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] text-slate-100">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-indigo-900/60 via-slate-900 to-indigo-900/60 border-b border-slate-700/70 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-indigo-500/20 border border-indigo-400/40 flex items-center justify-center text-indigo-300 shrink-0">
              <Sparkles className="w-4 h-4 text-amber-300" />
            </div>
            <div className="min-w-0">
              <h3 className="font-extrabold text-sm sm:text-base text-white flex items-center gap-2 truncate">
                <span>🔍 Review Soal & Pembahasan</span>
                {isTeamMode && (
                  <span className="bg-amber-400/20 text-amber-300 border border-amber-400/40 text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider hidden sm:inline-block">
                    Mode Tim 👥
                  </span>
                )}
              </h3>
              <p className="text-xs text-slate-400 font-medium truncate">
                Evaluasi mendalam pembahasan materi & rekap jawaban
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer shrink-0 border border-slate-600"
            title="Tutup Review"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Filter Bar & Quick Stats */}
        <div className="px-4 py-2.5 bg-slate-850/80 border-b border-slate-800/80 flex items-center justify-between gap-2 overflow-x-auto shrink-0">
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={() => setFilter("all")}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                filter === "all"
                  ? "bg-indigo-600 text-white shadow-md border border-indigo-400"
                  : "bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-700"
              }`}
            >
              Semua Soal ({totalQuestions})
            </button>
            <button
              onClick={() => setFilter("incorrect")}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                filter === "incorrect"
                  ? "bg-rose-600 text-white shadow-md border border-rose-400"
                  : "bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-700"
              }`}
            >
              ❌ Salah ({incorrectCount})
            </button>
            <button
              onClick={() => setFilter("correct")}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                filter === "correct"
                  ? "bg-emerald-600 text-white shadow-md border border-emerald-400"
                  : "bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-700"
              }`}
            >
              ✅ Benar ({correctCount})
            </button>
          </div>

          <div className="text-xs font-extrabold text-amber-300 shrink-0 bg-amber-950/40 px-2.5 py-1 rounded-full border border-amber-500/30">
            Skor: {correctCount}/{totalQuestions} Soal ({Math.round((correctCount / (totalQuestions || 1)) * 100)}%)
          </div>
        </div>

        {/* Question List Area */}
        <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar p-4 space-y-4">
          {filteredQuestions.length === 0 ? (
            <div className="py-12 text-center text-slate-400">
              <HelpCircle className="w-10 h-10 mx-auto mb-2 text-slate-600 animate-bounce" />
              <p className="font-bold text-sm">Tidak ada soal dalam kategori ini.</p>
            </div>
          ) : (
            filteredQuestions.map(({ q, idx }) => {
              const userAns = userAnswers[idx];
              const isCorrect = userAns?.isCorrect;
              const selectedOptId = userAns?.selectedOptionId;

              // Find team info if in team mode
              let teamObj: QuizTeam | undefined;
              if (isTeamMode && userAns?.teamId) {
                teamObj = teamList.find((t) => t.id === userAns.teamId);
              }

              return (
                <div
                  key={idx}
                  className="bg-slate-800/80 border border-slate-700/80 rounded-xl p-3.5 space-y-3 shadow-md relative overflow-hidden"
                >
                  {/* Question Header & Team Badge */}
                  <div className="flex items-start justify-between gap-3 border-b border-slate-700/60 pb-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="bg-indigo-500/20 text-indigo-300 border border-indigo-400/40 text-xs font-black px-2.5 py-0.5 rounded-lg shrink-0">
                        Soal #{idx + 1}
                      </span>

                      {/* Status Badge */}
                      {userAns ? (
                        isCorrect ? (
                          <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-400/40 text-[10px] font-black px-2 py-0.5 rounded-full flex items-center gap-1 shrink-0">
                            <CheckCircle className="w-3 h-3 text-emerald-400" /> Benar
                          </span>
                        ) : (
                          <span className="bg-rose-500/20 text-rose-300 border border-rose-400/40 text-[10px] font-black px-2 py-0.5 rounded-full flex items-center gap-1 shrink-0">
                            <XCircle className="w-3 h-3 text-rose-400" /> Salah
                          </span>
                        )
                      ) : (
                        <span className="bg-slate-700/80 text-slate-400 text-[10px] font-extrabold px-2 py-0.5 rounded-full shrink-0">
                          Belum Dijawab
                        </span>
                      )}

                      {/* Team turn badge if applicable */}
                      {isTeamMode && (teamObj || userAns?.teamName) && (
                        <span className="bg-amber-400/20 text-amber-300 border border-amber-400/40 text-[10px] font-extrabold px-2 py-0.5 rounded-full flex items-center gap-1 shrink-0">
                          <Users className="w-3 h-3 text-amber-400" />
                          <span>{teamObj?.avatar || "⚡"} {teamObj?.name || userAns?.teamName}</span>
                        </span>
                      )}
                    </div>

                    {onSpeakText && (
                      <button
                        onClick={() => onSpeakText(q.question)}
                        className="p-1 rounded-lg bg-indigo-500/20 hover:bg-indigo-500/40 text-indigo-300 transition-colors shrink-0 cursor-pointer"
                        title="Bacakan Soal"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  {/* Question Text */}
                  <p className="text-sm sm:text-base font-extrabold text-white leading-relaxed">
                    {q.question}
                  </p>

                  {/* Correct Answer Key */}
                  {(() => {
                    const correctOpt = q.options?.find((o) => o.isCorrect);
                    return (
                      correctOpt && (
                        <div className="p-2.5 rounded-xl bg-emerald-950/70 border border-emerald-500/50 text-emerald-200 text-xs sm:text-sm font-extrabold flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                            <span className="truncate">Kunci Jawaban: <b>{correctOpt.text}</b></span>
                          </div>
                          <span className="text-[10px] bg-emerald-500 text-slate-950 px-2 py-0.5 rounded font-black uppercase">
                            BENAR
                          </span>
                        </div>
                      )
                    );
                  })()}

                  {/* Educational Explanation Box */}
                  <div className="p-3 rounded-xl bg-amber-950/30 border border-amber-500/40 text-amber-200 text-xs sm:text-sm leading-relaxed space-y-1">
                    <div className="flex items-center gap-1.5 text-amber-300 font-extrabold">
                      <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
                      <span>💡 Pembahasan Edukatif:</span>
                    </div>
                    <p className="text-amber-100/90 font-medium pl-5 whitespace-pre-line">
                      {q.explanation || "Belum ada catatan pembahasan khusus untuk soal ini."}
                    </p>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-4 py-3 bg-slate-950 border-t border-slate-800 flex items-center justify-between shrink-0">
          <p className="text-xs text-slate-400 font-medium hidden sm:block">
            Tekan ESC atau tombol Tutup untuk kembali ke kuis.
          </p>
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-xs shadow-md transition-all cursor-pointer ml-auto border border-indigo-400"
          >
            Selesai / Tutup Review ➔
          </button>
        </div>
      </div>
    </div>
  );
};
