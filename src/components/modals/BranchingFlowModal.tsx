import React, { useState } from "react";
import { Project, Slide, BranchingDecisionElement, HotspotElement, ScenarioVariable } from "../../types";
import {
  GitFork,
  X,
  Layers,
  ArrowRight,
  Plus,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  Play,
  Settings,
  Sparkles,
  Sliders,
  TrendingUp,
  Award,
  Maximize2,
  ExternalLink,
} from "lucide-react";

interface BranchingFlowModalProps {
  isOpen: boolean;
  project: Project;
  activeSlideId: string;
  onClose: () => void;
  onSelectSlide: (slideId: string) => void;
  onUpdateProject: (updatedProject: Project) => void;
  onAddBranchingElementToSlide: (slideId: string, targetSlideId?: string) => void;
}

export const BranchingFlowModal: React.FC<BranchingFlowModalProps> = ({
  isOpen,
  project,
  activeSlideId,
  onClose,
  onSelectSlide,
  onUpdateProject,
  onAddBranchingElementToSlide,
}) => {
  const [selectedNodeId, setSelectedNodeId] = useState<string>(activeSlideId);
  const [newVarName, setNewVarName] = useState<string>("");
  const [newVarInitial, setNewVarInitial] = useState<number>(100);

  if (!isOpen) return null;

  const slides = project.slides || [];
  const activeNode = slides.find((s) => s.id === selectedNodeId) || slides[0];

  // Helper to collect all outgoing connections for a slide
  const getSlideConnections = (slide: Slide) => {
    const connections: { label: string; targetSlideId: string; type: string }[] = [];

    slide.elements.forEach((el) => {
      if (el.type === "branchingDecision") {
        el.options?.forEach((opt, idx) => {
          if (opt.targetSlideId) {
            connections.push({
              label: opt.text || `Opsi ${String.fromCharCode(65 + idx)}`,
              targetSlideId: opt.targetSlideId,
              type: "Kartu Keputusan",
            });
          }
        });
      } else if (el.type === "hotspot" && el.action?.targetSlideId) {
        connections.push({
          label: el.label || el.buttonText || "Hotspot Navigasi",
          targetSlideId: el.action.targetSlideId,
          type: "Hotspot Direct",
        });
      }
    });

    return connections;
  };

  const handleToggleEndingSlide = (slideId: string) => {
    const updatedSlides = slides.map((s) => {
      if (s.id === slideId) {
        return { ...s, isScenarioEnding: !s.isScenarioEnding };
      }
      return s;
    });
    onUpdateProject({ ...project, slides: updatedSlides });
  };

  const handleAddScenarioVariable = () => {
    if (!newVarName.trim()) return;
    const currentVars = project.scenarioVariables || [];
    const newVar: ScenarioVariable = {
      id: "var_" + Date.now().toString(36),
      name: newVarName.trim(),
      initialValue: Number(newVarInitial) || 100,
      icon: "star",
    };
    onUpdateProject({ ...project, scenarioVariables: [...currentVars, newVar] });
    setNewVarName("");
  };

  const handleRemoveScenarioVariable = (varId: string) => {
    const currentVars = project.scenarioVariables || [];
    onUpdateProject({
      ...project,
      scenarioVariables: currentVars.filter((v) => v.id !== varId),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200 select-none">
      <div className="relative w-full max-w-6xl h-[90vh] bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl flex flex-col overflow-hidden text-slate-100">
        {/* Header */}
        <div className="p-4 bg-slate-850 border-b border-slate-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-600 text-white shadow-md">
              <GitFork className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-extrabold text-white tracking-wide">
                  Peta Cabang Skenario Simulasi
                </h2>
                <span className="bg-indigo-500/20 text-indigo-300 text-[10px] font-mono px-2 py-0.5 rounded border border-indigo-500/30">
                  BRANCHING MAP
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Visualisasikan alur keputusan Choose-Your-Own-Adventure & koneksi antarslide.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body Split Layout */}
        <div className="flex-1 flex flex-col md:flex-row min-h-0 overflow-hidden">
          {/* Left Canvas: Node Network / Slide Cards Graph */}
          <div className="flex-1 p-4 bg-slate-950/60 overflow-y-auto custom-scrollbar space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-indigo-400" />
                <span>Simpul Slide Skenario ({slides.length})</span>
              </span>
              <span className="text-[11px] text-indigo-300 bg-indigo-950/60 border border-indigo-500/30 px-2 py-0.5 rounded font-mono">
                Klik kartu slide untuk inspeksi cabang
              </span>
            </div>

            {/* Grid of Slide Nodes */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {slides.map((s, idx) => {
                const connections = getSlideConnections(s);
                const isSelected = s.id === selectedNodeId;
                const isFirst = idx === 0;

                return (
                  <div
                    key={s.id}
                    onClick={() => setSelectedNodeId(s.id)}
                    className={`p-3.5 rounded-xl border transition-all cursor-pointer relative flex flex-col justify-between gap-3 ${
                      isSelected
                        ? "bg-slate-850 border-indigo-500 ring-2 ring-indigo-500/30 shadow-lg shadow-indigo-950/50"
                        : "bg-slate-900/90 border-slate-800 hover:border-slate-700 hover:bg-slate-850"
                    }`}
                  >
                    {/* Node Top Header */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="w-6 h-6 rounded-lg bg-slate-800 text-slate-300 border border-slate-700 font-mono text-xs font-bold flex items-center justify-center shrink-0">
                          {idx + 1}
                        </span>
                        <div className="min-w-0">
                          <h4 className="text-xs font-extrabold text-slate-100 truncate">
                            {s.title || `Slide ${idx + 1}`}
                          </h4>
                          <span className="text-[10px] text-slate-400 font-mono">
                            {s.elements.length} Elemen
                          </span>
                        </div>
                      </div>

                      {/* Badges */}
                      <div className="flex flex-col items-end gap-1">
                        {isFirst && (
                          <span className="text-[9px] font-extrabold uppercase bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 px-1.5 py-0.5 rounded">
                            START
                          </span>
                        )}
                        {s.isScenarioEnding && (
                          <span className="text-[9px] font-extrabold uppercase bg-amber-500/20 text-amber-300 border border-amber-500/40 px-1.5 py-0.5 rounded">
                            ENDING
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Thumbnail Preview Box */}
                    <div className="w-full h-24 rounded-lg bg-slate-950 border border-slate-800 overflow-hidden relative group">
                      {s.background?.src ? (
                        <img
                          src={s.background.src}
                          alt={s.title}
                          className="w-full h-full object-cover opacity-80"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-slate-600 text-xs font-mono">
                          Tanpa Gambar
                        </div>
                      )}

                      {/* Connection Count Overlay */}
                      <div className="absolute bottom-1.5 right-1.5 bg-slate-900/90 backdrop-blur-xs px-2 py-0.5 rounded border border-slate-700/80 text-[10px] font-mono text-indigo-300 font-bold flex items-center gap-1">
                        <GitFork className="w-3 h-3 text-indigo-400" />
                        <span>{connections.length} Cabang</span>
                      </div>
                    </div>

                    {/* Connection Badges Summary */}
                    <div className="space-y-1">
                      {connections.length === 0 ? (
                        <span className="text-[10px] text-slate-500 italic block">
                          {s.isScenarioEnding
                            ? "🏁 Akhir Simulasi (Ending)"
                            : "⚠️ Belum ada cabang keluar"}
                        </span>
                      ) : (
                        connections.slice(0, 2).map((conn, cIdx) => {
                          const targetSlide = slides.find((ts) => ts.id === conn.targetSlideId);
                          return (
                            <div
                              key={cIdx}
                              className="text-[10px] font-mono text-slate-300 bg-slate-950 px-2 py-1 rounded border border-slate-800 flex items-center justify-between gap-1"
                            >
                              <span className="truncate max-w-[110px]">{conn.label}</span>
                              <div className="flex items-center gap-1 text-indigo-400 font-bold shrink-0">
                                <ArrowRight className="w-3 h-3" />
                                <span>{targetSlide?.title || "Slide ?"}</span>
                              </div>
                            </div>
                          );
                        })
                      )}
                      {connections.length > 2 && (
                        <span className="text-[9px] text-slate-400 font-mono block text-right">
                          +{connections.length - 2} cabang lainnya
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Sidebar: Active Node Inspector & Variable Manager */}
          <div className="w-full md:w-80 bg-slate-900 border-t md:border-t-0 md:border-l border-slate-800 p-4 flex flex-col justify-between overflow-y-auto custom-scrollbar space-y-4 shrink-0">
            {/* Active Slide Details & Actions */}
            <div className="space-y-4">
              <div className="border-b border-slate-800 pb-3">
                <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-400 font-mono">
                  Inspeksi Simpul Terpilih
                </span>
                <h3 className="text-sm font-extrabold text-slate-100 mt-0.5">
                  {activeNode.title || "Slide Terpilih"}
                </h3>
              </div>

              {/* Quick Actions for Selected Slide */}
              <div className="space-y-2">
                <button
                  onClick={() => {
                    onSelectSlide(activeNode.id);
                    onClose();
                  }}
                  className="w-full py-2 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Buka Slide Ini di Editor</span>
                </button>

                <button
                  onClick={() => onAddBranchingElementToSlide(activeNode.id)}
                  className="w-full py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-bold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5 text-indigo-400" />
                  <span>+ Tambah Widget Keputusan</span>
                </button>

                <button
                  onClick={() => handleToggleEndingSlide(activeNode.id)}
                  className={`w-full py-2 px-3 rounded-xl border font-bold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                    activeNode.isScenarioEnding
                      ? "bg-amber-950/80 border-amber-500/60 text-amber-200 hover:bg-amber-900/80"
                      : "bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200"
                  }`}
                >
                  <Award className="w-3.5 h-3.5 text-amber-400" />
                  <span>
                    {activeNode.isScenarioEnding
                      ? "✓ Ditanadai Akhir Simulasi (Ending)"
                      : "Tandai Sebagai Slide Ending"}
                  </span>
                </button>
              </div>

              <hr className="border-slate-800" />

              {/* Scenario Variables Manager */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                    <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Variabel Skor Skenario</span>
                  </span>
                </div>

                <div className="space-y-2">
                  {(project.scenarioVariables || []).length === 0 ? (
                    <p className="text-[11px] text-slate-500 italic">
                      Belum ada variabel skor khusus (misal: Skor Etika, Kondisi Pasien, Anggaran).
                    </p>
                  ) : (
                    (project.scenarioVariables || []).map((v) => (
                      <div
                        key={v.id}
                        className="p-2 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-between text-xs"
                      >
                        <div>
                          <span className="font-bold text-slate-200">{v.name}</span>
                          <span className="text-[10px] text-slate-400 font-mono ml-2">
                            Awal: {v.initialValue}
                          </span>
                        </div>
                        <button
                          onClick={() => handleRemoveScenarioVariable(v.id)}
                          className="text-slate-500 hover:text-rose-400 p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))
                  )}
                </div>

                {/* Add New Variable Input */}
                <div className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2">
                  <span className="text-[10px] font-bold text-slate-400 block">
                    Tambah Variable Skor Baru
                  </span>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={newVarName}
                      onChange={(e) => setNewVarName(e.target.value)}
                      placeholder="e.g. Kondisi Pasien"
                      className="flex-1 px-2.5 py-1 bg-slate-900 border border-slate-800 rounded text-slate-100 text-xs font-semibold focus:outline-none focus:border-indigo-500"
                    />
                    <input
                      type="number"
                      value={newVarInitial}
                      onChange={(e) => setNewVarInitial(parseInt(e.target.value) || 0)}
                      className="w-16 px-2 py-1 bg-slate-900 border border-slate-800 rounded text-slate-100 text-xs font-mono font-bold text-center"
                    />
                    <button
                      onClick={handleAddScenarioVariable}
                      className="p-1.5 rounded bg-indigo-600 hover:bg-indigo-500 text-white cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer Summary */}
            <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 text-[11px] text-slate-400 space-y-1">
              <span className="font-bold text-indigo-300 block">💡 Tips Simulasi:</span>
              <p className="leading-snug">
                Gunakan target slide pada setiap opsi pilihan untuk membentuk percabangan alur
                cerita tanpa batas.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
