import React from "react";
import { Palette, RotateCcw } from "lucide-react";

export interface ColorAndRadiusValues {
  borderRadius?: number;
  backgroundColor?: string;
  textColor?: string;
  borderColor?: string;
  buttonColor?: string;
}

interface ColorAndRadiusInspectorSectionProps {
  values: ColorAndRadiusValues;
  defaultRadius?: number;
  showButtonColor?: boolean;
  title?: string;
  isLight?: boolean;
  onChange: (updated: ColorAndRadiusValues) => void;
}

const PRESET_PALETTES = [
  {
    name: "Dark Indigo",
    bg: "#0f172a",
    text: "#f8fafc",
    border: "#6366f1",
    btn: "#4f46e5",
  },
  {
    name: "Clean Light",
    bg: "#ffffff",
    text: "#0f172a",
    border: "#cbd5e1",
    btn: "#2563eb",
  },
  {
    name: "Emerald Mint",
    bg: "#022c22",
    text: "#ecfdf5",
    border: "#10b981",
    btn: "#059669",
  },
  {
    name: "Cyber Neon",
    bg: "#020617",
    text: "#f0fdf4",
    border: "#06b6d4",
    btn: "#0891b2",
  },
  {
    name: "Crimson Alert",
    bg: "#450a0a",
    text: "#fef2f2",
    border: "#ef4444",
    btn: "#dc2626",
  },
  {
    name: "Warm Amber",
    bg: "#451a03",
    text: "#fffbeb",
    border: "#f59e0b",
    btn: "#d97706",
  },
];

