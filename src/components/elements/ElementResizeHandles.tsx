import React from "react";
import { SlideElement } from "../../types";
import { Edit3, Trash2 } from "lucide-react";

interface ElementResizeHandlesProps {
  element: SlideElement;
  transform: { x: number; y: number; width: number; height: number };
  mode: "edit" | "play";
  isSelected: boolean;
  selectedCount: number;
  scale?: number;
  onUpdateElementTransform?: (
    elementId: string,
    newTransform: { x: number; y: number; width: number; height: number }
  ) => void;
  onEditElement?: (element: SlideElement) => void;
  onDeleteElement?: (elementId: string) => void;
}

export const ElementResizeHandles: React.FC<ElementResizeHandlesProps> = ({
  element,
  transform,
  mode,
  isSelected,
  selectedCount,
  scale = 1,
  onUpdateElementTransform,
  onEditElement,
  onDeleteElement,
}) => {
  if (mode !== "edit" || !isSelected || selectedCount !== 1) return null;

  const handles = [
    { id: "nw", style: { top: -6, left: -6, cursor: "nwse-resize" } },
    { id: "n", style: { top: -6, left: "50%", transform: "translateX(-50%)", cursor: "ns-resize" } },
    { id: "ne", style: { top: -6, right: -6, cursor: "nesw-resize" } },
    { id: "e", style: { top: "50%", right: -6, transform: "translateY(-50%)", cursor: "ew-resize" } },
    { id: "se", style: { bottom: -6, right: -6, cursor: "nwse-resize" } },
    { id: "s", style: { bottom: -6, left: "50%", transform: "translateX(-50%)", cursor: "ns-resize" } },
    { id: "sw", style: { bottom: -6, left: -6, cursor: "nesw-resize" } },
    { id: "w", style: { top: "50%", left: -6, transform: "translateY(-50%)", cursor: "ew-resize" } },
  ];

  const handlePointerDown = (e: React.PointerEvent, handleId: string) => {
    e.stopPropagation();
    e.preventDefault();
    if (!onUpdateElementTransform) return;

    const target = e.currentTarget as HTMLElement;
    try {
      target.setPointerCapture(e.pointerId);
    } catch {}

    const startX = e.clientX;
    const startY = e.clientY;
    const origX = transform.x;
    const origY = transform.y;
    const origW = transform.width;
    const origH = transform.height;

    const handlePointerMove = (moveEv: PointerEvent) => {
      const dx = (moveEv.clientX - startX) / (scale || 1);
      const dy = (moveEv.clientY - startY) / (scale || 1);

      let newX = origX;
      let newY = origY;
      let newW = origW;
      let newH = origH;

      const minW = element.type === "quiz" ? 320 : 30;
      const minH = element.type === "quiz" ? 180 : 30;

      if (handleId.includes("e")) {
        newW = Math.max(minW, origW + dx);
      }
      if (handleId.includes("s")) {
        newH = Math.max(minH, origH + dy);
      }
      if (handleId.includes("w")) {
        const potentialW = origW - dx;
        if (potentialW >= minW) {
          newX = origX + dx;
          newW = potentialW;
        } else {
          newW = minW;
          newX = origX + (origW - minW);
        }
      }
      if (handleId.includes("n")) {
        const potentialH = origH - dy;
        if (potentialH >= minH) {
          newY = origY + dy;
          newH = potentialH;
        } else {
          newH = minH;
          newY = origY + (origH - minH);
        }
      }

      onUpdateElementTransform(element.id, {
        x: Math.round(newX),
        y: Math.round(newY),
        width: Math.round(newW),
        height: Math.round(newH),
      });
    };

    const handlePointerUp = (upEv: PointerEvent) => {
      try {
        target.releasePointerCapture(upEv.pointerId);
      } catch {}
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
    };

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);
  };

  return (
    <>
      {handles.map((h) => (
        <div
          key={h.id}
          onPointerDown={(e) => handlePointerDown(e, h.id)}
          className="resize-handle absolute w-3.5 h-3.5 bg-indigo-500 border-2 border-white rounded-full z-50 shadow-md hover:scale-125 transition-transform cursor-pointer"
          style={h.style as React.CSSProperties}
        />
      ))}
      {/* Action Toolbar on Single Selected Element */}
      <div className="selection-floating-bar absolute -top-11 left-0 bg-slate-900/90 text-white text-xs px-3 py-1.5 rounded-lg border border-slate-700 shadow-xl flex items-center gap-2 z-50 backdrop-blur-md">
        <span className="font-medium text-indigo-300 capitalize">{element.type}</span>
        <span className="text-slate-500">|</span>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onEditElement?.(element);
          }}
          className="hover:text-indigo-400 p-0.5 flex items-center gap-1 cursor-pointer"
          title="Edit Properti"
        >
          <Edit3 className="w-3.5 h-3.5" /> Edit
        </button>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onDeleteElement?.(element.id);
          }}
          className="hover:text-red-400 p-0.5 flex items-center gap-1 cursor-pointer"
          title="Hapus Elemen"
        >
          <Trash2 className="w-3.5 h-3.5" /> Hapus
        </button>
      </div>
    </>
  );
};
