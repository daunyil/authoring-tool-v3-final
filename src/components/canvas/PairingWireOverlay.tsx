import React from "react";
import { Slide, DraggableElement, DropZoneElement, EditorMode } from "../../types";

interface PairingWireOverlayProps {
  slide: Slide;
  selectedIds: string[];
  mode: EditorMode;
  isXRayActive?: boolean;
}

export const PairingWireOverlay: React.FC<PairingWireOverlayProps> = ({
  slide,
  selectedIds,
  mode,
  isXRayActive = false,
}) => {
  if (mode !== "edit") return null;

  const draggables = slide.elements.filter(
    (el): el is DraggableElement => el.type === "draggable"
  );
  const dropZones = slide.elements.filter(
    (el): el is DropZoneElement => el.type === "dropZone"
  );

  const wiresToRender: {
    id: string;
    dragLabel: string;
    zoneLabel: string;
    dragCx: number;
    dragCy: number;
    zoneCx: number;
    zoneCy: number;
    isSelected: boolean;
  }[] = [];

  draggables.forEach((drag) => {
    // Find all zones that match this draggable (either single or multi)
    const matchingZones = dropZones.filter((z) => {
      const isSingleMatch = z.id === drag.correctZoneId || z.acceptsDraggableId === drag.id;
      const isMultiZoneMatch = z.acceptsDraggableIds && z.acceptsDraggableIds.includes(drag.id);
      const isMultiDragMatch = drag.correctZoneIds && drag.correctZoneIds.includes(z.id);
      return isSingleMatch || isMultiZoneMatch || isMultiDragMatch;
    });

    matchingZones.forEach((zone) => {
      const isSelected = selectedIds.includes(drag.id) || selectedIds.includes(zone.id);

      // Render if selected OR if X-Ray mode is active
      if (isSelected || isXRayActive) {
        const dragCx = drag.initialTransform.x + drag.initialTransform.width / 2;
        const dragCy = drag.initialTransform.y + drag.initialTransform.height / 2;
        const zoneCx = zone.transform.x + zone.transform.width / 2;
        const zoneCy = zone.transform.y + zone.transform.height / 2;

        wiresToRender.push({
          id: `${drag.id}_wire_${zone.id}`,
          dragLabel: drag.label,
          zoneLabel: zone.label || "Drop Target",
          dragCx,
          dragCy,
          zoneCx,
          zoneCy,
          isSelected,
        });
      }
    });
  });

  if (wiresToRender.length === 0) return null;

  return (
    <svg className="absolute inset-0 w-full h-full pointer-events-none z-30 overflow-visible">
      <defs>
        <filter id="wire-glow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>

      {wiresToRender.map((w) => {
        const midX = (w.dragCx + w.zoneCx) / 2;
        const midY = (w.dragCy + w.zoneCy) / 2;
        const pathD = `M ${w.dragCx},${w.dragCy} C ${w.dragCx},${midY} ${w.zoneCx},${midY} ${w.zoneCx},${w.zoneCy}`;

        const strokeColor = w.isSelected ? "#38bdf8" : "#f59e0b"; // Sky Blue or Amber

        return (
          <g key={w.id} className="animate-in fade-in duration-200">
            {/* Background Glow Stroke */}
            <path
              d={pathD}
              fill="none"
              stroke={strokeColor}
              strokeWidth={w.isSelected ? 8 : 5}
              strokeOpacity="0.3"
              filter="url(#wire-glow)"
            />

            {/* Main Dashed Animated Line */}
            <path
              d={pathD}
              fill="none"
              stroke={strokeColor}
              strokeWidth={w.isSelected ? 3.5 : 2.5}
              strokeDasharray="8 6"
              className="animate-[dash_1s_linear_infinite]"
            />

            {/* Draggable Anchor Circle */}
            <circle
              cx={w.dragCx}
              cy={w.dragCy}
              r={w.isSelected ? 8 : 6}
              fill="#38bdf8"
              stroke="#ffffff"
              strokeWidth="2"
              className="shadow-lg"
            />

            {/* DropZone Target Anchor Circle */}
            <circle
              cx={w.zoneCx}
              cy={w.zoneCy}
              r={w.isSelected ? 8 : 6}
              fill="#f59e0b"
              stroke="#ffffff"
              strokeWidth="2"
              className="shadow-lg"
            />

            {/* Center Label Badge */}
            <g transform={`translate(${midX}, ${midY})`}>
              <rect
                x="-55"
                y="-12"
                width="110"
                height="24"
                rx="12"
                fill="#0f172a"
                stroke={strokeColor}
                strokeWidth="1.5"
                className="shadow-xl"
              />
              <text
                x="0"
                y="3"
                textAnchor="middle"
                fill="#e2e8f0"
                fontSize="10"
                fontWeight="bold"
                fontFamily="sans-serif"
              >
                🔗 Pasangan OK
              </text>
            </g>
          </g>
        );
      })}
    </svg>
  );
};
