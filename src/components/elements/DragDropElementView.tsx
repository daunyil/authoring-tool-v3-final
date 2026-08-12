import React, { useState, useEffect } from "react";
import { DropZoneElement, DraggableElement, EditorMode, SlideElement } from "../../types";
import { Move, Layers, Scan, Pencil, Link } from "lucide-react";
import { ElementResizeHandles } from "./ElementResizeHandles";

interface DropZoneElementViewProps {
  element: DropZoneElement;
  allElements?: SlideElement[];
  mode: EditorMode;
  isSelected: boolean;
  selectedCount: number;
  isMatched: boolean;
  isTargetActive?: boolean;
  scale?: number;
  isXRayActive?: boolean;
  onUpdateElementTransform?: (
    elementId: string,
    newTransform: { x: number; y: number; width: number; height: number }
  ) => void;
  onPointerDown: (e: React.PointerEvent, element: SlideElement, x: number, y: number) => void;
  onEditElement?: (element: SlideElement) => void;
  onDeleteElement?: (elementId: string) => void;
}

export const DropZoneElementView: React.FC<DropZoneElementViewProps> = ({
  element,
  allElements,
  mode,
  isSelected,
  selectedCount,
  isMatched,
  isTargetActive = false,
  scale = 1,
  isXRayActive = false,
  onUpdateElementTransform,
  onPointerDown,
  onEditElement,
  onDeleteElement,
}) => {
  const { x, y, width, height } = element.transform;
  const [isEditingInline, setIsEditingInline] = useState(false);
  const [inlineText, setInlineText] = useState(element.label || "");

  const pairedDraggable = allElements?.find(
    (el): el is DraggableElement =>
      el.type === "draggable" &&
      (el.id === element.acceptsDraggableId || el.correctZoneId === element.id)
  );

  useEffect(() => {
    setInlineText(element.label || "");
  }, [element.label]);

  const handleFinishInlineEdit = () => {
    setIsEditingInline(false);
    if (onEditElement && inlineText !== element.label) {
      onEditElement({ ...element, label: inlineText });
    }
  };

  // Compute background color style based on bgOpacity setting
  const opacityVal = element.bgOpacity ?? (element.visualMode === "stealth" ? 0 : 40);
  const customBgStyle =
    !isMatched && !isTargetActive && !isXRayActive
      ? { backgroundColor: element.backgroundColor || `rgba(15, 23, 42, ${opacityVal / 100})` }
      : {};

  // Compute border style class
  const borderType = element.borderStyle ?? (element.showBorder === false ? "none" : "dashed");
  const borderStyleClass =
    borderType === "solid"
      ? "border-2 border-solid"
      : borderType === "none" || element.showBorder === false
      ? mode === "edit"
        ? "border border-dashed border-amber-400/40"
        : "border-transparent"
      : "border-2 border-dashed";

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      onDoubleClick={(e) => {
        if (mode === "edit") {
          e.stopPropagation();
          setIsEditingInline(true);
        }
      }}
      onPointerDown={(e) => onPointerDown(e, element, x, y)}
      style={{
        left: `${x}px`,
        top: `${y}px`,
        width: `${width}px`,
        height: `${height}px`,
        borderRadius: element.borderRadius !== undefined ? `${element.borderRadius}px` : undefined,
        ...(element.textColor ? { color: element.textColor } : {}),
        ...(element.borderColor ? { borderColor: element.borderColor } : {}),
        ...customBgStyle,
      }}
      className={`absolute rounded-xl transition-all select-none z-10 ${
        isMatched
          ? "bg-emerald-500/20 border-2 border-emerald-400 text-emerald-200 shadow-lg shadow-emerald-950/50"
          : isTargetActive && mode === "play"
          ? "border-2 border-dashed border-cyan-300 bg-cyan-500/30 text-cyan-100 ring-4 ring-cyan-400 ring-offset-2 ring-offset-slate-950 shadow-[0_0_30px_rgba(34,211,238,0.95)] animate-pulse font-extrabold z-20"
          : isXRayActive
          ? "border-2 border-cyan-300 bg-cyan-500/20 text-cyan-200 shadow-[0_0_25px_rgba(34,211,238,0.85)] ring-2 ring-cyan-400 font-extrabold"
          : mode === "edit"
          ? `${borderStyleClass} ${
              isSelected
                ? "border-indigo-400 ring-2 ring-indigo-400/50 shadow-md"
                : "border-slate-700/80 hover:border-amber-400"
            }`
          : `${borderStyleClass} border-indigo-400/50 hover:border-amber-400`
      }`}
    >
      {/* Non-intrusive Top Indicator Badge (Edit Mode Only) */}
      {mode === "edit" && !isEditingInline && (
        <div className="absolute -top-3 left-2 z-10 flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-900/90 border border-slate-700 text-amber-300 shadow-md backdrop-blur-md pointer-events-auto">
          <span>🎯 {element.label || "Area Target"}</span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setIsEditingInline(true);
            }}
            className="p-0.5 hover:bg-slate-800 text-amber-400 rounded transition-colors cursor-pointer"
            title="Edit Nama Target"
          >
            <Pencil className="w-2.5 h-2.5" />
          </button>
        </div>
      )}

      <div className="w-full h-full flex flex-wrap gap-1 p-1.5 content-start items-center justify-center text-center relative overflow-y-auto">
        {isXRayActive && (
          <div className="absolute top-2 right-2">
            <Scan className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
          </div>
        )}
        
        {isEditingInline ? (
          <input
            type="text"
            autoFocus
            value={inlineText}
            onClick={(e) => e.stopPropagation()}
            onPointerDown={(e) => e.stopPropagation()}
            onChange={(e) => setInlineText(e.target.value)}
            onBlur={handleFinishInlineEdit}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                handleFinishInlineEdit();
              } else if (e.key === "Escape") {
                setInlineText(element.label || "");
                setIsEditingInline(false);
              }
            }}
            className="bg-slate-900/95 text-amber-200 font-bold text-xs px-2 py-1 rounded border border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-300 w-full text-center shadow-lg z-50"
            placeholder="Ketik nama area..."
          />
        ) : isMatched ? (
          <span className="text-emerald-300 font-bold text-xs bg-emerald-950/90 px-2.5 py-1 rounded-lg border border-emerald-500/50 shadow-md backdrop-blur-md">
            ✓ Tepat Dipasangkan!
          </span>
        ) : mode === "edit" ? (
          <div className="flex flex-col items-center justify-center gap-1 pointer-events-none px-1 max-w-full">
            {pairedDraggable ? (
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-amber-300 bg-slate-950/85 border border-amber-500/40 px-2.5 py-1 rounded-lg shadow-md backdrop-blur-md max-w-full truncate">
                <Link className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span className="truncate">Jodoh: {pairedDraggable.label || "Item Draggable"}</span>
              </div>
            ) : (
              <span className="text-[10px] text-slate-400/80 bg-slate-950/70 px-2 py-0.5 rounded-full border border-dashed border-slate-700">
                (Belum ada jodoh)
              </span>
            )}
          </div>
        ) : null}

        {mode === "edit" && element.groupId && (
          <div className="absolute bottom-2 right-2">
            <Layers className="w-3 h-3 text-amber-300" />
          </div>
        )}
      </div>
      <ElementResizeHandles
        element={element}
        transform={element.transform}
        mode={mode}
        isSelected={isSelected}
        selectedCount={selectedCount}
        scale={scale}
        onUpdateElementTransform={onUpdateElementTransform}
        onEditElement={onEditElement}
        onDeleteElement={onDeleteElement}
      />
    </div>
  );
};