export const ColorAndRadiusInspectorSection: React.FC<ColorAndRadiusInspectorSectionProps> = ({
  values,
  defaultRadius = 12,
  showButtonColor = false,
  title = "Kustomisasi Detil Warna & Border Radius",
  isLight = false,
  onChange,
}) => {
  const currentRadius = values.borderRadius ?? defaultRadius;

  const handleReset = () => {
    onChange({
      borderRadius: undefined,
      backgroundColor: undefined,
      textColor: undefined,
      borderColor: undefined,
      buttonColor: undefined,
    });
  };

  return (
    <div
      className={`p-3 rounded-xl border space-y-3 transition-colors ${
        isLight
          ? "bg-white border-indigo-200 shadow-sm text-slate-800"
          : "bg-slate-800/80 border-indigo-500/30 text-slate-100"
      }`}
    >
      {/* Section Header */}
      <div
        className={`flex items-center justify-between border-b pb-2 ${
          isLight ? "border-slate-200" : "border-slate-700/80"
        }`}
      >
        <div className="flex items-center gap-2">
          <Palette className={`w-4 h-4 shrink-0 ${isLight ? "text-indigo-600" : "text-indigo-400"}`} />
          <span className={`text-xs font-extrabold ${isLight ? "text-slate-800" : "text-slate-100"}`}>
            {title}
          </span>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className={`text-[10px] font-bold flex items-center gap-1 transition-colors cursor-pointer ${
            isLight ? "text-slate-500 hover:text-amber-600" : "text-slate-400 hover:text-amber-300"
          }`}
          title="Reset ke tampilan default"
        >
          <RotateCcw className="w-3 h-3" /> Reset
        </button>
      </div>

      {/* Quick Color Palette Presets */}
      <div>
        <label
          className={`block text-[10px] font-bold mb-1.5 uppercase tracking-wider ${
            isLight ? "text-slate-500" : "text-slate-400"
          }`}
        >
          Preset Skema Warna Instan
        </label>
        <div className="grid grid-cols-3 gap-1.5">
          {PRESET_PALETTES.map((p) => (
            <button
              key={p.name}
              type="button"
              onClick={() =>
                onChange({
                  ...values,
                  backgroundColor: p.bg,
                  textColor: p.text,
                  borderColor: p.border,
                  ...(showButtonColor ? { buttonColor: p.btn } : {}),
                })
              }
              className={`p-1.5 rounded-lg border transition-all cursor-pointer flex flex-col items-center gap-1 group ${
                isLight
                  ? "bg-slate-50 hover:bg-slate-100 border-slate-200"
                  : "bg-slate-900 hover:bg-slate-950 border-slate-700/80"
              }`}
            >
              <div className="flex items-center gap-1">
                <span
                  className="w-3.5 h-3.5 rounded-full border border-black/10 shadow-xs"
                  style={{ backgroundColor: p.bg }}
                  title={`Latar: ${p.bg}`}
                />
                <span
                  className="w-3.5 h-3.5 rounded-full border border-black/10 shadow-xs"
                  style={{ backgroundColor: p.text }}
                  title={`Teks: ${p.text}`}
                />
                <span
                  className="w-3.5 h-3.5 rounded-full border border-black/10 shadow-xs"
                  style={{ backgroundColor: p.border }}
                  title={`Border: ${p.border}`}
                />
              </div>
              <span
                className={`text-[9px] font-bold truncate w-full text-center ${
                  isLight
                    ? "text-slate-700 group-hover:text-indigo-600"
                    : "text-slate-300 group-hover:text-indigo-300"
                }`}
              >
                {p.name}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Color Pickers Grid */}
      <div
        className={`grid grid-cols-2 gap-2 pt-1 border-t ${
          isLight ? "border-slate-200" : "border-slate-700/60"
        }`}
      >
        {/* Background Color */}
        <div>
          <label
            className={`block text-[10px] font-bold mb-1 ${
              isLight ? "text-slate-700" : "text-slate-300"
            }`}
          >
            Warna Latar (Background)
          </label>
          <div
            className={`flex items-center gap-1.5 p-1 rounded-lg border ${
              isLight ? "bg-slate-50 border-slate-300" : "bg-slate-900 border-slate-700/80"
            }`}
          >
            <input
              type="color"
              value={values.backgroundColor || "#0f172a"}
              onChange={(e) => onChange({ ...values, backgroundColor: e.target.value })}
              className="w-6 h-6 rounded cursor-pointer border-0 bg-transparent shrink-0"
            />
            <input
              type="text"
              value={values.backgroundColor || ""}
              placeholder="Default"
              onChange={(e) => onChange({ ...values, backgroundColor: e.target.value })}
              className={`w-full bg-transparent text-[11px] font-mono focus:outline-none ${
                isLight ? "text-slate-800 placeholder-slate-400" : "text-white placeholder-slate-500"
              }`}
            />
          </div>
        </div>

        {/* Text Color */}
        <div>
          <label
            className={`block text-[10px] font-bold mb-1 ${
              isLight ? "text-slate-700" : "text-slate-300"
            }`}
          >
            Warna Teks
          </label>
          <div
            className={`flex items-center gap-1.5 p-1 rounded-lg border ${
              isLight ? "bg-slate-50 border-slate-300" : "bg-slate-900 border-slate-700/80"
            }`}
          >
            <input
              type="color"
              value={values.textColor || "#ffffff"}
              onChange={(e) => onChange({ ...values, textColor: e.target.value })}
              className="w-6 h-6 rounded cursor-pointer border-0 bg-transparent shrink-0"
            />
            <input
              type="text"
              value={values.textColor || ""}
              placeholder="Default"
              onChange={(e) => onChange({ ...values, textColor: e.target.value })}
              className={`w-full bg-transparent text-[11px] font-mono focus:outline-none ${
                isLight ? "text-slate-800 placeholder-slate-400" : "text-white placeholder-slate-500"
              }`}
            />
          </div>
        </div>

        {/* Border / Accent Color */}
        <div>
          <label
            className={`block text-[10px] font-bold mb-1 ${
              isLight ? "text-slate-700" : "text-slate-300"
            }`}
          >
            Warna Border / Aksen
          </label>
          <div
            className={`flex items-center gap-1.5 p-1 rounded-lg border ${
              isLight ? "bg-slate-50 border-slate-300" : "bg-slate-900 border-slate-700/80"
            }`}
          >
            <input
              type="color"
              value={values.borderColor || "#6366f1"}
              onChange={(e) => onChange({ ...values, borderColor: e.target.value })}
              className="w-6 h-6 rounded cursor-pointer border-0 bg-transparent shrink-0"
            />
            <input
              type="text"
              value={values.borderColor || ""}
              placeholder="Default"
              onChange={(e) => onChange({ ...values, borderColor: e.target.value })}
              className={`w-full bg-transparent text-[11px] font-mono focus:outline-none ${
                isLight ? "text-slate-800 placeholder-slate-400" : "text-white placeholder-slate-500"
              }`}
            />
          </div>
        </div>

        {/* Optional Button Color */}
        {showButtonColor && (
          <div>
            <label
              className={`block text-[10px] font-bold mb-1 ${
                isLight ? "text-slate-700" : "text-slate-300"
              }`}
            >
              Warna Tombol Opsi
            </label>
            <div
              className={`flex items-center gap-1.5 p-1 rounded-lg border ${
                isLight ? "bg-slate-50 border-slate-300" : "bg-slate-900 border-slate-700/80"
              }`}
            >
              <input
                type="color"
                value={values.buttonColor || "#4f46e5"}
                onChange={(e) => onChange({ ...values, buttonColor: e.target.value })}
                className="w-6 h-6 rounded cursor-pointer border-0 bg-transparent shrink-0"
              />
              <input
                type="text"
                value={values.buttonColor || ""}
                placeholder="Default"
                onChange={(e) => onChange({ ...values, buttonColor: e.target.value })}
                className={`w-full bg-transparent text-[11px] font-mono focus:outline-none ${
                  isLight ? "text-slate-800 placeholder-slate-400" : "text-white placeholder-slate-500"
                }`}
              />
            </div>
          </div>
        )}
      </div>

      {/* Border Radius Control */}
      <div
        className={`pt-2 border-t space-y-2 ${
          isLight ? "border-slate-200" : "border-slate-700/60"
        }`}
      >
        <div className="flex items-center justify-between">
          <label className={`text-[11px] font-bold ${isLight ? "text-slate-800" : "text-slate-200"}`}>
            Kelengkungan Sudut (Corner Radius)
          </label>
          <span className={`text-xs font-mono font-bold ${isLight ? "text-amber-600" : "text-amber-400"}`}>
            {currentRadius}px
          </span>
        </div>

        <input
          type="range"
          min={0}
          max={50}
          step={1}
          value={currentRadius}
          onChange={(e) =>
            onChange({
              ...values,
              borderRadius: parseInt(e.target.value, 10),
            })
          }
          className={`w-full accent-amber-500 h-1.5 rounded-lg cursor-pointer ${
            isLight ? "bg-slate-200" : "bg-slate-900"
          }`}
        />

        <div className="grid grid-cols-5 gap-1">
          {[
            { radius: 0, label: "0px", desc: "Tajam" },
            { radius: 8, label: "8px", desc: "Smooth" },
            { radius: 16, label: "16px", desc: "Soft" },
            { radius: 24, label: "24px", desc: "Round" },
            { radius: 50, label: "50px", desc: "Pill" },
          ].map((pr) => (
            <button
              key={pr.radius}
              type="button"
              onClick={() => onChange({ ...values, borderRadius: pr.radius })}
              className={`py-1 px-1 text-[10px] font-bold rounded-lg border transition-all cursor-pointer text-center ${
                currentRadius === pr.radius
                  ? "bg-amber-600 border-amber-400 text-white shadow-sm"
                  : isLight
                  ? "bg-slate-100 border-slate-200 text-slate-600 hover:text-slate-900"
                  : "bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200"
              }`}
            >
              {pr.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
