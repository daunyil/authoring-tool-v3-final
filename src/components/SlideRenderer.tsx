import React, { useState, useRef, useEffect, useMemo } from "react";
import {
  Project,
  Slide,
  SlideElement,
  HotspotElement,
  DropZoneElement,
  DraggableElement,
  QuizElement,
  EditorMode,
} from "../types";
import confetti from "canvas-confetti";
import {
  playCorrectSfx,
  playIncorrectSfx,
  playDropSfx,
  playSwooshSfx,
  playChimeSfx,
  playClickSfx,
  playSoftPopSfx,
  playErrorBuzzSfx,
  playUnlockChimeSfx,
} from "../utils/sfx";

import { CanvasOverlays } from "./canvas/CanvasOverlays";
import { SelectionGroupToolbar } from "./canvas/SelectionGroupToolbar";
import { SlideElementList } from "./canvas/SlideElementList";
import { PlayModeControlsBar } from "./canvas/PlayModeControlsBar";
import { HotspotPopupModal } from "./elements/HotspotPopupModal";
import { DndFeedbackModal, DndItemDetail } from "./modals/DndFeedbackModal";
import { ConsequenceModal, DecisionHistoryModal, ScenarioEndingReport } from "./modals/ScenarioModals";
import { DecisionOption } from "../types";
import { CanvasContextMenu } from "./elements/CanvasContextMenu";
import { PairingWireOverlay } from "./canvas/PairingWireOverlay";
import { ZoomIn, ZoomOut, Maximize2 } from "lucide-react";

interface SlideRendererProps {
  project: Project;
  slide: Slide;
  mode: EditorMode;
  selectedElementId?: string | null;
  selectedElementIds?: string[];
  showGrid?: boolean;
  isXRayActive?: boolean;
  zoom?: number | "fit";
  onZoomChange?: (zoom: number | "fit") => void;
  onSelectElement?: (elementId: string | null) => void;
  onSelectElements?: (elementIds: string[]) => void;
  onUpdateElementTransform?: (
    elementId: string,
    newTransform: { x: number; y: number; width: number; height: number }
  ) => void;
  onUpdateMultipleTransforms?: (
    updates: { id: string; transform: { x: number; y: number; width: number; height: number } }[]
  ) => void;
  onGroupElements?: (elementIds: string[]) => void;
  onUngroupElements?: (groupId: string) => void;
  onDeleteMultipleElements?: (elementIds: string[]) => void;
  onDeleteElement?: (elementId: string) => void;
  onEditElement?: (element: SlideElement) => void;
  onDuplicateElement?: (element: SlideElement) => void;
  onDuplicateSelected?: () => void;
  onAlignElement?: (align: "left" | "center" | "right" | "top" | "middle" | "bottom") => void;
  onLayerElement?: (action: "front" | "back" | "forward" | "backward") => void;
  onNavigateSlide?: (targetSlideId: string) => void;
  onSpeakText?: (text: string) => void;
  onShowToast?: (msg: string) => void;
}

const formatCssBgUrl = (src?: string) => {
  if (!src || src.trim() === "") return undefined;
  let cleanSrc = src.trim();
  if (cleanSrc.startsWith("<svg")) {
    cleanSrc = `data:image/svg+xml;utf8,${encodeURIComponent(cleanSrc)}`;
  }
  return `url("${cleanSrc.replace(/"/g, "%22")}")`;
};

const getGridSlotPosition = (
  idx: number,
  element: DraggableElement,
  landedZone: DropZoneElement
) => {
  const zx = landedZone.transform.x;
  const zy = landedZone.transform.y;
  const zw = landedZone.transform.width;
  const zh = landedZone.transform.height;

  if (landedZone.gridLayout) {
    const { rows, cols: gridCols } = landedZone.gridLayout;
    const paddingX = 8;
    const paddingY = 8;
    const gapX = 8;
    const gapY = 8;
    
    // Fit into grid columns/rows minus padding & gaps
    const cardW = (zw - paddingX * 2 - (gridCols - 1) * gapX) / gridCols;
    const cardH = (zh - paddingY * 2 - (rows - 1) * gapY) / rows;
    
    let row = Math.floor(idx / gridCols);
    const col = idx % gridCols;
    
    let finalY = zy + paddingY + row * (cardH + gapY);
    
    if (row >= rows) {
      finalY = zy + zh - cardH - paddingY + (row - rows + 1) * 5;
    }
    
    return {
      x: zx + paddingX + col * (cardW + gapX),
      y: finalY,
      width: cardW,
      height: cardH,
    };
  }

  // Fallback to auto-flow calculation based on width
  const paddingX = 8;
  const paddingY = 8;
  const cardW = Math.min(element.initialTransform.width, Math.max(110, Math.floor((zw - 20) / 2)));
  const cardH = Math.min(element.initialTransform.height, 40);
  const cols = Math.max(1, Math.floor((zw - paddingX * 2) / (cardW + 8)));
  const row = Math.floor(idx / cols);
  const col = idx % cols;

  const maxRows = Math.max(1, Math.floor((zh - paddingY * 2) / (cardH + 8)));
  let finalY = zy + paddingY + row * (cardH + 8);
  
  if (row >= maxRows) {
    finalY = zy + zh - cardH - paddingY + (row - maxRows + 1) * 5;
  }

  return {
    x: zx + paddingX + col * (cardW + 8),
    y: finalY,
    width: cardW,
    height: cardH,
  };
};

