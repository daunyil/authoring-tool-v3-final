import React, { useState } from "react";
import { DropZoneElement, DraggableElement, SlideElement } from "../../types";
import { X, Sparkles, Layers, ArrowRight, CheckCircle2, ListFilter, FolderKanban } from "lucide-react";

interface BatchPairCreatorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddBatchPairs: (newElements: SlideElement[]) => void;
  existingElementsCount: number;
}

export const BatchPairCreatorModal: React.FC<BatchPairCreatorModalProps> = ({
  isOpen,
  onClose,
  onAddBatchPairs,
  existingElementsCount,
}) => {
  const [batchMode, setBatchMode] = useState<"list" | "category">("list");
  const [inputText, setInputText] = useState<string>(
    "Paru-Paru = Dada | Paru-paru adalah organ pernapasan utama di dalam rongga dada.\n5 x 5 = 25 | Hasil perkalian 5 dengan 5 adalah 25.\nJakarta = Indonesia | Jakarta adalah ibu kota negara Indonesia.\nMerah = Warna Primer | Merah termasuk dalam warna dasar/primer."
  );
  const [autoGenerateFeedback, setAutoGenerateFeedback] = useState<boolean>(true);

  if (!isOpen) return null;

  const handleModeChange = (mode: "list" | "category") => {
    setBatchMode(mode);
    if (mode === "list") {
      setInputText(
        "Paru-Paru = Dada | Paru-paru adalah organ pernapasan utama di dalam rongga dada.\n5 x 5 = 25 | Hasil perkalian 5 dengan 5 adalah 25.\nJakarta = Indonesia | Jakarta adalah ibu kota negara Indonesia.\nMerah = Warna Primer | Merah termasuk dalam warna dasar/primer."
      );
    } else {
      setInputText(
        "Mamalia = Sapi, Kucing, Paus | Mamalia adalah hewan menyusui.\nReptil = Ular, Buaya, Komodo | Reptil adalah hewan melata berdarah dingin.\nUnggas = Ayam, Bebek, Burung | Unggas adalah kelompok unggas berkaki dua dan bersayap."
      );
    }
  };

  // Parse lines into pairs or categories with optional feedback explanation
  const parsedData = inputText
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .map((line) => {
      // Split by pipe '|' first for explanation
      const pipeParts = line.split("|");
      const mainContent = pipeParts[0].trim();
      const customFeedback = pipeParts[1] ? pipeParts[1].trim() : "";

      const parts = mainContent.split(/=|:|->|\t/);
      if (batchMode === "category") {
        const categoryName = parts[0]?.trim() || mainContent;
        const rawItems = parts[1] ? parts[1].split(",") : [mainContent];
        const items = rawItems.map((item) => item.trim()).filter((item) => item.length > 0);
        return {
          categoryName,
          items,
          customFeedback,
        };
      } else {
        if (parts.length >= 2) {
          return {
            dragLabel: parts[0].trim(),
            zoneLabel: parts[1].trim(),
            customFeedback,
          };
        } else {
          return {
            dragLabel: mainContent,
            zoneLabel: mainContent,
            customFeedback,
          };
        }
      }
    });

  const handleGenerate = () => {
    if (parsedData.length === 0) return;

    const ts = Date.now();
    const activityGroupId = `act_group_${ts}_${Math.floor(Math.random() * 1000)}`;
    const newElements: SlideElement[] = [];

    const itemWidth = 180;
    const startY = 100 + (existingElementsCount % 3) * 20;
    const startDragX = 80;
    const startZoneX = 640;

    if (batchMode === "category") {
      let currentDragRow = 0;

      parsedData.forEach((cat, catIdx) => {
        const categoryData = cat as { categoryName: string; items: string[]; customFeedback?: string };
        const zoneId = `zone_cat_${ts}_${catIdx}`;
        const draggableIdsForZone: string[] = [];
        const zoneHeight = Math.max(100, Math.min(220, Math.ceil(categoryData.items.length / 2) * 55 + 30));
        const zoneY = Math.min(startY + catIdx * (zoneHeight + 20), 520);

        const explanation =
          categoryData.customFeedback ||
          (autoGenerateFeedback ? `Item ini termasuk dalam kategori "${categoryData.categoryName}".` : undefined);

        // 1. Draggables for this category
        categoryData.items.forEach((itemText, itemIdx) => {
          const dragId = `drag_cat_${ts}_${catIdx}_${itemIdx}`;
          draggableIdsForZone.push(dragId);

          const dragX = startDragX + (currentDragRow % 2) * (itemWidth + 15);
          const dragY = Math.min(startY + Math.floor(currentDragRow / 2) * 65, 540);
          currentDragRow++;

          const itemExplanation =
            categoryData.customFeedback ||
            (autoGenerateFeedback ? `"${itemText}" tergolong dalam kelompok ${categoryData.categoryName}.` : undefined);

          const draggable: DraggableElement = {
            id: dragId,
            type: "draggable",
            label: itemText,
            correctZoneId: zoneId,
            correctZoneIds: [zoneId],
            activityGroupId: activityGroupId,
            lockOnCorrect: true,
            onWrongDrop: "bounce",
            wrongAnswerFeedback: itemExplanation,
            evaluationExplanation: itemExplanation,
            initialTransform: {
              x: dragX,
              y: dragY,
              width: itemWidth,
              height: 55,
            },
          };
          newElements.push(draggable);
        });

        // 2. Multi-Item Dropzone for Category
        const dropZone: DropZoneElement = {
          id: zoneId,
          type: "dropZone",
          label: categoryData.categoryName,
          capacityMode: "multi",
          maxCapacity: categoryData.items.length || 10,
          acceptsDraggableIds: draggableIdsForZone,
          activityGroupId: activityGroupId,
          wrongAnswerFeedback: explanation,
          evaluationExplanation: explanation,
          transform: {
            x: startZoneX,
            y: zoneY,
            width: itemWidth + 80,
            height: zoneHeight,
          },
        };

        newElements.push(dropZone);
      });
    } else {
      // List Mode (1 to 1)
      const gapY = 75;

      parsedData.forEach((item, index) => {
        const pair = item as { dragLabel: string; zoneLabel: string; customFeedback?: string };
        const pairId = `${ts}_${index}`;
        const dragId = `drag_batch_${pairId}`;
        const zoneId = `zone_batch_${pairId}`;
        const rowY = startY + index * gapY;

        const explanation =
          pair.customFeedback ||
          (autoGenerateFeedback ? `Pasangan yang tepat untuk "${pair.dragLabel}" adalah "${pair.zoneLabel}".` : undefined);

        // 1. Drop Zone Element
        const dropZone: DropZoneElement = {
          id: zoneId,
          type: "dropZone",
          label: pair.zoneLabel,
          acceptsDraggableId: dragId,
          acceptsDraggableIds: [dragId],
          capacityMode: "single",
          maxCapacity: 1,
          activityGroupId: activityGroupId,
          wrongAnswerFeedback: explanation,
          evaluationExplanation: explanation,
          transform: {
            x: startZoneX,
            y: Math.min(rowY, 520),
            width: itemWidth,
            height: 60,
          },
        };

        // 2. Draggable Element
        const draggable: DraggableElement = {
          id: dragId,
          type: "draggable",
          label: pair.dragLabel,
          correctZoneId: zoneId,
          correctZoneIds: [zoneId],
          activityGroupId: activityGroupId,
          lockOnCorrect: true,
          onWrongDrop: "bounce",
          wrongAnswerFeedback: explanation,
          evaluationExplanation: explanation,
          initialTransform: {
            x: startDragX,
            y: Math.min(rowY, 520),
            width: itemWidth,
            height: 60,
          },
        };

        newElements.push(dropZone, draggable);
      });
    }

    onAddBatchPairs(newElements);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4 animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-indigo-500/30 rounded-2xl shadow-2xl max-w-2xl w-full p-6 text-slate-100 flex flex-col gap-5 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 bg-gradient-to-tr from-indigo-600 to-purple-600 rounded-xl shadow-lg shadow-indigo-950/80 text-white">
              <Sparkles className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-white flex items-center gap-2">
                Batch Game Generator (D&D Unified Engine)
              </h2>
              <p className="text-xs text-slate-400">
                Buat 1 grup game pencocokan otomatis beserta umpan balik penjelasan jika jawaban salah!
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Selector Tabs */}
        <div className="flex gap-2 p-1 bg-slate-950 rounded-xl border border-slate-800">
          <button
            type="button"
            onClick={() => handleModeChange("list")}
            className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
              batchMode === "list"
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-950"
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-900"
            }`}
          >
            <ListFilter className="w-4 h-4" />
            <span>Mode Pasangan 1:1 (List)</span>
          </button>
          <button
            type="button"
            onClick={() => handleModeChange("category")}
            className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
              batchMode === "category"
                ? "bg-purple-600 text-white shadow-md shadow-purple-950"
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-900"
            }`}
          >
            <FolderKanban className="w-4 h-4" />
            <span>Mode Kelompok / Kategori (Multi-Item)</span>
          </button>
        </div>

        {/* Input Textarea */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="block text-xs font-bold text-indigo-300">
              {batchMode === "list" ? (
                <>Daftar Pasangan (Format: <span className="text-amber-300">Item Draggable = Target Zone | Penjelasan Salah</span>):</>
              ) : (
                <>Daftar Kategori (Format: <span className="text-amber-300">Nama Kategori = Item 1, Item 2 | Penjelasan Salah</span>):</>
              )}
            </label>
          </div>
          <textarea
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            rows={5}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3.5 text-xs font-mono text-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none resize-y leading-relaxed"
          />
          <div className="flex items-center justify-between gap-2 pt-1 text-[11px] text-slate-400">
            <p>
              💡 <strong className="text-slate-300">Tips:</strong> Pisahkan penjelasan evaluasi jika salah menggunakan tanda pipe <code className="text-amber-300 bg-slate-950 px-1 py-0.5 rounded">|</code> di ujung baris.
            </p>
            <label className="flex items-center gap-1.5 text-indigo-300 font-bold shrink-0 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={autoGenerateFeedback}
                onChange={(e) => setAutoGenerateFeedback(e.target.checked)}
                className="rounded border-slate-700 bg-slate-950 text-indigo-600 focus:ring-indigo-500"
              />
              <span>Sertakan Umpan Balik Otomatis</span>
            </label>
          </div>
        </div>

        {/* Preview Table */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-300">
              Hasil Deteksi ({parsedData.length} {batchMode === "list" ? "Pasangan" : "Kategori"} Terdeteksi)
            </span>
          </div>

          <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 max-h-48 overflow-y-auto space-y-2">
            {parsedData.length === 0 ? (
              <p className="text-xs text-slate-500 text-center py-4">Belum ada baris yang diketik.</p>
            ) : batchMode === "list" ? (
              parsedData.map((item, idx) => {
                const pair = item as { dragLabel: string; zoneLabel: string; customFeedback?: string };
                return (
                  <div
                    key={idx}
                    className="flex flex-col gap-1.5 bg-slate-900/90 border border-slate-800 rounded-lg p-2.5 text-xs"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex-1 bg-indigo-950/80 border border-indigo-500/40 text-indigo-200 px-3 py-1.5 rounded-md font-bold truncate">
                        🧩 {pair.dragLabel || "(Kosong)"}
                      </div>

                      <ArrowRight className="w-4 h-4 text-amber-400 shrink-0" />

                      <div className="flex-1 bg-amber-950/80 border border-amber-500/40 text-amber-200 px-3 py-1.5 rounded-md font-bold truncate">
                        🎯 {pair.zoneLabel || "(Kosong)"}
                      </div>
                    </div>
                    {(pair.customFeedback || autoGenerateFeedback) && (
                      <div className="text-[10px] text-slate-400 bg-slate-950/70 p-1.5 rounded border border-slate-800 flex items-center gap-1 italic">
                        <span className="text-amber-400 font-bold not-italic shrink-0">💡 Umpan Balik:</span>
                        <span className="truncate">
                          {pair.customFeedback || `Pasangan yang tepat untuk "${pair.dragLabel}" adalah "${pair.zoneLabel}".`}
                        </span>
                      </div>
                    )}
                  </div>
                );
              })
            ) : (
              parsedData.map((item, idx) => {
                const cat = item as { categoryName: string; items: string[]; customFeedback?: string };
                return (
                  <div
                    key={idx}
                    className="flex flex-col gap-2 bg-slate-900/90 border border-slate-800 rounded-lg p-3 text-xs"
                  >
                    <div className="flex items-center gap-2 text-purple-300 font-extrabold">
                      <FolderKanban className="w-4 h-4 text-purple-400" />
                      <span>Kategori: {cat.categoryName || "(Tanpa Nama)"}</span>
                      <span className="text-[10px] bg-purple-950 border border-purple-500/40 text-purple-200 px-2 py-0.5 rounded-full ml-auto">
                        {cat.items.length} Item
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5 pl-6">
                      {cat.items.map((it, iIdx) => (
                        <span
                          key={iIdx}
                          className="bg-indigo-950/80 border border-indigo-500/40 text-indigo-200 px-2.5 py-1 rounded-md font-bold text-[11px]"
                        >
                          🧩 {it}
                        </span>
                      ))}
                    </div>
                    {(cat.customFeedback || autoGenerateFeedback) && (
                      <div className="text-[10px] text-slate-400 bg-slate-950/70 p-1.5 rounded border border-slate-800 flex items-center gap-1 italic">
                        <span className="text-amber-400 font-bold not-italic shrink-0">💡 Umpan Balik:</span>
                        <span className="truncate">
                          {cat.customFeedback || `Item ini tergolong dalam kelompok ${cat.categoryName}.`}
                        </span>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-bold transition-colors cursor-pointer"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={handleGenerate}
            disabled={parsedData.length === 0}
            className="px-5 py-2.5 bg-gradient-to-r from-amber-500 via-indigo-600 to-purple-600 hover:from-amber-400 hover:to-purple-500 text-white rounded-xl text-xs font-extrabold shadow-lg shadow-indigo-950/80 flex items-center gap-2 transition-all hover:scale-102 disabled:opacity-50 cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4 text-amber-200" />
            <span>Buat 1 Game Unified ({parsedData.length} {batchMode === "list" ? "Pasangan" : "Kategori"})</span>
          </button>
        </div>
      </div>
    </div>
  );
};

