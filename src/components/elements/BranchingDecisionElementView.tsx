import React from "react";
import { BranchingDecisionElement, DecisionOption, ScenarioVariable, EditorMode, SlideElement } from "../../types";
import { GitFork, ArrowRight, TrendingUp, TrendingDown, Move } from "lucide-react";
import { ElementResizeHandles } from "./ElementResizeHandles";

interface BranchingDecisionElementViewProps {
  element: BranchingDecisionElement;
  mode: EditorMode;
  isSelected: boolean;
  selectedCount: number;
  scenarioVariables?: ScenarioVariable[];
  currentVariableValues?: Record<string, number>;
  onSelectOption?: (option: DecisionOption) => void;
  onUpdateElementTransform?: (id: string, newTransform: any) => void;
  onPointerDown?: (e: React.PointerEvent, element: SlideElement, x: number, y: number) => void;
  onEditElement?: (element: SlideElement) => void;
  onDeleteElement?: (elementId: string) => void;
}

export const BranchingDecisionElementView: React.FC<BranchingDecisionElementViewProps> = ({
  element,
  mode,
  isSelected,
  selectedCount,
  currentVariableValues = {},
  onSelectOption,
  onUpdateElementTransform,
  onPointerDown,
  onEditElement,
  onDeleteElement,
}) => {
  const isPlayMode = mode === "play";
  const options = element.options || [];
  const cardTheme = element.cardTheme || "glassDark";
  const isCardsGrid = element.optionLayout === "cardsGrid";
  const imageStyle = element.imageStyle || "topFit";
  const imageFit = element.imageFit || "contain";
  const optFitClass = imageFit === "cover" ? "object-cover" : "object-contain p-1";

  // Theme styling mapping
  const getThemeClasses = () => {
    switch (cardTheme) {
      case "modernLight":
        return "bg-white/95 text-slate-800 border-slate-200/90 shadow-xl backdrop-blur-md";
      case "medicalBlue":
        return "bg-slate-900/95 text-sky-100 border-sky-500/40 shadow-2xl backdrop-blur-md ring-1 ring-sky-500/20";
      case "amberWarning":
        return "bg-amber-950/90 text-amber-100 border-amber-500/40 shadow-2xl backdrop-blur-md ring-1 ring-amber-500/20";
      case "emeraldSuccess":
        return "bg-emerald-950/90 text-emerald-100 border-emerald-500/40 shadow-2xl backdrop-blur-md ring-1 ring-emerald-500/20";
      case "glassDark":
      default:
        return "bg-slate-900/90 text-slate-100 border-slate-700/80 shadow-2xl backdrop-blur-md ring-1 ring-white/10";
    }
  };

  const getBadgeStyle = (type?: "positive" | "warning" | "danger" | "info") => {
    switch (type) {
      case "positive":
        return "bg-emerald-500/20 text-emerald-300 border-emerald-500/40";
      case "danger":
        return "bg-rose-500/20 text-rose-300 border-rose-500/40";
      case "warning":
        return "bg-amber-500/20 text-amber-300 border-amber-500/40";
      case "info":
      default:
        return "bg-indigo-500/20 text-indigo-300 border-indigo-500/40";
    }
  };

  const { x, y, width, height, rotation, zIndex } = element.transform;

  return (
    <div
      id={`element-${element.id}`}
      style={{
        position: "absolute",
        left: `${x}px`,
        top: `${y}px`,
        width: `${width}px`,
        height: `${height}px`,
        transform: rotation ? `rotate(${rotation}deg)` : undefined,
        zIndex: zIndex || 10,
      }}
      onPointerDown={(e) => {
        if (!isPlayMode && onPointerDown) {
          onPointerDown(e, element, x, y);
        }
      }}
      className={`group/decision ${!isPlayMode ? "cursor-move" : ""}`}
    >
      <div
        style={{
          borderRadius: element.borderRadius !== undefined ? `${element.borderRadius}px` : undefined,
          ...(element.backgroundColor ? { backgroundColor: element.backgroundColor, backgroundImage: "none" } : {}),
          ...(element.textColor ? { color: element.textColor } : {}),
          ...(element.borderColor ? { borderColor: element.borderColor } : {}),
        }}
        className={`w-full h-full p-4 md:p-5 rounded-2xl border flex flex-col justify-between select-none relative overflow-hidden transition-all duration-200 ${getThemeClasses()} ${
          !isPlayMode && isSelected ? "ring-2 ring-indigo-500 shadow-indigo-500/30" : ""
        }`}
      >
        {/* Background Accent Shimmer */}
        <div className="absolute -right-12 -top-12 w-36 h-36 bg-gradient-to-br from-indigo-500/20 via-purple-500/10 to-transparent rounded-full blur-2xl pointer-events-none" />

        {/* Header Info */}
        <div className="relative z-10 mb-2 shrink-0">
          <div className="flex items-center justify-between gap-2 mb-1">
            <div className="flex items-center gap-1.5">
              <div className="p-1 rounded-lg bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 shrink-0">
                <GitFork className="w-3.5 h-3.5" />
              </div>
              <span className="text-[9px] font-bold uppercase tracking-wider font-mono text-indigo-400 bg-indigo-950/60 px-2 py-0.5 rounded border border-indigo-500/30">
                Keputusan Skenario
              </span>
            </div>

            {!isPlayMode && (
              <div className="p-1 rounded bg-slate-800/80 text-slate-400 border border-slate-700 flex items-center gap-1 text-[10px] font-mono">
                <Move className="w-3 h-3 text-indigo-400" />
                <span>Drag</span>
              </div>
            )}
          </div>

          {(mode === "edit" || element.showTitle !== false) && (
            <h3 className="text-sm md:text-base font-extrabold tracking-tight leading-snug">
              {element.title || "Pilih Keputusan / Tindakan"}
            </h3>
          )}
          {element.description && (
            <p className="text-xs opacity-80 mt-0.5 line-clamp-2 leading-relaxed">
              {element.description}
            </p>
          )}
        </div>

        {/* Options Stack or Cards Grid */}
        <div
          className={`relative z-10 flex-1 my-1 overflow-y-auto custom-scrollbar pr-0.5 ${
            isCardsGrid
              ? "grid grid-cols-1 sm:grid-cols-2 gap-2.5 content-start"
              : "flex flex-col justify-center gap-2"
          }`}
        >
          {options.length === 0 ? (
            <div className="p-4 rounded-xl border border-dashed border-slate-700/80 text-center opacity-60 text-xs font-mono col-span-full">
              Belum ada opsi keputusan. Tambahkan opsi di Inspector.
            </div>
          ) : (
            options.map((opt, idx) => {
              const hasVarChanges = opt.variableChanges && opt.variableChanges.length > 0;

              if (isCardsGrid) {
                const isFullCover = imageStyle === "fullCover";
                const isLargeBanner = imageStyle === "largeBanner";

                return (
                  <button
                    key={opt.id || idx}
                    onClick={(e) => {
                      if (isPlayMode) {
                        e.stopPropagation();
                        if (onSelectOption) onSelectOption(opt);
                      }
                    }}
                    disabled={!isPlayMode}
                    className={`rounded-xl border text-left transition-all duration-200 flex flex-col justify-between group relative overflow-hidden ${
                      isFullCover && opt.imageUrl ? "min-h-[150px] sm:min-h-[180px]" : ""
                    } ${
                      isPlayMode
                        ? "hover:scale-[1.02] active:scale-[0.98] hover:border-indigo-400/80 hover:shadow-xl cursor-pointer bg-black/25 border-white/10"
                        : "bg-black/15 border-white/10 opacity-90 cursor-default"
                    }`}
                  >
                    {/* Full Cover Card Background Mode */}
                    {opt.imageUrl && isFullCover && (
                      <div className="absolute inset-0 z-0 overflow-hidden bg-slate-950">
                        <img
                          src={opt.imageUrl}
                          alt={opt.text}
                          className={`w-full h-full ${optFitClass} group-hover:scale-105 transition-transform duration-300`}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/80 to-slate-950/30" />
                      </div>
                    )}

                    {/* Banner Image Mode (TopFit, LargeBanner, or Standard Header) */}
                    {opt.imageUrl && !isFullCover && (
                      <div
                        className={`w-full relative overflow-hidden bg-slate-950/80 border-b border-white/10 shrink-0 flex items-center justify-center ${
                          imageStyle === "topFit"
                            ? "min-h-[120px] max-h-[220px] p-1.5"
                            : isLargeBanner
                            ? "h-36 sm:h-44"
                            : "h-24 sm:h-28"
                        }`}
                      >
                        <img
                          src={opt.imageUrl}
                          alt={opt.text}
                          className={`w-full ${
                            imageStyle === "topFit"
                              ? "h-auto max-h-[210px] object-contain"
                              : `h-full ${optFitClass}`
                          } group-hover:scale-105 transition-transform duration-300`}
                        />
                        <div className="absolute top-2 left-2 w-6 h-6 rounded-md bg-indigo-600/90 text-white border border-indigo-400 flex items-center justify-center text-xs font-bold font-mono shadow-md z-10">
                          {String.fromCharCode(65 + idx)}
                        </div>
                        {opt.badgeText && (
                          <div className="absolute top-2 right-2 z-10">
                            <span
                              className={`text-[8px] font-extrabold uppercase px-1.5 py-0.5 rounded border shadow-sm ${getBadgeStyle(
                                opt.consequenceType
                              )}`}
                            >
                              {opt.badgeText}
                            </span>
                          </div>
                        )}
                      </div>
                    )}

                    <div className="p-2.5 md:p-3 flex-1 flex flex-col justify-between gap-2 min-w-0 relative z-10">
                      <div>
                        {(!opt.imageUrl || isFullCover) && (
                          <div className="flex items-center justify-between gap-2 mb-1.5">
                            <div className="w-5 h-5 rounded-md bg-indigo-600/90 text-white border border-indigo-400 flex items-center justify-center text-[10px] font-bold font-mono shadow-sm">
                              {String.fromCharCode(65 + idx)}
                            </div>
                            {opt.badgeText && (
                              <span
                                className={`text-[8px] font-extrabold uppercase px-1.5 py-0.5 rounded border shadow-sm ${getBadgeStyle(
                                  opt.consequenceType
                                )}`}
                              >
                                {opt.badgeText}
                              </span>
                            )}
                          </div>
                        )}

                        <span className="text-xs font-bold leading-tight block text-white group-hover:text-indigo-200 transition-colors drop-shadow-sm">
                          {opt.text || `Pilihan ${idx + 1}`}
                        </span>

                        {hasVarChanges && (
                          <div className="flex items-center gap-1.5 flex-wrap mt-1">
                            {opt.variableChanges?.map((vc, vIdx) => {
                              const isPos = vc.delta > 0;
                              return (
                                <span
                                  key={vIdx}
                                  className={`text-[9px] font-mono font-bold flex items-center gap-0.5 px-1 py-0.2 rounded bg-black/40 border border-white/10 ${
                                    isPos ? "text-emerald-400" : "text-rose-400"
                                  }`}
                                >
                                  {isPos ? <TrendingUp className="w-2.5 h-2.5" /> : <TrendingDown className="w-2.5 h-2.5" />}
                                  {vc.variableName}: {isPos ? `+${vc.delta}` : vc.delta}
                                </span>
                              );
                            })}
                          </div>
                        )}
                      </div>

                      <div className="pt-2 border-t border-white/10 flex items-center justify-between text-[10px] font-bold text-indigo-300 group-hover:text-white">
                        <span>Pilih Langkah</span>
                        <div className="p-1 rounded-md bg-white/10 border border-white/20 group-hover:bg-indigo-600 group-hover:border-indigo-500 group-hover:text-white transition-all shadow-sm">
                          <ArrowRight className="w-3.5 h-3.5" />
                        </div>
                      </div>
                    </div>
                  </button>
                );
              }

              return (
                <button
                  key={opt.id || idx}
                  onClick={(e) => {
                    if (isPlayMode) {
                      e.stopPropagation();
                      if (onSelectOption) onSelectOption(opt);
                    }
                  }}
                  disabled={!isPlayMode}
                  className={`w-full p-2.5 md:p-3 rounded-xl border text-left transition-all duration-200 flex items-center justify-between gap-3 group relative overflow-hidden ${
                    isPlayMode
                      ? "hover:scale-[1.01] active:scale-[0.99] hover:bg-white/10 hover:border-indigo-400/80 hover:shadow-lg cursor-pointer bg-black/20 border-white/10"
                      : "bg-black/10 border-white/10 opacity-90 cursor-default"
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    <div className="w-5 h-5 rounded-md bg-indigo-600/30 text-indigo-300 border border-indigo-500/40 flex items-center justify-center text-[10px] font-bold font-mono shrink-0 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                      {String.fromCharCode(65 + idx)}
                    </div>

                    {/* Option Image Thumbnail if exists */}
                    {opt.imageUrl && (
                      <div className="w-16 h-16 sm:w-20 sm:h-16 rounded-lg overflow-hidden border border-white/15 bg-black/40 shrink-0 relative">
                        <img src={opt.imageUrl} alt={opt.text} className={`w-full h-full ${optFitClass}`} />
                      </div>
                    )}

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-xs font-bold leading-tight group-hover:text-indigo-200 transition-colors">
                          {opt.text || `Pilihan ${idx + 1}`}
                        </span>
                        {opt.badgeText && (
                          <span
                            className={`text-[8px] font-extrabold uppercase px-1.5 py-0.2 rounded border ${getBadgeStyle(
                              opt.consequenceType
                            )}`}
                          >
                            {opt.badgeText}
                          </span>
                        )}
                      </div>

                      {/* Variable Changes Indicators */}
                      {hasVarChanges && (
                        <div className="flex items-center gap-1.5 flex-wrap mt-0.5">
                          {opt.variableChanges?.map((vc, vIdx) => {
                            const isPos = vc.delta > 0;
                            return (
                              <span
                                key={vIdx}
                                className={`text-[9px] font-mono font-bold flex items-center gap-0.5 ${
                                  isPos ? "text-emerald-400" : "text-rose-400"
                                }`}
                              >
                                {isPos ? <TrendingUp className="w-2.5 h-2.5" /> : <TrendingDown className="w-2.5 h-2.5" />}
                                {vc.variableName}: {isPos ? `+${vc.delta}` : vc.delta}
                              </span>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="p-1 rounded-md bg-white/5 border border-white/10 group-hover:bg-indigo-600 group-hover:border-indigo-500 group-hover:text-white transition-all shrink-0">
                    <ArrowRight className="w-3.5 h-3.5 text-indigo-300 group-hover:text-white" />
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Footer Indicator in Edit Mode */}
        {!isPlayMode && (
          <div className="relative z-10 mt-1 pt-1.5 border-t border-white/10 flex items-center justify-between text-[9px] opacity-70 font-mono">
            <span>{options.length} Opsi Cabang</span>
            <span>Atur Cabang di Inspector</span>
          </div>
        )}
      </div>

      {/* Resize handles in Edit mode */}
      {!isPlayMode && isSelected && selectedCount === 1 && (
        <ElementResizeHandles
          element={element}
          onUpdateElementTransform={onUpdateElementTransform}
        />
      )}
    </div>
  );
};

