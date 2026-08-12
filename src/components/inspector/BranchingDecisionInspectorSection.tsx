import React, { useState } from "react";
import { BranchingDecisionElement, DecisionOption, Slide, ScenarioVariable } from "../../types";
import { ColorAndRadiusInspectorSection } from "./ColorAndRadiusInspectorSection";
import {
  GitFork,
  Plus,
  Trash2,
  Sliders,
  ArrowRight,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  HelpCircle,
  Settings,
  Sparkles,
  Layers,
  Image as ImageIcon,
  Upload,
  Grid,
  List,
  X,
} from "lucide-react";

interface BranchingDecisionInspectorSectionProps {
  element: BranchingDecisionElement;
  slides: Slide[];
  scenarioVariables?: ScenarioVariable[];
  isLight?: boolean;
  onUpdateElement: (updated: BranchingDecisionElement) => void;
  onOpenBranchingFlowModal?: () => void;
}

export const BranchingDecisionInspectorSection: React.FC<BranchingDecisionInspectorSectionProps> = ({
  element,
  slides,
  scenarioVariables = [],
  isLight = false,
  onUpdateElement,
  onOpenBranchingFlowModal,
}) => {
  const [activeOptIndex, setActiveOptIndex] = useState<number>(0);

  const options = element.options || [];
  const currentOpt = options[activeOptIndex] || null;

  const handleUpdateOption = (index: number, updatedFields: Partial<DecisionOption>) => {
    const updatedOptions = [...options];
    updatedOptions[index] = { ...updatedOptions[index], ...updatedFields };
    onUpdateElement({ ...element, options: updatedOptions });
  };

  const handleAddOption = () => {
    const newOpt: DecisionOption = {
      id: "opt_" + Date.now().toString(36),
      text: `Opsi Keputusan ${options.length + 1}`,
      targetSlideId: slides[0]?.id || "",
      consequenceTitle: "Keputusan Dibuat",
      consequenceMessage: "Anda memilih langkah ini.",
      consequenceType: "info",
      badgeText: "Pilihan " + String.fromCharCode(65 + options.length),
      variableChanges: [],
    };
    const updated = [...options, newOpt];
    onUpdateElement({ ...element, options: updated });
    setActiveOptIndex(updated.length - 1);
  };

  const handleDeleteOption = (index: number) => {
    if (options.length <= 1) {
      alert("Skenario keputusan minimal membutuhkan 1 opsi pilihan.");
      return;
    }
    const updated = options.filter((_, i) => i !== index);
    onUpdateElement({ ...element, options: updated });
    setActiveOptIndex(Math.max(0, index - 1));
  };

  const handleAddVariableChange = (optIdx: number) => {
    const opt = options[optIdx];
    if (!opt) return;

    const varName = scenarioVariables[0]?.name || "Skor Keputusan";
    const existing = opt.variableChanges || [];

    const updatedChanges = [...existing, { variableName: varName, delta: 10 }];
    handleUpdateOption(optIdx, { variableChanges: updatedChanges });
  };

  const handleRemoveVariableChange = (optIdx: number, changeIdx: number) => {
    const opt = options[optIdx];
    if (!opt || !opt.variableChanges) return;

    const updatedChanges = opt.variableChanges.filter((_, i) => i !== changeIdx);
    handleUpdateOption(optIdx, { variableChanges: updatedChanges });
  };

  return (
    <div className="space-y-5 text-xs text-slate-300">
      {/* Header Banner with Flowchart Button */}
      <div className="p-3.5 rounded-xl bg-gradient-to-r from-indigo-950/80 via-purple-950/60 to-slate-900 border border-indigo-500/30 flex items-center justify-between gap-2 shadow-sm">
        <div className="flex items-center gap-2 min-w-0">
          <div className="p-2 rounded-lg bg-indigo-600/30 text-indigo-300 border border-indigo-500/40 shrink-0">
            <GitFork className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h4 className="font-extrabold text-slate-100 text-xs">Simulasi Cabang Cerita</h4>
            <p className="text-[10px] text-indigo-300/80 truncate">Choose-Your-Own-Adventure</p>
          </div>
        </div>

        {onOpenBranchingFlowModal && (
          <button
            onClick={onOpenBranchingFlowModal}
            className="px-2.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-[11px] shadow flex items-center gap-1 shrink-0 transition-colors cursor-pointer"
            title="Buka Peta Cabang Skenario"
          >
            <GitFork className="w-3.5 h-3.5" />
            <span>Peta Cabang</span>
          </button>
        )}
      </div>

      {/* Basic Settings */}
      <div className="space-y-3">
        <div>
          <div className="flex items-center justify-between mb-1">
            <label className={`text-[11px] font-bold ${isLight ? "text-slate-800" : "text-slate-300"}`}>
              Judul Skenario / Pertanyaan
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
            onChange={(e) => onUpdateElement({ ...element, title: e.target.value })}
            placeholder="misal: Pilih Tindakan Medis Pertama"
            className={`w-full px-3 py-2 border rounded-lg font-bold text-xs focus:border-indigo-500 focus:outline-none ${
              isLight
                ? "bg-slate-50 border-slate-300 text-slate-800"
                : "bg-slate-950 border-slate-800 text-slate-200"
            }`}
          />
        </div>

        <div>
          <label className="block text-[11px] font-bold text-slate-300 mb-1">Deskripsi Kasus / Pengantar</label>
          <textarea
            value={element.description || ""}
            onChange={(e) => onUpdateElement({ ...element, description: e.target.value })}
            placeholder="Deskripsikan kondisi kasus atau situasi masalah di sini..."
            rows={2}
            className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 text-xs focus:border-indigo-500 focus:outline-none resize-none"
          />
        </div>

        <div>
          <label className="block text-[11px] font-bold text-slate-300 mb-1">Tema Visual Kartu Keputusan</label>
          <select
            value={element.cardTheme || "glassDark"}
            onChange={(e) =>
              onUpdateElement({
                ...element,
                cardTheme: e.target.value as BranchingDecisionElement["cardTheme"],
              })
            }
            className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 font-semibold focus:border-indigo-500 focus:outline-none"
          >
            <option value="glassDark">🔮 Glassmorphism Dark (Standar)</option>
            <option value="modernLight">⚪ Clean White Light</option>
            <option value="medicalBlue">⚕️ Medical / Professional Blue</option>
            <option value="amberWarning">⚠️ High Alert / Emergency Amber</option>
            <option value="emeraldSuccess">🌿 Bio / Safety Emerald</option>
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-bold text-slate-300 mb-1">Tampilan Layout Opsi</label>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onUpdateElement({ ...element, optionLayout: "list" })}
              className={`p-2 rounded-lg border text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                element.optionLayout !== "cardsGrid"
                  ? "bg-indigo-600 border-indigo-500 text-white shadow-sm"
                  : "bg-slate-950 border-slate-800 text-slate-400 hover:text-white"
              }`}
            >
              <List className="w-3.5 h-3.5" />
              <span>List Vertikal</span>
            </button>
            <button
              type="button"
              onClick={() => onUpdateElement({ ...element, optionLayout: "cardsGrid" })}
              className={`p-2 rounded-lg border text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                element.optionLayout === "cardsGrid"
                  ? "bg-indigo-600 border-indigo-500 text-white shadow-sm"
                  : "bg-slate-950 border-slate-800 text-slate-400 hover:text-white"
              }`}
            >
              <Grid className="w-3.5 h-3.5" />
              <span>Grid Kartu Bergambar</span>
            </button>
          </div>
        </div>

        {/* Image Style & Fit Settings */}
        <div className="grid grid-cols-2 gap-2 bg-slate-900/60 p-2.5 rounded-xl border border-slate-800">
          <div>
            <label className="block text-[10px] font-bold text-slate-300 mb-1">Gaya Tampilan Gambar</label>
            <select
              value={element.imageStyle || "topFit"}
              onChange={(e) =>
                onUpdateElement({
                  ...element,
                  imageStyle: e.target.value as "fullCover" | "topFit" | "largeBanner" | "thumbnail",
                })
              }
              className="w-full px-2 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 text-xs font-medium focus:border-indigo-500 focus:outline-none"
            >
              <option value="topFit">🖼️ Gambar Utuh di Atas (Tanpa Terpotong)</option>
              <option value="fullCover">🌃 Full Background Kartu</option>
              <option value="largeBanner">🏙️ Banner Header Besar</option>
              <option value="thumbnail">📱 Header Standard</option>
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-300 mb-1">Potongan Gambar (Fit)</label>
            <select
              value={element.imageFit || "contain"}
              onChange={(e) =>
                onUpdateElement({
                  ...element,
                  imageFit: e.target.value as "cover" | "contain",
                })
              }
              className="w-full px-2 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 text-xs font-medium focus:border-indigo-500 focus:outline-none"
            >
              <option value="contain">🔍 Contain (Tampilkan Utuh)</option>
              <option value="cover">✂️ Cover (Isi Penuh Kartu)</option>
            </select>
          </div>
        </div>

        {/* Custom Color & Border Radius Override */}
        <ColorAndRadiusInspectorSection
          isLight={isLight}
          values={{
            borderRadius: element.borderRadius,
            backgroundColor: element.backgroundColor,
            textColor: element.textColor,
            borderColor: element.borderColor,
          }}
          defaultRadius={16}
          title="Kustomisasi Warna & Border Kartu Cabang"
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
      </div>

      <hr className="border-slate-800" />

      {/* Decision Options Manager */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <label className="font-extrabold text-slate-200 flex items-center gap-1.5 text-xs">
            <Sliders className="w-3.5 h-3.5 text-indigo-400" />
            <span>Opsi Pilihan Cabang ({options.length})</span>
          </label>

          <button
            onClick={handleAddOption}
            className="px-2 py-1 bg-indigo-600/30 hover:bg-indigo-600 border border-indigo-500/40 text-indigo-200 hover:text-white font-bold text-[10px] rounded-md transition-colors flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Tambah Opsi</span>
          </button>
        </div>

        {/* Tab Buttons for Options */}
        <div className="flex items-center gap-1.5 overflow-x-auto custom-scrollbar pb-1">
          {options.map((opt, idx) => {
            const isActive = idx === activeOptIndex;
            return (
              <button
                key={opt.id || idx}
                onClick={() => setActiveOptIndex(idx)}
                className={`px-3 py-1.5 rounded-lg border text-xs font-bold shrink-0 transition-all cursor-pointer flex items-center gap-1.5 ${
                  isActive
                    ? "bg-indigo-600 border-indigo-500 text-white shadow-sm"
                    : "bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-900"
                }`}
              >
                <span>{String.fromCharCode(65 + idx)}</span>
                <span className="max-w-[100px] truncate">{opt.text || `Opsi ${idx + 1}`}</span>
              </button>
            );
          })}
        </div>

        {/* Active Option Form Details */}
        {currentOpt && (
          <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <span className="font-bold text-indigo-300 text-xs flex items-center gap-1">
                Edit Opsi {String.fromCharCode(65 + activeOptIndex)}
              </span>
              <button
                onClick={() => handleDeleteOption(activeOptIndex)}
                className="p-1 rounded text-rose-400 hover:bg-rose-950/50 hover:text-rose-300 transition-colors"
                title="Hapus Opsi Ini"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-400 mb-1">Teks Pilihan Opsi</label>
              <input
                type="text"
                value={currentOpt.text}
                onChange={(e) => handleUpdateOption(activeOptIndex, { text: e.target.value })}
                placeholder="Tuliskan pilihan tindakan siswa..."
                className="w-full px-2.5 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-slate-100 font-semibold focus:border-indigo-500 focus:outline-none"
              />
            </div>

            {/* Option Image Illustration */}
            <div>
              <label className="block text-[10px] font-bold text-slate-400 mb-1 flex items-center justify-between">
                <span className="flex items-center gap-1">
                  <ImageIcon className="w-3 h-3 text-indigo-400" />
                  <span>Gambar Ilustrasi Opsi (Model Bergambar)</span>
                </span>
                {currentOpt.imageUrl && (
                  <button
                    type="button"
                    onClick={() => handleUpdateOption(activeOptIndex, { imageUrl: undefined })}
                    className="text-[9px] text-rose-400 hover:text-rose-300 font-bold flex items-center gap-0.5"
                  >
                    <X className="w-2.5 h-2.5" /> Hapus Gambar
                  </button>
                )}
              </label>

              {currentOpt.imageUrl ? (
                <div className="relative rounded-lg overflow-hidden border border-slate-700 bg-slate-900 h-20 group">
                  <img src={currentOpt.imageUrl} alt="Ilustrasi" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-slate-950/70 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center p-2">
                    <label className="px-2 py-1 bg-indigo-600 hover:bg-indigo-500 text-white rounded text-[10px] font-bold cursor-pointer flex items-center gap-1 shadow">
                      <Upload className="w-3 h-3" /> Ganti Gambar
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            const reader = new FileReader();
                            reader.onload = (ev) => {
                              if (ev.target?.result) {
                                handleUpdateOption(activeOptIndex, { imageUrl: ev.target.result as string });
                              }
                            };
                            reader.readAsDataURL(file);
                          }
                        }}
                      />
                    </label>
                  </div>
                </div>
              ) : (
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={currentOpt.imageUrl || ""}
                    onChange={(e) => handleUpdateOption(activeOptIndex, { imageUrl: e.target.value })}
                    placeholder="URL gambar (https://...) atau upload"
                    className="flex-1 px-2.5 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-slate-200 text-xs focus:border-indigo-500 focus:outline-none"
                  />
                  <label className="px-2.5 py-1.5 bg-indigo-600/30 hover:bg-indigo-600 border border-indigo-500/40 text-indigo-200 hover:text-white rounded-lg text-xs font-bold cursor-pointer shrink-0 flex items-center gap-1 transition-colors">
                    <Upload className="w-3 h-3" />
                    <span>Upload</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onload = (ev) => {
                            if (ev.target?.result) {
                              handleUpdateOption(activeOptIndex, { imageUrl: ev.target.result as string });
                            }
                          };
                          reader.readAsDataURL(file);
                        }
                      }}
                    />
                  </label>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 mb-1">Target Slide Cabang</label>
                <select
                  value={currentOpt.targetSlideId || ""}
                  onChange={(e) => handleUpdateOption(activeOptIndex, { targetSlideId: e.target.value })}
                  className="w-full px-2 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-slate-200 font-bold focus:border-indigo-500 focus:outline-none"
                >
                  <option value="">-- Tetap Di Slide Ini --</option>
                  {slides.map((s, idx) => (
                    <option key={s.id} value={s.id}>
                      Slide {idx + 1}: {s.title || "Tanpa Judul"}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 mb-1">Label Badge (Opsional)</label>
                <input
                  type="text"
                  value={currentOpt.badgeText || ""}
                  onChange={(e) => handleUpdateOption(activeOptIndex, { badgeText: e.target.value })}
                  placeholder="e.g. Berisiko, Etis, Kritis"
                  className="w-full px-2.5 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-slate-200 focus:border-indigo-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Consequence Popup Configuration */}
            <div className="p-3 rounded-lg bg-slate-900/90 border border-slate-800 space-y-2">
              <label className="font-extrabold text-slate-300 text-[11px] block">
                Pop-up Umpan Balik / Konsekuensi
              </label>

              <div>
                <input
                  type="text"
                  value={currentOpt.consequenceTitle || ""}
                  onChange={(e) =>
                    handleUpdateOption(activeOptIndex, { consequenceTitle: e.target.value })
                  }
                  placeholder="Judul Hasil (misal: Pasien Membaik)"
                  className="w-full px-2 py-1 bg-slate-950 border border-slate-800 rounded text-slate-200 text-xs font-bold mb-1.5"
                />
                <textarea
                  value={currentOpt.consequenceMessage || ""}
                  onChange={(e) =>
                    handleUpdateOption(activeOptIndex, { consequenceMessage: e.target.value })
                  }
                  placeholder="Penjelasan akibat dari keputusan yang diambil..."
                  rows={2}
                  className="w-full px-2 py-1 bg-slate-950 border border-slate-800 rounded text-slate-200 text-xs resize-none"
                />
              </div>

              <div>
                <label className="block text-[9px] font-bold text-slate-400 mb-1">Status Konsekuensi</label>
                <select
                  value={currentOpt.consequenceType || "info"}
                  onChange={(e) =>
                    handleUpdateOption(activeOptIndex, {
                      consequenceType: e.target.value as DecisionOption["consequenceType"],
                    })
                  }
                  className="w-full px-2 py-1 bg-slate-950 border border-slate-800 rounded text-slate-300 font-bold text-xs"
                >
                  <option value="positive">🟢 Positif / Tepat (+Skor)</option>
                  <option value="warning">🟡 Peringatan / Kurang Efektif</option>
                  <option value="danger">🔴 Bahaya / Salah (-Skor)</option>
                  <option value="info">🔵 Informasi Lanjutan</option>
                </select>
              </div>
            </div>

            {/* Variable Delta Changes */}
            <div className="p-3 rounded-lg bg-slate-900/90 border border-slate-800 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-extrabold text-slate-300 text-[11px]">
                  Perubahan Variable / Skor
                </span>
                <button
                  onClick={() => handleAddVariableChange(activeOptIndex)}
                  className="text-[10px] font-bold text-indigo-400 hover:text-indigo-300 flex items-center gap-0.5 cursor-pointer"
                >
                  <Plus className="w-3 h-3" />
                  <span>Tambah Point</span>
                </button>
              </div>

              {(!currentOpt.variableChanges || currentOpt.variableChanges.length === 0) ? (
                <p className="text-[10px] text-slate-500 italic">
                  Belum ada penambahan/pengurangan variabel untuk opsi ini.
                </p>
              ) : (
                <div className="space-y-1.5">
                  {currentOpt.variableChanges.map((vc, vcIdx) => (
                    <div
                      key={vcIdx}
                      className="flex items-center gap-2 bg-slate-950 p-1.5 rounded border border-slate-800"
                    >
                      <input
                        type="text"
                        value={vc.variableName}
                        onChange={(e) => {
                          const updated = [...(currentOpt.variableChanges || [])];
                          updated[vcIdx].variableName = e.target.value;
                          handleUpdateOption(activeOptIndex, { variableChanges: updated });
                        }}
                        placeholder="Nama Variable (e.g. Skor, Kondisi)"
                        className="flex-1 px-1.5 py-0.5 bg-slate-900 border border-slate-800 rounded text-slate-200 text-xs font-bold"
                      />
                      <input
                        type="number"
                        value={vc.delta}
                        onChange={(e) => {
                          const updated = [...(currentOpt.variableChanges || [])];
                          updated[vcIdx].delta = parseInt(e.target.value) || 0;
                          handleUpdateOption(activeOptIndex, { variableChanges: updated });
                        }}
                        className="w-16 px-1.5 py-0.5 bg-slate-900 border border-slate-800 rounded text-slate-200 text-xs font-mono font-bold text-center"
                      />
                      <button
                        onClick={() => handleRemoveVariableChange(activeOptIndex, vcIdx)}
                        className="p-1 text-slate-500 hover:text-rose-400"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
