import React, { useEffect, useRef } from "react";
import { SlideElement } from "../../types";
import {
  ArrowUpToLine,
  ArrowDownToLine,
  ArrowUp,
  ArrowDown,
  Copy,
  Trash2,
  Edit3,
  Combine,
  Ungroup,
  Layers,
} from "lucide-react";

interface CanvasContextMenuProps {
  x: number;
  y: number;
  selectedElements: SlideElement[];
  onClose: () => void;
  onLayerElement?: (action: "front" | "back" | "forward" | "backward") => void;
  onDuplicate?: () => void;
  onDelete?: () => void;
  onEditElement?: (element: SlideElement) => void;
  onGroupElements?: (elementIds: string[]) => void;
  onUngroupElements?: (groupId: string) => void;
  currentGroupId?: string | null;
}

export const CanvasContextMenu: React.FC<CanvasContextMenuProps> = ({
  x,
  y,
  selectedElements,
  onClose,
  onLayerElement,
  onDuplicate,
  onDelete,
  onEditElement,
  onGroupElements,
  onUngroupElements,
  currentGroupId,
}) => {
  const menuRef = useRef<HTMLDivElement>(null);

  // Close context menu when clicking outside or pressing Escape
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    window.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

  const hasSelection = selectedElements.length > 0;
  const isSingle = selectedElements.length === 1;

  // Adjust menu position to keep inside window screen
  const menuWidth = 210;
  const menuHeight = 280;
  const adjustedX = Math.min(x, window.innerWidth - menuWidth - 10);
  const adjustedY = Math.min(y, window.innerHeight - menuHeight - 10);

  return (
    <div
      ref={menuRef}
      style={{ left: `${adjustedX}px`, top: `${adjustedY}px` }}
      className="fixed z-[99999] w-52 bg-slate-900/95 border border-indigo-500/40 rounded-xl shadow-2xl backdrop-blur-md py-1.5 text-slate-200 text-xs font-medium animate-in fade-in zoom-in-95 duration-100 divide-y divide-slate-800"
      onClick={(e) => e.stopPropagation()}
    >
      {/* Header Info */}
      <div className="px-3 py-1.5 text-[11px] font-semibold text-slate-400 flex items-center gap-1.5 bg-slate-950/40">
        <Layers className="w-3.5 h-3.5 text-indigo-400" />
        {hasSelection ? (
          <span>
            {isSingle
              ? `Elemen: ${selectedElements[0].type}`
              : `${selectedElements.length} Elemen Terpilih`}
          </span>
        ) : (
          <span>Kanvas Interaktif</span>
        )}
      </div>

      {hasSelection && (
        <>
          {/* Edit Single Element Option */}
          {isSingle && onEditElement && (
            <div className="py-1">
              <button
                onClick={() => {
                  onEditElement(selectedElements[0]);
                  onClose();
                }}
                className="w-full px-3 py-1.5 flex items-center gap-2.5 hover:bg-indigo-600 hover:text-white transition-colors text-left cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5 text-indigo-400 group-hover:text-white" />
                <span>Edit Properti</span>
              </button>
            </div>
          )}

          {/* Layer Controls: Bring to Front & Send to Back */}
          <div className="py-1">
            <button
              onClick={() => {
                onLayerElement?.("front");
                onClose();
              }}
              className="w-full px-3 py-1.5 flex items-center justify-between hover:bg-indigo-600 hover:text-white transition-colors text-left cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <ArrowUpToLine className="w-3.5 h-3.5 text-sky-400" />
                <span>Bawa ke Paling Depan</span>
              </div>
              <span className="text-[10px] text-slate-500 font-mono">Front</span>
            </button>

            <button
              onClick={() => {
                onLayerElement?.("forward");
                onClose();
              }}
              className="w-full px-3 py-1.5 flex items-center justify-between hover:bg-indigo-600 hover:text-white transition-colors text-left cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <ArrowUp className="w-3.5 h-3.5 text-sky-300" />
                <span>Maju 1 Layer</span>
              </div>
            </button>

            <button
              onClick={() => {
                onLayerElement?.("backward");
                onClose();
              }}
              className="w-full px-3 py-1.5 flex items-center justify-between hover:bg-indigo-600 hover:text-white transition-colors text-left cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <ArrowDown className="w-3.5 h-3.5 text-slate-400" />
                <span>Mundur 1 Layer</span>
              </div>
            </button>

            <button
              onClick={() => {
                onLayerElement?.("back");
                onClose();
              }}
              className="w-full px-3 py-1.5 flex items-center justify-between hover:bg-indigo-600 hover:text-white transition-colors text-left cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <ArrowDownToLine className="w-3.5 h-3.5 text-slate-400" />
                <span>Kirim ke Paling Belakang</span>
              </div>
              <span className="text-[10px] text-slate-500 font-mono">Back</span>
            </button>
          </div>

          {/* Group / Ungroup */}
          {(selectedElements.length > 1 || currentGroupId) && (
            <div className="py-1">
              {!currentGroupId ? (
                <button
                  onClick={() => {
                    onGroupElements?.(selectedElements.map((el) => el.id));
                    onClose();
                  }}
                  className="w-full px-3 py-1.5 flex items-center gap-2.5 hover:bg-indigo-600 hover:text-white transition-colors text-left cursor-pointer"
                >
                  <Combine className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Kelompokkan (Group)</span>
                </button>
              ) : (
                <button
                  onClick={() => {
                    onUngroupElements?.(currentGroupId);
                    onClose();
                  }}
                  className="w-full px-3 py-1.5 flex items-center gap-2.5 hover:bg-indigo-600 hover:text-white transition-colors text-left cursor-pointer"
                >
                  <Ungroup className="w-3.5 h-3.5 text-amber-400" />
                  <span>Bongkar Grup (Ungroup)</span>
                </button>
              )}
            </div>
          )}

          {/* Duplicate Action */}
          <div className="py-1">
            <button
              onClick={() => {
                onDuplicate?.();
                onClose();
              }}
              className="w-full px-3 py-1.5 flex items-center justify-between hover:bg-indigo-600 hover:text-white transition-colors text-left cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <Copy className="w-3.5 h-3.5 text-emerald-400" />
                <span>Duplikat Elemen</span>
              </div>
              <span className="text-[10px] text-slate-500 font-mono">Ctrl+D</span>
            </button>
          </div>

          {/* Delete Action */}
          <div className="py-1">
            <button
              onClick={() => {
                onDelete?.();
                onClose();
              }}
              className="w-full px-3 py-1.5 flex items-center justify-between hover:bg-red-600 hover:text-white transition-colors text-left text-red-400 cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <Trash2 className="w-3.5 h-3.5" />
                <span>Hapus Elemen</span>
              </div>
              <span className="text-[10px] text-slate-500 font-mono">Del</span>
            </button>
          </div>
        </>
      )}

      {!hasSelection && (
        <div className="px-3 py-2 text-slate-400 text-[11px] text-center italic">
          Klik kanan pada elemen untuk opsi cepat Bring to Front, Send to Back, Duplicate, dll.
        </div>
      )}
    </div>
  );
};
