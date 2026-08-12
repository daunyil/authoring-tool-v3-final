import React from "react";
import {
  Project,
  Slide,
  SlideElement,
  DraggableElement,
  DropZoneElement,
  HotspotElement,
  QuizElement,
  MemoryMatchElement,
  ScoreboardElement,
} from "../types";
import {
  X,
  Sliders,
  HelpCircle,
  MousePointerClick,
  Layers,
  Ungroup,
  Grid,
  Trophy,
} from "lucide-react";
import { TransformInspector } from "./inspector/TransformInspector";
import { HotspotInspectorSection } from "./inspector/HotspotInspectorSection";
import { DragDropInspectorSection } from "./inspector/DragDropInspectorSection";
import { QuizInspectorSection } from "./inspector/QuizInspectorSection";
import { MemoryMatchInspectorSection } from "./inspector/MemoryMatchInspectorSection";
import { ScoreboardInspectorSection } from "./inspector/ScoreboardInspectorSection";
import { BranchingDecisionInspectorSection } from "./inspector/BranchingDecisionInspectorSection";
import { GitFork } from "lucide-react";

interface PropertyInspectorProps {
  selectedElement: SlideElement | null;
  slides: Slide[];
  activeSlide: Slide;
  project?: Project;
  uiTheme?: "dark" | "light";
  onUpdateElement: (updatedElement: SlideElement) => void;
  onUpdateSlide?: (updatedSlide: Slide) => void;
  onBatchUpdateElements?: (updatedElements: SlideElement[]) => void;
  onDeleteElement: (elementId: string) => void;
  onDuplicateElement: (element: SlideElement) => void;
  onDuplicateElementToAllSlides?: (element: SlideElement) => void;
  onAddDragDropPair?: () => void;
  onOpenBatchPairModal?: () => void;
  onOpenBatchQuizModal?: () => void;
  onUngroupElement?: (groupId: string) => void;
  onAlignElement?: (align: "left" | "center" | "right" | "top" | "middle" | "bottom") => void;
  onLayerElement?: (action: "bringToFront" | "bringForward" | "sendBackward" | "sendToBack") => void;
  onClose: () => void;
}

