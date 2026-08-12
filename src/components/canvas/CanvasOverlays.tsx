import React from "react";
import { Sparkles } from "lucide-react";

interface CanvasOverlaysProps {
  activeBoardImage?: string | null;
  activeInstruction?: string | null;
  showGrid?: boolean;
  gridSize?: number;
  isXRayActive?: boolean;
  snapGuides?: { type: "v" | "h"; pos: number }[];
  selectionBox?: { startX: number; startY: number; currentX: number; currentY: number } | null;
  groupBoundingBox?: { x: number; y: number; width: number; height: number } | null;
}

export const CanvasOverlays: React.FC<CanvasOverlaysProps> = ({
  activeBoardImage,
  activeInstruction,
  showGrid = false,
  gridSize = 20,
  isXRayActive = false,
  snapGuides = [],
  selectionBox,
  groupBoundingBox,
}) => {
  return (
    <>
      {/* Activity Diagram Board Image Overlay */}
      {activeBoardImage ? (
        <div className="absolute inset-0 pointer-events-none z-0 flex items-center justify-center p-6">
          <img
            src={activeBoardImage}
            alt="Activity Diagram Board"
            className="max-w-full max-h-full object-contain opacity-85 rounded-xl border border-slate-700/50 shadow-2xl"
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = 'none';
            }}
          />
        </div>
      ) : null}

      {/* X-Ray Mode Active Banner Indicator */}
      {isXRayActive && (
        <div className="absolute top-4 right-4 z-30 bg-cyan-950/90 text-cyan-300 font-extrabold text-xs px-3.5 py-1.5 rounded-full border border-cyan-400 shadow-[0_0_15px_rgba(34,211,238,0.6)] backdrop-blur-md flex items-center gap-2 pointer-events-none animate-pulse">
          <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
          <span>MODE X-RAY AKTIF</span>
        </div>
      )}

      {/* Instruction Banner for Drag & Drop Activity */}
      {activeInstruction && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-30 bg-slate-900/90 text-amber-300 font-bold text-xs sm:text-sm px-5 py-2 rounded-full border border-amber-500/40 shadow-2xl backdrop-blur-md flex items-center gap-2 max-w-[90%] text-center pointer-events-none">
          <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
          <span className="truncate">{activeInstruction}</span>
        </div>
      )}

      {/* Alignment Grid Overlay */}
      {showGrid && (
        <div
          className="absolute inset-0 pointer-events-none z-10 opacity-20"
          style={{
            backgroundImage: `linear-gradient(to right, rgba(255, 255, 255, 0.15) 1px, transparent 1px), linear-gradient(to bottom, rgba(255, 255, 255, 0.15) 1px, transparent 1px)`,
            backgroundSize: `${gridSize}px ${gridSize}px`,
          }}
        />
      )}

      {/* Precision Snap Guide Lines */}
      {snapGuides.map((guide, index) =>
        guide.type === "v" ? (
          <div
            key={`v_${index}`}
            className="absolute top-0 bottom-0 w-[1.5px] bg-rose-500 z-50 pointer-events-none shadow-[0_0_10px_rgba(244,63,94,0.9)]"
            style={{ left: `${guide.pos}px` }}
          >
            <span className="absolute top-2 left-1 bg-rose-600 text-white font-mono text-[9px] font-extrabold px-1.5 py-0.5 rounded shadow-lg border border-rose-300">
              X: {Math.round(guide.pos)}px
            </span>
          </div>
        ) : (
          <div
            key={`h_${index}`}
            className="absolute left-0 right-0 h-[1.5px] bg-rose-500 z-50 pointer-events-none shadow-[0_0_10px_rgba(244,63,94,0.9)]"
            style={{ top: `${guide.pos}px` }}
          >
            <span className="absolute top-1 left-2 bg-rose-600 text-white font-mono text-[9px] font-extrabold px-1.5 py-0.5 rounded shadow-lg border border-rose-300">
              Y: {Math.round(guide.pos)}px
            </span>
          </div>
        )
      )}

      {/* Marquee Drag Selection Box */}
      {selectionBox && (
        <div
          className="absolute border-2 border-indigo-400 bg-indigo-500/20 z-50 pointer-events-none rounded-md transition-all duration-75"
          style={{
            left: `${Math.min(selectionBox.startX, selectionBox.currentX)}px`,
            top: `${Math.min(selectionBox.startY, selectionBox.currentY)}px`,
            width: `${Math.abs(selectionBox.currentX - selectionBox.startX)}px`,
            height: `${Math.abs(selectionBox.currentY - selectionBox.startY)}px`,
          }}
        />
      )}

      {/* Group Selection Bounding Box */}
      {groupBoundingBox && (
        <div
          className="absolute border-2 border-dashed border-indigo-400/80 bg-indigo-500/10 z-20 pointer-events-none rounded-xl shadow-lg transition-all"
          style={{
            left: `${groupBoundingBox.x - 6}px`,
            top: `${groupBoundingBox.y - 6}px`,
            width: `${groupBoundingBox.width + 12}px`,
            height: `${groupBoundingBox.height + 12}px`,
          }}
        >
          <span className="absolute -top-3 left-3 bg-indigo-600 text-white font-extrabold text-[9px] px-2 py-0.5 rounded-full uppercase tracking-wider shadow">
            Grup Elemen
          </span>
        </div>
      )}
    </>
  );
};
