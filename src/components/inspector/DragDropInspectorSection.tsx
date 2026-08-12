import React, { useState } from "react";
import { DropZoneElement, DraggableElement, SlideElement } from "../../types";
import { ColorAndRadiusInspectorSection } from "./ColorAndRadiusInspectorSection";
import { PRESET_DIAGRAMS } from "../../sampleData";
import {
  Image as ImageIcon,
  Upload,
  Sparkles,
  Trash2,
  Plus,
  Zap,
  Link,
  Wand2,
  CheckCircle2,
  AlertCircle,
  Settings,
  Layers,
  HelpCircle,
} from "lucide-react";

interface DragDropInspectorSectionProps {
  element: DropZoneElement | DraggableElement;
  draggablesInSlide: DraggableElement[];
  dropZonesInSlide: DropZoneElement[];
  isLight?: boolean;
  onUpdateElement: (element: DropZoneElement | DraggableElement) => void;
  onBatchUpdateElements?: (elements: SlideElement[]) => void;
  onAddDragDropPair?: () => void;
  onOpenBatchPairModal?: () => void;
}

export const DragDropInspectorSection: React.FC<DragDropInspectorSectionProps> = ({
  element,
  draggablesInSlide,
  dropZonesInSlide,
  isLight = false,
  onUpdateElement,
  onBatchUpdateElements,
  onAddDragDropPair,
  onOpenBatchPairModal,
}) => {
  const [activeTab, setActiveTab] = useState<"element" | "board" | "rules">("element");

  // Auto-Pair All 1-to-1 in sequence
  const handleAutoPairAll = () => {
    if (!onBatchUpdateElements) return;
    const count = Math.min(draggablesInSlide.length, dropZonesInSlide.length);
    if (count === 0) return;

    const updatedElements: SlideElement[] = [];

    for (let i = 0; i < count; i++) {
      const drag = draggablesInSlide[i];
      const zone = dropZonesInSlide[i];

      updatedElements.push({
        ...drag,
        correctZoneId: zone.id,
      });

      updatedElements.push({
        ...zone,
        acceptsDraggableId: drag.id,
      });
    }

    onBatchUpdateElements(updatedElements);
  };

  // Pair selected item to geographically nearest target
  const handlePairNearest = () => {
    if (element.type === "draggable") {
      if (dropZonesInSlide.length === 0) return;
      const dragX = element.initialTransform.x + element.initialTransform.width / 2;
      const dragY = element.initialTransform.y + element.initialTransform.height / 2;

      let nearestZone = dropZonesInSlide[0];
      let minDistance = Infinity;

      dropZonesInSlide.forEach((zone) => {
        const zoneX = zone.transform.x + zone.transform.width / 2;
        const zoneY = zone.transform.y + zone.transform.height / 2;
        const dist = Math.hypot(dragX - zoneX, dragY - zoneY);
        if (dist < minDistance) {
          minDistance = dist;
          nearestZone = zone;
        }
      });

      onUpdateElement({
        ...element,
        correctZoneId: nearestZone.id,
      });
    } else if (element.type === "dropZone") {
      if (draggablesInSlide.length === 0) return;
      const zoneX = element.transform.x + element.transform.width / 2;
      const zoneY = element.transform.y + element.transform.height / 2;

      let nearestDrag = draggablesInSlide[0];
      let minDistance = Infinity;

      draggablesInSlide.forEach((drag) => {
        const dragX = drag.initialTransform.x + drag.initialTransform.width / 2;
        const dragY = drag.initialTransform.y + drag.initialTransform.height / 2;
        const dist = Math.hypot(dragX - zoneX, dragY - zoneY);
        if (dist < minDistance) {
          minDistance = dist;
          nearestDrag = drag;
        }
      });

      onUpdateElement({
        ...element,
        acceptsDraggableId: nearestDrag.id,
      });
    }
  };

  // Linked item check
  const isDropZone = element.type === "dropZone";
  const targetLinkedId = isDropZone ? element.acceptsDraggableId : element.correctZoneId;
  const targetLinkedObject = isDropZone
    ? draggablesInSlide.find((d) => d.id === targetLinkedId)
    : dropZonesInSlide.find((z) => z.id === targetLinkedId);

  return (
    <div className="space-y-4 text-slate-100">
      {/* 1. Header Quick Tools */}
      <div className="p-3 bg-slate-800/80 rounded-2xl border border-slate-700/80 space-y-2.5 shadow-md">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" /> Quick Creator & Auto-Pair
          </span>
          <span className="text-[10px] text-slate-400 font-mono">
            {draggablesInSlide.length} Drags • {dropZonesInSlide.length} Zones
          </span>
        </div>

        <div className="grid grid-cols-2 gap-1.5">
          {onAddDragDropPair && (
            <button
              type="button"
              onClick={onAddDragDropPair}
              className="py-2 px-2.5 bg-gradient-to-r from-amber-600 to-indigo-600 hover:from-amber-500 hover:to-indigo-500 text-white font-bold text-[11px] rounded-xl shadow-md flex items-center justify-center gap-1.5 transition-all hover:scale-102 cursor-pointer border border-white/20"
            >
              <Plus className="w-3.5 h-3.5 text-amber-200" />
              <span>+ Pasangan Baru</span>
            </button>
          )}

          {onOpenBatchPairModal && (
            <button
              type="button"
              onClick={onOpenBatchPairModal}
              className="py-2 px-2.5 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-bold text-[11px] rounded-xl shadow-md flex items-center justify-center gap-1.5 transition-all hover:scale-102 cursor-pointer border border-white/20"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>Batch Input</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={handleAutoPairAll}
            disabled={draggablesInSlide.length === 0 || dropZonesInSlide.length === 0}
            className="py-1.5 px-2 bg-indigo-950/90 hover:bg-indigo-900 border border-indigo-500/40 text-indigo-200 font-bold text-[10px] rounded-lg shadow flex items-center justify-center gap-1 transition-all disabled:opacity-40 cursor-pointer"
            title="Pasangkan semua Draggable ke Drop Zone secara berurutan"
          >
            <Zap className="w-3 h-3 text-amber-400" />
            <span>Auto-Pair Semua</span>
          </button>

          <button
            type="button"
            onClick={handlePairNearest}
            className="py-1.5 px-2 bg-purple-950/90 hover:bg-purple-900 border border-purple-500/40 text-purple-200 font-bold text-[10px] rounded-lg shadow flex items-center justify-center gap-1 transition-all cursor-pointer"
            title="Pasangkan ke target terdekat berdasarkan posisi"
          >
            <Wand2 className="w-3 h-3 text-purple-300" />
            <span>Pasang Terdekat</span>
          </button>
        </div>
      </div>

      {/* 2. Navigation Tabs */}
      <div className="flex border-b border-slate-800 gap-1">
        <button
          type="button"
          onClick={() => setActiveTab("element")}
          className={`flex-1 py-2 text-[11px] font-bold border-b-2 transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
            activeTab === "element"
              ? "border-amber-400 text-amber-300 bg-slate-900/50"
              : "border-transparent text-slate-400 hover:text-slate-200"
          }`}
        >
          <Link className="w-3.5 h-3.5" /> Elemen & Jodoh
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("board")}
          className={`flex-1 py-2 text-[11px] font-bold border-b-2 transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
            activeTab === "board"
              ? "border-indigo-400 text-indigo-300 bg-slate-900/50"
              : "border-transparent text-slate-400 hover:text-slate-200"
          }`}
        >
          <ImageIcon className="w-3.5 h-3.5" /> Diagram Board
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("rules")}
          className={`flex-1 py-2 text-[11px] font-bold border-b-2 transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
            activeTab === "rules"
              ? "border-purple-400 text-purple-300 bg-slate-900/50"
              : "border-transparent text-slate-400 hover:text-slate-200"
          }`}
        >
          <Settings className="w-3.5 h-3.5" /> Aturan
        </button>
      </div>

      {/* TAB 1: ELEMENT & TARGET LINKING */}
      {activeTab === "element" && (
        <div className="space-y-3.5 animate-in fade-in duration-150">
          {/* Target Relationship Status Badge */}
          <div
            className={`p-3 rounded-xl border flex items-center justify-between text-xs font-bold shadow-sm ${
              targetLinkedObject
                ? "bg-emerald-950/60 border-emerald-500/50 text-emerald-300"
                : "bg-amber-950/60 border-amber-500/50 text-amber-300"
            }`}
          >
            <div className="flex items-center gap-2 truncate">
              {targetLinkedObject ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
              )}
              <div className="truncate">
                <span className="block text-[10px] opacity-75 uppercase font-mono">Status Pasangan</span>
                <span className="truncate">
                  {targetLinkedObject
                    ? `Terhubung ke: "${targetLinkedObject.label || targetLinkedObject.id}"`
                    : "Belum Diatur Pasangannya"}
                </span>
              </div>
            </div>

            {targetLinkedObject && (
              <button
                type="button"
                onClick={() =>
                  onUpdateElement(
                    isDropZone
                      ? { ...element, acceptsDraggableId: "" }
                      : { ...element, correctZoneId: "" }
                  )
                }
                className="text-[10px] text-red-400 hover:text-red-300 bg-red-950/60 hover:bg-red-900 px-2 py-1 rounded border border-red-500/30 cursor-pointer shrink-0"
              >
                Lepas
              </button>
            )}
          </div>

          {/* Edit Label / Name */}
          <div className={`p-3 rounded-xl border space-y-2 ${
            isLight ? "bg-white border-slate-200 shadow-xs" : "bg-slate-800/80 border-slate-700/80"
          }`}>
            <div className="flex items-center justify-between flex-wrap gap-1">
              <label className={`block text-[11px] font-bold ${isLight ? "text-slate-800" : "text-slate-300"}`}>
                {isDropZone ? "Label Target Drop Zone" : "Teks / Judul Item Draggable"}
              </label>

              <div className="flex items-center gap-2">
                <label className="flex items-center gap-1.5 cursor-pointer text-[10px] font-semibold">
                  <input
                    type="checkbox"
                    checked={element.showLabel !== false}
                    onChange={(e) =>
                      onUpdateElement({
                        ...element,
                        showLabel: e.target.checked,
                      })
                    }
                    className="rounded accent-indigo-500 w-3.5 h-3.5 cursor-pointer"
                  />
                  <span className={isLight ? "text-slate-600" : "text-slate-300"}>
                    Tampilkan Label
                  </span>
                </label>

                {targetLinkedObject && targetLinkedObject.label && (
                  <button
                    type="button"
                    onClick={() => onUpdateElement({ ...element, label: targetLinkedObject.label })}
                    className="text-[10px] font-bold text-amber-500 hover:text-amber-600 bg-amber-50 hover:bg-amber-100 border border-amber-300 px-2 py-0.5 rounded transition-all cursor-pointer flex items-center gap-1"
                    title={`Samakan nama dengan "${targetLinkedObject.label}"`}
                  >
                    <Zap className="w-2.5 h-2.5" /> Samakan Label
                  </button>
                )}
              </div>
            </div>

            <input
              type="text"
              value={element.label || ""}
              onChange={(e) => onUpdateElement({ ...element, label: e.target.value })}
              placeholder={isDropZone ? "misal: Kotak Jawaban Dada" : "misal: Paru-Paru"}
              className={`w-full border rounded-lg px-3 py-2 font-medium focus:border-indigo-500 focus:outline-none text-xs ${
                isLight
                  ? "bg-slate-50 border-slate-300 text-slate-800"
                  : "bg-slate-900 border-slate-700/80 text-white"
              }`}
            />
          </div>

          {/* Catatan Pembahasan / Hint Tooltip */}
          <div className="p-3 bg-slate-800/80 rounded-xl border border-slate-700/80 space-y-1.5">
            <label className="block text-[11px] font-bold text-amber-300 flex items-center gap-1.5">
              <HelpCircle className="w-3.5 h-3.5 text-amber-400" /> Catatan Pembahasan / Hint (Saat Salah)
            </label>
            <textarea
              rows={2}
              value={element.explanationNote || ""}
              onChange={(e) => onUpdateElement({ ...element, explanationNote: e.target.value })}
              placeholder="misal: Ribosom bertugas merakit protein, bukan penyuplai energi sel."
              className="w-full bg-slate-900 border border-slate-700/80 rounded-lg p-2.5 text-white font-medium focus:border-amber-500 focus:outline-none text-xs leading-relaxed resize-y"
            />
            <p className="text-[10px] text-slate-400">
              💡 Teks ini akan muncul sebagai tooltip bantuan saat siswa mengecek jawaban yang belum tepat.
            </p>
          </div>

          {/* Mode Desain & Kapasitas Dropzone */}
          {isDropZone && (
            <div className="p-3 bg-slate-800/80 rounded-xl border border-slate-700/80 space-y-3">
              {/* 1. Opasitas Background Dropzone (0% Stealth Canva s/d 100% Solid) */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-bold text-slate-200 flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-indigo-400" />
                    Opasitas Latar Latar Dropzone
                  </label>
                  <span className="text-[10px] font-mono font-extrabold text-amber-300 bg-slate-900 border border-slate-700 px-2 py-0.5 rounded-full">
                    {(element as DropZoneElement).bgOpacity ?? ((element as DropZoneElement).visualMode === "stealth" ? 0 : 40)}%
                  </span>
                </div>

                <input
                  type="range"
                  min="0"
                  max="100"
                  step="5"
                  value={(element as DropZoneElement).bgOpacity ?? ((element as DropZoneElement).visualMode === "stealth" ? 0 : 40)}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    onUpdateElement({
                      ...element,
                      bgOpacity: val,
                      visualMode: val === 0 ? "stealth" : "visible",
                    });
                  }}
                  className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                />

                <div className="grid grid-cols-4 gap-1 pt-1">
                  {[
                    { label: "0% Stealth", val: 0 },
                    { label: "30% Soft", val: 30 },
                    { label: "70% Glass", val: 70 },
                    { label: "100% Solid", val: 100 },
                  ].map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() =>
                        onUpdateElement({
                          ...element,
                          bgOpacity: preset.val,
                          visualMode: preset.val === 0 ? "stealth" : "visible",
                        })
                      }
                      className={`py-1 text-[9px] font-bold rounded-md border transition-all cursor-pointer ${
                        ((element as DropZoneElement).bgOpacity ?? ((element as DropZoneElement).visualMode === "stealth" ? 0 : 40)) === preset.val
                          ? "bg-indigo-900 border-indigo-400 text-indigo-200 shadow"
                          : "bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200"
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* 2. Toggle Border Stealth / Dash / Solid */}
              <div className="pt-2.5 border-t border-slate-800 space-y-2">
                <label className="block text-[11px] font-bold text-slate-200">
                  Gaya Garis Batas (Border)
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateElement({
                        ...element,
                        showBorder: true,
                        borderStyle: "dashed",
                      })
                    }
                    className={`py-2 px-1.5 rounded-xl border text-center transition-all cursor-pointer ${
                      ((element as DropZoneElement).borderStyle || "dashed") === "dashed" && (element as DropZoneElement).showBorder !== false
                        ? "bg-indigo-950 border-indigo-400 text-indigo-200 font-bold ring-1 ring-indigo-400/50"
                        : "bg-slate-900 border-slate-800 text-slate-400 hover:bg-slate-850"
                    }`}
                  >
                    <div className="text-[11px] font-bold">🔳 Dashed</div>
                    <div className="text-[9px] text-slate-400 mt-0.5">Garis Putus</div>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      onUpdateElement({
                        ...element,
                        showBorder: true,
                        borderStyle: "solid",
                      })
                    }
                    className={`py-2 px-1.5 rounded-xl border text-center transition-all cursor-pointer ${
                      (element as DropZoneElement).borderStyle === "solid" && (element as DropZoneElement).showBorder !== false
                        ? "bg-indigo-950 border-indigo-400 text-indigo-200 font-bold ring-1 ring-indigo-400/50"
                        : "bg-slate-900 border-slate-800 text-slate-400 hover:bg-slate-850"
                    }`}
                  >
                    <div className="text-[11px] font-bold">⏹️ Solid</div>
                    <div className="text-[9px] text-slate-400 mt-0.5">Garis Utuh</div>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      onUpdateElement({
                        ...element,
                        showBorder: false,
                        borderStyle: "none",
                        visualMode: "stealth",
                        bgOpacity: 0,
                      })
                    }
                    className={`py-2 px-1.5 rounded-xl border text-center transition-all cursor-pointer ${
                      (element as DropZoneElement).borderStyle === "none" || (element as DropZoneElement).showBorder === false
                        ? "bg-purple-950 border-purple-400 text-purple-200 font-bold ring-1 ring-purple-400/50"
                        : "bg-slate-900 border-slate-800 text-slate-400 hover:bg-slate-850"
                    }`}
                  >
                    <div className="text-[11px] font-bold">👻 Stealth</div>
                    <div className="text-[9px] text-slate-400 mt-0.5">Tanpa Garis</div>
                  </button>
                </div>
              </div>

              {/* Color & Border Radius Customization for DropZone */}
              <ColorAndRadiusInspectorSection
                isLight={isLight}
                values={{
                  borderRadius: (element as DropZoneElement).borderRadius,
                  backgroundColor: (element as DropZoneElement).backgroundColor,
                  textColor: (element as DropZoneElement).textColor,
                  borderColor: (element as DropZoneElement).borderColor,
                }}
                defaultRadius={12}
                title="Kustomisasi Warna & Border Target"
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

              {/* 3. Kapasitas & Mode Pasangan */}
              <div className="pt-2.5 border-t border-slate-800 space-y-2">
                <label className="block text-[11px] font-bold text-slate-200">
                  Tipe Kapasitas Pasangan Drop Zone
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateElement({
                        ...element,
                        capacityMode: "single",
                      })
                    }
                    className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                      ((element as DropZoneElement).capacityMode || "single") === "single"
                        ? "bg-indigo-950 border-indigo-500 text-indigo-200 font-bold ring-1 ring-indigo-500/50"
                        : "bg-slate-900 border-slate-800 text-slate-400 hover:bg-slate-850"
                    }`}
                  >
                    <div className="text-xs font-bold text-slate-200">1️⃣ Single Pair</div>
                    <div className="text-[10px] text-slate-400 font-normal mt-0.5 leading-tight">
                      Menerima 1 item saja
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      onUpdateElement({
                        ...element,
                        capacityMode: "multi",
                      })
                    }
                    className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                      (element as DropZoneElement).capacityMode === "multi"
                        ? "bg-emerald-950 border-emerald-500 text-emerald-200 font-bold ring-1 ring-emerald-500/50"
                        : "bg-slate-900 border-slate-800 text-slate-400 hover:bg-slate-850"
                    }`}
                  >
                    <div className="text-xs font-bold text-emerald-300">📦 Multi / Kategori</div>
                    <div className="text-[10px] text-slate-400 font-normal mt-0.5 leading-tight">
                      Menerima banyak item
                    </div>
                  </button>
                </div>

                {(element as DropZoneElement).capacityMode === "multi" && (
                  <div className="space-y-2 pt-1">
                    <div className="p-2.5 bg-emerald-950/40 rounded-lg border border-emerald-500/30 text-[10px] text-emerald-200 space-y-1">
                      <div className="font-bold flex items-center gap-1 text-emerald-300">
                        ✨ Mode Multi Kategori Aktif
                      </div>
                      <p className="text-slate-300 leading-snug">
                        Item yang dimasukkan akan ditata rapi secara sejajar (tidak menumpuk/tertimbun).
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <label className="text-[10px] text-slate-300 font-semibold shrink-0">
                        Batas Maksimal Item:
                      </label>
                      <input
                        type="number"
                        min="1"
                        max="20"
                        value={(element as DropZoneElement).maxCapacity ?? ""}
                        onChange={(e) =>
                          onUpdateElement({
                            ...element,
                            maxCapacity: e.target.value ? Number(e.target.value) : undefined,
                          })
                        }
                        placeholder="Tanpa Batas"
                        className="bg-slate-900 border border-slate-800 rounded px-2 py-1 text-white text-xs w-24 text-center focus:border-indigo-500 focus:outline-none"
                      />
                    </div>

                    <div className="flex items-center gap-2 pt-2 border-t border-slate-800/60">
                      <label className="text-[10px] text-slate-300 font-semibold shrink-0 w-16">
                        Grid Baris:
                      </label>
                      <input
                        type="number"
                        min="1"
                        max="10"
                        value={(element as DropZoneElement).gridLayout?.rows ?? ""}
                        onChange={(e) =>
                          onUpdateElement({
                            ...element,
                            gridLayout: {
                              rows: Number(e.target.value) || 1,
                              cols: (element as DropZoneElement).gridLayout?.cols || 1,
                            },
                          })
                        }
                        placeholder="Auto"
                        className="bg-slate-900 border border-slate-800 rounded px-2 py-1 text-white text-xs w-16 text-center focus:border-indigo-500 focus:outline-none"
                      />
                      <label className="text-[10px] text-slate-300 font-semibold shrink-0 ml-2">
                        Kolom:
                      </label>
                      <input
                        type="number"
                        min="1"
                        max="10"
                        value={(element as DropZoneElement).gridLayout?.cols ?? ""}
                        onChange={(e) =>
                          onUpdateElement({
                            ...element,
                            gridLayout: {
                              rows: (element as DropZoneElement).gridLayout?.rows || 1,
                              cols: Number(e.target.value) || 1,
                            },
                          })
                        }
                        placeholder="Auto"
                        className="bg-slate-900 border border-slate-800 rounded px-2 py-1 text-white text-xs w-16 text-center focus:border-indigo-500 focus:outline-none"
                      />
                    </div>
                    <div className="flex justify-end">
                      <button
                         type="button"
                         onClick={() => {
                           const el = { ...element } as any;
                           delete el.gridLayout;
                           onUpdateElement(el);
                         }}
                         className="text-[9px] text-slate-400 hover:text-slate-200 transition-colors"
                      >
                         Reset Grid Auto
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* 4. Pengaturan Grup Aktivitas (Activity Group ID) */}
              <div className="pt-2.5 border-t border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block text-[11px] font-bold text-slate-200">
                    ID Grup Aktivitas (Activity Group)
                  </label>
                  <span className="text-[9px] text-slate-400">Pengelompokan Game</span>
                </div>

                <input
                  type="text"
                  value={element.activityGroupId || ""}
                  onChange={(e) =>
                    onUpdateElement({
                      ...element,
                      activityGroupId: e.target.value,
                    })
                  }
                  placeholder="misal: Group_Sistem_Pernapasan"
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white focus:border-indigo-500 focus:outline-none font-mono"
                />

                {onBatchUpdateElements && (
                  <button
                    type="button"
                    onClick={() => {
                      const groupIdToSet = element.activityGroupId || `Group_${Date.now()}`;
                      const updated = [...draggablesInSlide, ...dropZonesInSlide].map((item) => ({
                        ...item,
                        activityGroupId: groupIdToSet,
                      }));
                      onBatchUpdateElements(updated);
                      if (!element.activityGroupId) {
                        onUpdateElement({ ...element, activityGroupId: groupIdToSet });
                      }
                    }}
                    className="w-full py-1.5 px-2 bg-slate-900 hover:bg-slate-850 text-indigo-300 font-bold text-[10px] rounded-lg border border-indigo-500/30 flex items-center justify-center gap-1 cursor-pointer transition-colors"
                  >
                    <Zap className="w-3 h-3 text-amber-400" />
                    <span>Samakan ID Grup ke Semua Item Slide Ini</span>
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Target Select Dropdown & Quick Click Pairing Badges */}
          <div className="p-3 bg-slate-800/80 rounded-xl border border-slate-700/80 space-y-3">
            {/* Auto-Align Bank Draggables Layout Buttons */}
            {draggablesInSlide.length > 0 && onBatchUpdateElements && (
              <div className="p-2.5 bg-indigo-950/40 rounded-lg border border-indigo-500/30 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-indigo-200 flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                    Auto-Rapikan Bank Item Draggable ({draggablesInSlide.length} item)
                  </span>
                </div>
                <p className="text-[10px] text-slate-300 leading-tight">
                  Atur posisi awal semua pilihan jawaban agar tersusun rapi secara otomatis sebelum di-drag siswa:
                </p>
                <div className="grid grid-cols-2 gap-1.5 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      const minX = Math.min(...draggablesInSlide.map((d) => d.initialTransform.x));
                      const minY = Math.min(...draggablesInSlide.map((d) => d.initialTransform.y));
                      const startX = isFinite(minX) ? Math.max(30, minX) : 60;
                      const startY = isFinite(minY) ? Math.max(30, minY) : 100;
                      const gapY = 12;
                      const updated = draggablesInSlide.map((drag, idx) => {
                        const h = drag.initialTransform.height || 42;
                        return {
                          ...drag,
                          initialTransform: {
                            ...drag.initialTransform,
                            x: startX,
                            y: Math.round(startY + idx * (h + gapY)),
                          },
                        };
                      });
                      onBatchUpdateElements(updated);
                    }}
                    className="px-2 py-1.5 bg-slate-900 hover:bg-slate-800 text-indigo-200 border border-slate-700 hover:border-indigo-400 rounded-lg text-[10px] font-bold transition-all flex items-center justify-center gap-1 cursor-pointer"
                  >
                    📐 Tumpuk Vertikal
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const minX = Math.min(...draggablesInSlide.map((d) => d.initialTransform.x));
                      const minY = Math.min(...draggablesInSlide.map((d) => d.initialTransform.y));
                      const startX = isFinite(minX) ? Math.max(30, minX) : 60;
                      const startY = isFinite(minY) ? Math.max(30, minY) : 100;
                      const gapX = 12;
                      const updated = draggablesInSlide.map((drag, idx) => {
                        const w = drag.initialTransform.width || 140;
                        return {
                          ...drag,
                          initialTransform: {
                            ...drag.initialTransform,
                            x: Math.round(startX + idx * (w + gapX)),
                            y: startY,
                          },
                        };
                      });
                      onBatchUpdateElements(updated);
                    }}
                    className="px-2 py-1.5 bg-slate-900 hover:bg-slate-800 text-indigo-200 border border-slate-700 hover:border-indigo-400 rounded-lg text-[10px] font-bold transition-all flex items-center justify-center gap-1 cursor-pointer"
                  >
                    📏 Baris Horisontal
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const minX = Math.min(...draggablesInSlide.map((d) => d.initialTransform.x));
                      const minY = Math.min(...draggablesInSlide.map((d) => d.initialTransform.y));
                      const startX = isFinite(minX) ? Math.max(30, minX) : 60;
                      const startY = isFinite(minY) ? Math.max(30, minY) : 100;
                      const gapX = 12;
                      const gapY = 12;
                      const updated = draggablesInSlide.map((drag, idx) => {
                        const w = drag.initialTransform.width || 140;
                        const h = drag.initialTransform.height || 42;
                        const col = idx % 2;
                        const row = Math.floor(idx / 2);
                        return {
                          ...drag,
                          initialTransform: {
                            ...drag.initialTransform,
                            x: Math.round(startX + col * (w + gapX)),
                            y: Math.round(startY + row * (h + gapY)),
                          },
                        };
                      });
                      onBatchUpdateElements(updated);
                    }}
                    className="px-2 py-1.5 bg-slate-900 hover:bg-slate-800 text-indigo-200 border border-slate-700 hover:border-indigo-400 rounded-lg text-[10px] font-bold transition-all flex items-center justify-center gap-1 cursor-pointer"
                  >
                    📊 Grid 2 Kolom
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const minX = Math.min(...draggablesInSlide.map((d) => d.initialTransform.x));
                      const minY = Math.min(...draggablesInSlide.map((d) => d.initialTransform.y));
                      const startX = isFinite(minX) ? Math.max(30, minX) : 60;
                      const startY = isFinite(minY) ? Math.max(30, minY) : 100;
                      const gapX = 12;
                      const gapY = 12;
                      const updated = draggablesInSlide.map((drag, idx) => {
                        const w = drag.initialTransform.width || 140;
                        const h = drag.initialTransform.height || 42;
                        const col = idx % 3;
                        const row = Math.floor(idx / 3);
                        return {
                          ...drag,
                          initialTransform: {
                            ...drag.initialTransform,
                            x: Math.round(startX + col * (w + gapX)),
                            y: Math.round(startY + row * (h + gapY)),
                          },
                        };
                      });
                      onBatchUpdateElements(updated);
                    }}
                    className="px-2 py-1.5 bg-slate-900 hover:bg-slate-800 text-indigo-200 border border-slate-700 hover:border-indigo-400 rounded-lg text-[10px] font-bold transition-all flex items-center justify-center gap-1 cursor-pointer"
                  >
                    📊 Grid 3 Kolom
                  </button>
                </div>
              </div>
            )}

            <div className="flex items-center justify-between">
              <label className="block text-[11px] font-bold text-slate-200">
                {isDropZone
                  ? element.capacityMode === "multi"
                    ? "Pilih Draggable Pasangan (Bisa Banyak Item)"
                    : "Pilih Item Draggable yang Tepat"
                  : "Pilih Target Drop Zone yang Tepat"}
              </label>
              <span className="text-[10px] text-indigo-400 font-medium">⚡ Klik Pasangkan</span>
            </div>

            {/* Dropdown Selector */}
            {isDropZone ? (
              <select
                value={element.acceptsDraggableId || ""}
                onChange={(e) =>
                  onUpdateElement({
                    ...element,
                    acceptsDraggableId: e.target.value,
                    acceptsDraggableIds: e.target.value
                      ? Array.from(new Set([...(element.acceptsDraggableIds || []), e.target.value]))
                      : element.acceptsDraggableIds,
                  })
                }
                className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-white font-medium focus:border-indigo-500 focus:outline-none text-xs cursor-pointer"
              >
                <option value="">-- Pilih Draggable Utama --</option>
                {draggablesInSlide.map((drag, idx) => (
                  <option key={drag.id} value={drag.id}>
                    🧩 Pasangan {idx + 1}: {drag.label || "Draggable"} ({drag.id.slice(0, 6)})
                  </option>
                ))}
              </select>
            ) : (
              <select
                value={element.correctZoneId || ""}
                onChange={(e) =>
                  onUpdateElement({
                    ...element,
                    correctZoneId: e.target.value,
                    correctZoneIds: e.target.value
                      ? Array.from(new Set([...(element.correctZoneIds || []), e.target.value]))
                      : element.correctZoneIds,
                  })
                }
                className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-white font-medium focus:border-indigo-500 focus:outline-none text-xs cursor-pointer"
              >
                <option value="">-- Pilih Target Drop Zone Utama --</option>
                {dropZonesInSlide.map((zone, idx) => (
                  <option key={zone.id} value={zone.id}>
                    🎯 Target {idx + 1}: {zone.label || "Drop Zone"} ({zone.id.slice(0, 6)})
                  </option>
                ))}
              </select>
            )}

            {/* Visual Quick Click Badges */}
            <div className="space-y-1.5 pt-1 border-t border-slate-800/80">
              <span className="text-[10px] font-semibold text-slate-400 block">
                {isDropZone && element.capacityMode === "multi"
                  ? "Klik badge item di bawah untuk tambah/hapus pasangan kategori:"
                  : "Atau klik cepat badge di bawah untuk menghubungkan langsung:"}
              </span>

              <div className="flex flex-wrap gap-1.5">
                {isDropZone
                  ? draggablesInSlide.map((drag, idx) => {
                      const isMulti = element.capacityMode === "multi";
                      const isConnected = isMulti
                        ? (element.acceptsDraggableIds || []).includes(drag.id) || element.acceptsDraggableId === drag.id
                        : element.acceptsDraggableId === drag.id;

                      return (
                        <button
                          key={drag.id}
                          type="button"
                          onClick={() => {
                            if (isMulti) {
                              const currentList = element.acceptsDraggableIds || (element.acceptsDraggableId ? [element.acceptsDraggableId] : []);
                              const exists = currentList.includes(drag.id);
                              const nextList = exists
                                ? currentList.filter((id) => id !== drag.id)
                                : [...currentList, drag.id];

                              onUpdateElement({
                                ...element,
                                acceptsDraggableIds: nextList,
                                acceptsDraggableId: nextList[0] || "",
                              });
                            } else {
                              onUpdateElement({
                                ...element,
                                acceptsDraggableId: isConnected ? "" : drag.id,
                                acceptsDraggableIds: isConnected ? [] : [drag.id],
                              });
                            }
                          }}
                          className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                            isConnected
                              ? "bg-indigo-950 border-indigo-500 text-indigo-200 ring-1 ring-indigo-500/50 shadow-sm"
                              : "bg-slate-900 border-slate-800 text-slate-400 hover:bg-slate-850 hover:text-slate-200"
                          }`}
                        >
                          <span>{isConnected ? "✅" : "🧩"}</span>
                          <span>Pasangan {idx + 1}: {drag.label || "Item"}</span>
                        </button>
                      );
                    })
                  : dropZonesInSlide.map((zone, idx) => {
                      const isConnected = element.correctZoneId === zone.id || (element.correctZoneIds || []).includes(zone.id);

                      return (
                        <button
                          key={zone.id}
                          type="button"
                          onClick={() => {
                            onUpdateElement({
                              ...element,
                              correctZoneId: isConnected ? "" : zone.id,
                              correctZoneIds: isConnected ? [] : [zone.id],
                            });
                          }}
                          className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                            isConnected
                              ? "bg-emerald-950 border-emerald-500 text-emerald-200 ring-1 ring-emerald-500/50 shadow-sm"
                              : "bg-slate-900 border-slate-800 text-slate-400 hover:bg-slate-850 hover:text-slate-200"
                          }`}
                        >
                          <span>{isConnected ? "✅" : "🎯"}</span>
                          <span>Target {idx + 1}: {zone.label || "Zone"}</span>
                        </button>
                      );
                    })}

                {((isDropZone && draggablesInSlide.length === 0) || (!isDropZone && dropZonesInSlide.length === 0)) && (
                  <p className="text-[10px] text-amber-400 font-medium py-1">
                    ⚠️ Belum ada {isDropZone ? "item draggable" : "target drop zone"} di slide ini. Tambahkan item lebih dulu!
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Draggable Image Upload */}
          {!isDropZone && (
            <div className="p-3 bg-slate-800/80 rounded-xl border border-slate-700/80 space-y-2">
              <label className="block text-[11px] font-bold text-slate-300">
                Gambar Item Draggable (Opsional)
              </label>

              {element.src && element.src.trim() !== "" ? (
                <div className="relative rounded-lg overflow-hidden border border-slate-700 bg-slate-900 group p-1">
                  <img
                    src={element.src}
                    alt={element.label}
                    className="w-full h-24 object-contain"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none';
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => onUpdateElement({ ...element, src: "" })}
                    className="absolute top-2 right-2 p-1.5 bg-red-600 hover:bg-red-500 text-white rounded-lg text-xs font-bold shadow-md cursor-pointer"
                    title="Hapus Gambar Item"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : null}

              <input
                type="text"
                value={element.src || ""}
                onChange={(e) => onUpdateElement({ ...element, src: e.target.value })}
                placeholder="URL Gambar Item (https://...)"
                className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white focus:border-indigo-500 focus:outline-none"
              />

              <label className="cursor-pointer py-1.5 px-3 bg-slate-900 hover:bg-slate-850 text-slate-200 rounded-lg text-xs font-bold text-center border border-slate-700 transition-colors flex items-center justify-center gap-1.5 w-full">
                <Upload className="w-3.5 h-3.5 text-indigo-400" /> Upload Gambar Item
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const reader = new FileReader();
                      reader.onload = (ev) => {
                        const base64 = ev.target?.result as string;
                        if (base64) {
                          onUpdateElement({ ...element, src: base64 });
                        }
                      };
                      reader.readAsDataURL(file);
                    }
                  }}
                  className="hidden"
                />
              </label>
            </div>
          )}

          {/* Color & Border Radius Customization for Draggable Item */}
          {!isDropZone && (
            <ColorAndRadiusInspectorSection
              isLight={isLight}
              values={{
                borderRadius: (element as DraggableElement).borderRadius,
                backgroundColor: (element as DraggableElement).backgroundColor,
                textColor: (element as DraggableElement).textColor,
                borderColor: (element as DraggableElement).borderColor,
              }}
              defaultRadius={12}
              title="Kustomisasi Warna & Border Item Draggable"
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
          )}
        </div>
      )}

      {/* TAB 2: BOARD DIAGRAM & PRESETS */}
      {activeTab === "board" && (
        <div className="space-y-3.5 animate-in fade-in duration-150">
          <div className="space-y-2 p-3 bg-slate-800/80 rounded-xl border border-slate-700/80">
            <div className="flex items-center justify-between">
              <label className="block text-[11px] font-bold text-slate-200">
                Gambar Diagram Aktivitas (Board)
              </label>
              {element.boardImage && (
                <button
                  type="button"
                  onClick={() => onUpdateElement({ ...element, boardImage: "" })}
                  className="text-[10px] text-red-400 hover:text-red-300 cursor-pointer"
                >
                  Hapus Diagram
                </button>
              )}
            </div>
            <p className="text-[10px] text-slate-400">
              Menampilkan diagram latar khusus aktivitas (misal: organ tubuh, peta, siklus) di bawah target drop zone.
            </p>

            {/* Board Image Preview */}
            {element.boardImage && element.boardImage.trim() !== "" ? (
              <div className="relative rounded-lg overflow-hidden border border-slate-700 bg-slate-900 group">
                <img
                  src={element.boardImage}
                  alt="Board Activity"
                  className="w-full h-28 object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = 'none';
                  }}
                />
              </div>
            ) : (
              <div className="p-3 border-2 border-dashed border-slate-800 rounded-lg text-center bg-slate-900/50">
                <ImageIcon className="w-6 h-6 text-slate-500 mx-auto mb-1" />
                <span className="text-[11px] text-slate-400 block font-medium">
                  Belum ada diagram khusus
                </span>
              </div>
            )}

            {/* URL Input */}
            <input
              type="text"
              value={element.boardImage || ""}
              onChange={(e) => onUpdateElement({ ...element, boardImage: e.target.value })}
              placeholder="https://... atau data:image/..."
              className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white focus:border-indigo-500 focus:outline-none"
            />

            {/* Upload File Input */}
            <label className="cursor-pointer py-1.5 px-3 bg-slate-900 hover:bg-slate-850 text-slate-200 rounded-lg text-xs font-bold text-center border border-slate-700 transition-colors flex items-center justify-center gap-1.5 w-full">
              <Upload className="w-3.5 h-3.5 text-indigo-400" /> Upload File Gambar Diagram
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    const reader = new FileReader();
                    reader.onload = (ev) => {
                      const base64 = ev.target?.result as string;
                      if (base64) {
                        onUpdateElement({ ...element, boardImage: base64 });
                      }
                    };
                    reader.readAsDataURL(file);
                  }
                }}
                className="hidden"
              />
            </label>
          </div>

          {/* Preset Selector */}
          <div className="p-3 bg-slate-800/80 rounded-xl border border-slate-700/80 space-y-2">
            <label className="text-[11px] font-bold text-slate-300 block">
              Pilih Preset Diagram Pendidikan
            </label>
            <div className="grid grid-cols-2 gap-1.5">
              {PRESET_DIAGRAMS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onUpdateElement({ ...element, boardImage: preset.url })}
                  className={`p-2 text-left rounded-lg border text-[10px] transition-all cursor-pointer ${
                    element.boardImage === preset.url
                      ? "bg-indigo-950/90 border-indigo-400 text-indigo-200 font-bold ring-1 ring-indigo-400/50"
                      : "bg-slate-900 border-slate-800 text-slate-400 hover:bg-slate-800 hover:text-slate-200"
                  }`}
                >
                  <div className="truncate font-bold text-slate-200">{preset.name}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: RULES & BEHAVIORS */}
      {activeTab === "rules" && (
        <div className="space-y-3.5 animate-in fade-in duration-150">
          {/* Mode Evaluasi */}
          <div className="p-3 bg-slate-800/80 rounded-xl border border-slate-700/80 space-y-2">
            <label className="block text-[11px] font-bold text-slate-200">
              Mode Evaluasi Jawaban
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onUpdateElement({ ...element, evaluationMode: "instant" })}
                className={`p-2.5 rounded-lg border text-left transition-all cursor-pointer ${
                  (element.evaluationMode || "instant") === "instant"
                    ? "bg-indigo-950 border-indigo-500 text-indigo-200 font-bold ring-1 ring-indigo-500/50"
                    : "bg-slate-900 border-slate-800 text-slate-400 hover:bg-slate-850"
                }`}
              >
                <div className="text-xs font-bold text-slate-200">⚡ Instant</div>
                <div className="text-[10px] text-slate-400 font-normal mt-0.5">
                  Cek langsung saat drop
                </div>
              </button>

              <button
                type="button"
                onClick={() => onUpdateElement({ ...element, evaluationMode: "manual" })}
                className={`p-2.5 rounded-lg border text-left transition-all cursor-pointer ${
                  element.evaluationMode === "manual"
                    ? "bg-indigo-950 border-indigo-500 text-indigo-200 font-bold ring-1 ring-indigo-500/50"
                    : "bg-slate-900 border-slate-800 text-slate-400 hover:bg-slate-850"
                }`}
              >
                <div className="text-xs font-bold text-slate-200">🔘 Manual</div>
                <div className="text-[10px] text-slate-400 font-normal mt-0.5">
                  Tekan "Periksa" akhir
                </div>
              </button>
            </div>
          </div>

          {/* Behavior Toggles */}
          <div className="p-3 bg-slate-800/80 rounded-xl border border-slate-700/80 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <label className="text-xs font-bold text-slate-200 block">
                  Bounce Back Jika Salah
                </label>
                <span className="text-[10px] text-slate-400 block">
                  Kembali ke awal bila pasangan salah
                </span>
              </div>
              <input
                type="checkbox"
                checked={(element.onWrongDrop || "bounce") === "bounce"}
                onChange={(e) =>
                  onUpdateElement({
                    ...element,
                    onWrongDrop: e.target.checked ? "bounce" : "stay",
                  })
                }
                className="w-4 h-4 accent-indigo-600 rounded cursor-pointer shrink-0"
              />
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-800/80">
              <div>
                <label className="text-xs font-bold text-slate-200 block">
                  Kunci Jika Benar
                </label>
                <span className="text-[10px] text-slate-400 block">
                  Tidak dapat digeser lagi setelah benar
                </span>
              </div>
              <input
                type="checkbox"
                checked={element.lockOnCorrect !== false}
                onChange={(e) =>
                  onUpdateElement({
                    ...element,
                    lockOnCorrect: e.target.checked,
                  })
                }
                className="w-4 h-4 accent-indigo-600 rounded cursor-pointer shrink-0"
              />
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-800/80">
              <div>
                <label className="text-xs font-bold text-slate-200 block">
                  Tampilkan Banner Instruksi
                </label>
                <span className="text-[10px] text-slate-400 block">
                  Baris instruksi di atas canvas
                </span>
              </div>
              <input
                type="checkbox"
                checked={element.showInstructionBanner !== false}
                onChange={(e) =>
                  onUpdateElement({
                    ...element,
                    showInstructionBanner: e.target.checked,
                  })
                }
                className="w-4 h-4 accent-indigo-600 rounded cursor-pointer shrink-0"
              />
            </div>
          </div>

          {/* Banner Text Input */}
          {element.showInstructionBanner !== false && (
            <div className="p-3 bg-slate-800/80 rounded-xl border border-slate-700/80 space-y-1.5">
              <label className="block text-[11px] font-bold text-slate-300">
                Teks Banner Instruksi
              </label>
              <input
                type="text"
                value={element.instructionText ?? "Tariklah pasangan item ke area yang sesuai!"}
                onChange={(e) =>
                  onUpdateElement({
                    ...element,
                    instructionText: e.target.value,
                  })
                }
                placeholder="Tariklah pasangan item ke area yang sesuai!"
                className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-white text-xs font-medium focus:border-indigo-500 focus:outline-none"
              />
            </div>
          )}

          {/* Feedback Evaluasi Jawaban Salah Input */}
          <div className="p-3 bg-slate-800/80 rounded-xl border border-slate-700/80 space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="block text-[11px] font-bold text-amber-300 flex items-center gap-1">
                <span>💡</span>
                <span>Teks Pembahasan Evaluasi (Feedback Salah)</span>
              </label>
              <span className="text-[9px] text-slate-400 font-mono">Status Salah ❌</span>
            </div>
            <textarea
              rows={2}
              value={element.wrongAnswerFeedback ?? element.evaluationExplanation ?? element.explanationNote ?? ""}
              onChange={(e) =>
                onUpdateElement({
                  ...element,
                  wrongAnswerFeedback: e.target.value,
                  evaluationExplanation: e.target.value,
                  explanationNote: e.target.value,
                })
              }
              placeholder="contoh: Salah! Mitokondria adalah penyuplai ATP, bukan pusat kendali sel."
              className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-white text-xs font-medium focus:border-amber-400 focus:outline-none resize-none"
            />
            <p className="text-[10px] text-slate-400 leading-tight">
              Teks ini <strong>hanya muncul setelah siswa menekan tombol [ Periksa Jawaban ]</strong> jika posisi item salah.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
