import React from "react";
import { ValidationIssue } from "../types";
import { AlertTriangle, CheckCircle, X, ShieldAlert, Wrench } from "lucide-react";

interface ValidationPanelProps {
  isOpen: boolean;
  onClose: () => void;
  issues: ValidationIssue[];
  onSelectSlide: (slideId: string) => void;
  onSelectElement: (elementId: string) => void;
}

export const ValidationPanel: React.FC<ValidationPanelProps> = ({
  isOpen,
  onClose,
  issues,
  onSelectSlide,
  onSelectElement,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed right-6 top-20 w-96 max-h-[80vh] bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl z-50 flex flex-col overflow-hidden animate-in fade-in slide-in-from-top-4 duration-200">
      {/* Header */}
      <div className="p-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ShieldAlert className="w-5 h-5 text-amber-400" />
          <h3 className="font-bold text-sm text-slate-100">Debug & Diagnostic Panel</h3>
        </div>
        <button
          onClick={onClose}
          className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Content */}
      <div className="p-4 flex-1 overflow-y-auto space-y-3">
        {issues.length === 0 ? (
          <div className="p-6 text-center space-y-2">
            <CheckCircle className="w-10 h-10 text-emerald-400 mx-auto" />
            <h4 className="font-bold text-emerald-300 text-sm">Semua Slide Valid!</h4>
            <p className="text-xs text-slate-400">
              Tidak ditemukan masalah koordinat, navigasi, atau konfigurasi game/kuis.
            </p>
          </div>
        ) : (
          issues.map((issue) => (
            <div
              key={issue.id}
              onClick={() => {
                onSelectSlide(issue.slideId);
                if (issue.elementId) onSelectElement(issue.elementId);
              }}
              className={`p-3.5 rounded-xl border cursor-pointer transition-all hover:scale-[1.02] ${
                issue.severity === "error"
                  ? "bg-red-950/40 border-red-800/80 text-red-200 hover:bg-red-900/40"
                  : "bg-amber-950/40 border-amber-800/80 text-amber-200 hover:bg-amber-900/40"
              }`}
            >
              <div className="flex items-start gap-2.5">
                <AlertTriangle
                  className={`w-4 h-4 shrink-0 mt-0.5 ${
                    issue.severity === "error" ? "text-red-400" : "text-amber-400"
                  }`}
                />
                <div className="flex-1 space-y-1">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="truncate">{issue.slideTitle}</span>
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded uppercase font-bold ${
                        issue.severity === "error"
                          ? "bg-red-900 text-red-200"
                          : "bg-amber-900 text-amber-200"
                      }`}
                    >
                      {issue.category}
                    </span>
                  </div>
                  <p className="text-xs font-medium leading-relaxed">{issue.message}</p>
                  {issue.fixHint && (
                    <div className="flex items-center gap-1.5 text-[11px] text-slate-300 pt-1 font-mono">
                      <Wrench className="w-3 h-3 text-indigo-400 shrink-0" />
                      <span>{issue.fixHint}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Footer Info */}
      <div className="p-3 bg-slate-950 border-t border-slate-800 text-[11px] text-slate-400 text-center">
        Klik item masalah di atas untuk langsung membuka slide & elemen terkait.
      </div>
    </div>
  );
};