export const SlideRenderer: React.FC<SlideRendererProps> = ({
  project,
  slide,
  mode,
  selectedElementId,
  selectedElementIds,
  showGrid = false,
  isXRayActive = false,
  zoom = "fit",
  onZoomChange,
  onSelectElement,
  onSelectElements,
  onUpdateElementTransform,
  onUpdateMultipleTransforms,
  onGroupElements,
  onUngroupElements,
  onDeleteMultipleElements,
  onDeleteElement,
  onEditElement,
  onDuplicateElement,
  onDuplicateSelected,
  onAlignElement,
  onLayerElement,
  onNavigateSlide,
  onSpeakText,
  onShowToast,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const stageCanvasRef = useRef<HTMLDivElement>(null);
  const [fitScale, setFitScale] = useState<number>(1);

  const scale = zoom === "fit" || !zoom ? fitScale : zoom;

  // Context Menu State
  const [contextMenuPos, setContextMenuPos] = useState<{ x: number; y: number } | null>(null);

  // Active snap guide lines for precision positioning
  const [snapGuides, setSnapGuides] = useState<{ type: "v" | "h"; pos: number }[]>([]);

  // Drag selection marquee box
  const [selectionBox, setSelectionBox] = useState<{
    startX: number;
    startY: number;
    currentX: number;
    currentY: number;
  } | null>(null);

  // Play mode state for drag-and-drop game matching
  const [dragState, setDragState] = useState<
    Record<
      string,
      {
        x: number;
        y: number;
        isPlaced: boolean;
        width?: number;
        height?: number;
        status?: "idle" | "correct" | "incorrect";
      }
    >
  >({});

  // Hotspot hint flash pulse state (triggered on stage click in play mode or on idle)
  const [showHotspotHint, setShowHotspotHint] = useState<boolean>(false);

  const triggerHotspotHint = () => {
    setShowHotspotHint(true);
    setTimeout(() => setShowHotspotHint(false), 1500);
  };

  // Idle timer in play mode (6s of inactivity triggers hotspot pulse hint)
  useEffect(() => {
    if (mode !== "play") return;

    let timer: any;
    const resetIdleTimer = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        triggerHotspotHint();
      }, 6000);
    };

    resetIdleTimer();
    window.addEventListener("pointermove", resetIdleTimer);
    window.addEventListener("pointerdown", resetIdleTimer);

    return () => {
      clearTimeout(timer);
      window.removeEventListener("pointermove", resetIdleTimer);
      window.removeEventListener("pointerdown", resetIdleTimer);
    };
  }, [mode, slide.id]);

  const [shakingId, setShakingId] = useState<string | null>(null);
  const [hasBeenEvaluated, setHasBeenEvaluated] = useState<boolean>(false);

  // Play mode state for quiz answers
  const [quizAnswers, setQuizAnswers] = useState<
    Record<string, { selectedOptId: string; isCorrect: boolean }>
  >({});

  // Play mode state for Memory Match Cards
  const [memoryState, setMemoryState] = useState<
    Record<
      string,
      { flippedCards: { id: string; pairId: string; cardType: "A" | "B"; content: string }[]; matchedPairIds: string[] }
    >
  >({});

  // Active Popup Modal state
  const [activePopup, setActivePopup] = useState<{ title: string; content: string } | null>(null);

  // DND Evaluation Feedback Modal state
  const [dndFeedbackModal, setDndFeedbackModal] = useState<{
    isOpen: boolean;
    correctCount: number;
    totalCount: number;
    unplacedCount: number;
    details?: DndItemDetail[];
  }>({
    isOpen: false,
    correctCount: 0,
    totalCount: 0,
    unplacedCount: 0,
    details: [],
  });

  // Visited Hotspots state for Info Pin status tracking
  const [visitedHotspotIds, setVisitedHotspotIds] = useState<Set<string>>(new Set());

  // Active dragging item state for continuous drag feedback cues
  const [activeDraggingId, setActiveDraggingId] = useState<string | null>(null);

  // Completed Slides state for Conditional Hotspot Lock Engine
  const [completedSlideIds, setCompletedSlideIds] = useState<Set<string>>(new Set());

  // Ref to track previously locked hotspot IDs to trigger Unlock Chime when unlocked
  const prevLockedIdsRef = useRef<Set<string>>(new Set());

  // Automatically mark slide as completed when all its hotspots are visited or if no hotspots
  useEffect(() => {
    if (mode !== "play") return;
    const hotspotsOnSlide = slide.elements.filter((e) => e.type === "hotspot");
    if (hotspotsOnSlide.length === 0) {
      setCompletedSlideIds((prev) => new Set(prev).add(slide.id));
    } else {
      const allVisited = hotspotsOnSlide.every((h) => visitedHotspotIds.has(h.id));
      if (allVisited) {
        setCompletedSlideIds((prev) => new Set(prev).add(slide.id));
      }
    }
  }, [mode, slide.id, slide.elements, visitedHotspotIds]);

  // Unlock Chime SFX trigger when a hotspot transitions from locked -> unlocked
  useEffect(() => {
    if (mode !== "play") return;
    const currentlyLocked = new Set<string>();

    slide.elements.forEach((e) => {
      if (e.type === "hotspot" && e.isLocked) {
        const reqIds = e.requiredCompletedSlideIds || [];
        const isLocked = reqIds.length > 0 && reqIds.some((sId) => !completedSlideIds.has(sId));
        if (isLocked) currentlyLocked.add(e.id);
      }
    });

    // Detect if any hotspot was previously locked and is now unlocked
    prevLockedIdsRef.current.forEach((hId) => {
      if (!currentlyLocked.has(hId)) {
        playUnlockChimeSfx();
      }
    });

    prevLockedIdsRef.current = currentlyLocked;
  }, [completedSlideIds, mode, slide.elements]);

  // Play mode presentation start time & live timer
  const startTimeRef = useRef<number>(Date.now());
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [showDashboardModal, setShowDashboardModal] = useState<boolean>(false);

  // Branching Scenario Simulation States
  const [scenarioVariableValues, setScenarioVariableValues] = useState<Record<string, number>>(() => {
    const initialVals: Record<string, number> = {};
    (project.scenarioVariables || []).forEach((v) => {
      initialVals[v.name] = v.initialValue;
    });
    return initialVals;
  });

  const [decisionHistory, setDecisionHistory] = useState<
    { slideTitle: string; choiceText: string; consequenceTitle?: string; timestamp: string }[]
  >([]);

  const [scenarioConsequenceModal, setScenarioConsequenceModal] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    type?: "positive" | "warning" | "danger" | "info";
    targetSlideId?: string;
  } | null>(null);

  const [showDecisionHistoryModal, setShowDecisionHistoryModal] = useState<boolean>(false);

  const handleSelectBranchingOption = (option: DecisionOption) => {
    playClickSfx();

    // 1. Apply variable delta changes
    if (option.variableChanges && option.variableChanges.length > 0) {
      setScenarioVariableValues((prev) => {
        const next = { ...prev };
        option.variableChanges?.forEach((vc) => {
          const current = next[vc.variableName] ?? 100;
          next[vc.variableName] = current + vc.delta;
        });
        return next;
      });
    }

    // 2. Add to decision audit log
    const historyItem = {
      slideTitle: slide.title || "Slide " + (project.slides.findIndex((s) => s.id === slide.id) + 1),
      choiceText: option.text,
      consequenceTitle: option.consequenceTitle,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };
    setDecisionHistory((prev) => [...prev, historyItem]);

    // 3. Show consequence modal if title or message exists
    if (option.consequenceTitle || option.consequenceMessage) {
      if (option.consequenceType === "positive") playCorrectSfx();
      else if (option.consequenceType === "danger") playIncorrectSfx();

      setScenarioConsequenceModal({
        isOpen: true,
        title: option.consequenceTitle || "Hasil Keputusan",
        message: option.consequenceMessage || "Langkah Anda telah dicatat dalam skenario.",
        type: option.consequenceType || "info",
        targetSlideId: option.targetSlideId,
      });
    } else if (option.targetSlideId) {
      // Direct transition
      onNavigateSlide?.(option.targetSlideId);
    }
  };

  useEffect(() => {
    if (mode !== "play") return;
    const interval = setInterval(() => {
      setElapsedSeconds(Math.floor((Date.now() - startTimeRef.current) / 1000));
    }, 1000);
    return () => clearInterval(interval);
  }, [mode]);

  // Project-wide Hotspot & Slide Progress Metrics
  const allProjectHotspots = useMemo(() => {
    return project.slides.flatMap((s) => s.elements.filter((e) => e.type === "hotspot"));
  }, [project.slides]);

  const visitedProjectHotspotsCount = useMemo(() => {
    return allProjectHotspots.filter((h) => visitedHotspotIds.has(h.id)).length;
  }, [allProjectHotspots, visitedHotspotIds]);

  const totalProjectHotspotsCount = allProjectHotspots.length;

  const currentSlideHotspots = useMemo(() => {
    return slide.elements.filter((e) => e.type === "hotspot");
  }, [slide.elements]);

  const currentVisitedCount = useMemo(() => {
    return currentSlideHotspots.filter((h) => visitedHotspotIds.has(h.id)).length;
  }, [currentSlideHotspots, visitedHotspotIds]);

  // Certificate Gate Lock state
  const isCertificateGateLocked =
    mode === "play" &&
    !!slide.isCertificateGate &&
    (totalProjectHotspotsCount > 0
      ? visitedProjectHotspotsCount < totalProjectHotspotsCount
      : completedSlideIds.size < project.slides.length - 1);

  // Normalize active selection IDs
  const selectedIds = useMemo(() => {
    if (selectedElementIds && selectedElementIds.length > 0) {
      return selectedElementIds;
    }
    if (selectedElementId) {
      return [selectedElementId];
    }
    return [];
  }, [selectedElementIds, selectedElementId]);

  const handleSelect = (ids: string[]) => {
    if (onSelectElements) {
      onSelectElements(ids);
    } else if (onSelectElement) {
      onSelectElement(ids[0] || null);
    }
  };

  // Selected elements objects
  const selectedElements = useMemo(() => {
    return slide.elements.filter((el) => selectedIds.includes(el.id));
  }, [slide.elements, selectedIds]);

  // Composite bounding box for multi-selection or group
  const compositeBounds = useMemo(() => {
    if (selectedElements.length === 0) return null;
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    selectedElements.forEach((el) => {
      const t = el.type === "draggable" ? el.initialTransform : el.transform;
      minX = Math.min(minX, t.x);
      minY = Math.min(minY, t.y);
      maxX = Math.max(maxX, t.x + t.width);
      maxY = Math.max(maxY, t.y + t.height);
    });
    return {
      x: minX,
      y: minY,
      width: maxX - minX,
      height: maxY - minY,
    };
  }, [selectedElements]);

  // Check if all currently selected elements share a single groupId
  const currentGroupId = useMemo(() => {
    if (selectedElements.length < 2) return null;
    const firstGroup = selectedElements[0].groupId;
    if (!firstGroup) return null;
    const allMatch = selectedElements.every((el) => el.groupId === firstGroup);
    return allMatch ? firstGroup : null;
  }, [selectedElements]);

  // Active board diagram image from drag-drop elements if configured
  const activeBoardImage = useMemo(() => {
    const elWithBoard = slide.elements.find(
      (el) => (el.type === "dropZone" || el.type === "draggable") && el.boardImage
    ) as DropZoneElement | DraggableElement | undefined;
    return elWithBoard?.boardImage || null;
  }, [slide.elements]);

  // Active instruction banner text
  const activeInstruction = useMemo(() => {
    const dragOrDropEl = slide.elements.find(
      (el) =>
        (el.type === "dropZone" || el.type === "draggable") &&
        el.showInstructionBanner !== false
    ) as DropZoneElement | DraggableElement | undefined;
    if (!dragOrDropEl) return null;
    return dragOrDropEl.instructionText || "Tariklah pasangan item ke area yang sesuai!";
  }, [slide.elements]);

  // Check if current slide uses manual evaluation mode for drag-drop
  const isManualEvaluation = useMemo(() => {
    return slide.elements.some(
      (el) =>
        (el.type === "dropZone" || el.type === "draggable") &&
        el.evaluationMode === "manual"
    );
  }, [slide.elements]);

  const hasDragDropActivity = useMemo(() => {
    return slide.elements.some((el) => el.type === "draggable" || el.type === "dropZone");
  }, [slide.elements]);

  const hasIncorrectItems = useMemo(() => {
    return Object.values(dragState).some((st: any) => st?.status === "incorrect");
  }, [dragState]);

  // Touch swipe gesture tracking for mobile slide navigation in Play Mode
  const touchStartRef = useRef<{ x: number; y: number; time: number } | null>(null);

  const handleTouchStart = (e: React.TouchEvent) => {
    if (mode !== "play") return;
    if (e.touches.length === 1) {
      touchStartRef.current = {
        x: e.touches[0].clientX,
        y: e.touches[0].clientY,
        time: Date.now(),
      };
    }
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (mode !== "play" || !touchStartRef.current) return;
    const start = touchStartRef.current;
    touchStartRef.current = null;

    if (e.changedTouches.length === 1) {
      const endX = e.changedTouches[0].clientX;
      const endY = e.changedTouches[0].clientY;
      const diffX = endX - start.x;
      const diffY = endY - start.y;
      const elapsed = Date.now() - start.time;

      // Swipe threshold: >40px horizontal move, <90px vertical move, within 500ms
      if (Math.abs(diffX) > 40 && Math.abs(diffY) < 90 && elapsed < 500) {
        const currIdx = project.slides.findIndex((s) => s.id === slide.id);
        if (diffX < 0) {
          // Swipe Left -> Next slide
          if (currIdx < project.slides.length - 1 && onNavigateSlide) {
            playSwooshSfx();
            onNavigateSlide(project.slides[currIdx + 1].id);
          }
        } else {
          // Swipe Right -> Prev slide
          if (currIdx > 0 && onNavigateSlide) {
            playSwooshSfx();
            onNavigateSlide(project.slides[currIdx - 1].id);
          }
        }
      }
    }
  };

  // Calculate container fit scale to keep 1280x720 aspect ratio perfectly responsive on all viewports
  useEffect(() => {
    const handleResize = () => {
      if (!containerRef.current) return;
      const parent = containerRef.current.parentElement;
      if (!parent) return;

      const isMobile = parent.clientWidth < 640;
      const padding = isMobile ? 12 : 48;
      const parentWidth = Math.max(100, parent.clientWidth - padding);
      const parentHeight = Math.max(100, parent.clientHeight - padding);

      const scaleX = parentWidth / project.canvasResolution.width;
      const scaleY = parentHeight / project.canvasResolution.height;
      const computedFit = Math.min(scaleX, scaleY, 1.2);
      setFitScale(Math.max(computedFit, 0.12));
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [project.canvasResolution]);

  // Intercept Ctrl + Wheel on canvas container to perform smooth canvas zoom without browser zoom displacement
  useEffect(() => {
    const container = containerRef.current;
    if (!container || !onZoomChange) return;

    const handleWheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
        const current = zoom === "fit" ? fitScale : zoom;
        const delta = e.deltaY < 0 ? 0.1 : -0.1;
        const next = Math.min(Math.max(Math.round((current + delta) * 10) / 10, 0.25), 3.0);
        onZoomChange(next);
      }
    };

    container.addEventListener("wheel", handleWheel, { passive: false });
    return () => container.removeEventListener("wheel", handleWheel);
  }, [containerRef, zoom, fitScale, onZoomChange]);

  const handleZoomOut = () => {
    if (!onZoomChange) return;
    const current = zoom === "fit" ? fitScale : zoom;
    const next = Math.max(0.25, Math.round((current - 0.25) * 100) / 100);
    onZoomChange(next);
  };

  const handleZoomIn = () => {
    if (!onZoomChange) return;
    const current = zoom === "fit" ? fitScale : zoom;
    const next = Math.min(3.0, Math.round((current + 0.25) * 100) / 100);
    onZoomChange(next);
  };

  // Reset play state on slide change & initialize randomized shared answer bank in play mode
  useEffect(() => {
    setQuizAnswers({});
    setHasBeenEvaluated(false);

    if (mode === "play") {
      const draggables = slide.elements.filter((el): el is DraggableElement => el.type === "draggable");
      if (draggables.length > 0) {
        // Group draggables by activityGroupId (or "default")
        const groups: Record<string, DraggableElement[]> = {};
        draggables.forEach((d) => {
          const gid = d.activityGroupId || "default";
          if (!groups[gid]) groups[gid] = [];
          groups[gid].push(d);
        });

        const initialBankState: Record<string, any> = {};

        Object.values(groups).forEach((groupItems) => {
          // Store the original positions set by the teacher in edit mode
          const originalSlots = groupItems.map((item) => ({
            x: item.initialTransform.x,
            y: item.initialTransform.y,
            width: item.initialTransform.width,
            height: item.initialTransform.height,
          }));

          // Shuffle items
          const shuffled = [...groupItems].sort(() => Math.random() - 0.5);

          shuffled.forEach((item, idx) => {
            initialBankState[item.id] = {
              x: originalSlots[idx].x,
              y: originalSlots[idx].y,
              width: originalSlots[idx].width,
              height: originalSlots[idx].height,
              isPlaced: false,
              status: "idle",
            };
          });
        });

        setDragState(initialBankState);
      } else {
        setDragState({});
      }
    } else {
      setDragState({});
    }
  }, [slide.id, mode, slide.elements]);

  // Handle stage background pointer down for marquee drag selection
  const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (mode === "play") {
      triggerHotspotHint();
      return;
    }
    if (mode !== "edit") return;

    const target = e.target as HTMLElement;
    if (target.closest(".selection-floating-bar") || target.closest(".resize-handle")) return;

    if (!e.shiftKey) {
      handleSelect([]);
    }

    const rect = stageCanvasRef.current?.getBoundingClientRect();
    if (!rect) return;

    const startX = (e.clientX - rect.left) / scale;
    const startY = (e.clientY - rect.top) / scale;

    setSelectionBox({ startX, startY, currentX: startX, currentY: startY });

    const handlePointerMove = (moveEv: PointerEvent) => {
      const curX = (moveEv.clientX - rect.left) / scale;
      const curY = (moveEv.clientY - rect.top) / scale;

      setSelectionBox({ startX, startY, currentX: curX, currentY: curY });

      const boxX = Math.min(startX, curX);
      const boxY = Math.min(startY, curY);
      const boxW = Math.abs(curX - startX);
      const boxH = Math.abs(curY - startY);

      if (boxW > 4 || boxH > 4) {
        const intersected = slide.elements.filter((el) => {
          const t = el.type === "draggable" ? el.initialTransform : el.transform;
          return (
            t.x < boxX + boxW &&
            t.x + t.width > boxX &&
            t.y < boxY + boxH &&
            t.y + t.height > boxY
          );
        });

        const idsSet = new Set<string>();
        intersected.forEach((el) => {
          if (el.groupId) {
            slide.elements
              .filter((item) => item.groupId === el.groupId)
              .forEach((item) => idsSet.add(item.id));
          } else {
            idsSet.add(el.id);
          }
        });

        handleSelect(Array.from(idsSet));
      }
    };

    const handlePointerUp = () => {
      setSelectionBox(null);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
    };

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);
  };

  // Helper to handle hotspot click in Play Mode
  const handleHotspotClick = (element: HotspotElement) => {
    if (mode === "edit") return;

    // Check 1: Conditional Hotspot Lock
    const reqIds = element.requiredCompletedSlideIds || [];
    const isHotspotLocked =
      !!element.isLocked &&
      reqIds.length > 0 &&
      reqIds.some((sId) => !completedSlideIds.has(sId));

    if (isHotspotLocked) {
      playErrorBuzzSfx();
      setShakingId(element.id);
      setTimeout(() => setShakingId(null), 500);
      const msg = element.lockedMessage || "Selesaikan slide prasyarat terlebih dahulu!";
      onShowToast ? onShowToast(msg) : alert(msg);
      return;
    }

    // Check 2: Gated Navigation on Next Slide / Navigation actions
    const isNavNext =
      element.action.type === "nextSlide" ||
      (element.action.type === "goToSlide" && element.action.targetSlideId);

    if (isNavNext && slide.requireAllHotspotsVisited) {
      const hotspotsOnSlide = slide.elements.filter((e) => e.type === "hotspot");
      const allVisited = hotspotsOnSlide.every(
        (h) => visitedHotspotIds.has(h.id) || h.id === element.id
      );
      if (!allVisited) {
        playErrorBuzzSfx();
        setShakingId(element.id);
        setTimeout(() => setShakingId(null), 500);
        const msg = "Selesaikan/buka seluruh titik informasi di slide ini terlebih dahulu!";
        onShowToast ? onShowToast(msg) : alert(msg);
        return;
      }
    }

    // Mark hotspot as visited
    setVisitedHotspotIds((prev) => {
      const next = new Set(prev).add(element.id);
      const hotspotsOnSlide = slide.elements.filter((e) => e.type === "hotspot");
      if (hotspotsOnSlide.length > 0 && hotspotsOnSlide.every((h) => next.has(h.id))) {
        setCompletedSlideIds((prevComp) => new Set(prevComp).add(slide.id));
      }
      return next;
    });

    // Role SFX trigger
    if (element.opacity === 0) {
      playSoftPopSfx();
    } else if (element.action.type === "popup") {
      playChimeSfx();
    } else if (
      element.action.type === "goToSlide" ||
      element.action.type === "nextSlide" ||
      element.action.type === "prevSlide"
    ) {
      playSwooshSfx();
    } else {
      playClickSfx();
    }

    if (element.action.type === "popup") {
      setActivePopup({
        title: element.tooltipTitle || element.label || "Informasi Hotspot",
        content: element.tooltipContent || "Tidak ada detail informasi.",
      });
    } else if (element.action.type === "goToSlide" && element.action.targetSlideId) {
      setCompletedSlideIds((prevComp) => new Set(prevComp).add(slide.id));
      onNavigateSlide?.(element.action.targetSlideId);
    } else if (element.action.type === "nextSlide") {
      setCompletedSlideIds((prevComp) => new Set(prevComp).add(slide.id));
      const idx = project.slides.findIndex((s) => s.id === slide.id);
      if (idx !== -1 && idx < project.slides.length - 1) {
        onNavigateSlide?.(project.slides[idx + 1].id);
      }
    } else if (element.action.type === "prevSlide") {
      const idx = project.slides.findIndex((s) => s.id === slide.id);
      if (idx > 0) {
        onNavigateSlide?.(project.slides[idx - 1].id);
      }
    } else if (element.action.type === "customUrl" && element.action.url) {
      let url = element.action.url.trim();
      if (!url.startsWith("http://") && !url.startsWith("https://")) {
        url = "https://" + url;
      }
      window.open(url, "_blank", "noopener,noreferrer");
    } else if (element.action.type === "branchDecision" || element.action.consequenceTitle) {
      if (element.action.variableChanges && element.action.variableChanges.length > 0) {
        setScenarioVariableValues((prev) => {
          const next = { ...prev };
          element.action.variableChanges?.forEach((vc) => {
            const current = next[vc.variableName] ?? 100;
            next[vc.variableName] = current + vc.delta;
          });
          return next;
        });
      }

      const historyItem = {
        slideTitle: slide.title || "Slide " + (project.slides.findIndex((s) => s.id === slide.id) + 1),
        choiceText: element.action.choiceLabel || element.label || element.buttonText || "Hotspot Keputusan",
        consequenceTitle: element.action.consequenceTitle,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };
      setDecisionHistory((prev) => [...prev, historyItem]);

      if (element.action.consequenceTitle || element.action.consequenceMessage) {
        setScenarioConsequenceModal({
          isOpen: true,
          title: element.action.consequenceTitle || "Hasil Keputusan",
          message: element.action.consequenceMessage || "Langkah Anda telah dicatat dalam skenario.",
          type: element.action.consequenceType || "info",
          targetSlideId: element.action.targetSlideId,
        });
      } else if (element.action.targetSlideId) {
        onNavigateSlide?.(element.action.targetSlideId);
      }
    }
  };

  // Helper for Quiz Answer in Play Mode
  const handleQuizSelect = (quiz: QuizElement, optionId: string) => {
    if (mode === "edit") return;
    const selectedOpt = quiz.options.find((o) => o.id === optionId);
    const isCorrect = !!selectedOpt?.isCorrect;

    setQuizAnswers((prev) => ({
      ...prev,
      [quiz.id]: { selectedOptId: optionId, isCorrect },
    }));

    if (isCorrect) {
      playCorrectSfx();
      confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 } });
    } else {
      playIncorrectSfx();
    }
  };

  // Dragging logic for Editor (Single/Multi-drag) and Play Mode
  const handlePointerDown = (
    e: React.PointerEvent,
    element: SlideElement,
    initialX: number,
    initialY: number
  ) => {
    e.stopPropagation();

    if (mode === "edit") {
      let targetIds = [element.id];
      if (element.groupId) {
        targetIds = slide.elements
          .filter((el) => el.groupId === element.groupId)
          .map((el) => el.id);
      }

      if (e.button === 2) {
        if (!selectedIds.includes(element.id)) {
          handleSelect(targetIds);
        }
        setContextMenuPos({ x: e.clientX, y: e.clientY });
        return;
      }

      let nextSelection = selectedIds;
      if (e.shiftKey) {
        const alreadySelected = targetIds.every((id) => selectedIds.includes(id));
        if (alreadySelected) {
          nextSelection = selectedIds.filter((id) => !targetIds.includes(id));
        } else {
          nextSelection = Array.from(new Set([...selectedIds, ...targetIds]));
        }
      } else {
        if (!selectedIds.includes(element.id)) {
          nextSelection = targetIds;
        }
      }

      handleSelect(nextSelection);

      const draggingElements = slide.elements.filter((el) => nextSelection.includes(el.id));
      const initialPositions = draggingElements.map((el) => {
        const t = el.type === "draggable" ? el.initialTransform : el.transform;
        return {
          id: el.id,
          x: t.x,
          y: t.y,
          width: t.width,
          height: t.height,
        };
      });

      const startX = e.clientX;
      const startY = e.clientY;

      const handlePointerMove = (moveEv: PointerEvent) => {
        let dx = (moveEv.clientX - startX) / scale;
        let dy = (moveEv.clientY - startY) / scale;

        const activeGuides: { type: "v" | "h"; pos: number }[] = [];
        if (initialPositions.length > 0) {
          const SNAP_THRESHOLD = 8;
          const primary = initialPositions[0];
          const rawX = primary.x + dx;
          const rawY = primary.y + dy;

          const vTargets = [0, 640, 1280];
          const hTargets = [0, 360, 720];

          slide.elements.forEach((other) => {
            if (nextSelection.includes(other.id)) return;
            const t = other.type === "draggable" ? other.initialTransform : other.transform;
            vTargets.push(t.x, t.x + Math.round(t.width / 2), t.x + t.width);
            hTargets.push(t.y, t.y + Math.round(t.height / 2), t.y + t.height);
          });

          let snappedX = false;
          const primaryCenterX = rawX + Math.round(primary.width / 2);
          const primaryRightX = rawX + primary.width;

          for (const targetX of vTargets) {
            if (Math.abs(rawX - targetX) < SNAP_THRESHOLD) {
              dx = targetX - primary.x;
              activeGuides.push({ type: "v", pos: targetX });
              snappedX = true;
              break;
            }
            if (!snappedX && Math.abs(primaryCenterX - targetX) < SNAP_THRESHOLD) {
              dx = targetX - primary.x - Math.round(primary.width / 2);
              activeGuides.push({ type: "v", pos: targetX });
              snappedX = true;
              break;
            }
            if (!snappedX && Math.abs(primaryRightX - targetX) < SNAP_THRESHOLD) {
              dx = targetX - primary.x - primary.width;
              activeGuides.push({ type: "v", pos: targetX });
              snappedX = true;
              break;
            }
          }

          let snappedY = false;
          const primaryMiddleY = rawY + Math.round(primary.height / 2);
          const primaryBottomY = rawY + primary.height;

          for (const targetY of hTargets) {
            if (Math.abs(rawY - targetY) < SNAP_THRESHOLD) {
              dy = targetY - primary.y;
              activeGuides.push({ type: "h", pos: targetY });
              snappedY = true;
              break;
            }
            if (!snappedY && Math.abs(primaryMiddleY - targetY) < SNAP_THRESHOLD) {
              dy = targetY - primary.y - Math.round(primary.height / 2);
              activeGuides.push({ type: "h", pos: targetY });
              snappedY = true;
              break;
            }
            if (!snappedY && Math.abs(primaryBottomY - targetY) < SNAP_THRESHOLD) {
              dy = targetY - primary.y - primary.height;
              activeGuides.push({ type: "h", pos: targetY });
              snappedY = true;
              break;
            }
          }
        }

        setSnapGuides(activeGuides);

        const updates = initialPositions.map((pos) => ({
          id: pos.id,
          transform: {
            x: Math.round(pos.x + dx),
            y: Math.round(pos.y + dy),
            width: pos.width,
            height: pos.height,
          },
        }));

        if (onUpdateMultipleTransforms) {
          onUpdateMultipleTransforms(updates);
        } else {
          updates.forEach((u) => {
            onUpdateElementTransform?.(u.id, u.transform);
          });
        }
      };

      const handlePointerUp = () => {
        setSnapGuides([]);
        window.removeEventListener("pointermove", handlePointerMove);
        window.removeEventListener("pointerup", handlePointerUp);
      };

      window.addEventListener("pointermove", handlePointerMove);
      window.addEventListener("pointerup", handlePointerUp);
    } else if (mode === "play" && element.type === "draggable") {
      if (dragState[element.id]?.isPlaced && element.lockOnCorrect !== false) return;

      setActiveDraggingId(element.id);

      const canvasW = project.canvasResolution.width;
      const canvasH = project.canvasResolution.height;
      const cardW = element.initialTransform.width;
      const cardH = element.initialTransform.height;

      const startX = e.clientX;
      const startY = e.clientY;
      const curPos = dragState[element.id] || {
        x: initialX,
        y: initialY,
        width: cardW,
        height: cardH,
        isPlaced: false,
        status: "idle",
      };
      const origX = curPos.x;
      const origY = curPos.y;

      const handleMove = (moveEv: PointerEvent) => {
        const dx = (moveEv.clientX - startX) / scale;
        const dy = (moveEv.clientY - startY) / scale;
        const rawX = origX + dx;
        const rawY = origY + dy;
        const clampedX = Math.max(0, Math.min(rawX, canvasW - cardW));
        const clampedY = Math.max(0, Math.min(rawY, canvasH - cardH));

        setDragState((prev) => ({
          ...prev,
          [element.id]: {
            x: clampedX,
            y: clampedY,
            width: cardW,
            height: cardH,
            isPlaced: false,
            status: "idle",
          },
        }));
      };

      const handleUp = (upEv: PointerEvent) => {
        setActiveDraggingId(null);
        window.removeEventListener("pointermove", handleMove);
        window.removeEventListener("pointerup", handleUp);

        const finalDx = (upEv.clientX - startX) / scale;
        const finalDy = (upEv.clientY - startY) / scale;
        const rawX = origX + finalDx;
        const rawY = origY + finalDy;
        const currentX = Math.max(0, Math.min(rawX, canvasW - cardW));
        const currentY = Math.max(0, Math.min(rawY, canvasH - cardH));

        const w = element.initialTransform.width;
        const h = element.initialTransform.height;
        const cx = currentX + w / 2;
        const cy = currentY + h / 2;

        const dropZones = slide.elements.filter(
          (el): el is DropZoneElement => el.type === "dropZone"
        );

        const landedZone = dropZones.find((z) => {
          const zx = z.transform.x;
          const zy = z.transform.y;
          const zw = z.transform.width;
          const zh = z.transform.height;

          const margin = 20;
          const centerInside =
            cx >= zx - margin &&
            cx <= zx + zw + margin &&
            cy >= zy - margin &&
            cy <= zy + zh + margin;

          const overlap =
            Math.max(currentX, zx) < Math.min(currentX + w, zx + zw) &&
            Math.max(currentY, zy) < Math.min(currentY + h, zy + zh);

          return centerInside || overlap;
        });

        const isManual = isManualEvaluation || element.evaluationMode === "manual";

        if (isManual) {
          if (landedZone) {
            const zx = landedZone.transform.x;
            const zy = landedZone.transform.y;
            const zw = landedZone.transform.width;
            const zh = landedZone.transform.height;
            const isMultiMode = landedZone.capacityMode === "multi";

            if (isMultiMode) {
              setDragState((prev) => {
                const itemsInZone = Object.entries(prev).filter(([id, st]: [string, any]) => {
                  return id !== element.id && st.x >= zx - 10 && st.x <= zx + zw + 10 && st.y >= zy - 10 && st.y <= zy + zh + 10;
                });
                const idx = itemsInZone.length;
                const pos = getGridSlotPosition(idx, element, landedZone);

                return {
                  ...prev,
                  [element.id]: {
                    ...pos,
                    isPlaced: false,
                    status: "idle",
                  },
                };
              });
            } else {
              // Single capacity mode in manual evaluation: return any existing item in this zone back to initial origin
              setDragState((prev) => {
                const nextState = { ...prev };
                Object.keys(nextState).forEach((dragId) => {
                  if (dragId !== element.id) {
                    const st = nextState[dragId];
                    if (st && st.x >= zx - 15 && st.x <= zx + zw + 15 && st.y >= zy - 15 && st.y <= zy + zh + 15) {
                      const otherEl = slide.elements.find(
                        (e): e is DraggableElement => e.id === dragId && e.type === "draggable"
                      );
                      if (otherEl) {
                        nextState[dragId] = {
                          x: otherEl.initialTransform.x,
                          y: otherEl.initialTransform.y,
                          width: otherEl.initialTransform.width,
                          height: otherEl.initialTransform.height,
                          isPlaced: false,
                          status: "idle",
                        };
                      }
                    }
                  }
                });

                const cardW = Math.max(element.initialTransform.width, Math.min(zw, element.initialTransform.width));
                const cardH = Math.max(element.initialTransform.height, Math.min(zh, element.initialTransform.height));

                nextState[element.id] = {
                  x: zx + (zw - cardW) / 2,
                  y: zy + (zh - cardH) / 2,
                  width: cardW,
                  height: cardH,
                  isPlaced: false,
                  status: "idle",
                };
                return nextState;
              });
            }
          } else {
            // Dropped on empty canvas outside dropzone -> return back to origin answer bank position
            setDragState((prev) => ({
              ...prev,
              [element.id]: {
                x: element.initialTransform.x,
                y: element.initialTransform.y,
                width: element.initialTransform.width,
                height: element.initialTransform.height,
                isPlaced: false,
                status: "idle",
              },
            }));
          }
          playDropSfx();
          return;
        }

        // Instant evaluation mode
        if (landedZone) {
          const isCorrect =
            landedZone.id === element.correctZoneId ||
            landedZone.acceptsDraggableId === element.id ||
            (element.correctZoneIds && element.correctZoneIds.includes(landedZone.id)) ||
            (landedZone.acceptsDraggableIds && landedZone.acceptsDraggableIds.includes(element.id));

          const zx = landedZone.transform.x;
          const zy = landedZone.transform.y;
          const zw = landedZone.transform.width;
          const zh = landedZone.transform.height;

          if (isCorrect) {
            const shouldLock = element.lockOnCorrect !== false;
            const isMultiMode = landedZone.capacityMode === "multi";

            setDragState((prev: any) => {
              const nextState = { ...prev };

              if (!isMultiMode) {
                // Single capacity mode: return any existing item in this zone back to initial position
                Object.keys(nextState).forEach((dragId) => {
                  if (dragId !== element.id) {
                    const st = nextState[dragId];
                    if (st && st.x >= zx && st.x < zx + zw && st.y >= zy && st.y < zy + zh) {
                      const otherEl = slide.elements.find(
                        (e): e is DraggableElement => e.id === dragId && e.type === "draggable"
                      );
                      if (otherEl) {
                        nextState[dragId] = {
                          x: otherEl.initialTransform.x,
                          y: otherEl.initialTransform.y,
                          width: otherEl.initialTransform.width,
                          height: otherEl.initialTransform.height,
                          isPlaced: false,
                          status: "idle",
                        };
                      }
                    }
                  }
                });

                nextState[element.id] = {
                  x: zx,
                  y: zy,
                  width: zw,
                  height: zh,
                  isPlaced: shouldLock,
                  status: "correct",
                };
              } else {
                // Multi / Category mode: calculate neat grid layout inside zone so items don't overlap
                const itemsInZone = Object.entries(nextState).filter(([id, st]: [string, any]) => {
                  return id !== element.id && st.x >= zx && st.x < zx + zw && st.y >= zy && st.y < zy + zh;
                });
                const idx = itemsInZone.length;
                const pos = getGridSlotPosition(idx, element, landedZone);

                nextState[element.id] = {
                  ...pos,
                  isPlaced: shouldLock,
                  status: "correct",
                };
              }

              return nextState;
            });

            playCorrectSfx();
            confetti({ particleCount: 50, spread: 60, origin: { y: 0.7 } });
            return;
          } else {
            // INCORRECT drop in Instant Mode
            playIncorrectSfx();
            setShakingId(element.id);

            const shouldBounce = element.onWrongDrop !== "stay";

            setDragState((prev) => ({
              ...prev,
              [element.id]: {
                x: zx,
                y: zy,
                width: zw,
                height: zh,
                isPlaced: false,
                status: "incorrect",
              },
            }));

            setTimeout(() => {
              setShakingId(null);
              if (shouldBounce) {
                setDragState((prev) => ({
                  ...prev,
                  [element.id]: {
                    x: element.initialTransform.x,
                    y: element.initialTransform.y,
                    width: element.initialTransform.width,
                    height: element.initialTransform.height,
                    isPlaced: false,
                    status: "idle",
                  },
                }));
              }
            }, 600);
            return;
          }
        }

        // Dropped outside Drop Zone in Instant mode -> bounce back to origin answer bank
        setDragState((prev) => ({
          ...prev,
          [element.id]: {
            x: element.initialTransform.x,
            y: element.initialTransform.y,
            width: element.initialTransform.width,
            height: element.initialTransform.height,
            isPlaced: false,
            status: "idle",
          },
        }));
      };

      window.addEventListener("pointermove", handleMove);
      window.addEventListener("pointerup", handleUp);
    }
  };

  // Helper for manual evaluation mode reset button
  const handleResetDndItems = (resetOnlyIncorrect = true) => {
    if (resetOnlyIncorrect) {
      setDragState((prev) => {
        const nextState: typeof prev = {};
        Object.entries(prev).forEach(([id, itemState]) => {
          const st = itemState as any;
          if (st?.status === "correct" || (st?.isPlaced && st?.status !== "incorrect")) {
            nextState[id] = st;
          }
        });
        return nextState;
      });
    } else {
      setDragState({});
    }
    setHasBeenEvaluated(false);
    setDndFeedbackModal((prev) => ({ ...prev, isOpen: false }));
    playDropSfx();
  };

  // Helper for manual evaluation mode check button
  const handleCheckManualAnswers = () => {
    const draggables = slide.elements.filter(
      (el): el is DraggableElement => el.type === "draggable"
    );
    const dropZones = slide.elements.filter(
      (el): el is DropZoneElement => el.type === "dropZone"
    );

    let correctCount = 0;
    let unplacedCount = 0;
    let allCorrect = true;
    const newDragState = { ...dragState };
    const incorrectIds: string[] = [];
    const itemDetails: DndItemDetail[] = [];

    draggables.forEach((drag) => {
      const pos = newDragState[drag.id] || {
        x: drag.initialTransform.x,
        y: drag.initialTransform.y,
        width: drag.initialTransform.width,
        height: drag.initialTransform.height,
        isPlaced: false,
        status: "idle",
      };
      const w = pos.width || drag.initialTransform.width;
      const h = pos.height || drag.initialTransform.height;
      const cx = pos.x + w / 2;
      const cy = pos.y + h / 2;

      const landedZone = dropZones.find((z) => {
        const zx = z.transform.x;
        const zy = z.transform.y;
        const zw = z.transform.width;
        const zh = z.transform.height;

        const margin = 20;
        const centerInside =
          cx >= zx - margin &&
          cx <= zx + zw + margin &&
          cy >= zy - margin &&
          cy <= zy + zh + margin;

        const overlap =
          Math.max(pos.x, zx) < Math.min(pos.x + w, zx + zw) &&
          Math.max(pos.y, zy) < Math.min(pos.y + h, zy + zh);

        return centerInside || overlap;
      });

      if (!landedZone) {
        unplacedCount++;
      }

      const isCorrect =
        landedZone &&
        (landedZone.id === drag.correctZoneId ||
          landedZone.acceptsDraggableId === drag.id ||
          (drag.correctZoneIds && drag.correctZoneIds.includes(landedZone.id)) ||
          (landedZone.acceptsDraggableIds && landedZone.acceptsDraggableIds.includes(drag.id)));

      // Find correct target zone label for explanation if available
      const correctZoneObj = dropZones.find(
        (z) =>
          z.id === drag.correctZoneId ||
          z.acceptsDraggableId === drag.id ||
          (drag.correctZoneIds && drag.correctZoneIds.includes(z.id)) ||
          (z.acceptsDraggableIds && z.acceptsDraggableIds.includes(drag.id))
      );

      const feedback =
        drag.wrongAnswerFeedback ||
        drag.evaluationExplanation ||
        landedZone?.wrongAnswerFeedback ||
        landedZone?.evaluationExplanation ||
        (correctZoneObj?.label
          ? `Pasangan/kelompok yang tepat untuk "${drag.label}" adalah "${correctZoneObj.label}".`
          : undefined);

      itemDetails.push({
        id: drag.id,
        dragLabel: drag.label || "Item Draggable",
        targetZoneLabel: landedZone ? landedZone.label || "Kontainer Target" : "Belum Ditempatkan",
        isCorrect: !!isCorrect,
        isUnplaced: !landedZone,
        feedbackText: feedback,
      });

      if (isCorrect && landedZone) {
        correctCount++;
        const zx = landedZone.transform.x;
        const zy = landedZone.transform.y;
        const zw = landedZone.transform.width;
        const zh = landedZone.transform.height;
        newDragState[drag.id] = {
          x: zx,
          y: zy,
          width: zw,
          height: zh,
          isPlaced: drag.lockOnCorrect !== false,
          status: "correct",
        };
      } else {
        allCorrect = false;
        incorrectIds.push(drag.id);
        // Manual check mode: Incorrect items stay in place on dropzone with red indicator, awaiting user reset
        if (landedZone) {
          newDragState[drag.id] = {
            x: landedZone.transform.x,
            y: landedZone.transform.y,
            width: landedZone.transform.width,
            height: landedZone.transform.height,
            isPlaced: false,
            status: "incorrect",
          };
        } else {
          newDragState[drag.id] = {
            x: pos.x,
            y: pos.y,
            width: drag.initialTransform.width,
            height: drag.initialTransform.height,
            isPlaced: false,
            status: "incorrect",
          };
        }
      }
    });

    setDragState(newDragState);
    setHasBeenEvaluated(true);

    // Open rich feedback modal with details
    setDndFeedbackModal({
      isOpen: true,
      correctCount,
      totalCount: draggables.length,
      unplacedCount,
      details: itemDetails,
    });

    if (allCorrect && draggables.length > 0) {
      playCorrectSfx();
      confetti({ particleCount: 100, spread: 80, origin: { y: 0.6 } });
    } else {
      playIncorrectSfx();
      if (incorrectIds[0]) {
        setShakingId(incorrectIds[0]);
        setTimeout(() => setShakingId(null), 600);
      }
    }
  };

  const theme = project.theme.quizDefault;

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full flex flex-col items-center justify-center bg-slate-900 overflow-auto select-none p-1.5 sm:p-6"
      onPointerDown={handleStagePointerDown}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onContextMenu={(e) => {
        if (mode === "edit") {
          e.preventDefault();
          setContextMenuPos({ x: e.clientX, y: e.clientY });
        }
      }}
    >
      {/* Scrollable Outer Wrapper Box maintaining exact scaled bounding area */}
      <div
        className="m-auto flex items-center justify-center relative shrink-0 transition-all duration-150"
        style={{
          width: `${project.canvasResolution.width * scale}px`,
          height: `${project.canvasResolution.height * scale}px`,
        }}
      >
        <div
          ref={stageCanvasRef}
          style={{
            width: `${project.canvasResolution.width}px`,
            height: `${project.canvasResolution.height}px`,
            transform: `scale(${scale})`,
            transformOrigin: "top left",
            position: "absolute",
            top: 0,
            left: 0,
            backgroundImage: formatCssBgUrl(slide.background?.src),
            backgroundSize: "cover",
            backgroundPosition: "center",
            filter: isXRayActive ? "grayscale(85%) contrast(125%) brightness(0.35)" : "none",
            "--quiz-bg": theme.backgroundColor,
            "--quiz-radius": `${theme.borderRadius}px`,
            "--quiz-text": theme.textColor,
            "--quiz-btn": theme.buttonColor,
            "--quiz-btn-hover": theme.buttonHoverColor,
            "--quiz-correct": theme.correctColor,
            "--quiz-incorrect": theme.incorrectColor,
          } as React.CSSProperties}
          className="relative shadow-2xl rounded-lg overflow-hidden bg-slate-900 border border-slate-800"
        >
        <CanvasOverlays
          activeBoardImage={activeBoardImage}
          activeInstruction={activeInstruction}
          showGrid={mode === "edit" && showGrid}
          gridSize={40}
          isXRayActive={isXRayActive}
          snapGuides={mode === "edit" ? snapGuides : []}
          selectionBox={selectionBox}
        />

        {/* Visual Connector Wire Overlay for Drag & Drop Pairs */}
        <PairingWireOverlay
          slide={slide}
          selectedIds={selectedIds}
          mode={mode}
          isXRayActive={isXRayActive}
        />

        {/* Group / Multi-Selection Bounding Box & Floating Toolbar */}
        {mode === "edit" && compositeBounds && selectedIds.length > 1 && (
          <SelectionGroupToolbar
            compositeBounds={compositeBounds}
            selectedIds={selectedIds}
            currentGroupId={currentGroupId}
            onAlignElement={onAlignElement}
            onGroupElements={onGroupElements}
            onUngroupElements={onUngroupElements}
            onDeleteMultipleElements={onDeleteMultipleElements}
            onDeleteElement={onDeleteElement}
          />
        )}

        {/* Render Slide Elements */}
        <SlideElementList
          slide={slide}
          project={project}
          mode={mode}
          selectedIds={selectedIds}
          dragState={dragState}
          shakingId={shakingId}
          activeDraggingId={activeDraggingId}
          quizAnswers={quizAnswers}
          memoryState={memoryState}
          showHotspotHint={showHotspotHint}
          scale={scale}
          isXRayActive={isXRayActive}
          visitedHotspotIds={visitedHotspotIds}
          completedSlideIds={completedSlideIds}
          onUpdateElementTransform={onUpdateElementTransform}
          onUpdateElement={onEditElement}
          startTimeRef={startTimeRef}
          setMemoryState={setMemoryState}
          setQuizAnswers={setQuizAnswers}
          setDragState={setDragState}
          onPointerDown={handlePointerDown}
          onHotspotClick={handleHotspotClick}
          onQuizSelect={handleQuizSelect}
          onSelectBranchingOption={handleSelectBranchingOption}
          onSpeakText={onSpeakText}
          onEditElement={onEditElement}
          onDeleteElement={onDeleteElement}
        />

        {/* Play Mode Floating Slide Navigation & Gated Next Control */}
        {mode === "play" && (
          <div className="absolute bottom-4 left-6 z-30 flex items-center gap-2 bg-slate-900/90 p-1.5 rounded-2xl border border-slate-700/60 shadow-2xl backdrop-blur-md select-none">
            <button
              onClick={() => {
                const idx = project.slides.findIndex((s) => s.id === slide.id);
                if (idx > 0) onNavigateSlide?.(project.slides[idx - 1].id);
              }}
              disabled={project.slides.findIndex((s) => s.id === slide.id) === 0}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed text-slate-200 font-bold text-xs rounded-xl flex items-center gap-1 transition-all cursor-pointer"
            >
              ⬅️ Prev
            </button>

            <span className="px-2 text-xs font-bold text-slate-300 font-mono">
              Slide {project.slides.findIndex((s) => s.id === slide.id) + 1} / {project.slides.length}
            </span>

            {(() => {
              const currentIdx = project.slides.findIndex((s) => s.id === slide.id);
              const isLastSlide = currentIdx === project.slides.length - 1;
              const hotspotsOnSlide = slide.elements.filter((e) => e.type === "hotspot");
              const isGated = !!slide.requireAllHotspotsVisited;
              const allVisited = hotspotsOnSlide.every((h) => visitedHotspotIds.has(h.id));
              const isNextDisabled = isGated && !allVisited;

              return (
                <button
                  onClick={() => {
                    if (isNextDisabled) {
                      playErrorBuzzSfx();
                      const msg = "Selesaikan/buka seluruh titik informasi di slide ini terlebih dahulu!";
                      onShowToast ? onShowToast(msg) : alert(msg);
                      return;
                    }
                    if (!isLastSlide) {
                      setCompletedSlideIds((prev) => new Set(prev).add(slide.id));
                      onNavigateSlide?.(project.slides[currentIdx + 1].id);
                    }
                  }}
                  disabled={isLastSlide}
                  className={`px-3.5 py-1.5 font-bold text-xs rounded-xl flex items-center gap-1 transition-all ${
                    isLastSlide
                      ? "bg-slate-800 text-slate-600 opacity-40 cursor-not-allowed border border-slate-800"
                      : isNextDisabled
                      ? "bg-slate-900 border border-slate-700 text-slate-500 opacity-60 cursor-not-allowed"
                      : "bg-indigo-600 hover:bg-indigo-500 border border-indigo-400 text-white animate-pulse shadow-lg hover:scale-105 cursor-pointer"
                  }`}
                  title={
                    isNextDisabled
                      ? "Selesaikan/buka seluruh titik informasi di slide ini terlebih dahulu!"
                      : "Lanjut ke Slide Berikutnya"
                  }
                >
                  {isNextDisabled ? "🔒 Next Locked" : "Next ➔"}
                </button>
              );
            })()}
          </div>
        )}

        {/* Play Mode Hotspot Progress HUD (Top-Right) */}
        {mode === "play" && currentSlideHotspots.length > 0 && (
          <div className="absolute top-4 right-6 z-30 flex items-center gap-2.5 bg-slate-900/90 border border-slate-700/80 rounded-2xl px-3 py-1.5 shadow-2xl backdrop-blur-md select-none animate-in fade-in duration-200">
            <span className="text-[11px] font-bold text-slate-300 flex items-center gap-1.5">
              <span>📍 Hotspot Slide:</span>
              <strong className={currentVisitedCount === currentSlideHotspots.length ? "text-emerald-400 font-mono" : "text-amber-300 font-mono"}>
                {currentVisitedCount} / {currentSlideHotspots.length}
              </strong>
            </span>
            <div className="w-16 h-2 bg-slate-800 rounded-full overflow-hidden border border-slate-700">
              <div
                className={`h-full transition-all duration-300 ${
                  currentVisitedCount === currentSlideHotspots.length ? "bg-emerald-500" : "bg-amber-400"
                }`}
                style={{ width: `${(currentVisitedCount / currentSlideHotspots.length) * 100}%` }}
              />
            </div>
            {currentVisitedCount === currentSlideHotspots.length && (
              <span className="text-emerald-400 text-xs animate-bounce" title="Semua Hotspot Terbuka!">
                ✅
              </span>
            )}
          </div>
        )}

        {/* Play Mode Dashboard Rekap Button (Top-Left) */}
        {mode === "play" && (
          <div className="absolute top-4 left-6 z-30 flex items-center gap-2 select-none">
            <button
              onClick={() => setShowDashboardModal(true)}
              className="bg-slate-900/90 hover:bg-slate-800 border border-indigo-500/40 hover:border-indigo-400 text-indigo-200 hover:text-white px-3 py-1.5 rounded-2xl text-xs font-bold shadow-2xl backdrop-blur-md flex items-center gap-1.5 transition-all cursor-pointer hover:scale-105 active:scale-95"
              title="Buka Dashboard Rekap Progres & Analytics"
            >
              <span>📊</span>
              <span>Rekap Progres</span>
            </button>

            {/* Scenario Variables & Audit Trail Live HUD */}
            {(project.scenarioVariables?.length || decisionHistory.length > 0) && (
              <div className="bg-slate-900/90 border border-slate-700/80 rounded-2xl px-3 py-1.5 text-xs font-bold shadow-2xl backdrop-blur-md flex items-center gap-2.5">
                {(project.scenarioVariables || []).map((v) => {
                  const val = scenarioVariableValues[v.name] ?? v.initialValue;
                  return (
                    <span key={v.id} className="text-slate-200 flex items-center gap-1 font-mono text-[11px]">
                      <span className="text-indigo-400 font-sans">{v.name}:</span>
                      <strong className="text-emerald-400">{val}</strong>
                    </span>
                  );
                })}

                <button
                  onClick={() => setShowDecisionHistoryModal(true)}
                  className="bg-indigo-600/30 hover:bg-indigo-600 text-indigo-300 hover:text-white border border-indigo-500/40 px-2 py-0.5 rounded-lg text-[10px] font-mono font-bold flex items-center gap-1 transition-all cursor-pointer"
                  title="Lihat Jejak Keputusan Skenario"
                >
                  <span>📜 Jejak ({decisionHistory.length})</span>
                </button>
              </div>
            )}
          </div>
        )}

        {/* Play Mode Certificate Gate Overlay */}
        {mode === "play" && isCertificateGateLocked && (
          <div className="absolute inset-0 z-40 bg-slate-900/90 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center animate-in fade-in zoom-in-95 duration-200">
            <div className="w-20 h-20 rounded-full bg-emerald-900/80 border-2 border-emerald-500/60 flex items-center justify-center text-4xl shadow-2xl mb-4 animate-bounce">
              🎓
            </div>
            <h2 className="text-2xl font-black text-white tracking-wide mb-2 flex items-center gap-2">
              <span>Slide Sertifikat Terkunci</span>
              <span className="text-amber-400">🔒</span>
            </h2>
            <p className="text-xs text-slate-300 max-w-md leading-relaxed mb-6">
              Selesaikan 100% seluruh titik informasi hotspot dan slide pembelajaran untuk membuka Sertifikat Kelulusan!
            </p>

            <div className="w-full max-w-sm bg-slate-900/90 border border-slate-700/80 p-4 rounded-2xl space-y-3 mb-6 shadow-2xl">
              <div className="flex justify-between text-xs font-bold">
                <span className="text-slate-300">Progres Hotspot Total:</span>
                <span className="text-emerald-400 font-mono">
                  {visitedProjectHotspotsCount} / {totalProjectHotspotsCount} ({totalProjectHotspotsCount > 0 ? Math.round((visitedProjectHotspotsCount / totalProjectHotspotsCount) * 100) : 100}%)
                </span>
              </div>
              <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden border border-slate-700/80">
                <div
                  className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-500"
                  style={{
                    width: `${totalProjectHotspotsCount > 0 ? (visitedProjectHotspotsCount / totalProjectHotspotsCount) * 100 : 100}%`,
                  }}
                />
              </div>
            </div>

            <button
              onClick={() => {
                playClickSfx();
                onNavigateSlide?.(project.slides[0]?.id || slide.id);
              }}
              className="px-6 py-2.5 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white font-extrabold text-xs rounded-xl shadow-xl transition-all hover:scale-105 active:scale-95 cursor-pointer"
            >
              ⬅️ Kembali Selesaikan Modul
            </button>
          </div>
        )}

        {/* Dashboard Rekap Progres & Analytics Modal Overlay */}
        {mode === "play" && showDashboardModal && (
          <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-150">
            <div className="bg-slate-900 border border-slate-700/80 rounded-3xl p-6 max-w-md w-full shadow-2xl text-slate-200 space-y-5 animate-in zoom-in-95 duration-200 relative">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">📊</span>
                  <h3 className="font-extrabold text-base text-white">Dashboard Rekap & Analytics</h3>
                </div>
                <button
                  onClick={() => setShowDashboardModal(false)}
                  className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer text-xs font-bold"
                >
                  ✕
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3.5 bg-slate-800/80 rounded-2xl border border-slate-700/60 space-y-1">
                  <span className="text-[10px] font-bold text-slate-300 block uppercase tracking-wider">🎯 Hotspot Ditemukan</span>
                  <strong className="text-emerald-400 text-base font-extrabold font-mono block">
                    {visitedProjectHotspotsCount} / {totalProjectHotspotsCount}
                  </strong>
                  <span className="text-[10px] text-slate-300 block">
                    {totalProjectHotspotsCount > 0 ? Math.round((visitedProjectHotspotsCount / totalProjectHotspotsCount) * 100) : 100}% Tuntas
                  </span>
                </div>

                <div className="p-3.5 bg-slate-800/80 rounded-2xl border border-slate-700/60 space-y-1">
                  <span className="text-[10px] font-bold text-slate-300 block uppercase tracking-wider">⏱️ Waktu Belajar</span>
                  <strong className="text-sky-400 text-base font-extrabold font-mono block">
                    {Math.floor(elapsedSeconds / 60).toString().padStart(2, "0")}m {(elapsedSeconds % 60).toString().padStart(2, "0")}s
                  </strong>
                  <span className="text-[10px] text-slate-300 block">Sesi Aktif</span>
                </div>

                <div className="p-3.5 bg-slate-800/80 rounded-2xl border border-slate-700/60 space-y-1">
                  <span className="text-[10px] font-bold text-slate-300 block uppercase tracking-wider">📄 Slide Diselesaikan</span>
                  <strong className="text-indigo-400 text-base font-extrabold font-mono block">
                    {completedSlideIds.size} / {project.slides.length}
                  </strong>
                  <span className="text-[10px] text-slate-300 block">Slide Pembelajaran</span>
                </div>

                <div className="p-3.5 bg-slate-800/80 rounded-2xl border border-slate-700/60 space-y-1">
                  <span className="text-[10px] font-bold text-slate-300 block uppercase tracking-wider">🏆 Status Kelulusan</span>
                  <strong className={visitedProjectHotspotsCount === totalProjectHotspotsCount ? "text-emerald-400 text-sm font-extrabold block" : "text-amber-400 text-sm font-extrabold block"}>
                    {visitedProjectHotspotsCount === totalProjectHotspotsCount ? "🎓 100% Tuntas" : "⏳ Dalam Progres"}
                  </strong>
                  <span className="text-[10px] text-slate-300 block">Modul Interaktif</span>
                </div>
              </div>

              <div className="pt-2">
                <button
                  onClick={() => setShowDashboardModal(false)}
                  className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-lg transition-all cursor-pointer"
                >
                  Tutup Dashboard
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Hotspot Popup Modal Overlay in Play Mode */}
        <HotspotPopupModal
          activePopup={activePopup}
          onClose={() => {
            setActivePopup(null);
            triggerHotspotHint();
          }}
          onSpeakText={onSpeakText}
        />

        {/* Play Mode Manual Evaluation & Reset Bar */}
        {mode === "play" && hasDragDropActivity && (
          <PlayModeControlsBar
            isManualEvaluation={isManualEvaluation}
            hasBeenEvaluated={hasBeenEvaluated}
            hasIncorrectItems={hasIncorrectItems}
            onCheckManualAnswers={handleCheckManualAnswers}
            onResetItems={handleResetDndItems}
            hasPlacedItems={Object.keys(dragState).length > 0}
          />
        )}

        {/* DND Evaluation Feedback Modal */}
        <DndFeedbackModal
          isOpen={dndFeedbackModal.isOpen}
          correctCount={dndFeedbackModal.correctCount}
          totalCount={dndFeedbackModal.totalCount}
          unplacedCount={dndFeedbackModal.unplacedCount}
          details={dndFeedbackModal.details}
          onClose={() => setDndFeedbackModal((prev) => ({ ...prev, isOpen: false }))}
          onResetAndRetry={handleResetDndItems}
        />

        {/* Scenario Ending Report Card (When reaching scenario ending slide) */}
        {mode === "play" && slide.isScenarioEnding && (
          <ScenarioEndingReport
            slide={slide}
            scenarioVariables={project.scenarioVariables}
            variableValues={scenarioVariableValues}
            decisionHistory={decisionHistory}
            onRestartScenario={() => {
              const initVars: Record<string, number> = {};
              (project.scenarioVariables || []).forEach((v) => {
                initVars[v.name] = v.initialValue;
              });
              setScenarioVariableValues(initVars);
              setDecisionHistory([]);
              onNavigateSlide?.(project.slides[0]?.id || slide.id);
            }}
            onOpenDashboard={() => setShowDashboardModal(true)}
          />
        )}

        {/* Consequence Feedback Modal */}
        {scenarioConsequenceModal && (
          <ConsequenceModal
            isOpen={scenarioConsequenceModal.isOpen}
            title={scenarioConsequenceModal.title}
            message={scenarioConsequenceModal.message}
            type={scenarioConsequenceModal.type}
            onClose={() => {
              const targetId = scenarioConsequenceModal.targetSlideId;
              setScenarioConsequenceModal(null);
              if (targetId) onNavigateSlide?.(targetId);
            }}
          />
        )}

        {/* Decision History Audit Trail Modal */}
        <DecisionHistoryModal
          isOpen={showDecisionHistoryModal}
          history={decisionHistory}
          onClose={() => setShowDecisionHistoryModal(false)}
        />
      </div>
      </div>

      {/* Floating Bottom-Right Canvas Zoom Overlay Widget */}
      {onZoomChange && (
        <div className="absolute bottom-6 right-8 z-40 bg-slate-900/90 backdrop-blur-md border border-slate-700/80 rounded-xl p-1.5 shadow-2xl flex items-center gap-1 text-xs select-none">
          <button
            onClick={handleZoomOut}
            className="p-1.5 hover:bg-slate-800 text-slate-300 hover:text-white rounded-lg transition-colors"
            title="Zoom Out Canvas (-)"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={() => onZoomChange("fit")}
            className="px-2 py-1 bg-slate-950/80 hover:bg-slate-800 text-slate-200 font-mono font-bold text-[11px] rounded-lg border border-slate-700/60 min-w-[64px] text-center"
            title="Klik untuk Fit Auto Layar"
          >
            {zoom === "fit" ? `Fit (${Math.round(fitScale * 100)}%)` : `${Math.round((typeof zoom === "number" ? zoom : fitScale) * 100)}%`}
          </button>

          <button
            onClick={handleZoomIn}
            className="p-1.5 hover:bg-slate-800 text-slate-300 hover:text-white rounded-lg transition-colors"
            title="Zoom In Canvas (+)"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={() => onZoomChange("fit")}
            className={`p-1.5 rounded-lg transition-colors ${
              zoom === "fit" ? "bg-indigo-600/30 text-indigo-300 border border-indigo-500/40" : "hover:bg-slate-800 text-slate-400 hover:text-slate-200"
            }`}
            title="Reset Fit Layar"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Canvas Context Menu */}
      {mode === "edit" && contextMenuPos && (
        <CanvasContextMenu
          x={contextMenuPos.x}
          y={contextMenuPos.y}
          selectedElements={selectedElements}
          onClose={() => setContextMenuPos(null)}
          onLayerElement={onLayerElement}
          onDuplicate={() => {
            if (onDuplicateSelected) {
              onDuplicateSelected();
            } else if (onDuplicateElement && selectedElements.length > 0) {
              selectedElements.forEach((el) => onDuplicateElement(el));
            }
          }}
          onDelete={() => {
            if (onDeleteMultipleElements && selectedIds.length > 0) {
              onDeleteMultipleElements(selectedIds);
            } else if (onDeleteElement && selectedIds.length > 0) {
              selectedIds.forEach((id) => onDeleteElement(id));
            }
          }}
          onEditElement={onEditElement}
          onGroupElements={onGroupElements}
          onUngroupElements={onUngroupElements}
          currentGroupId={currentGroupId}
        />
      )}
    </div>
  );
};
