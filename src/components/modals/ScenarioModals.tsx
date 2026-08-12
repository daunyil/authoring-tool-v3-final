import React from "react";
import { ScenarioVariable, Slide } from "../../types";
import {
  GitFork,
  X,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  Award,
  Sparkles,
  TrendingUp,
  TrendingDown,
  Clock,
  HelpCircle,
  ArrowRight,
  ShieldAlert,
} from "lucide-react";

// 1. Consequence Feedback Popup Modal (When a choice is clicked)
interface ConsequenceModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  type?: "positive" | "warning" | "danger" | "info";
  targetSlideId?: string;
  onClose: () => void;
}

export const ConsequenceModal: React.FC<ConsequenceModalProps> = ({
  isOpen,
  title,
  message,
  type = "info",
  onClose,
}) => {
  if (!isOpen) return null;

  const getTypeStyles = () => {
    switch (type) {
      case "positive":
        return {
          bg: "bg-emerald-950/90 border-emerald-500/60 text-emerald-100",
          iconBg: "bg-emerald-500/20 text-emerald-400 border-emerald-500/40",
          icon: <CheckCircle2 className="w-8 h-8" />,
          btn: "bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-900/50",
          badge: "🟢 Keputusan Tepat",
        };
      case "danger":
        return {
          bg: "bg-rose-950/90 border-rose-500/60 text-rose-100",
          iconBg: "bg-rose-500/20 text-rose-400 border-rose-500/40",
          icon: <ShieldAlert className="w-8 h-8" />,
          btn: "bg-rose-600 hover:bg-rose-500 text-white shadow-rose-900/50",
          badge: "🔴 Risiko Tinggi / Bahaya",
        };
      case "warning":
        return {
          bg: "bg-amber-950/90 border-amber-500/60 text-amber-100",
          iconBg: "bg-amber-500/20 text-amber-400 border-amber-500/40",
          icon: <AlertTriangle className="w-8 h-8" />,
          btn: "bg-amber-600 hover:bg-amber-500 text-white shadow-amber-900/50",
          badge: "🟡 Peringatan Kasus",
        };
      case "info":
      default:
        return {
          bg: "bg-slate-900/95 border-indigo-500/60 text-indigo-100",
          iconBg: "bg-indigo-500/20 text-indigo-400 border-indigo-500/40",
          icon: <GitFork className="w-8 h-8" />,
          btn: "bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-900/50",
          badge: "🔵 Konsekuensi Keputusan",
        };
    }
  };

  const style = getTypeStyles();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-150">
      <div
        className={`relative w-full max-w-md p-6 rounded-3xl border shadow-2xl space-y-4 text-center animate-in zoom-in-95 duration-200 ${style.bg}`}
      >
        <div className="mx-auto w-16 h-16 rounded-2xl flex items-center justify-center border shadow-inner my-1 ${style.iconBg}">
          {style.icon}
        </div>

        <span className="inline-block text-[10px] font-extrabold uppercase font-mono tracking-wider px-2.5 py-0.5 rounded-full border border-white/20 bg-black/30">
          {style.badge}
        </span>

        <h3 className="text-lg font-black tracking-tight leading-snug">{title}</h3>
        <p className="text-xs opacity-90 leading-relaxed font-medium">{message}</p>

        <div className="pt-2">
          <button
            onClick={onClose}
            className={`w-full py-3 font-extrabold text-xs rounded-xl shadow-lg transition-all transform hover:scale-[1.02] active:scale-[0.98] cursor-pointer flex items-center justify-center gap-2 ${style.btn}`}
          >
            <span>Lanjutkan Skenario</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

// 2. Decision History / Audit Trail Modal
interface DecisionHistoryModalProps {
  isOpen: boolean;
  history: { slideTitle: string; choiceText: string; consequenceTitle?: string; timestamp: string }[];
  onClose: () => void;
}

export const DecisionHistoryModal: React.FC<DecisionHistoryModalProps> = ({
  isOpen,
  history,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-150">
      <div className="relative w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl text-slate-100 space-y-4 max-h-[80vh] flex flex-col">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3 shrink-0">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-indigo-600/30 text-indigo-300 border border-indigo-500/40">
              <Clock className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm text-white">Jejak Keputusan Skenario</h3>
              <p className="text-[10px] text-slate-400">Audit trail pilihan tindakan yang diambil</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar space-y-3 pr-1">
          {history.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-500 italic font-mono">
              Belum ada keputusan yang dibuat dalam sesi ini.
            </div>
          ) : (
            history.map((item, idx) => (
              <div
                key={idx}
                className="p-3 rounded-2xl bg-slate-950 border border-slate-800 flex items-start gap-3 relative"
              >
                <div className="w-6 h-6 rounded-full bg-indigo-600/30 text-indigo-300 border border-indigo-500/40 text-[10px] font-bold font-mono flex items-center justify-center shrink-0 mt-0.5">
                  {idx + 1}
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider font-mono">
                      {item.slideTitle}
                    </span>
                    <span className="text-[9px] text-slate-500 font-mono">{item.timestamp}</span>
                  </div>
                  <p className="text-xs font-extrabold text-slate-100 leading-snug">
                    "{item.choiceText}"
                  </p>
                  {item.consequenceTitle && (
                    <span className="inline-block text-[10px] font-mono text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-500/30">
                      Umpan Balik: {item.consequenceTitle}
                    </span>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        <div className="pt-2 shrink-0">
          <button
            onClick={onClose}
            className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs rounded-xl transition-colors cursor-pointer"
          >
            Tutup Audit Trail
          </button>
        </div>
      </div>
    </div>
  );
};

// 3. Scenario Ending Report Overlay
interface ScenarioEndingReportProps {
  slide: Slide;
  scenarioVariables?: ScenarioVariable[];
  variableValues: Record<string, number>;
  decisionHistory: { slideTitle: string; choiceText: string; consequenceTitle?: string; timestamp: string }[];
  onRestartScenario: () => void;
  onOpenDashboard: () => void;
}

export const ScenarioEndingReport: React.FC<ScenarioEndingReportProps> = ({
  slide,
  scenarioVariables = [],
  variableValues,
  decisionHistory,
  onRestartScenario,
  onOpenDashboard,
}) => {
  return (
    <div className="absolute inset-0 z-40 bg-slate-950/90 backdrop-blur-md flex flex-col items-center justify-center p-4 sm:p-6 text-slate-100 overflow-y-auto custom-scrollbar animate-in fade-in duration-200">
      <div className="max-w-2xl w-full bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6 text-center my-auto relative overflow-hidden">
        {/* Glow Header */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-72 h-32 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 space-y-2">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-tr from-indigo-600 to-purple-600 text-white shadow-xl flex items-center justify-center text-2xl border border-indigo-400/40 animate-bounce">
            🏆
          </div>
          <span className="inline-block text-[10px] font-extrabold uppercase font-mono tracking-widest text-indigo-400 bg-indigo-950/80 px-3 py-1 rounded-full border border-indigo-500/40">
            SIMULASI AKHIR SKENARIO
          </span>
          <h2 className="text-2xl font-black text-white tracking-tight">
            {slide.endingTitle || "Evaluasi Akhir Simulasi"}
          </h2>
          <p className="text-xs text-slate-300 max-w-md mx-auto leading-relaxed">
            {slide.endingMessage || "Anda telah menyelesaikan seluruh alur skenario kasus keputusan."}
          </p>
        </div>

        {/* Live Variables Result Grid */}
        {scenarioVariables.length > 0 && (
          <div className="relative z-10 space-y-2 text-left">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">
              Nilai Variabel Akhir
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {scenarioVariables.map((v) => {
                const val = variableValues[v.name] ?? v.initialValue;
                const diff = val - v.initialValue;
                const isPos = diff >= 0;

                return (
                  <div
                    key={v.id}
                    className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 space-y-1"
                  >
                    <span className="text-[10px] font-bold text-slate-400 block truncate">
                      {v.name}
                    </span>
                    <strong className="text-lg font-black font-mono text-white block">
                      {val} {v.unit || ""}
                    </strong>
                    <span
                      className={`text-[9px] font-mono font-bold flex items-center gap-0.5 ${
                        isPos ? "text-emerald-400" : "text-rose-400"
                      }`}
                    >
                      {isPos ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                      {isPos ? `+${diff}` : diff} dari awal
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Decision Summary Stats */}
        <div className="relative z-10 p-4 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-around text-xs">
          <div>
            <span className="text-[10px] font-bold text-slate-400 block uppercase font-mono">
              Total Keputusan
            </span>
            <strong className="text-base font-extrabold text-indigo-300 font-mono">
              {decisionHistory.length} Langkah
            </strong>
          </div>
          <div className="w-px h-8 bg-slate-800" />
          <div>
            <span className="text-[10px] font-bold text-slate-400 block uppercase font-mono">
              Status Skenario
            </span>
            <strong className="text-base font-extrabold text-emerald-400 font-mono">
              Selesai 100%
            </strong>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="relative z-10 flex items-center justify-center gap-3 pt-2">
          <button
            onClick={onRestartScenario}
            className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-xs shadow-lg flex items-center gap-2 transition-all hover:scale-105 active:scale-95 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Ulangi Simulasi Skenario</span>
          </button>

          <button
            onClick={onOpenDashboard}
            className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-bold text-xs flex items-center gap-2 transition-all hover:scale-105 active:scale-95 cursor-pointer"
          >
            <Award className="w-4 h-4 text-amber-400" />
            <span>Lihat Rekap Progres</span>
          </button>
        </div>
      </div>
    </div>
  );
};
