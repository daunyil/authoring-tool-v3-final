import React from "react";
import { SlideElement } from "../../types";
import {
  Copy,
  Trash2,
  ChevronsUp,
  ChevronsDown,
  AlignLeft,
  AlignHorizontalJustifyCenter,
  AlignRight,
  AlignVerticalJustifyCenter,
} from "lucide-react";

interface TransformInspectorProps {
  selectedElement: SlideElement;
  isLight?: boolean;
  onUpdateElement: (element: SlideElement) => void;
  onDeleteElement?: (elementId: string) => void;
  onDuplicateElement?: (element: SlideElement) => void;
  onAlignElement?: (alignment: "left" | "center" | "right" | "top" | "middle" | "bottom") => void;
  onLayerElement?: (action: "bringToFront" | "bringForward" | "sendBackward" | "sendToBack") => void;
}

export const TransformInspector: React.FC<TransformInspectorProps> = ({
  selectedElement,
  isLight = false,
  onUpdateElement,
  onDeleteElement,
  onDuplicateElement,
  onAlignElement,
  onLayerElement,
}) => {
  const isDraggable = selectedElement.type === "draggable";
  const transform = isDraggable
    ? selectedElement.initialTransform
    : selectedElement.transform;

  const handleTransformChange = (
    field: "x" | "y" | "width" | "height",
    val: number
  ) => {
    const num = Math.max(0, isNaN(val) ? 0 : val);
    const updatedTransform = { ...transform, [field]: num };

    if (isDraggable) {
      onUpdateElement({
        ...selectedElement,
        initialTransform: updatedTransform,
      });
    } else {
      onUpdateElement({
        ...selectedElement,
        transform: updatedTransform,
      });
    }
  };

  const handleCenterHorizontal = () => {
    const w = transform.width || 120;
    const newX = Math.round((1280 - w) / 2);
    handleTransformChange("x", newX);
  };

  const handleCenterVertical = () => {
    const h = transform.height || 60;
    const newY = Math.round((720 - h) / 2);
    handleTransformChange("y", newY);
  };

  return (
    <div className={`pt-3 border-t space-y-3 ${isLight ? "border-slate-200" : "border-slate-800"}`}>
      <div className={`font-bold text-[11px] uppercase tracking-wider ${isLight ? "text-slate-600" : "text-slate-400"}`}>
        Posisi & Ukuran (Transform)
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className={`block text-[10px] font-semibold mb-0.5 ${isLight ? "text-slate-600" : "text-slate-400"}`}>
            X (Posisi Horisontal)
          </label>
          <input
            type="number"
            value={transform.x}
            onChange={(e) => handleTransformChange("x", parseInt(e.target.value))}
            className={`w-full border rounded-lg px-2.5 py-1.5 font-mono text-xs focus:border-indigo-500 focus:outline-none ${
              isLight
                ? "bg-white border-slate-300 text-slate-800"
                : "bg-slate-800/80 border-slate-700/80 text-white"
            }`}
          />
        </div>

        <div>
          <label className={`block text-[10px] font-semibold mb-0.5 ${isLight ? "text-slate-600" : "text-slate-400"}`}>
            Y (Posisi Vertikal)
          </label>
          <input
            type="number"
            value={transform.y}
            onChange={(e) => handleTransformChange("y", parseInt(e.target.value))}
            className={`w-full border rounded-lg px-2.5 py-1.5 font-mono text-xs focus:border-indigo-500 focus:outline-none ${
              isLight
                ? "bg-white border-slate-300 text-slate-800"
                : "bg-slate-800/80 border-slate-700/80 text-white"
            }`}
          />
        </div>

        <div>
          <label className={`block text-[10px] font-semibold mb-0.5 ${isLight ? "text-slate-600" : "text-slate-400"}`}>
            Lebar (Width)
          </label>
          <input
            type="number"
            value={transform.width}
            onChange={(e) => handleTransformChange("width", parseInt(e.target.value))}
            className={`w-full border rounded-lg px-2.5 py-1.5 font-mono text-xs focus:border-indigo-500 focus:outline-none ${
              isLight
                ? "bg-white border-slate-300 text-slate-800"
                : "bg-slate-800/80 border-slate-700/80 text-white"
            }`}
          />
        </div>

        <div>
          <label className={`block text-[10px] font-semibold mb-0.5 ${isLight ? "text-slate-600" : "text-slate-400"}`}>
            Tinggi (Height)
          </label>
          <input
            type="number"
            value={transform.height}
            onChange={(e) => handleTransformChange("height", parseInt(e.target.value))}
            className={`w-full border rounded-lg px-2.5 py-1.5 font-mono text-xs focus:border-indigo-500 focus:outline-none ${
              isLight
                ? "bg-white border-slate-300 text-slate-800"
                : "bg-slate-800/80 border-slate-700/80 text-white"
            }`}
          />
        </div>
      </div>

      {/* Quick Center Actions */}
      <div className="grid grid-cols-2 gap-1.5">
        <button
          type="button"
          onClick={handleCenterHorizontal}
          className={`py-1 px-2 rounded-lg border text-[10px] font-semibold transition-colors cursor-pointer ${
            isLight
              ? "bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-300"
              : "bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700/80"
          }`}
        >
          ↔ Ratakan Tengah Horisontal
        </button>
        <button
          type="button"
          onClick={handleCenterVertical}
          className={`py-1 px-2 rounded-lg border text-[10px] font-semibold transition-colors cursor-pointer ${
            isLight
              ? "bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-300"
              : "bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700/80"
          }`}
        >
          ↕ Ratakan Tengah Vertikal
        </button>
      </div>

      {/* Alignment Actions */}
      {onAlignElement && (
        <div>
          <label className={`block text-[10px] font-semibold mb-1 ${isLight ? "text-slate-600" : "text-slate-400"}`}>
            Penataan Presisi (Alignment)
          </label>
          <div className="grid grid-cols-4 gap-1">
            <button
              type="button"
              onClick={() => onAlignElement("left")}
              className={`p-1.5 rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
                isLight
                  ? "bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-300"
                  : "bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700/80"
              }`}
              title="Rata Kiri"
            >
              <AlignLeft className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onAlignElement("center")}
              className={`p-1.5 rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
                isLight
                  ? "bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-300"
                  : "bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700/80"
              }`}
              title="Rata Tengah"
            >
              <AlignHorizontalJustifyCenter className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onAlignElement("right")}
              className={`p-1.5 rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
                isLight
                  ? "bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-300"
                  : "bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700/80"
              }`}
              title="Rata Kanan"
            >
              <AlignRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onAlignElement("middle")}
              className={`p-1.5 rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
                isLight
                  ? "bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-300"
                  : "bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700/80"
              }`}
              title="Rata Tengah Vertikal"
            >
              <AlignVerticalJustifyCenter className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Layering Z-Index Control */}
      {onLayerElement && (
        <div>
          <label className={`block text-[10px] font-semibold mb-1 ${isLight ? "text-slate-600" : "text-slate-400"}`}>
            Urutan Layer (Z-Index)
          </label>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => onLayerElement("bringForward")}
              className={`py-1 px-2 rounded-lg border text-[10px] font-semibold flex items-center justify-center gap-1 transition-colors cursor-pointer ${
                isLight
                  ? "bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-300"
                  : "bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700/80"
              }`}
            >
              <ChevronsUp className={`w-3.5 h-3.5 ${isLight ? "text-indigo-600" : "text-indigo-400"}`} /> Bawa ke Depan
            </button>
            <button
              type="button"
              onClick={() => onLayerElement("sendBackward")}
              className={`py-1 px-2 rounded-lg border text-[10px] font-semibold flex items-center justify-center gap-1 transition-colors cursor-pointer ${
                isLight
                  ? "bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-300"
                  : "bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700/80"
              }`}
            >
              <ChevronsDown className={`w-3.5 h-3.5 ${isLight ? "text-slate-500" : "text-slate-400"}`} /> Kirim ke Belakang
            </button>
          </div>
        </div>
      )}

      {/* Duplicate & Delete Element Buttons */}
      <div className={`grid grid-cols-2 gap-2 pt-2 border-t ${isLight ? "border-slate-200" : "border-slate-800/80"}`}>
        {onDuplicateElement && (
          <button
            type="button"
            onClick={() => onDuplicateElement(selectedElement)}
            className="py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 shadow-md transition-all cursor-pointer"
          >
            <Copy className="w-3.5 h-3.5" /> Duplikat
          </button>
        )}
        {onDeleteElement && (
          <button
            type="button"
            onClick={() => onDeleteElement(selectedElement.id)}
            className="py-2 bg-red-600/20 hover:bg-red-600/30 text-red-500 hover:text-red-600 border border-red-500/30 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" /> Hapus
          </button>
        )}
      </div>
    </div>
  );
};
