import React from "react";
import {
  Layers,
  AlignLeft,
  AlignHorizontalJustifyCenter,
  AlignRight,
  AlignVerticalJustifyCenter,
  Combine,
  Ungroup,
  Trash2,
} from "lucide-react";

interface SelectionGroupToolbarProps {
  compositeBounds: { x: number; y: number; width: number; height: number };
  selectedIds: string[];
  currentGroupId: string | null;
  onAlignElement?: (align: "left" | "center" | "right" | "top" | "middle" | "bottom") => void;
  onGroupElements?: (elementIds: string[]) => void;
  onUngroupElements?: (groupId: string) => void;
  onDeleteMultipleElements?: (elementIds: string[]) => void;
  onDeleteElement?: (elementId: string) => void;
}

export const SelectionGroupToolbar: React.FC<SelectionGroupToolbarProps> = ({
  compositeBounds,
  selectedIds,
  currentGroupId,
  onAlignElement,
  onGroupElements,
  onUngroupElements,
  onDeleteMultipleElements,
  onDeleteElement,
}) => {
  return (
    <div
      className="absolute pointer-events-none border-2 border-dashed border-indigo-400 bg-indigo-500/10 rounded-xl z-40 transition-all shadow-xl"
      style={{
        left: `${compositeBounds.x - 6}px`,
        top: `${compositeBounds.y - 6}px`,
        width: `${compositeBounds.width + 12}px`,
        height: `${compositeBounds.height + 12}px`,
      }}
    >
      {/* Floating Group Toolbar */}
      <div className="selection-floating-bar absolute -top-12 left-0 bg-slate-900/95 text-white text-xs px-3 py-1.5 rounded-xl border border-indigo-500/60 shadow-2xl flex items-center gap-2 pointer-events-auto backdrop-blur-md z-50">
        <div className="flex items-center gap-1.5 font-bold text-indigo-300">
          <Layers className="w-3.5 h-3.5 text-indigo-400" />
          <span>{currentGroupId ? "Grup Elemen" : `${selectedIds.length} Terpilih`}</span>
        </div>

        <span className="text-slate-700">|</span>

        {/* Quick Alignment Actions for Multi-Selection */}
        {onAlignElement && (
          <div className="flex items-center gap-0.5 bg-slate-950 px-1 py-0.5 rounded-lg border border-slate-800">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onAlignElement("left");
              }}
              className="p-1 hover:text-sky-400 text-slate-300 rounded transition-colors cursor-pointer"
              title="Rata Kiri Group"
            >
              <AlignLeft className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onAlignElement("center");
              }}
              className="p-1 hover:text-sky-400 text-slate-300 rounded transition-colors cursor-pointer"
              title="Rata Tengah Horisontal Group"
            >
              <AlignHorizontalJustifyCenter className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onAlignElement("right");
              }}
              className="p-1 hover:text-sky-400 text-slate-300 rounded transition-colors cursor-pointer"
              title="Rata Kanan Group"
            >
              <AlignRight className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onAlignElement("middle");
              }}
              className="p-1 hover:text-sky-400 text-slate-300 rounded transition-colors cursor-pointer"
              title="Rata Tengah Vertikal Group"
            >
              <AlignVerticalJustifyCenter className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        <span className="text-slate-700">|</span>

        {!currentGroupId ? (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onGroupElements?.(selectedIds);
            }}
            className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-2.5 py-1 rounded-lg flex items-center gap-1 transition-all shadow-md hover:scale-105 cursor-pointer"
            title="Kelompokkan elemen terpilih menjadi satu Grup Container"
          >
            <Combine className="w-3.5 h-3.5" /> Group (Kelompokkan)
          </button>
        ) : (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onUngroupElements?.(currentGroupId);
            }}
            className="bg-amber-600 hover:bg-amber-500 text-white font-bold px-2.5 py-1 rounded-lg flex items-center gap-1 transition-all shadow-md hover:scale-105 cursor-pointer"
            title="Bongkar grup elemen ini"
          >
            <Ungroup className="w-3.5 h-3.5" /> Ungroup (Bongkar)
          </button>
        )}

        <button
          onClick={(e) => {
            e.stopPropagation();
            if (onDeleteMultipleElements) onDeleteMultipleElements(selectedIds);
            else selectedIds.forEach((id) => onDeleteElement?.(id));
          }}
          className="hover:text-red-400 p-1 flex items-center gap-1 text-slate-300 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
          title="Hapus Semua Terpilih"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
