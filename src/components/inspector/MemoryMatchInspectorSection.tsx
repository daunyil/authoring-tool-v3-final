import React from "react";
import { MemoryMatchElement } from "../../types";
import { ColorAndRadiusInspectorSection } from "./ColorAndRadiusInspectorSection";
import { Plus, X } from "lucide-react";

interface MemoryMatchInspectorSectionProps {
  element: MemoryMatchElement;
  isLight?: boolean;
  onUpdateElement: (element: MemoryMatchElement) => void;
}

export const MemoryMatchInspectorSection: React.FC<MemoryMatchInspectorSectionProps> = ({
  element,
  isLight = false,
  onUpdateElement,
}) => {
  return (
    <div className="space-y-3">
      <div>
        <div className="flex items-center justify-between mb-1">
          <label className={`text-[11px] font-bold ${isLight ? "text-slate-700" : "text-slate-400"}`}>
            Judul Game Memori
          </label>
          <label className="flex items-center gap-1.5 cursor-pointer text-[10px] font-semibold">
            <input
              type="checkbox"
              checked={element.showTitle !== false}
              onChange={(e) =>
                onUpdateElement({
                  ...element,
                  showTitle: e.target.checked,
                })
              }
              className="rounded accent-indigo-500 w-3.5 h-3.5 cursor-pointer"
            />
            <span className={isLight ? "text-slate-600" : "text-slate-300"}>
              Tampilkan Judul
            </span>
          </label>
        </div>
        <input
          type="text"
          value={element.title || ""}
          onChange={(e) =>
            onUpdateElement({ ...element, title: e.target.value })
          }
          placeholder="misal: Game Pasangkan Kartu Kata"
          className={`w-full border rounded-lg px-3 py-2 font-medium focus:border-indigo-500 focus:outline-none text-xs ${
            isLight
              ? "bg-white border-slate-300 text-slate-800"
              : "bg-slate-800/80 border-slate-700/80 text-white"
          }`}
        />
      </div>

      {/* Color & Border Radius Customization */}
      <ColorAndRadiusInspectorSection
        isLight={isLight}
        values={{
          borderRadius: element.borderRadius,
          backgroundColor: element.backgroundColor,
          textColor: element.textColor,
          borderColor: element.borderColor,
        }}
        defaultRadius={16}
        title="Kustomisasi Warna & Border Game Memori"
        onChange={(updatedStyles) =>
          onUpdateElement({
            ...element,
            borderRadius: updatedStyles.borderRadius,
            backgroundColor: updatedStyles.backgroundColor,
            textColor: updatedStyles.textColor,
            borderColor: updatedStyles.borderColor,
          })
        }
      />

      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label className="text-[11px] font-bold text-slate-400">
            Daftar Pasangan Kartu ({element.pairs.length} pasang)
          </label>
          <button
            onClick={() => {
              const newPair = {
                id: `pair_${Date.now()}`,
                cardA: `Kartu A ${element.pairs.length + 1}`,
                cardB: `Pasangan B ${element.pairs.length + 1}`,
              };
              onUpdateElement({
                ...element,
                pairs: [...element.pairs, newPair],
              });
            }}
            className="text-[10px] font-bold text-indigo-400 hover:text-indigo-300 flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-3 h-3" /> Tambah Pasangan
          </button>
        </div>

        <div className="space-y-2.5">
          {element.pairs.map((pair, idx) => (
            <div
              key={pair.id}
              className="p-2.5 bg-slate-800/80 rounded-xl border border-slate-700/80 space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-indigo-400">
                  Pasangan #{idx + 1}
                </span>
                {element.pairs.length > 2 && (
                  <button
                    onClick={() => {
                      const updated = element.pairs.filter(
                        (p) => p.id !== pair.id
                      );
                      onUpdateElement({ ...element, pairs: updated });
                    }}
                    className="text-slate-500 hover:text-red-400 p-0.5 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                <div>
                  <label className="text-[9px] text-slate-500 block">Kartu A</label>
                  <input
                    type="text"
                    value={pair.cardA}
                    onChange={(e) => {
                      const updated = element.pairs.map((p) =>
                        p.id === pair.id ? { ...p, cardA: e.target.value } : p
                      );
                      onUpdateElement({ ...element, pairs: updated });
                    }}
                    className="w-full bg-slate-900 border border-slate-800 rounded px-2 py-1 text-xs text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[9px] text-slate-500 block">Kartu B (Jodoh)</label>
                  <input
                    type="text"
                    value={pair.cardB}
                    onChange={(e) => {
                      const updated = element.pairs.map((p) =>
                        p.id === pair.id ? { ...p, cardB: e.target.value } : p
                      );
                      onUpdateElement({ ...element, pairs: updated });
                    }}
                    className="w-full bg-slate-900 border border-slate-800 rounded px-2 py-1 text-xs text-white focus:outline-none"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
