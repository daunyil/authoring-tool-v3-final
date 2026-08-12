import React, { useState } from "react";
import { HotspotElement, EditorMode, SlideElement, Slide, HoverEffectStyle } from "../../types";
import {
  Layers,
  ArrowRight,
  Info,
  Play,
  Search,
  Home,
  HelpCircle,
  Star,
  ExternalLink,
  Target,
  Check,
  Zap,
} from "lucide-react";
import { ElementResizeHandles } from "./ElementResizeHandles";

interface HotspotElementViewProps {
  element: HotspotElement;
  mode: EditorMode;
  isSelected: boolean;
  selectedCount: number;
  slides?: Slide[];
  showHintPulse?: boolean;
  scale?: number;
  isXRayActive?: boolean;
  isVisited?: boolean;
  isLocked?: boolean;
  isShaking?: boolean;
  onUpdateElementTransform?: (
    elementId: string,
    newTransform: { x: number; y: number; width: number; height: number }
  ) => void;
  onUpdateElement?: (updatedElement: HotspotElement) => void;
  onPointerDown: (e: React.PointerEvent, element: SlideElement, x: number, y: number) => void;
  onHotspotClick: (element: HotspotElement) => void;
  onEditElement?: (element: SlideElement) => void;
  onDeleteElement?: (elementId: string) => void;
}

