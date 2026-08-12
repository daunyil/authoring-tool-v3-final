import React from "react";
import { X, Code2, CheckCircle2, ShieldCheck, Cpu } from "lucide-react";

interface TechStackGuideProps {
  isOpen: boolean;
  onClose: () => void;
}

export const TechStackGuide: React.FC<TechStackGuideProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <div className="w-full max-w-3xl bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Code2 className="w-5 h-5 text-indigo-400" />
            <h3 className="font-bold text-base text-white">Spesifikasi Arsitektur & Tech Stack Justification</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-6 text-xs text-slate-300 leading-relaxed">
          {/* Section 1 */}
          <div className="space-y-2">
            <h4 className="text-sm font-bold text-indigo-300 flex items-center gap-1.5">
              <Cpu className="w-4 h-4" /> 1. Canvas Layer: Unified Scale-to-Fit SVG/HTML5 vs Konva / Fabric.js
            </h4>
            <div className="p-3.5 bg-slate-950 rounded-xl border border-slate-800 space-y-2">
              <div className="text-emerald-400 font-bold flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4" /> Pilihan Akhir: Single-Tree HTML5/SVG Stage + Scale Transform (1280×720)
              </div>
              <p>
                <strong>Komparasi:</strong> Konva.js / Fabric.js memerlukan instalasi runtime Canvas terpisah yang sulit dipaketkan menjadi single-file HTML standalone yang bersih.
              </p>
              <p>
                <strong>Justifikasi:</strong> Menggunakan komponen <code>SlideRenderer</code> berbasis HTML5/SVG dengan CSS <code>transform: scale()</code> menjamin <strong>WYSIWYG 100% Identik</strong> antara mode Edit, Play, dan Standalone HTML Export tanpa bug rasterisasi canvas.
              </p>
            </div>
          </div>

          {/* Section 2 */}
          <div className="space-y-2">
            <h4 className="text-sm font-bold text-indigo-300 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4" /> 2. State Management: React State + Bounded History Stack vs Zustand/Redux
            </h4>
            <div className="p-3.5 bg-slate-950 rounded-xl border border-slate-800 space-y-2">
              <div className="text-emerald-400 font-bold flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4" /> Pilihan Akhir: Immer + Clean Undo/Redo Patch Stack
              </div>
              <p>
                <strong>Komparasi:</strong> Redux Toolkit terlalu heavy/boilerplate untuk authoring tool single-page, sedangkan Zustand requiring external store bindings.
              </p>
              <p>
                <strong>Justifikasi:</strong> Struktur state Immer + history stack memberikan undo/redo zero-boilerplate untuk aksi drag, resize, dan editing elemen dengan performa tinggi dan autosave otomatis ke LocalStorage.
              </p>
            </div>
          </div>

          {/* Section 3 */}
          <div className="space-y-2">
            <h4 className="text-sm font-bold text-indigo-300 flex items-center gap-1.5">
              <Cpu className="w-4 h-4" /> 3. Drag & Drop Module: Absolute Pointer Coordinates vs dnd-kit
            </h4>
            <div className="p-3.5 bg-slate-950 rounded-xl border border-slate-800 space-y-2">
              <div className="text-emerald-400 font-bold flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4" /> Pilihan Akhir: PointerEvent Canvas System + Bounding Collision Detection
              </div>
              <p>
                <strong>Justifikasi:</strong> Sistem drag berbasis PointerEvent berjalan sempurna di dalam canvas resolusi tetap 1280x720 terlepas dari skala layar, serta mudah di-embed ke dalam ekspor HTML standalone tanpa dependensi external.
              </p>
            </div>
          </div>
        </div>

        <div className="p-4 bg-slate-950 border-t border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};
