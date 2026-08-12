import React, { useState } from "react";
import { Sparkles } from "lucide-react";
import { HotspotElement, ActionType, Slide } from "../../types";
import { ColorAndRadiusInspectorSection } from "./ColorAndRadiusInspectorSection";
import {
  playChimeSfx,
  playSoftPopSfx,
  playSwooshSfx,
  playClickSfx,
} from "../../utils/sfx";
import { HotspotPopupModal } from "../elements/HotspotPopupModal";

interface HotspotInspectorSectionProps {
  element: HotspotElement;
  slides: Slide[];
  isLight?: boolean;
  onUpdateElement: (element: HotspotElement) => void;
  onDuplicateElementToAllSlides?: (element: HotspotElement) => void;
}

export const HotspotInspectorSection: React.FC<HotspotInspectorSectionProps> = ({
  element,
  slides,
  isLight = false,
  onUpdateElement,
  onDuplicateElementToAllSlides,
}) => {
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);
  return (
    <div className="space-y-3.5">
      {/* Quick Mode Presets for Teachers */}
      <div className="p-3 bg-slate-800/80 rounded-xl border border-indigo-500/30 space-y-2">
        <label className="block text-[11px] font-bold text-indigo-300">
          ⚡ Mode Hotspot Siap Pakai (Role Preset)
        </label>
        <div className="grid grid-cols-2 gap-2">
          {/* Preset 1: Pin Info Pop-up */}
          <button
            type="button"
            onClick={() =>
              onUpdateElement({
                ...element,
                role: "INFO_PIN",
                action: { type: "popup" },
                shape: "circle",
                icon: "info",
                opacity: 100,
                hasPulse: true,
                pulseColor: "sky",
                label: element.label || "Pin Informasi",
                tooltipTitle: element.tooltipTitle || element.label || "Detail Informasi",
              })
            }
            className={`p-2 rounded-xl border text-left transition-all cursor-pointer ${
              element.role === "INFO_PIN" || (element.action.type === "popup" && element.opacity !== 0 && element.role !== "AREA_HIGHLIGHT")
                ? "bg-sky-950 border-sky-400 text-sky-200 ring-1 ring-sky-400/50"
                : "bg-slate-900 border-slate-800 text-slate-400 hover:bg-slate-850"
            }`}
          >
            <div className="text-xs font-bold text-sky-300">📌 Pin Info (Pop-up)</div>
            <div className="text-[10px] text-slate-400 font-normal mt-0.5 leading-tight">
              Munculkan jendela penjelasan saat diklik
            </div>
          </button>

          {/* Preset 2: Portal Transisi */}
          <button
            type="button"
            onClick={() =>
              onUpdateElement({
                ...element,
                role: "PORTAL_SLIDE",
                action: element.action.type === "goToSlide" || element.action.type === "nextSlide" || element.action.type === "prevSlide" ? element.action : { type: "nextSlide" },
                shape: "rectangle",
                icon: "arrow",
                opacity: 100,
                hasPulse: false,
                label: element.label || "Lanjut ke Slide Berikutnya",
              })
            }
            className={`p-2 rounded-xl border text-left transition-all cursor-pointer ${
              element.role === "PORTAL_SLIDE" || element.role === "PORTAL_NAV" ||
              ((element.action.type === "nextSlide" ||
                element.action.type === "prevSlide" ||
                element.action.type === "goToSlide") &&
                element.opacity !== 0 && !element.role)
                ? "bg-indigo-950 border-indigo-400 text-indigo-200 ring-1 ring-indigo-400/50"
                : "bg-slate-900 border-slate-800 text-slate-400 hover:bg-slate-850"
            }`}
          >
            <div className="text-xs font-bold text-indigo-300">🌀 Portal Slide</div>
            <div className="text-[10px] text-slate-400 font-normal mt-0.5 leading-tight">
              Teleport / pendaran lingkar transisi slide
            </div>
          </button>

          {/* Preset 3: Area Rahasia / Tombol Gambar Canva */}
          <button
            type="button"
            onClick={() =>
              onUpdateElement({
                ...element,
                role: "SECRET_AREA",
                opacity: 0,
                hasPulse: false,
                icon: "none",
                label: element.label || "Tombol Canva",
              })
            }
            className={`p-2 rounded-xl border text-left transition-all cursor-pointer ${
              element.opacity === 0 || element.role === "SECRET_AREA"
                ? "bg-emerald-950 border-emerald-400 text-emerald-200 ring-1 ring-emerald-400/50"
                : "bg-slate-900 border-slate-800 text-slate-400 hover:bg-slate-850"
            }`}
          >
            <div className="text-xs font-bold text-emerald-300">🕵️ Tombol Canva / Stealth</div>
            <div className="text-[10px] text-slate-400 font-normal mt-0.5 leading-tight">
              Lapis transparan dengan respon hover & click glow di atas gambar Canva
            </div>
          </button>

          {/* Preset 4: Tombol Aksi (Glass / Pill Card) */}
          <button
            type="button"
            onClick={() =>
              onUpdateElement({
                ...element,
                role: "BUTTON_ACTION",
                shape: "rectangle",
                borderRadius: 50,
                hasPulse: false,
                icon: "none",
                opacity: 100,
                label: element.label || "Klik Di Sini",
                buttonText: element.buttonText || element.label || "Klik Di Sini",
                action: element.action.type ? element.action : { type: "customUrl" },
              })
            }
            className={`p-2 rounded-xl border text-left transition-all cursor-pointer ${
              element.role === "BUTTON_ACTION"
                ? "bg-amber-950 border-amber-400 text-amber-200 ring-1 ring-amber-400/50"
                : "bg-slate-900 border-slate-800 text-slate-400 hover:bg-slate-850"
            }`}
          >
            <div className="text-xs font-bold text-amber-300">🔘 Tombol Aksi (Glass)</div>
            <div className="text-[10px] text-slate-400 font-normal mt-0.5 leading-tight">
              Tombol / FAB Card dengan efek hover & click
            </div>
          </button>

          {/* Preset 5: Sorotan Area / Anatomi / Peta */}
          <button
            type="button"
            onClick={() =>
              onUpdateElement({
                ...element,
                role: "AREA_HIGHLIGHT",
                shape: "rectangle",
                icon: "none",
                opacity: 100,
                hasPulse: false,
                label: element.label || "Sorotan Area",
                action: element.action.type ? element.action : { type: "popup" },
              })
            }
            className={`p-2 rounded-xl border text-left transition-all cursor-pointer col-span-2 ${
              element.role === "AREA_HIGHLIGHT"
                ? "bg-purple-950 border-purple-400 text-purple-200 ring-1 ring-purple-400/50"
                : "bg-slate-900 border-slate-800 text-slate-400 hover:bg-slate-850"
            }`}
          >
            <div className="text-xs font-bold text-purple-300">🗺️ Sorotan Area / Peta / Anatomi</div>
            <div className="text-[10px] text-slate-400 font-normal mt-0.5 leading-tight">
              Garis putus-putus emas menyorot wilayah objek Canva tanpa menutupi gambar
            </div>
          </button>
        </div>
      </div>

      {/* Manual Hover Effect Style Override Control */}
      <div className="p-3 bg-slate-800/80 rounded-xl border border-slate-700/80 space-y-1.5">
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
            <span>Gaya Efek Hover (Visual Feedback)</span>
          </label>
          <span className="text-[10px] font-mono font-bold text-amber-400">
            {element.hoverEffectStyle && element.hoverEffectStyle !== "auto" ? "Manual" : "Otomatis"}
          </span>
        </div>
        <select
          value={element.hoverEffectStyle || "auto"}
          onChange={(e) =>
            onUpdateElement({
              ...element,
              hoverEffectStyle: e.target.value as any,
            })
          }
          className="w-full bg-slate-900 border border-slate-700/80 rounded-lg px-3 py-2 text-white font-medium focus:border-indigo-500 focus:outline-none text-xs cursor-pointer"
        >
          <option value="auto">⚡ Sesuai Role (Otomatis)</option>
          <option value="glass">✨ Glass Subtle (Tombol Aksi)</option>
          <option value="portal">🌀 Portal Ripple (Transisi Slide)</option>
          <option value="pin">📌 Pin Marker (Eksplorasi / Info)</option>
          <option value="contour">🗺️ Contour Highlight (Sorotan Area/Peta)</option>
          <option value="stealth">🕵️ Stealth (Area Rahasia Transparan)</option>
        </select>
        <p className="text-[10px] text-slate-400 leading-tight">
          Pilih efek visual kursor saat diarahkan ke atas hotspot pada mode presentasi.
        </p>
      </div>

      <div>
        <div className="flex items-center justify-between mb-1">
          <label className={`text-[11px] font-bold ${isLight ? "text-slate-700" : "text-slate-400"}`}>
            Label / Nama Hotspot
          </label>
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
              Tampilkan Label saat Play
            </span>
          </label>
        </div>
        <input
          type="text"
          value={element.label || ""}
          onChange={(e) =>
            onUpdateElement({
              ...element,
              label: e.target.value,
              buttonText: element.buttonText || e.target.value,
            })
          }
          placeholder="misal: Lanjut ke Slide 2"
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
        defaultRadius={12}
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

      {/* Shape selection */}
      <div>
        <label className="block text-[11px] font-bold text-slate-400 mb-1">
          Bentuk Hotspot
        </label>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => onUpdateElement({ ...element, shape: "rectangle" })}
            className={`py-1.5 text-xs font-bold rounded-lg border transition-all cursor-pointer ${
              (element.shape || "rectangle") === "rectangle"
                ? "bg-indigo-600 border-indigo-400 text-white shadow-sm"
                : "bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200"
            }`}
          >
            Persegi
          </button>
          <button
            type="button"
            onClick={() => onUpdateElement({ ...element, shape: "circle" })}
            className={`py-1.5 text-xs font-bold rounded-lg border transition-all cursor-pointer ${
              element.shape === "circle"
                ? "bg-indigo-600 border-indigo-400 text-white shadow-sm"
                : "bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200"
            }`}
          >
            Lingkaran ⭕
          </button>
        </div>
      </div>

      {/* Icon Picker */}
      <div>
        <label className="block text-[11px] font-bold text-slate-400 mb-1">
          Ikon Visual Hotspot
        </label>
        <div className="grid grid-cols-4 gap-1.5">
          {[
            { id: "none", label: "Tanpa" },
            { id: "arrow", label: "➔ Panah" },
            { id: "info", label: "ℹ️ Info" },
            { id: "play", label: "▶ Play" },
            { id: "search", label: "🔍 Cari" },
            { id: "home", label: "🏠 Home" },
            { id: "question", label: "❓ Tanya" },
            { id: "star", label: "⭐ Star" },
          ].map((ic) => (
            <button
              key={ic.id}
              type="button"
              onClick={() =>
                onUpdateElement({
                  ...element,
                  icon: ic.id as any,
                })
              }
              className={`py-1 px-1.5 text-[10px] font-semibold rounded-lg border transition-all cursor-pointer truncate ${
                (element.icon || "none") === ic.id
                  ? "bg-sky-600 border-sky-400 text-white font-bold"
                  : "bg-slate-950 border-slate-800 text-slate-400 hover:bg-slate-900"
              }`}
            >
              {ic.label}
            </button>
          ))}
        </div>
      </div>

      {/* Opacity & Secret Invisible Mode Control */}
      <div className="p-3 bg-slate-800/80 rounded-xl border border-slate-700/80 space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
            <span>Transparansi (Opacity)</span>
            {element.opacity === 0 && (
              <span className="px-1.5 py-0.5 bg-emerald-950 text-emerald-400 border border-emerald-500/40 rounded text-[10px] font-extrabold">
                🕵️ Secret Area
              </span>
            )}
          </label>
          <span className="text-xs font-mono font-bold text-sky-400">
            {element.opacity ?? 100}%
          </span>
        </div>

        <input
          type="range"
          min={0}
          max={100}
          step={5}
          value={element.opacity ?? 100}
          onChange={(e) =>
            onUpdateElement({ ...element, opacity: parseInt(e.target.value, 10) })
          }
          className="w-full accent-emerald-500 bg-slate-800 h-1.5 rounded-lg cursor-pointer"
        />

        <div className="flex gap-2 pt-1">
          <button
            type="button"
            onClick={() => onUpdateElement({ ...element, opacity: 0 })}
            className={`flex-1 py-1 px-2 text-[10px] font-bold rounded-lg border transition-all cursor-pointer flex items-center justify-center gap-1 ${
              element.opacity === 0
                ? "bg-emerald-600 border-emerald-400 text-white shadow-sm ring-2 ring-emerald-400/40"
                : "bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200"
            }`}
          >
            🕵️ Mode Rahasia (0%)
          </button>
          <button
            type="button"
            onClick={() => onUpdateElement({ ...element, opacity: 100 })}
            className={`flex-1 py-1 px-2 text-[10px] font-bold rounded-lg border transition-all cursor-pointer flex items-center justify-center gap-1 ${
              (element.opacity ?? 100) === 100
                ? "bg-indigo-600 border-indigo-400 text-white shadow-sm"
                : "bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200"
            }`}
          >
            👁️ Tampak (100%)
          </button>
        </div>

        {element.opacity === 0 && (
          <p className="text-[10px] text-emerald-300/90 leading-tight bg-emerald-950/40 p-1.5 rounded border border-emerald-800/40 mt-1">
            Mode Rahasia Aktif: Di Mode Edit terlihat dengan garis neon putus-putus. Di Mode Play 100% transparan sebagai tombol rahasia di atas gambar background.
          </p>
        )}
      </div>

      {/* 4 Ultra-Subtle Active Micro-Animations */}
      <div className="p-3 bg-slate-800/80 rounded-xl border border-slate-700/80 space-y-2.5">
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Animasi Misi Aktif (Micro-Interaction)</span>
          </label>
          <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border ${
            (element.animationStyle || (element.hasPulse ? "breathing" : "none")) !== "none"
              ? "bg-sky-950 border-sky-500 text-sky-300"
              : "bg-slate-900 border-slate-800 text-slate-400"
          }`}>
            {(element.animationStyle || (element.hasPulse ? "breathing" : "none")) !== "none" ? "🔥 Aktif" : "⏸️ Statis"}
          </span>
        </div>

        <p className="text-[10px] text-slate-400 leading-tight">
          Hanya 1 hotspot aktif yang memainkan animasi micro halus ini agar slide tetap 90% tenang & tidak menyilaukan.
        </p>

        <div className="grid grid-cols-1 gap-1.5">
          {[
            {
              id: "shimmer",
              label: "✨ Shimmer Pass",
              desc: "Kilatan cahaya tipis melintas 3s (tanpa membesar)",
              colorCls: "hover:border-sky-400 text-sky-300",
            },
            {
              id: "float",
              label: "🪶 Gentle Float",
              desc: "Melayang naik-turun 4px dengan ritme tenang",
              colorCls: "hover:border-indigo-400 text-indigo-300",
            },
            {
              id: "ripple",
              label: "🎯 Target Ripple",
              desc: "Garis outline tipis 1px yang memudar lembut",
              colorCls: "hover:border-emerald-400 text-emerald-300",
            },
            {
              id: "breathing",
              label: "🫁 Gentle Breathing",
              desc: "Mengembang tipis 3% secara organik halus",
              colorCls: "hover:border-amber-400 text-amber-300",
            },
            {
              id: "none",
              label: "⏸️ Tanpa Animasi (Statis)",
              desc: "Hotspot diam & tenang (Clean Baseline)",
              colorCls: "hover:border-slate-500 text-slate-300",
            },
          ].map((anim) => {
            const currentAnim = element.animationStyle || (element.hasPulse ? "breathing" : "none");
            const isSelected = currentAnim === anim.id;

            return (
              <button
                key={anim.id}
                type="button"
                onClick={() =>
                  onUpdateElement({
                    ...element,
                    animationStyle: anim.id as any,
                    hasPulse: anim.id !== "none",
                  })
                }
                className={`w-full p-2 rounded-xl border text-left transition-all cursor-pointer flex items-start gap-2.5 ${
                  isSelected
                    ? "bg-slate-900 border-sky-400 ring-1 ring-sky-400/50 shadow-md"
                    : "bg-slate-950/60 border-slate-800/80 hover:bg-slate-900"
                }`}
              >
                <div className="flex-1">
                  <div className={`text-xs font-bold ${anim.colorCls} flex items-center justify-between`}>
                    <span>{anim.label}</span>
                    {isSelected && <span className="text-[10px] text-sky-400 font-extrabold">✓ Terpilih</span>}
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5">{anim.desc}</div>
                </div>
              </button>
            );
          })}
        </div>

        {element.animationStyle !== "none" && (
          <div className="pt-1.5 border-t border-slate-800">
            <label className="block text-[10px] font-bold text-slate-400 mb-1">
              Pilih Akses Warna Ring (Aksen):
            </label>
            <div className="grid grid-cols-5 gap-1">
              {[
                { id: "sky", bg: "bg-sky-500", name: "Biru Sky" },
                { id: "amber", bg: "bg-amber-500", name: "Emas Amber" },
                { id: "emerald", bg: "bg-emerald-500", name: "Hijau Emerald" },
                { id: "purple", bg: "bg-purple-500", name: "Ungu Royal" },
                { id: "rose", bg: "bg-rose-500", name: "Merah Rose" },
              ].map((col) => (
                <button
                  key={col.id}
                  type="button"
                  onClick={() =>
                    onUpdateElement({
                      ...element,
                      pulseColor: col.id as any,
                    })
                  }
                  className={`h-6 rounded-md border flex items-center justify-center transition-all cursor-pointer ${col.bg} ${
                    (element.pulseColor || "sky") === col.id
                      ? "border-white ring-2 ring-indigo-400 scale-105"
                      : "border-transparent opacity-70 hover:opacity-100"
                  }`}
                  title={col.name}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Hover Tooltip Preview Toggle */}
      <div className="flex items-center justify-between p-2.5 bg-slate-800/80 rounded-xl border border-slate-700/80">
        <label className="text-xs font-bold text-slate-300">Hover Tooltip Badge</label>
        <input
          type="checkbox"
          checked={element.showTooltipOnHover !== false}
          onChange={(e) =>
            onUpdateElement({ ...element, showTooltipOnHover: e.target.checked })
          }
          className="w-4 h-4 accent-indigo-600 rounded cursor-pointer"
        />
      </div>

      <div>
        <label className="block text-[11px] font-bold text-slate-400 mb-1">
          Tipe Aksi Navigasi / Interaksi
        </label>
        <select
          value={element.action.type}
          onChange={(e) =>
            onUpdateElement({
              ...element,
              action: {
                ...element.action,
                type: e.target.value as ActionType,
              },
            })
          }
          className="w-full bg-slate-800 border border-slate-700/80 rounded-lg px-3 py-2 text-white font-medium focus:border-indigo-500 focus:outline-none"
        >
          <option value="nextSlide">Slide Berikutnya</option>
          <option value="prevSlide">Slide Sebelumnya</option>
          <option value="goToSlide">Lompat ke Slide Spesifik</option>
          <option value="popup">Modal Tooltip / Pop-up Informasi 💬</option>
          <option value="customUrl">Buka URL Eksternal</option>
        </select>
      </div>

      {element.action.type === "popup" && (
        <div className="space-y-2 p-2.5 bg-indigo-950/40 border border-indigo-500/30 rounded-xl">
          <div>
            <label className="block text-[10px] font-bold text-indigo-300 mb-1">
              Judul Pop-up Tooltip
            </label>
            <input
              type="text"
              value={element.tooltipTitle || ""}
              onChange={(e) =>
                onUpdateElement({ ...element, tooltipTitle: e.target.value })
              }
              placeholder="misal: Informasi Sel Tumbuhan"
              className="w-full bg-slate-800 border border-slate-700/80 rounded-lg px-2.5 py-1.5 text-white font-medium text-xs focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold text-indigo-300 mb-1">
              Isi Konten / Penjelasan Pop-up
            </label>
            <textarea
              rows={3}
              value={element.tooltipContent || ""}
              onChange={(e) =>
                onUpdateElement({ ...element, tooltipContent: e.target.value })
              }
              placeholder="Tulis penjelasan lengkap yang akan muncul saat hotspot diklik..."
              className="w-full bg-slate-800 border border-slate-700/80 rounded-lg p-2 text-white font-medium text-xs focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={() => {
              playChimeSfx();
              setIsPreviewModalOpen(true);
            }}
            className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-lg shadow transition-all flex items-center justify-center gap-1.5 cursor-pointer mt-1"
          >
            <span>👁️ Uji Coba Pop-up (Preview Live)</span>
          </button>
        </div>
      )}

      {element.action.type === "goToSlide" && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="block text-[11px] font-bold text-slate-300">
              Target Slide Tujuan 🎯
            </label>
            <span className="text-[10px] text-indigo-400 font-semibold">
              {slides.length} Slide Tersedia
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 max-h-56 overflow-y-auto p-1 bg-slate-950/80 rounded-xl border border-slate-800 scrollbar-thin">
            {slides.map((s, idx) => {
              const isTarget = element.action.targetSlideId === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() =>
                    onUpdateElement({
                      ...element,
                      action: {
                        ...element.action,
                        targetSlideId: s.id,
                      },
                    })
                  }
                  className={`group relative flex flex-col items-start p-2 rounded-lg border text-left transition-all cursor-pointer overflow-hidden ${
                    isTarget
                      ? "bg-indigo-950/80 border-indigo-400 ring-2 ring-indigo-500/50 shadow-lg"
                      : "bg-slate-900 border-slate-800 hover:border-slate-700 hover:bg-slate-850"
                  }`}
                >
                  <div
                    className="w-full h-10 rounded border border-slate-700/60 mb-1.5 flex items-center justify-center relative overflow-hidden bg-cover bg-center"
                    style={{
                      backgroundImage: s.background?.src ? `url("${s.background.src.replace(/"/g, "%22")}")` : undefined,
                      backgroundColor: s.background.type === "color" ? s.background.value : "#0f172a",
                    }}
                  >
                    <span className="absolute top-1 left-1 px-1.5 py-0.5 bg-slate-950/80 backdrop-blur-xs text-[9px] font-bold text-slate-300 rounded border border-slate-700">
                      #{idx + 1}
                    </span>
                    {isTarget && (
                      <span className="absolute top-1 right-1 px-1.5 py-0.5 bg-indigo-600 text-[9px] font-extrabold text-white rounded shadow-sm">
                        ✓ Target
                      </span>
                    )}
                  </div>

                  <span className="text-[11px] font-bold text-white truncate w-full group-hover:text-indigo-300 transition-colors">
                    {s.title || `Slide ${idx + 1}`}
                  </span>
                  <span className="text-[9px] text-slate-400 truncate w-full">
                    {s.elements.length} elemen pada slide
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {element.action.type === "customUrl" && (
        <div>
          <label className="block text-[11px] font-bold text-slate-400 mb-1">
            URL Link
          </label>
          <input
            type="url"
            value={element.action.url || ""}
            onChange={(e) =>
              onUpdateElement({
                ...element,
                action: {
                  ...element.action,
                  url: e.target.value,
                },
              })
            }
            placeholder="https://..."
            className="w-full bg-slate-800 border border-slate-700/80 rounded-lg px-3 py-2 text-white font-medium focus:border-indigo-500 focus:outline-none"
          />
        </div>
      )}

      {/* Global Duplication Action */}
      {onDuplicateElementToAllSlides && (
        <div className="p-3 mt-4 bg-slate-800/80 rounded-xl border border-sky-500/30">
          <label className="block text-[11px] font-bold text-sky-400 mb-1">
            📌 DUPLIKAT NAVIGASI GLOBAL
          </label>
          <button
            onClick={() => onDuplicateElementToAllSlides(element)}
            className="w-full py-2 bg-slate-900 border border-sky-500/50 hover:bg-sky-900/40 text-sky-300 font-bold text-xs rounded-lg shadow-sm transition-all text-center mt-1"
          >
            [ 📌 Duplikat Elemen Ini ke Semua Slide ]
          </button>
          <p className="text-[10px] text-slate-400 leading-tight mt-1.5">
            ℹ️ Otomatis menyalin tombol ini ke koordinat X,Y yang sama di seluruh slide lainnya.
          </p>
        </div>
      )}

      {/* Section 2: Syarat Pembukaan (Lock Condition) */}
      <div className="p-3 bg-slate-800/80 rounded-xl border border-amber-500/30 space-y-3">
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
            <span>🔒 Syarat Pembukaan (Lock)</span>
          </label>
          <input
            type="checkbox"
            checked={!!element.isLocked}
            onChange={(e) =>
              onUpdateElement({
                ...element,
                isLocked: e.target.checked,
              })
            }
            className="w-4 h-4 accent-amber-500 rounded cursor-pointer"
          />
        </div>

        {element.isLocked && (
          <div className="space-y-3 pt-1 border-t border-slate-800 animate-in fade-in duration-150">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 mb-1.5">
                Slide Prasyarat WAJIB Diselesaikan:
              </label>
              <div className="space-y-1.5 max-h-40 overflow-y-auto p-2 bg-slate-900/90 rounded-lg border border-slate-800 scrollbar-thin">
                {slides.map((s, idx) => {
                  const reqIds = element.requiredCompletedSlideIds || [];
                  const isChecked = reqIds.includes(s.id);

                  const toggleSlideReq = () => {
                    const nextReqs = isChecked
                      ? reqIds.filter((id) => id !== s.id)
                      : [...reqIds, s.id];
                    onUpdateElement({
                      ...element,
                      requiredCompletedSlideIds: nextReqs,
                    });
                  };

                  return (
                    <label
                      key={s.id}
                      onClick={toggleSlideReq}
                      className={`flex items-center justify-between p-1.5 rounded-md border text-[11px] cursor-pointer transition-all ${
                        isChecked
                          ? "bg-amber-950/60 border-amber-500/60 text-amber-200 font-bold"
                          : "bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-850"
                      }`}
                    >
                      <span className="truncate pr-2">
                        #{idx + 1} {s.title || `Slide ${idx + 1}`}
                      </span>
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => {}} // handled by parent onClick
                        className="w-3.5 h-3.5 accent-amber-500 rounded pointer-events-none"
                      />
                    </label>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-400 mb-1">
                Pesan Peringatan Terkunci Custom:
              </label>
              <input
                type="text"
                value={element.lockedMessage || ""}
                onChange={(e) =>
                  onUpdateElement({
                    ...element,
                    lockedMessage: e.target.value,
                  })
                }
                placeholder="misal: Selesaikan Slide 1 - 3 terlebih dahulu!"
                className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-white font-medium text-xs focus:border-amber-500 focus:outline-none"
              />
            </div>
          </div>
        )}
      </div>

      {/* SFX Sound Effect Quick Tester */}
      <div className="p-3 bg-slate-800/80 rounded-xl border border-slate-700/80 space-y-2">
        <label className="block text-[11px] font-bold text-slate-300">
          🔊 Tes Suara Efek (SFX) Hotspot
        </label>
        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={() => playChimeSfx()}
            className="p-1.5 bg-slate-900 hover:bg-slate-850 border border-slate-800 rounded-lg text-[10px] font-bold text-indigo-300 flex items-center justify-center gap-1 cursor-pointer"
          >
            🔔 Chime Pop-up
          </button>
          <button
            type="button"
            onClick={() => playSoftPopSfx()}
            className="p-1.5 bg-slate-900 hover:bg-slate-850 border border-slate-800 rounded-lg text-[10px] font-bold text-emerald-300 flex items-center justify-center gap-1 cursor-pointer"
          >
            🎈 Soft Pop
          </button>
          <button
            type="button"
            onClick={() => playSwooshSfx()}
            className="p-1.5 bg-slate-900 hover:bg-slate-850 border border-slate-800 rounded-lg text-[10px] font-bold text-sky-300 flex items-center justify-center gap-1 cursor-pointer"
          >
            🌀 Swoosh Portal
          </button>
          <button
            type="button"
            onClick={() => playClickSfx()}
            className="p-1.5 bg-slate-900 hover:bg-slate-850 border border-slate-800 rounded-lg text-[10px] font-bold text-slate-300 flex items-center justify-center gap-1 cursor-pointer"
          >
            🔘 Click Default
          </button>
        </div>
      </div>

      {/* Live Pop-up Modal Preview */}
      {isPreviewModalOpen && (
        <HotspotPopupModal
          activePopup={{
            title: element.tooltipTitle || element.label || "Informasi Hotspot",
            content: element.tooltipContent || "Belum ada detail isi penjelasan.",
          }}
          onClose={() => setIsPreviewModalOpen(false)}
        />
      )}
    </div>
  );
};