export const HotspotElementView: React.FC<HotspotElementViewProps> = ({
  element,
  mode,
  isSelected,
  selectedCount,
  slides = [],
  showHintPulse,
  scale = 1,
  isXRayActive = false,
  isVisited = false,
  isLocked = false,
  isShaking = false,
  onUpdateElementTransform,
  onUpdateElement,
  onPointerDown,
  onHotspotClick,
  onEditElement,
  onDeleteElement,
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const [isDraggingRadius, setIsDraggingRadius] = useState(false);
  const [dragRadiusValue, setDragRadiusValue] = useState<number | null>(null);

  const { x, y, width, height } = element.transform;
  const isCircle = element.shape === "circle";
  const opacityVal = element.opacity ?? 100;
  const isSecretRole = opacityVal === 0 || element.role === "SECRET_AREA";

  const currentRadius = dragRadiusValue ?? (element.borderRadius ?? 12);

  // Role classification based on Hotspot Action & Properties
  const isAreaHighlightRole = !isSecretRole && element.role === "AREA_HIGHLIGHT";
  const isPortalRole =
    !isSecretRole &&
    !isAreaHighlightRole &&
    (element.role === "PORTAL_SLIDE" ||
      element.role === "PORTAL_NAV" ||
      (!element.role &&
        (element.action.type === "goToSlide" ||
          element.action.type === "nextSlide" ||
          element.action.type === "prevSlide")));
  const isInfoPinRole =
    !isSecretRole &&
    !isAreaHighlightRole &&
    (element.role === "INFO_PIN" || (!element.role && element.action.type === "popup"));
  const isActionButtonRole =
    !isSecretRole &&
    !isAreaHighlightRole &&
    (element.role === "BUTTON_ACTION" ||
      (!element.role && !isPortalRole && !isInfoPinRole));

  // Determine active hover style (manual override vs auto per role)
  const getEffectiveHoverStyle = (): HoverEffectStyle => {
    if (element.hoverEffectStyle && element.hoverEffectStyle !== "auto") {
      return element.hoverEffectStyle;
    }
    if (isSecretRole) return "stealth";
    if (element.role === "BUTTON_ACTION") return "glass";
    if (element.role === "PORTAL_SLIDE" || element.role === "PORTAL_NAV" || isPortalRole) return "portal";
    if (element.role === "AREA_HIGHLIGHT") return "contour";
    if (element.role === "INFO_PIN" || isInfoPinRole) return "pin";
    if (isActionButtonRole) return "glass";
    return "glass";
  };

  const effectiveHoverStyle = getEffectiveHoverStyle();

  // Pointer drag handler for Corner Radius Handle in Edit Mode
  const handleCornerPointerDown = (e: React.PointerEvent) => {
    e.stopPropagation();
    e.preventDefault();
    const target = e.currentTarget;
    try {
      target.setPointerCapture(e.pointerId);
    } catch {}

    setIsDraggingRadius(true);
    const startX = e.clientX;
    const startY = e.clientY;
    const startRadius = element.borderRadius ?? 12;

    const handlePointerMove = (moveEv: PointerEvent) => {
      const dx = (moveEv.clientX - startX) / scale;
      const dy = (moveEv.clientY - startY) / scale;
      const delta = (dx + dy) / 2;
      const maxAllowedRadius = Math.min(50, Math.min(width, height) / 2);
      const newRadius = Math.max(0, Math.min(Math.round(startRadius + delta), Math.round(maxAllowedRadius)));

      setDragRadiusValue(newRadius);
      if (onUpdateElement) {
        onUpdateElement({
          ...element,
          borderRadius: newRadius,
        });
      }
    };

    const handlePointerUp = (upEv: PointerEvent) => {
      try {
        target.releasePointerCapture(upEv.pointerId);
      } catch {}
      setIsDraggingRadius(false);
      setDragRadiusValue(null);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
    };

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);
  };

  const renderIcon = () => {
    const sizeCls = `w-4 h-4`;

    switch (element.icon) {
      case "arrow":
        return <ArrowRight className={sizeCls} />;
      case "info":
        return <Info className={sizeCls} />;
      case "play":
        return <Play className={sizeCls} />;
      case "search":
        return <Search className={sizeCls} />;
      case "home":
        return <Home className={sizeCls} />;
      case "question":
        return <HelpCircle className={sizeCls} />;
      case "star":
        return <Star className={sizeCls} />;
      default:
        return null;
    }
  };

  const getPulseColorClass = () => {
    switch (element.pulseColor) {
      case "amber":
        return "bg-amber-400/40 ring-2 ring-amber-300";
      case "emerald":
        return "bg-emerald-400/40 ring-2 ring-emerald-300";
      case "purple":
        return "bg-purple-400/40 ring-2 ring-purple-300";
      case "rose":
        return "bg-rose-400/40 ring-2 ring-rose-300";
      case "sky":
      default:
        return "bg-sky-400/40 ring-2 ring-sky-300";
    }
  };

  const getTooltipText = () => {
    if (element.tooltipTitle) return element.tooltipTitle;
    if (element.label) return element.label;
    switch (element.action.type) {
      case "nextSlide":
        return "Slide Berikutnya ➔";
      case "prevSlide":
        return "⬅️ Slide Sebelumnya";
      case "goToSlide":
        return "Lompat ke Slide";
      case "popup":
        return isVisited ? "✓ Sudah Dibaca" : "💬 Informasi Detail";
      case "customUrl":
        return "🔗 Buka Link URL";
      default:
        return "Hotspot Interaktif";
    }
  };

  // Target indicator badge logic for Edit Mode
  const getTargetBadgeText = () => {
    if (element.action.type === "goToSlide") {
      if (element.action.targetSlideId && slides.length > 0) {
        const targetIdx = slides.findIndex((s) => s.id === element.action.targetSlideId);
        if (targetIdx !== -1) {
          const targetSlide = slides[targetIdx];
          return `➔ Slide #${targetIdx + 1}${targetSlide.title ? `: ${targetSlide.title}` : ""}`;
        }
      }
      return "➔ Slide Target";
    }
    if (element.action.type === "nextSlide") return "➔ Slide Berikutnya";
    if (element.action.type === "prevSlide") return "⬅️ Slide Sebelumnya";
    if (element.action.type === "popup") return "💬 Pop-up Modal";
    if (element.action.type === "customUrl") return "🔗 URL External";
    return null;
  };

  const targetBadge = getTargetBadgeText();

  // Helper for 4 Ultra-Subtle Active Micro-Animations (Non-Intrusive to Canva Graphics)
  const getMicroAnimClass = () => {
    if (isVisited || isLocked) return "";

    const activeAnim = element.animationStyle || (element.hasPulse ? "breathing" : "none");
    const pulseColor = element.pulseColor || "sky";

    let colorRing = "border-sky-400/80 shadow-[0_0_12px_rgba(56,189,248,0.4)]";
    if (pulseColor === "amber") colorRing = "border-amber-400/80 shadow-[0_0_12px_rgba(245,158,11,0.4)]";
    else if (pulseColor === "emerald") colorRing = "border-emerald-400/80 shadow-[0_0_12px_rgba(16,185,129,0.4)]";
    else if (pulseColor === "purple") colorRing = "border-purple-400/80 shadow-[0_0_12px_rgba(168,85,247,0.4)]";
    else if (pulseColor === "rose") colorRing = "border-rose-400/80 shadow-[0_0_12px_rgba(244,63,94,0.4)]";

    switch (activeAnim) {
      case "shimmer":
        return `animate-shimmer-border ${colorRing}`;
      case "float":
        return "animate-gentle-float";
      case "ripple":
        return `animate-target-ripple ${colorRing}`;
      case "breathing":
        return `animate-subtle-breathing ${colorRing}`;
      case "none":
      default:
        return "";
    }
  };

  // Play Mode Role-based Dynamic CSS Classes (100% Transparent Interior for Canva Images)
  const getPlayModeClasses = () => {
    // Touch Target Safeguard
    const touchSafeguard =
      "before:absolute before:top-1/2 before:left-1/2 before:-translate-x-1/2 before:-translate-y-1/2 before:min-w-[44px] before:min-h-[44px] before:w-full before:h-full before:content-[''] before:pointer-events-auto before:z-0";

    const microAnim = getMicroAnimClass();

    if (isLocked) {
      return `${touchSafeguard} grayscale opacity-35 cursor-not-allowed border-2 border-slate-700 bg-transparent text-slate-500 shadow-sm ${
        isCircle ? "rounded-full" : ""
      }`;
    }

    switch (effectiveHoverStyle) {
      case "glass":
        return `${touchSafeguard} bg-white/5 border border-white/20 hover:bg-white/15 hover:border-white/50 text-white shadow-md hover:-translate-y-0.5 hover:shadow-lg active:scale-95 transition-all duration-200 cursor-pointer ${microAnim}`;

      case "portal":
        return `${touchSafeguard} bg-transparent border-2 border-sky-400/60 hover:bg-sky-400/10 hover:border-sky-300 shadow-[0_0_12px_rgba(56,189,248,0.3)] hover:shadow-[0_0_20px_rgba(56,189,248,0.6)] hover:scale-[1.03] active:scale-95 transition-all duration-200 cursor-pointer overflow-visible group/portal ${microAnim}`;

      case "pin":
        const visitedCls = isVisited
          ? "border-2 border-emerald-400/90 bg-transparent text-emerald-200 shadow-emerald-500/20 opacity-80"
          : `border-2 border-sky-400/90 bg-transparent text-sky-200 shadow-sky-500/30 ${microAnim || "animate-gentle-float"}`;

        return `${touchSafeguard} ${visitedCls} shadow-lg hover:scale-110 active:scale-95 transition-all duration-200 cursor-pointer ${
          isCircle ? "rounded-full" : ""
        }`;

      case "contour":
        return `${touchSafeguard} bg-transparent border-2 border-dashed border-amber-300/80 hover:bg-amber-300/10 hover:border-amber-300 shadow-[0_0_12px_rgba(252,211,77,0.3)] hover:scale-[1.02] active:scale-95 transition-all duration-150 cursor-pointer ${microAnim}`;

      case "stealth":
        return `${touchSafeguard} bg-transparent border-2 border-transparent hover:bg-sky-400/10 hover:border-sky-400 hover:shadow-[0_0_16px_rgba(56,189,248,0.5)] hover:scale-[1.02] active:scale-95 transition-all duration-150 cursor-pointer ${microAnim}`;

      default:
        return `${touchSafeguard} bg-transparent hover:bg-white/10 border border-white/20 hover:border-sky-300/40 hover:scale-105 transition-all duration-150 cursor-pointer ${microAnim}`;
    }
  };

  return (
    <div
      role="button"
      tabIndex={mode === "play" ? 0 : -1}
      aria-label={getTooltipText()}
      onClick={(e) => {
        e.stopPropagation();
        if (mode === "play") onHotspotClick(element);
      }}
      onKeyDown={(e) => {
        if (mode === "play" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          onHotspotClick(element);
        }
      }}
      onPointerDown={(e) => onPointerDown(e, element, x, y)}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{
        left: `${x}px`,
        top: `${y}px`,
        width: `${width}px`,
        height: `${height}px`,
        opacity: mode === "play" ? (isSecretRole ? 1 : opacityVal / 100) : 1,
        borderRadius: isCircle ? "9999px" : `${currentRadius}px`,
        ...(element.backgroundColor ? { backgroundColor: element.backgroundColor } : {}),
        ...(element.textColor ? { color: element.textColor } : {}),
        ...(element.borderColor ? { borderColor: element.borderColor } : {}),
      }}
      className={`absolute transition-all focus:outline-none focus:ring-4 focus:ring-amber-400 focus:ring-offset-2 ${
        isShaking ? "animate-shake" : ""
      } ${
        mode === "edit"
          ? isSecretRole
            ? `border-2 border-dashed ${
                isCircle ? "rounded-full" : ""
              } ${
                isSelected
                  ? "border-emerald-300 bg-emerald-500/20 ring-4 ring-emerald-400/60 shadow-xl"
                  : "border-emerald-400/90 bg-emerald-500/5 text-emerald-200 hover:bg-emerald-500/20"
              } ${getMicroAnimClass()}`
            : `border-2 border-dashed ${
                isCircle ? "rounded-full" : ""
              } ${
                isSelected
                  ? "border-indigo-400 bg-indigo-500/15 shadow-lg ring-2 ring-indigo-400/50"
                  : "border-sky-400/80 bg-sky-500/5 hover:bg-sky-500/15"
              } ${getMicroAnimClass()}`
          : getPlayModeClasses()
      } ${showHintPulse ? "ring-2 ring-sky-300 bg-sky-400/20 shadow-lg animate-subtle-breathing scale-[1.02]" : ""}`}
    >
      {/* Corner Radius Drag Handle (Edit Mode Canvas Drag) */}
      {mode === "edit" && isSelected && !isCircle && (
        <div
          role="slider"
          aria-valuenow={currentRadius}
          title={`Tarik untuk mengubah Corner Radius (${currentRadius}px)`}
          onPointerDown={handleCornerPointerDown}
          style={{
            top: `${Math.min(Math.max(currentRadius, 6), height / 2 - 8)}px`,
            left: `${Math.min(Math.max(currentRadius, 6), width / 2 - 8)}px`,
          }}
          className="absolute z-40 w-4 h-4 -translate-x-1/2 -translate-y-1/2 bg-amber-400 hover:bg-amber-300 border-2 border-slate-900 rounded-full shadow-lg cursor-nwse-resize flex items-center justify-center transition-transform hover:scale-125 active:scale-110 group/radius"
        >
          <div className="w-1.5 h-1.5 bg-slate-950 rounded-full" />
          {/* Floating Tooltip during handle drag/hover */}
          <div
            className={`absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 px-2 py-0.5 bg-slate-950 border border-amber-400 text-amber-300 font-extrabold text-[10px] rounded-md shadow-2xl pointer-events-none whitespace-nowrap z-50 ${
              isDraggingRadius ? "block" : "hidden group-hover/radius:block"
            }`}
          >
            {currentRadius}px
          </div>
        </div>
      )}

      {/* Label Badge for Portal Role in Play Mode (Transparent background to keep Canva slide image visible) */}
      {mode === "play" && isPortalRole && element.label && element.showLabel !== false && (
        <div className="absolute inset-0 flex items-center justify-center p-1 pointer-events-none z-10">
          <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-slate-950/70 border border-sky-400/50 text-sky-100 backdrop-blur-xs shadow-md truncate max-w-full">
            {element.label}
          </span>
        </div>
      )}

      {/* Visited Checkmark Badge for Info Pin Role in Play Mode */}
      {mode === "play" && isInfoPinRole && isVisited && !isLocked && (
        <span
          className="absolute -top-1.5 -right-1.5 bg-emerald-500 border border-emerald-300 text-white rounded-full p-0.5 shadow-md z-20 animate-in zoom-in-50 duration-200"
          title="Sudah Dibaca"
        >
          <Check className="w-3.5 h-3.5 stroke-[3]" />
        </span>
      )}

      {/* Lock Badge for Locked Hotspots in Play Mode */}
      {mode === "play" && isLocked && (
        <span
          className="absolute -top-1.5 -right-1.5 bg-slate-950 border border-amber-500 text-amber-300 rounded-full p-1 text-[11px] leading-none shadow-xl z-20 animate-in zoom-in-50 duration-200 flex items-center justify-center"
          title={element.lockedMessage || "Hotspot Terkunci"}
        >
          🔒
        </span>
      )}

      {/* Visual Target Indicator Mini Badge in Edit Mode */}
      {mode === "edit" && (isSelected || isHovered) && targetBadge && (
        <div className="absolute -top-7 left-1/2 -translate-x-1/2 z-30 pointer-events-none flex items-center gap-1 bg-indigo-900/95 border border-indigo-400 text-indigo-100 font-extrabold text-[10px] px-2 py-0.5 rounded-full shadow-2xl backdrop-blur-md whitespace-nowrap animate-in fade-in zoom-in-95">
          <Target className="w-3 h-3 text-indigo-300 shrink-0" />
          <span>{targetBadge}</span>
        </div>
      )}

      {/* Dynamic Hint Pulse Flash on idle or blank click */}
      {showHintPulse && (
        <span
          style={{ borderRadius: isCircle ? "9999px" : `${currentRadius}px` }}
          className="absolute -inset-1 border-2 border-amber-300 bg-amber-400/20 ring-2 ring-amber-300/60 shadow-lg animate-subtle-breathing pointer-events-none transition-all duration-300"
        />
      )}

      {/* Teleport Ripple Ring for Portal Hotspots on Hover */}
      {mode === "play" && effectiveHoverStyle === "portal" && !isLocked && (
        <span
          style={{ borderRadius: isCircle ? "9999px" : `${currentRadius}px` }}
          className="absolute -inset-1.5 border-2 border-sky-400/70 opacity-0 group-hover/portal:opacity-100 animate-portal-ripple pointer-events-none"
        />
      )}

      {/* Render Icon in center if configured */}
      {element.icon && element.icon !== "none" && !isPortalRole && (
        <div className="absolute inset-0 flex items-center justify-center text-sky-200 pointer-events-none drop-shadow-md">
          <div
            className={`p-1.5 rounded-full backdrop-blur-xs ${
              isVisited
                ? "bg-emerald-950/80 border border-emerald-400/60 text-emerald-300"
                : "bg-slate-900/70 border border-sky-400/40 text-sky-200"
            }`}
          >
            {renderIcon()}
          </div>
        </div>
      )}

      {/* Action Button Label Rendering for Action Button Role in Play Mode */}
      {mode === "play" && isActionButtonRole && (
        <div className="absolute inset-0 flex items-center justify-center p-1 text-center font-extrabold text-xs text-white pointer-events-none drop-shadow">
          <span className="truncate max-w-full flex items-center gap-1.5 px-1">
            {element.buttonText || element.label || "Klik Di Sini"}
          </span>
        </div>
      )}

      {/* Edit Mode Overlay Info */}
      {mode === "edit" && (
        <div className="absolute inset-0 flex flex-col items-center justify-center p-1 text-center text-xs font-semibold text-sky-100 pointer-events-none drop-shadow">
          <span
            className={`px-2 py-0.5 rounded border truncate max-w-full flex items-center gap-1 shadow-sm ${
              isSecretRole
                ? "bg-emerald-950/90 border-emerald-400/70 text-emerald-200 font-bold"
                : isAreaHighlightRole
                ? "bg-purple-950/90 border-purple-400/70 text-purple-200 font-bold"
                : isPortalRole
                ? "bg-indigo-950/90 border-indigo-400/70 text-indigo-200 font-bold"
                : isInfoPinRole
                ? "bg-sky-950/90 border-sky-400/70 text-sky-200 font-bold"
                : "bg-slate-900/90 border-slate-700 text-slate-200"
            }`}
          >
            {isSecretRole
              ? "🕵️ Secret"
              : isAreaHighlightRole
              ? "🗺️ Highlight"
              : isPortalRole
              ? "🌀 Portal"
              : isInfoPinRole
              ? "📌 Pin Info"
              : "🔘 Button"}{" "}
            {element.label || "Hotspot"} {isCircle && "(⭕)"}
            {element.groupId && <Layers className="w-3 h-3 text-amber-300 shrink-0" />}
          </span>
          <span
            className={`text-[10px] mt-0.5 font-normal ${
              isSecretRole ? "text-emerald-300 font-semibold" : "text-sky-300"
            }`}
          >
            Aksi: {element.action.type}
          </span>
        </div>
      )}

      {/* Play Mode Hover Tooltip Preview */}
      {mode === "play" && isHovered && element.showTooltipOnHover !== false && !isSecretRole && (
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 z-50 pointer-events-none animate-in fade-in slide-in-from-bottom-1 duration-150">
          <div
            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold shadow-xl backdrop-blur-md whitespace-nowrap flex items-center gap-1.5 border ${
              isVisited
                ? "bg-emerald-950/95 border-emerald-400/80 text-emerald-200"
                : "bg-slate-900/95 border-sky-400/60 text-sky-200"
            }`}
          >
            <span>{getTooltipText()}</span>
            {element.action.type === "customUrl" && <ExternalLink className="w-3 h-3 text-sky-400" />}
          </div>
          {/* Tooltip Arrow Pointer */}
          <div
            className={`w-2 h-2 rotate-45 mx-auto -mt-1 border-r border-b ${
              isVisited
                ? "bg-emerald-950 border-emerald-400/80"
                : "bg-slate-900 border-sky-400/60"
            }`}
          />
        </div>
      )}

      <ElementResizeHandles
        element={element}
        transform={element.transform}
        mode={mode}
        isSelected={isSelected}
        selectedCount={selectedCount}
        scale={scale}
        onUpdateElementTransform={onUpdateElementTransform}
        onEditElement={onEditElement}
        onDeleteElement={onDeleteElement}
      />
    </div>
  );
};