export const PropertyInspector: React.FC<PropertyInspectorProps> = ({
  selectedElement,
  slides,
  activeSlide,
  project,
  uiTheme = "dark",
  onUpdateElement,
  onUpdateSlide,
  onBatchUpdateElements,
  onDeleteElement,
  onDuplicateElement,
  onDuplicateElementToAllSlides,
  onAddDragDropPair,
  onOpenBatchPairModal,
  onOpenBatchQuizModal,
  onUngroupElement,
  onAlignElement,
  onLayerElement,
  onClose,
}) => {
  const isLight = uiTheme === "light";

  // If no element selected, render Slide Settings Inspector
  if (!selectedElement) {
    const hotspotsInSlide = activeSlide.elements.filter((e) => e.type === "hotspot");

    return (
      <aside className={`w-80 shrink-0 min-w-0 max-w-full flex flex-col h-full max-h-full z-20 shadow-2xl overflow-hidden animate-in slide-in-from-right-4 duration-200 transition-colors duration-200 ${
        isLight ? "bg-slate-50/95 border-l border-slate-200/90 text-slate-800" : "bg-slate-900 border-l border-slate-800 text-slate-100"
      }`}>
        {/* Header */}
        <div className={`p-4 flex items-center justify-between shrink-0 border-b ${
          isLight ? "bg-slate-100 border-slate-200 text-slate-800" : "bg-slate-850 border-slate-800 text-slate-200"
        }`}>
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-sky-500" />
            <h3 className={`font-bold text-xs uppercase tracking-wider ${isLight ? "text-slate-800" : "text-slate-200"}`}>
              Pengaturan Slide
            </h3>
          </div>
          <button
            onClick={onClose}
            className={`p-1 rounded-lg transition-colors cursor-pointer ${
              isLight ? "hover:bg-slate-200 text-slate-500 hover:text-slate-800" : "hover:bg-slate-800 text-slate-400 hover:text-white"
            }`}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Slide Inspector Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-5 text-xs text-slate-300 scrollbar-thin">
          <div className="p-3 bg-slate-800/80 rounded-xl border border-slate-700/80 space-y-2">
            <label className="block text-[11px] font-bold text-slate-400">
              Judul Slide #{activeSlide.order + 1 || 1}
            </label>
            <input
              type="text"
              value={activeSlide.title || ""}
              onChange={(e) =>
                onUpdateSlide?.({
                  ...activeSlide,
                  title: e.target.value,
                })
              }
              placeholder="Judul slide..."
              className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-white font-medium focus:border-indigo-500 focus:outline-none"
            />
          </div>

          {/* Gated Navigation Toggle */}
          <div className="p-3.5 bg-slate-800/80 rounded-xl border border-indigo-500/30 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <label className="text-xs font-bold text-indigo-300 block mb-0.5">
                  🔒 Gated Navigation
                </label>
                <p className="text-[10px] text-slate-400 leading-snug">
                  Kunci tombol lanjut ke slide berikutnya sampai seluruh hotspot di slide ini dikunjungi.
                </p>
              </div>
              <input
                type="checkbox"
                checked={!!activeSlide.requireAllHotspotsVisited}
                onChange={(e) =>
                  onUpdateSlide?.({
                    ...activeSlide,
                    requireAllHotspotsVisited: e.target.checked,
                  })
                }
                className="w-4 h-4 accent-indigo-500 rounded cursor-pointer mt-0.5 shrink-0"
              />
            </div>

            <div className="p-2 bg-indigo-900/40 rounded-lg border border-indigo-500/20 text-[10px] text-indigo-200">
              Jumlah Hotspot di Slide Ini:{" "}
              <strong className="text-sky-300">{hotspotsInSlide.length} titik</strong>
              {hotspotsInSlide.length === 0 && (
                <span className="block text-amber-300 mt-1">
                  ⚠️ Tambahkan minimal 1 hotspot di slide ini agar penguncian efektif.
                </span>
              )}
            </div>
          </div>

          {/* Preset Template Kunci Sertifikat (Completion Gate) */}
          <div className="p-3.5 bg-slate-800/80 rounded-xl border border-emerald-500/30 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <label className="text-xs font-bold text-emerald-300 block mb-0.5">
                  🎓 Slide Sertifikat / Completion Gate
                </label>
                <p className="text-[10px] text-slate-400 leading-snug">
                  Kunci slide ini dan berikan proteksi sampai pengguna menyelesaikan 100% seluruh hotspot & slide di materi.
                </p>
              </div>
              <input
                type="checkbox"
                checked={!!activeSlide.isCertificateGate}
                onChange={(e) =>
                  onUpdateSlide?.({
                    ...activeSlide,
                    isCertificateGate: e.target.checked,
                  })
                }
                className="w-4 h-4 accent-emerald-500 rounded cursor-pointer mt-0.5 shrink-0"
              />
            </div>

            {activeSlide.isCertificateGate && (
              <div className="p-2 bg-emerald-950/40 rounded-lg border border-emerald-500/20 text-[10px] text-emerald-200 animate-in fade-in duration-150">
                ✨ Slide ini ditandai sebagai Halaman Kelulusan. Slide baru terbuka saat seluruh materi tuntas 100%.
              </div>
            )}
          </div>
        </div>
      </aside>
    );
  }


  // Draggable items in active slide
  const draggablesInSlide = activeSlide.elements.filter(
    (e): e is DraggableElement => e.type === "draggable"
  );

  // Drop zones in active slide
  const dropZonesInSlide = activeSlide.elements.filter(
    (e): e is DropZoneElement => e.type === "dropZone"
  );

  return (
    <aside className={`w-80 shrink-0 min-w-0 max-w-full flex flex-col h-full max-h-full z-20 shadow-2xl overflow-hidden animate-in slide-in-from-right-4 duration-200 transition-colors duration-200 ${
      isLight ? "bg-slate-50/95 border-l border-slate-200/90 text-slate-800" : "bg-slate-900 border-l border-slate-800 text-slate-100"
    }`}>
      {/* Header */}
      <div className={`p-4 flex items-center justify-between shrink-0 border-b ${
        isLight ? "bg-slate-100 border-slate-200 text-slate-800" : "bg-slate-850 border-slate-800 text-slate-200"
      }`}>
        <div className="flex items-center gap-2">
          <Sliders className="w-4 h-4 text-indigo-500" />
          <h3 className={`font-bold text-xs uppercase tracking-wider ${isLight ? "text-slate-800" : "text-slate-200"}`}>
            Inspector Properti
          </h3>
        </div>
        <button
          onClick={onClose}
          className={`p-1 rounded-lg transition-colors cursor-pointer ${
            isLight ? "hover:bg-slate-200 text-slate-500 hover:text-slate-800" : "hover:bg-slate-800 text-slate-400 hover:text-white"
          }`}
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Body Content */}
      <div className={`flex-1 overflow-y-auto overflow-x-hidden p-4 space-y-5 text-xs scrollbar-thin ${
        isLight ? "text-slate-700" : "text-slate-300"
      }`}>
        {/* Element Type Badge */}
        <div className={`flex items-center justify-between p-3 rounded-xl border ${
          isLight ? "bg-white border-slate-200 shadow-xs" : "bg-slate-800/80 border-slate-700/80"
        }`}>
          <div className="flex items-center gap-2">
            {selectedElement.type === "hotspot" && (
              <MousePointerClick className="w-4 h-4 text-sky-500" />
            )}
            {selectedElement.type === "dropZone" && (
              <Layers className="w-4 h-4 text-amber-500" />
            )}
            {selectedElement.type === "draggable" && (
              <Layers className="w-4 h-4 text-emerald-500" />
            )}
            {selectedElement.type === "quiz" && (
              <HelpCircle className="w-4 h-4 text-purple-500" />
            )}
            {selectedElement.type === "memoryMatch" && (
              <Grid className="w-4 h-4 text-amber-500" />
            )}
            {selectedElement.type === "scoreboard" && (
              <Trophy className="w-4 h-4 text-emerald-500" />
            )}
            {selectedElement.type === "branchingDecision" && (
              <GitFork className="w-4 h-4 text-indigo-500" />
            )}
            <span className={`font-bold capitalize ${isLight ? "text-slate-900" : "text-white"}`}>
              {selectedElement.type === "hotspot"
                ? "Hotspot Navigasi"
                : selectedElement.type === "dropZone"
                ? "Drop Zone Target"
                : selectedElement.type === "draggable"
                ? "Draggable Item"
                : selectedElement.type === "quiz"
                ? "Modul Kuis"
                : selectedElement.type === "memoryMatch"
                ? "Game Memori Kartu"
                : selectedElement.type === "scoreboard"
                ? "Scoreboard Evaluasi"
                : "Simulasi Keputusan (Branching)"}
            </span>
          </div>
          <span className={`text-[10px] font-mono px-2 py-0.5 rounded border ${
            isLight ? "text-slate-600 bg-slate-100 border-slate-200" : "text-slate-500 bg-slate-900 border-slate-800"
          }`}>
            ID: {selectedElement.id.slice(0, 8)}
          </span>
        </div>

        {/* Group Info Badge if element belongs to a group */}
        {selectedElement.groupId && (
          <div className={`border rounded-xl p-3 flex items-center justify-between ${
            isLight ? "bg-indigo-50 border-indigo-200" : "bg-indigo-950/70 border-indigo-500/40"
          }`}>
            <div className={`flex items-center gap-2 text-xs font-semibold ${
              isLight ? "text-indigo-900" : "text-indigo-300"
            }`}>
              <Layers className="w-4 h-4 text-indigo-500" />
              <span>Elemen dalam Grup</span>
            </div>
            {onUngroupElement && (
              <button
                onClick={() => onUngroupElement(selectedElement.groupId!)}
                className="px-2.5 py-1 bg-amber-600 hover:bg-amber-500 text-white rounded-lg text-[11px] font-bold flex items-center gap-1 transition-all shadow-sm cursor-pointer"
                title="Bongkar elemen dari grup"
              >
                <Ungroup className="w-3.5 h-3.5" /> Ungroup
              </button>
            )}
          </div>
        )}

        {/* Modular Section Rendering */}
        {selectedElement.type === "hotspot" && (
          <HotspotInspectorSection
            element={selectedElement as HotspotElement}
            slides={slides}
            isLight={isLight}
            onUpdateElement={onUpdateElement}
            onDuplicateElementToAllSlides={onDuplicateElementToAllSlides}
          />
        )}

        {(selectedElement.type === "dropZone" || selectedElement.type === "draggable") && (
          <DragDropInspectorSection
            element={selectedElement as DropZoneElement | DraggableElement}
            draggablesInSlide={draggablesInSlide}
            dropZonesInSlide={dropZonesInSlide}
            isLight={isLight}
            onUpdateElement={onUpdateElement}
            onBatchUpdateElements={onBatchUpdateElements}
            onAddDragDropPair={onAddDragDropPair}
            onOpenBatchPairModal={onOpenBatchPairModal}
          />
        )}

        {selectedElement.type === "quiz" && (
          <QuizInspectorSection
            element={selectedElement as QuizElement}
            isLight={isLight}
            onUpdateElement={onUpdateElement}
            onOpenBatchQuizModal={onOpenBatchQuizModal}
          />
        )}

        {selectedElement.type === "memoryMatch" && (
          <MemoryMatchInspectorSection
            element={selectedElement as MemoryMatchElement}
            isLight={isLight}
            onUpdateElement={onUpdateElement}
          />
        )}

        {selectedElement.type === "scoreboard" && (
          <ScoreboardInspectorSection
            element={selectedElement as ScoreboardElement}
            isLight={isLight}
            onUpdateElement={onUpdateElement}
          />
        )}

        {selectedElement.type === "branchingDecision" && (
          <BranchingDecisionInspectorSection
            element={selectedElement as any}
            slides={slides}
            scenarioVariables={project?.scenarioVariables || []}
            isLight={isLight}
            onUpdateElement={onUpdateElement}
          />
        )}

        {/* Common Transform & Actions Inspector Section */}
        <TransformInspector
          selectedElement={selectedElement}
          isLight={isLight}
          onUpdateElement={onUpdateElement}
          onDeleteElement={onDeleteElement}
          onDuplicateElement={onDuplicateElement}
          onAlignElement={onAlignElement}
          onLayerElement={onLayerElement}
        />
      </div>
    </aside>
  );
};