interface DraggableElementViewProps {
  element: DraggableElement;
  allElements?: SlideElement[];
  mode: EditorMode;
  isSelected: boolean;
  selectedCount: number;
  pos: {
    x: number;
    y: number;
    isPlaced: boolean;
    width?: number;
    height?: number;
    status?: "idle" | "correct" | "incorrect";
  };
  isShaking: boolean;
  isHeld?: boolean;
  scale?: number;
  isXRayActive?: boolean;
  onUpdateElementTransform?: (
    elementId: string,
    newTransform: { x: number; y: number; width: number; height: number }
  ) => void;
  onPointerDown: (e: React.PointerEvent, element: SlideElement, x: number, y: number) => void;
  onEditElement?: (element: SlideElement) => void;
  onDeleteElement?: (elementId: string) => void;
}

export const DraggableElementView: React.FC<DraggableElementViewProps> = ({
  element,
  allElements,
  mode,
  isSelected,
  selectedCount,
  pos,
  isShaking,
  isHeld = false,
  scale = 1,
  isXRayActive = false,
  onUpdateElementTransform,
  onPointerDown,
  onEditElement,
  onDeleteElement,
}) => {
  const [isEditingInline, setIsEditingInline] = useState(false);
  const [inlineText, setInlineText] = useState(element.label || "");
  const [hasImgError, setHasImgError] = useState(false);
  const [showHintPopover, setShowHintPopover] = useState(false);

  useEffect(() => {
    setInlineText(element.label || "");
  }, [element.label]);

  useEffect(() => {
    setHasImgError(false);
  }, [element.src]);

  const handleFinishInlineEdit = () => {
    setIsEditingInline(false);
    if (onEditElement && inlineText !== element.label) {
      onEditElement({ ...element, label: inlineText });
    }
  };

  const landedDropZone = allElements?.find(
    (el): el is DropZoneElement =>
      el.type === "dropZone" &&
      pos.x >= el.transform.x - 20 &&
      pos.x <= el.transform.x + el.transform.width + 20 &&
      pos.y >= el.transform.y - 20 &&
      pos.y <= el.transform.y + el.transform.height + 20
  );

  const evaluationExplanation =
    element.wrongAnswerFeedback ||
    element.evaluationExplanation ||
    element.explanationNote ||
    landedDropZone?.wrongAnswerFeedback ||
    landedDropZone?.evaluationExplanation ||
    landedDropZone?.explanationNote ||
    `Jawaban "${element.label || "Item"}" belum tepat diletakkan di target "${landedDropZone?.label || "DropZone"}". Periksa kembali pasangan item dan kriteria target.`;

  const isDropped = Boolean(
    pos.isPlaced ||
      pos.status === "correct" ||
      pos.status === "incorrect" ||
      (pos.width !== undefined && pos.width !== element.initialTransform.width)
  );

  const cardWidth = pos.width ?? element.initialTransform.width;
  const cardHeight = pos.height ?? element.initialTransform.height;
  const labelText = element.label || "Item Draggable";

  const autoFontSize = (() => {
    const len = labelText.length;
    if (len === 0) return 13;
    let calcSize = Math.floor((cardWidth - 24) / Math.max(len * 0.55, 3));
    if (cardHeight < 36) {
      calcSize = Math.min(calcSize, 11);
    } else if (cardHeight < 44) {
      calcSize = Math.min(calcSize, 12);
    } else {
      calcSize = Math.min(calcSize, 14);
    }
    return Math.max(9, Math.min(15, calcSize));
  })();

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      onDoubleClick={(e) => {
        if (mode === "edit") {
          e.stopPropagation();
          setIsEditingInline(true);
        }
      }}
      onPointerDown={(e) => onPointerDown(e, element, pos.x, pos.y)}
      style={{
        left: `${pos.x}px`,
        top: `${pos.y}px`,
        width: `${pos.width ?? element.initialTransform.width}px`,
        height: `${pos.height ?? element.initialTransform.height}px`,
        borderRadius: element.borderRadius !== undefined ? `${element.borderRadius}px` : undefined,
        ...(element.backgroundColor && !isHeld && pos.status !== "correct" && pos.status !== "incorrect" ? { backgroundColor: element.backgroundColor } : {}),
        ...(element.textColor ? { color: element.textColor } : {}),
        ...(element.borderColor ? { borderColor: element.borderColor } : {}),
        touchAction: "none",
      }}
      className={`absolute rounded-xl font-extrabold flex items-center justify-center shadow-2xl cursor-grab active:cursor-grabbing border-2 transition-all duration-200 select-none touch-none ${
        isDropped ? "p-1.5 px-2 min-h-[38px] text-xs sm:text-sm leading-snug" : "p-3 min-h-[44px] text-sm sm:text-base"
      } ${
        showHintPopover
          ? "z-[100]"
          : isShaking
          ? "animate-shake ring-4 ring-red-500 bg-red-600 border-red-300 text-white z-40"
          : isHeld
          ? "scale-105 z-50 bg-indigo-600 border-2 border-cyan-300 text-white ring-4 ring-cyan-400 ring-offset-2 ring-offset-slate-950 shadow-[0_0_35px_rgba(34,211,238,0.95)] font-extrabold animate-pulse"
          : pos.status === "correct" || (pos.isPlaced && pos.status !== "incorrect")
          ? "z-30 bg-emerald-600 border-emerald-300 text-white shadow-emerald-950/80 ring-2 ring-emerald-400 font-extrabold"
          : pos.status === "incorrect"
          ? "z-30 bg-red-600 border-red-300 text-white ring-2 ring-red-400 shadow-red-950/80 font-extrabold"
          : isXRayActive
          ? "z-30 bg-cyan-600 border-cyan-300 text-white shadow-[0_0_20px_rgba(34,211,238,0.8)] ring-2 ring-cyan-400 font-extrabold"
          : isSelected
          ? "z-30 bg-indigo-600 border-indigo-300 text-white ring-2 ring-indigo-400 shadow-indigo-950/80 font-extrabold"
          : "z-30 bg-indigo-600 hover:bg-indigo-500 border-indigo-300 text-white font-extrabold shadow-lg"
      }`}
    >
      {element.src && element.src.trim() !== "" && !hasImgError ? (
        <div className="relative w-full h-full flex flex-col items-center justify-center p-1 overflow-hidden pointer-events-none">
          <img
            src={element.src}
            alt={element.label || "Gambar Item"}
            className="w-full h-full object-contain pointer-events-none select-none rounded-lg"
            onError={() => setHasImgError(true)}
          />
          {element.label && (mode === "edit" || element.showLabel !== false) && (
            <div
              style={{ fontSize: `${Math.max(8, autoFontSize - 2)}px` }}
              className="absolute bottom-0.5 bg-slate-900/95 text-white px-2 py-0.5 rounded-full border border-slate-700 max-w-[95%] break-words [overflow-wrap:anywhere] [word-break:break-word] leading-tight font-extrabold shadow-md text-center"
            >
              {element.label}
            </div>
          )}
        </div>
      ) : (
        <div className="flex items-center gap-1 max-w-full w-full justify-center text-center px-0.5">
          {isXRayActive ? (
            <Scan className="w-3.5 h-3.5 text-cyan-200 shrink-0 animate-pulse" />
          ) : cardWidth > 90 ? (
            <Move className="w-3 h-3 opacity-70 shrink-0" />
          ) : null}

          {isEditingInline ? (
            <input
              type="text"
              autoFocus
              value={inlineText}
              onClick={(e) => e.stopPropagation()}
              onPointerDown={(e) => e.stopPropagation()}
              onChange={(e) => setInlineText(e.target.value)}
              onBlur={handleFinishInlineEdit}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  handleFinishInlineEdit();
                } else if (e.key === "Escape") {
                  setInlineText(element.label || "");
                  setIsEditingInline(false);
                }
              }}
              className="bg-slate-900 text-indigo-100 font-bold text-xs px-2 py-1 rounded border border-indigo-300 focus:outline-none focus:ring-2 focus:ring-indigo-200 w-full text-center shadow-lg z-50"
              placeholder="Ketik label item..."
            />
          ) : (
            <div className="group/label flex items-center justify-center gap-1 max-w-full cursor-pointer text-center">
              <span
                style={{ fontSize: `${autoFontSize}px` }}
                className="max-w-full break-words [overflow-wrap:anywhere] [word-break:break-word] text-center leading-tight font-extrabold text-white drop-shadow"
              >
                {element.label || "Item Draggable"}
              </span>
              {mode === "edit" && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsEditingInline(true);
                  }}
                  className="p-1 bg-indigo-400/80 hover:bg-indigo-300 text-slate-950 rounded transition-all cursor-pointer shadow opacity-0 group-hover/label:opacity-100 shrink-0"
                  title="Edit Teks Langsung"
                >
                  <Pencil className="w-3 h-3" />
                </button>
              )}
            </div>
          )}

          {mode === "edit" && element.groupId && (
            <Layers className="w-3 h-3 text-amber-300 shrink-0" />
          )}
        </div>
      )}

      {/* Floating Interactive Badge Pattern [ 💡 ] for Incorrect Status (Only after evaluation) */}
      {pos.status === "incorrect" && !isHeld && (
        <div
          onPointerDown={(e) => e.stopPropagation()}
          onPointerUp={(e) => e.stopPropagation()}
          onMouseDown={(e) => e.stopPropagation()}
          onMouseUp={(e) => e.stopPropagation()}
          onTouchStart={(e) => e.stopPropagation()}
          onTouchEnd={(e) => e.stopPropagation()}
          onClick={(e) => e.stopPropagation()}
          className="absolute -top-3.5 -right-3.5 z-50 pointer-events-auto"
        >
          <button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onPointerUp={(e) => e.stopPropagation()}
            onMouseDown={(e) => e.stopPropagation()}
            onMouseUp={(e) => e.stopPropagation()}
            onTouchStart={(e) => e.stopPropagation()}
            onTouchEnd={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              setShowHintPopover((prev) => !prev);
            }}
            className="bg-slate-900 text-amber-300 border-2 border-amber-400 shadow-2xl rounded-full px-2.5 py-1 text-xs font-extrabold flex items-center gap-1 hover:bg-slate-800 hover:scale-110 active:scale-95 transition-all cursor-pointer ring-2 ring-slate-950 animate-pulse"
            title="Klik untuk melihat pembahasan evaluasi"
          >
            <span className="text-sm">💡</span>
            <span className="text-[10px] font-black uppercase tracking-wide">Pembahasan</span>
          </button>

          {/* Floating Popover Card (Universal High Contrast Shield) */}
          {showHintPopover && (
            <div
              onClick={(e) => e.stopPropagation()}
              onPointerDown={(e) => e.stopPropagation()}
              onPointerUp={(e) => e.stopPropagation()}
              onMouseDown={(e) => e.stopPropagation()}
              onMouseUp={(e) => e.stopPropagation()}
              onTouchStart={(e) => e.stopPropagation()}
              onTouchEnd={(e) => e.stopPropagation()}
              className="absolute top-8 right-0 z-50 w-64 md:w-72 bg-slate-900 border-2 border-amber-400 rounded-xl p-3.5 shadow-2xl text-left animate-in fade-in zoom-in-95 duration-150"
            >
              <div className="flex items-center justify-between pb-2 border-b border-slate-800 mb-2">
                <div className="flex items-center gap-1.5 text-amber-300 font-bold text-xs">
                  <span className="text-sm">💡</span>
                  <span className="font-extrabold">Pembahasan Evaluasi Jawaban</span>
                </div>
                <button
                  type="button"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowHintPopover(false);
                  }}
                  className="text-slate-400 hover:text-white p-1 rounded-md hover:bg-slate-800 text-xs font-bold transition-colors cursor-pointer"
                >
                  ✕
                </button>
              </div>
              <p className="text-amber-100 text-xs leading-relaxed font-semibold break-words">
                {evaluationExplanation}
              </p>
            </div>
          )}
        </div>
      )}

      <ElementResizeHandles
        element={element}
        transform={element.initialTransform}
        mode={mode}
        isSelected={isSelected}
        selectedCount={selectedCount}
        scale={scale}
        onUpdateElementTransform={onUpdateElementTransform}
        onEditElement={onEditElement}
        onDeleteElement={onDeleteElement}
      />
    </div>
  );
};
