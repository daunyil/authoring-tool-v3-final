import React from "react";
import { ScoreboardElement } from "../../types";
import { ColorAndRadiusInspectorSection } from "./ColorAndRadiusInspectorSection";

interface ScoreboardInspectorSectionProps {
  element: ScoreboardElement;
  isLight?: boolean;
  onUpdateElement: (element: ScoreboardElement) => void;
}

export const ScoreboardInspectorSection: React.FC<ScoreboardInspectorSectionProps> = ({
  element,
  isLight = false,
  onUpdateElement,
}) => {
  return (
    <div className="space-y-3">
      <div>
        <div className="flex items-center justify-between mb-1">
          <label className={`text-[11px] font-bold ${isLight ? "text-slate-700" : "text-slate-400"}`}>
            Judul Scoreboard / Summary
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
          placeholder="misal: Rekap Evaluasi & Skor Siswa"
          className={`w-full border rounded-lg px-3 py-2 font-medium focus:border-indigo-500 focus:outline-none text-xs ${
            isLight
              ? "bg-white border-slate-300 text-slate-800"
              : "bg-slate-800/80 border-slate-700/80 text-white"
          }`}
        />
      </div>

      <div>
        <label className="block text-[11px] font-bold text-slate-400 mb-1">
          Subjudul / Pesan
        </label>
        <input
          type="text"
          value={element.subtitle || ""}
          onChange={(e) =>
            onUpdateElement({ ...element, subtitle: e.target.value })
          }
          placeholder="misal: Selamat, kamu telah menyelesaikan materi ini!"
          className="w-full bg-slate-800/80 border border-slate-700/80 rounded-lg px-3 py-2 text-white font-medium focus:border-indigo-500 focus:outline-none"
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
        defaultRadius={24}
        title="Kustomisasi Warna & Border Scoreboard"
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

      <div className="flex items-center justify-between p-2.5 bg-slate-800/80 rounded-lg border border-slate-700/80">
        <label className="text-xs font-bold text-slate-300">Tampilkan Waktu Tempuh</label>
        <input
          type="checkbox"
          checked={element.showTime !== false}
          onChange={(e) =>
            onUpdateElement({ ...element, showTime: e.target.checked })
          }
          className="w-4 h-4 accent-indigo-600 rounded cursor-pointer"
        />
      </div>

      <div className="flex items-center justify-between p-2.5 bg-slate-800/80 rounded-lg border border-slate-700/80">
        <label className="text-xs font-bold text-slate-300">Tampilkan Badge Penghargaan</label>
        <input
          type="checkbox"
          checked={element.showBadges !== false}
          onChange={(e) =>
            onUpdateElement({ ...element, showBadges: e.target.checked })
          }
          className="w-4 h-4 accent-indigo-600 rounded cursor-pointer"
        />
      </div>
    </div>
  );
};
