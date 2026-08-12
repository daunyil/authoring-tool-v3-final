import React, { useState, useEffect, useCallback } from "react";
import {
  Project,
  Slide,
  SlideElement,
  HotspotElement,
  DropZoneElement,
  DraggableElement,
  QuizElement,
  MemoryMatchElement,
  ScoreboardElement,
  BranchingDecisionElement,
  EditorMode,
  Transform,
} from "./types";
import { sampleProject } from "./utils/sampleProject";
import { validateProject } from "./utils/validation";
import { generateStandaloneHtml } from "./utils/exportHtml";
import { setSfxMuted } from "./utils/sfx";

import { SlideRenderer } from "./components/SlideRenderer";
import { SlideThumbnails } from "./components/SlideThumbnails";
import { EditorToolbar } from "./components/EditorToolbar";
import { PropertyInspector } from "./components/PropertyInspector";
import { ValidationPanel } from "./components/ValidationPanel";
import { ThemeModal } from "./components/ThemeModal";
import { AiAssistantModal } from "./components/AiAssistantModal";
import { TechStackGuide } from "./components/TechStackGuide";
import { BatchPairCreatorModal } from "./components/modals/BatchPairCreatorModal";
import { BatchQuizCreatorModal, ParsedQuizItem } from "./components/modals/BatchQuizCreatorModal";
import { BranchingFlowModal } from "./components/modals/BranchingFlowModal";

const LOCAL_STORAGE_KEY = "canva_authoring_project_draft_v1";

export default function App() {
  // Load initial project draft or sample project
  const [project, setProject] = useState<Project>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed && Array.isArray(parsed.slides) && parsed.slides.length > 0) {
          // Check if saved slides have broken or empty image URLs
          const hasBrokenSlide = parsed.slides.some(
            (s: Slide) => !s.background?.src || s.background.src.includes("unsplash") || s.background.src.trim() === ""
          );
          if (!hasBrokenSlide) {
            // Migration helper: upgrade quiz elements in parsed draft to ensure team mode & arcade variant if missing
            const migratedSlides = parsed.slides.map((s: Slide) => ({
              ...s,
              elements: s.elements.map((el) => {
                if (el.type === "quiz") {
                  const quizEl = el as QuizElement;
                  return {
                    ...quizEl,
                    quizMode: quizEl.quizMode || "team",
                    variant: quizEl.variant || quizEl.gamifiedVariant || "arcade",
                    teams: quizEl.teams && quizEl.teams.length >= 2 ? quizEl.teams : [
                      { id: "team_1", name: "Tim Merah", avatar: "🐉", color: "#ef4444", score: 0 },
                      { id: "team_2", name: "Tim Biru", avatar: "⚡", color: "#3b82f6", score: 0 },
                    ],
                  };
                }
                return el;
              }),
            }));
            return { ...parsed, slides: migratedSlides };
          }
        }
      } catch (e) {
        console.error("Failed to parse draft from localStorage", e);
      }
    }
    return sampleProject;
  });

  // Undo/Redo History Stack
  const [history, setHistory] = useState<Project[]>([]);
  const [redoStack, setRedoStack] = useState<Project[]>([]);

  // Canvas Grid Snap Toggle
  const [showGrid, setShowGrid] = useState(false);

  // UI Light/Dark Mode Theme State
  const [uiTheme, setUiTheme] = useState<"dark" | "light">(
    () => (localStorage.getItem("canva_ui_theme_v1") as "dark" | "light") || "dark"
  );

  useEffect(() => {
    if (uiTheme === "light") {
      document.documentElement.classList.add("light-ui");
    } else {
      document.documentElement.classList.remove("light-ui");
    }
  }, [uiTheme]);

  const handleToggleUiTheme = () => {
    setUiTheme((prev) => {
      const next = prev === "dark" ? "light" : "dark";
      localStorage.setItem("canva_ui_theme_v1", next);
      showToast(`Mode Tampilan diubah ke ${next === "light" ? "Light Mode (Warna Soft)" : "Dark Mode"}`);
      return next;
    });
  };

  // Canvas Zoom Level (number or "fit")
  const [canvasZoom, setCanvasZoom] = useState<number | "fit">("fit");

  // X-Ray Mode Toggle for Drag & Drop Editor
  const [isXRayActive, setIsXRayActive] = useState(false);

  // Mobile Drawer toggles
  const [isMobileThumbnailsOpen, setIsMobileThumbnailsOpen] = useState(false);
  const [isMobileInspectorOpen, setIsMobileInspectorOpen] = useState(false);

  // Active slide & element selection
  const [activeSlideId, setActiveSlideId] = useState<string>(
    project.slides[0]?.id || "slide_1"
  );
  const [selectedElementIds, setSelectedElementIds] = useState<string[]>([]);

  // Derived selectedElementId for single-element compatibility
  const selectedElementId = selectedElementIds[0] || null;

  const setSelectedElementId = (id: string | null) => {
    setSelectedElementIds(id ? [id] : []);
  };

  // Editor mode (edit vs play)
  const [mode, setMode] = useState<EditorMode>("edit");

  // Modals & Panels visibility
  const [isValidationOpen, setIsValidationOpen] = useState(false);
  const [isThemeModalOpen, setIsThemeModalOpen] = useState(false);
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);
  const [isTechGuideOpen, setIsTechGuideOpen] = useState(false);
  const [isBatchPairModalOpen, setIsBatchPairModalOpen] = useState(false);
  const [isBatchQuizModalOpen, setIsBatchQuizModalOpen] = useState(false);
  const [isBranchingFlowModalOpen, setIsBranchingFlowModalOpen] = useState(false);

  // Notification Toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Helper for immutable state updates with history tracking
  const updateProjectWithHistory = useCallback((newProject: Project) => {
    setProject((prev) => {
      setHistory((h) => [...h.slice(-20), prev]); // keep max 20 history states
      setRedoStack([]); // clear redo stack on new operation
      return newProject;
    });
  }, []);

  // Autosave draft to LocalStorage
  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(project));
  }, [project]);

  // Undo / Redo actions
  const handleUndo = useCallback(() => {
    if (history.length === 0) return;
    const previous = history[history.length - 1];
    setHistory((h) => h.slice(0, h.length - 1));
    setRedoStack((r) => [project, ...r]);
    setProject(previous);
    showToast("Undo berhasil dilakukan.");
  }, [history, project]);

  const handleRedo = useCallback(() => {
    if (redoStack.length === 0) return;
    const next = redoStack[0];
    setRedoStack((r) => r.slice(1));
    setHistory((h) => [...h, project]);
    setProject(next);
    showToast("Redo berhasil dilakukan.");
  }, [redoStack, project]);

  // Active slide getter
  const activeSlide =
    project.slides.find((s) => s.id === activeSlideId) || project.slides[0];

  // Clipboard state for copy/paste
  const [clipboardElements, setClipboardElements] = useState<SlideElement[]>([]);

  // Copy selected elements
  const handleCopyElements = useCallback(() => {
    if (selectedElementIds.length === 0) return;
    const elementsToCopy = activeSlide.elements.filter((el) => selectedElementIds.includes(el.id));
    if (elementsToCopy.length > 0) {
      setClipboardElements(elementsToCopy);
      showToast(`${elementsToCopy.length} elemen disalin ke clipboard.`);
    }
  }, [selectedElementIds, activeSlide]);

  // Paste elements from clipboard
  const handlePasteElements = useCallback(() => {
    if (!clipboardElements || clipboardElements.length === 0) return;
    const ts = Date.now();
    const newIds: string[] = [];
    const pastedElements: SlideElement[] = clipboardElements.map((el, idx) => {
      const newId = `${el.type}_paste_${ts}_${idx}`;
      newIds.push(newId);
      if (el.type === "draggable") {
        return {
          ...el,
          id: newId,
          label: `${el.label} (Copy)`,
          initialTransform: {
            ...el.initialTransform,
            x: el.initialTransform.x + 20,
            y: el.initialTransform.y + 20,
          },
        };
      } else {
        return {
          ...el,
          id: newId,
          transform: {
            ...el.transform,
            x: el.transform.x + 20,
            y: el.transform.y + 20,
          },
        } as SlideElement;
      }
    });

    const updatedSlide = {
      ...activeSlide,
      elements: [...activeSlide.elements, ...pastedElements],
    };

    updateProjectWithHistory({
      ...project,
      slides: project.slides.map((s) => (s.id === activeSlide.id ? updatedSlide : s)),
    });
    setSelectedElementIds(newIds);
    showToast(`${pastedElements.length} elemen berhasil ditempel.`);
  }, [clipboardElements, activeSlide, project, updateProjectWithHistory]);

  // Duplicate selected elements
  const handleDuplicateSelected = useCallback(() => {
    if (selectedElementIds.length === 0) return;
    const elementsToDup = activeSlide.elements.filter((el) => selectedElementIds.includes(el.id));
    const ts = Date.now();
    const newIds: string[] = [];
    const duplicatedElements: SlideElement[] = elementsToDup.map((el, idx) => {
      const newId = `${el.type}_dup_${ts}_${idx}`;
      newIds.push(newId);
      if (el.type === "draggable") {
        return {
          ...el,
          id: newId,
          label: `${el.label} (Copy)`,
          initialTransform: {
            ...el.initialTransform,
            x: el.initialTransform.x + 20,
            y: el.initialTransform.y + 20,
          },
        };
      } else {
        return {
          ...el,
          id: newId,
          transform: {
            ...el.transform,
            x: el.transform.x + 20,
            y: el.transform.y + 20,
          },
        } as SlideElement;
      }
    });

    const updatedSlide = {
      ...activeSlide,
      elements: [...activeSlide.elements, ...duplicatedElements],
    };

    updateProjectWithHistory({
      ...project,
      slides: project.slides.map((s) => (s.id === activeSlide.id ? updatedSlide : s)),
    });
    setSelectedElementIds(newIds);
    showToast(`${duplicatedElements.length} elemen berhasil diduplikat.`);
  }, [selectedElementIds, activeSlide, project, updateProjectWithHistory]);

  // Nudge selected elements with arrow keys
  const handleNudgeSelectedElements = useCallback((dx: number, dy: number) => {
    if (selectedElementIds.length === 0) return;
    const updatedElements = activeSlide.elements.map((el) => {
      if (!selectedElementIds.includes(el.id)) return el;
      if (el.type === "draggable") {
        return {
          ...el,
          initialTransform: {
            ...el.initialTransform,
            x: el.initialTransform.x + dx,
            y: el.initialTransform.y + dy,
          },
        };
      }
      return {
        ...el,
        transform: {
          ...el.transform,
          x: el.transform.x + dx,
          y: el.transform.y + dy,
        },
      };
    });

    const updatedSlide = { ...activeSlide, elements: updatedElements };
    updateProjectWithHistory({
      ...project,
      slides: project.slides.map((s) => (s.id === activeSlide.id ? updatedSlide : s)),
    });
  }, [selectedElementIds, activeSlide, project, updateProjectWithHistory]);

  // Align elements handler
  const handleAlignElements = useCallback((align: "left" | "center" | "right" | "top" | "middle" | "bottom") => {
    if (selectedElementIds.length === 0) return;

    const targetElements = activeSlide.elements.filter((el) => selectedElementIds.includes(el.id));
    if (targetElements.length === 0) return;

    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    targetElements.forEach((el) => {
      const t = el.type === "draggable" ? el.initialTransform : el.transform;
      minX = Math.min(minX, t.x);
      minY = Math.min(minY, t.y);
      maxX = Math.max(maxX, t.x + t.width);
      maxY = Math.max(maxY, t.y + t.height);
    });

    const groupWidth = maxX - minX;
    const groupHeight = maxY - minY;

    const updatedElements = activeSlide.elements.map((el) => {
      if (!selectedElementIds.includes(el.id)) return el;
      const t = el.type === "draggable" ? el.initialTransform : el.transform;
      let newX = t.x;
      let newY = t.y;

      if (selectedElementIds.length === 1) {
        // Align relative to canvas 1280 x 720
        if (align === "left") newX = 20;
        if (align === "center") newX = Math.round((1280 - t.width) / 2);
        if (align === "right") newX = 1280 - t.width - 20;
        if (align === "top") newY = 20;
        if (align === "middle") newY = Math.round((720 - t.height) / 2);
        if (align === "bottom") newY = 720 - t.height - 20;
      } else {
        // Align relative to selection group bounding box
        if (align === "left") newX = minX;
        if (align === "center") newX = Math.round(minX + (groupWidth - t.width) / 2);
        if (align === "right") newX = maxX - t.width;
        if (align === "top") newY = minY;
        if (align === "middle") newY = Math.round(minY + (groupHeight - t.height) / 2);
        if (align === "bottom") newY = maxY - t.height;
      }

      if (el.type === "draggable") {
        return { ...el, initialTransform: { ...el.initialTransform, x: newX, y: newY } };
      }
      return { ...el, transform: { ...el.transform, x: newX, y: newY } };
    });

    const updatedSlide = { ...activeSlide, elements: updatedElements };
    updateProjectWithHistory({
      ...project,
      slides: project.slides.map((s) => (s.id === activeSlide.id ? updatedSlide : s)),
    });
    showToast(`Posisi rata ${align} berhasil diterapkan.`);
  }, [selectedElementIds, activeSlide, project, updateProjectWithHistory]);

  // Layer elements handler (Z-Index)
  const handleLayerElements = useCallback((action: "front" | "back" | "forward" | "backward") => {
    if (selectedElementIds.length === 0) return;

    const updatedElements = activeSlide.elements.map((el) => {
      if (!selectedElementIds.includes(el.id)) return el;
      const currentZ = (el.type === "draggable" ? el.initialTransform.zIndex : el.transform.zIndex) || 10;
      let newZ = currentZ;

      if (action === "front") newZ = currentZ + 50;
      if (action === "back") newZ = Math.max(1, currentZ - 50);
      if (action === "forward") newZ = currentZ + 5;
      if (action === "backward") newZ = Math.max(1, currentZ - 5);

      if (el.type === "draggable") {
        return { ...el, initialTransform: { ...el.initialTransform, zIndex: newZ } };
      }
      return { ...el, transform: { ...el.transform, zIndex: newZ } };
    });

    const updatedSlide = { ...activeSlide, elements: updatedElements };
    updateProjectWithHistory({
      ...project,
      slides: project.slides.map((s) => (s.id === activeSlide.id ? updatedSlide : s)),
    });
    showToast(`Urutan Z-Index berhasil diubah.`);
  }, [selectedElementIds, activeSlide, project, updateProjectWithHistory]);

  const handleDuplicateElementToAllSlides = useCallback((sourceElement: SlideElement) => {
    let duplicatedCount = 0;

    const getTransform = (el: SlideElement): Transform | undefined => {
      if ("transform" in el && el.transform) return el.transform;
      if ("initialTransform" in el && (el as any).initialTransform) return (el as any).initialTransform;
      return undefined;
    };

    const srcTransform = getTransform(sourceElement);

    const isMatchingGlobalNav = (el: SlideElement) => {
      if (!el.isGlobalNav) return false;
      if (el.type !== sourceElement.type) return false;
      const t = getTransform(el);
      if (!t || !srcTransform) return true;
      return (
        Math.abs(t.x - srcTransform.x) < 2 &&
        Math.abs(t.y - srcTransform.y) < 2 &&
        Math.abs(t.width - srcTransform.width) < 2 &&
        Math.abs(t.height - srcTransform.height) < 2
      );
    };

    const updatedSlides = project.slides.map((slide) => {
      const ts = Date.now();
      const randomSuffix = Math.floor(Math.random() * 1000);

      // Mark the source element on active slide as isGlobalNav
      if (slide.id === activeSlide.id) {
        return {
          ...slide,
          elements: slide.elements.map((el) =>
            el.id === sourceElement.id ? { ...el, isGlobalNav: true } : el
          ),
        };
      }

      // Filter out existing matching global navs to prevent stacking duplicates
      const cleanedElements = slide.elements.filter((el) => !isMatchingGlobalNav(el));

      const newId = `${sourceElement.type}_global_${ts}_${randomSuffix}_${Math.random().toString(36).substring(2, 7)}`;

      // Ensure proper deep preservation of transform and action data
      const duplicated: SlideElement = {
        ...sourceElement,
        id: newId,
        isGlobalNav: true,
        ...("transform" in sourceElement && sourceElement.transform
          ? { transform: { ...sourceElement.transform } }
          : {}),
        ...("initialTransform" in sourceElement && (sourceElement as any).initialTransform
          ? { initialTransform: { ...(sourceElement as any).initialTransform } }
          : {}),
        ...("action" in sourceElement && (sourceElement as any).action
          ? { action: { ...(sourceElement as any).action } }
          : {}),
      };

      duplicatedCount++;
      return {
        ...slide,
        elements: [...cleanedElements, duplicated],
      };
    });

    if (duplicatedCount > 0) {
      updateProjectWithHistory({
        ...project,
        slides: updatedSlides,
      });
      showToast(`🚀 Berhasil menduplikat tombol ke ${duplicatedCount} slide lainnya!`);
    } else {
      showToast(`Hanya ada 1 slide, tidak ada slide lain untuk diduplikat.`);
    }
  }, [project, activeSlide.id, updateProjectWithHistory]);

  // Keyboard shortcuts (Ctrl+Z, Ctrl+Y, Ctrl+C, Ctrl+V, Ctrl+D, Delete, Arrow Keys)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }

      if (mode !== "edit") return;

      const key = e.key.toLowerCase();
      const isCmdOrCtrl = e.ctrlKey || e.metaKey;

      if (isCmdOrCtrl && key === "z") {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
      } else if (isCmdOrCtrl && key === "y") {
        e.preventDefault();
        handleRedo();
      } else if (isCmdOrCtrl && key === "c") {
        e.preventDefault();
        handleCopyElements();
      } else if (isCmdOrCtrl && key === "v") {
        e.preventDefault();
        handlePasteElements();
      } else if (e.shiftKey && key === "d") {
        e.preventDefault();
        if (selectedElementIds.length === 1) {
            const selectedElement = activeSlide.elements.find(el => el.id === selectedElementIds[0]);
            if (selectedElement) {
                handleDuplicateElementToAllSlides(selectedElement);
            }
        } else {
             showToast("Silakan pilih SATU elemen Hotspot untuk diduplikat ke semua slide.");
        }
      } else if (isCmdOrCtrl && key === "d") {
        e.preventDefault();
        handleDuplicateSelected();
      } else if (e.key === "Delete" || e.key === "Backspace") {
        if (selectedElementIds.length > 0) {
          e.preventDefault();
          const updatedElements = activeSlide.elements.filter((e) => !selectedElementIds.includes(e.id));
          const updatedSlide = { ...activeSlide, elements: updatedElements };
          updateProjectWithHistory({
            ...project,
            slides: project.slides.map((s) => (s.id === activeSlide.id ? updatedSlide : s)),
          });
          setSelectedElementIds([]);
          showToast(`${selectedElementIds.length} elemen berhasil dihapus.`);
        }
      } else if (e.key.startsWith("Arrow")) {
        if (selectedElementIds.length > 0) {
          e.preventDefault();
          const step = e.shiftKey ? 10 : 1;
          if (e.key === "ArrowLeft") handleNudgeSelectedElements(-step, 0);
          if (e.key === "ArrowRight") handleNudgeSelectedElements(step, 0);
          if (e.key === "ArrowUp") handleNudgeSelectedElements(0, -step);
          if (e.key === "ArrowDown") handleNudgeSelectedElements(0, step);
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    mode,
    selectedElementIds,
    activeSlide,
    project,
    handleUndo,
    handleRedo,
    handleCopyElements,
    handlePasteElements,
    handleDuplicateSelected,
    handleDuplicateElementToAllSlides,
    handleNudgeSelectedElements,
    updateProjectWithHistory,
  ]);

  // Validation issues calculation
  const validationIssues = validateProject(project);

  // 1. Add New Slide
  const handleAddSlide = (imageSrc: string, title?: string) => {
    const newSlideId = `slide_${Date.now()}`;
    const newSlide: Slide = {
      id: newSlideId,
      title: title || `Slide ${project.slides.length + 1}`,
      order: project.slides.length + 1,
      background: {
        src: imageSrc,
        title: title || `Slide ${project.slides.length + 1}`,
      },
      elements: [],
    };

    updateProjectWithHistory({
      ...project,
      slides: [...project.slides, newSlide],
    });
    setActiveSlideId(newSlideId);
    showToast("Slide baru berhasil ditambahkan!");
  };

  const handleAddFullSlide = (newSlide: Slide) => {
    updateProjectWithHistory({
      ...project,
      slides: [...project.slides, newSlide],
    });
    setActiveSlideId(newSlide.id);
    showToast(`Slide baru (${newSlide.title}) ditambahkan!`);
  };

  const handleDuplicateSlide = (slideId: string) => {
    const slideToDup = project.slides.find((s) => s.id === slideId);
    if (!slideToDup) return;
    const ts = Date.now();
    const newSlideId = `slide_dup_${ts}`;
    const duplicatedElements = slideToDup.elements.map((el, idx) => ({
      ...el,
      id: `${el.id}_dup_${ts}_${idx}`,
    }));
    const newSlide: Slide = {
      ...slideToDup,
      id: newSlideId,
      title: `${slideToDup.title} (Copy)`,
      order: project.slides.length + 1,
      elements: duplicatedElements as SlideElement[],
    };
    updateProjectWithHistory({
      ...project,
      slides: [...project.slides, newSlide],
    });
    setActiveSlideId(newSlideId);
    showToast("Slide berhasil diduplikat!");
  };

  // 2. Reorder Slides
  const handleReorderSlide = (slideId: string, direction: "up" | "down") => {
    const index = project.slides.findIndex((s) => s.id === slideId);
    if (index === -1) return;

    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= project.slides.length) return;

    const newSlides = [...project.slides];
    const [moved] = newSlides.splice(index, 1);
    newSlides.splice(targetIndex, 0, moved);

    // Update order indexes
    const updatedSlides = newSlides.map((s, i) => ({ ...s, order: i + 1 }));
    updateProjectWithHistory({ ...project, slides: updatedSlides });
  };

  // 3. Delete Slide
  const handleDeleteSlide = (slideId: string) => {
    if (project.slides.length <= 1) {
      showToast("Proyek harus memiliki minimal 1 slide.");
      return;
    }

    const newSlides = project.slides.filter((s) => s.id !== slideId);
    updateProjectWithHistory({ ...project, slides: newSlides });
    if (activeSlideId === slideId) {
      setActiveSlideId(newSlides[0].id);
    }
    showToast("Slide berhasil dihapus.");
  };

  // Update slide settings
  const handleUpdateSlide = (updatedSlide: Slide) => {
    updateProjectWithHistory({
      ...project,
      slides: project.slides.map((s) => (s.id === updatedSlide.id ? updatedSlide : s)),
    });
  };

  // 4. Element Creator Handlers
  const handleAddHotspot = (presetRole?: HotspotElement["role"]) => {
    const targetSlide =
      project.slides.find((s) => s.id !== activeSlide.id) || activeSlide;

    let newHotspot: HotspotElement;
    const ts = Date.now();

    if (presetRole === "INFO_PIN") {
      newHotspot = {
        id: `hotspot_${ts}`,
        type: "hotspot",
        role: "INFO_PIN",
        label: "Pin Informasi Misi",
        shape: "circle",
        icon: "info",
        hasPulse: true,
        animationStyle: "breathing",
        pulseColor: "sky",
        opacity: 100,
        transform: { x: 580, y: 300, width: 100, height: 100, zIndex: 1 },
        action: { type: "popup" },
        tooltipTitle: "Detail Informasi Misi",
        tooltipContent: "Tuliskan penjelasan poin materi pembelajaran di sini...",
      };
    } else if (presetRole === "SECRET_AREA") {
      newHotspot = {
        id: `hotspot_${ts}`,
        type: "hotspot",
        role: "SECRET_AREA",
        label: "Tombol Stealth Canva",
        shape: "rectangle",
        icon: "none",
        opacity: 0,
        hasPulse: false,
        animationStyle: "none",
        transform: { x: 500, y: 300, width: 220, height: 120, zIndex: 1 },
        action: { type: "popup" },
        tooltipTitle: "Detail Area Objek",
        tooltipContent: "Penjelasan mengenai objek ini di atas gambar background Canva...",
      };
    } else if (presetRole === "AREA_HIGHLIGHT") {
      newHotspot = {
        id: `hotspot_${ts}`,
        type: "hotspot",
        role: "AREA_HIGHLIGHT",
        label: "Sorotan Area Peta / Anatomi",
        shape: "rectangle",
        icon: "none",
        opacity: 100,
        hasPulse: true,
        animationStyle: "ripple",
        hoverEffectStyle: "contour",
        transform: { x: 480, y: 260, width: 320, height: 200, zIndex: 1 },
        action: { type: "popup" },
        tooltipTitle: "Penjelasan Sorotan Area",
        tooltipContent: "Tuliskan keterangan detail wilayah atau struktur objek ini...",
      };
    } else if (presetRole === "BUTTON_ACTION") {
      newHotspot = {
        id: `hotspot_${ts}`,
        type: "hotspot",
        role: "BUTTON_ACTION",
        label: "Klik Di Sini",
        buttonText: "Klik Di Sini",
        shape: "rectangle",
        borderRadius: 50,
        opacity: 100,
        hasPulse: false,
        animationStyle: "none",
        transform: { x: 500, y: 320, width: 240, height: 60, zIndex: 1 },
        action: { type: "customUrl", url: "https://canva.com" },
      };
    } else {
      // Default: PORTAL_SLIDE / Navigasi
      newHotspot = {
        id: `hotspot_${ts}`,
        type: "hotspot",
        role: "PORTAL_SLIDE",
        label: "Lanjut ke Slide Berikutnya",
        shape: "rectangle",
        icon: "arrow",
        opacity: 100,
        hasPulse: true,
        animationStyle: "shimmer",
        transform: { x: 500, y: 320, width: 280, height: 80, zIndex: 1 },
        action: { type: "goToSlide", targetSlideId: targetSlide.id },
      };
    }

    const updatedSlide: Slide = {
      ...activeSlide,
      elements: [...activeSlide.elements, newHotspot],
    };

    updateProjectWithHistory({
      ...project,
      slides: project.slides.map((s) => (s.id === activeSlide.id ? updatedSlide : s)),
    });
    setSelectedElementId(newHotspot.id);
    showToast(`Element (${newHotspot.label}) ditambahkan!`);
  };

  const handleAddDragDropPair = () => {
    const ts = Date.now();
    const zoneId = `zone_${ts}`;
    const dragId = `drag_${ts}`;

    const newZone: DropZoneElement = {
      id: zoneId,
      type: "dropZone",
      label: "Drop Zone Target",
      transform: { x: 750, y: 250, width: 240, height: 240, zIndex: 1 },
      acceptsDraggableId: dragId,
    };

    const newDrag: DraggableElement = {
      id: dragId,
      type: "draggable",
      label: "🎯 Draggable Item",
      initialTransform: { x: 250, y: 500, width: 260, height: 60, zIndex: 2 },
      correctZoneId: zoneId,
    };

    const updatedSlide: Slide = {
      ...activeSlide,
      elements: [...activeSlide.elements, newZone, newDrag],
    };

    updateProjectWithHistory({
      ...project,
      slides: project.slides.map((s) => (s.id === activeSlide.id ? updatedSlide : s)),
    });
    setSelectedElementId(dragId);
    showToast("Pasangan Drag Item + Drop Zone ditambahkan!");
  };

  const handleAddQuiz = () => {
    const newQuiz: QuizElement = {
      id: `quiz_${Date.now()}`,
      type: "quiz",
      quizMode: "team",
      variant: "arcade",
      gamifiedVariant: "arcade",
      pointsPerQuestion: 100,
      teams: [
        { id: "team_1", name: "Tim Merah", avatar: "🐉", color: "#ef4444", score: 0 },
        { id: "team_2", name: "Tim Biru", avatar: "⚡", color: "#3b82f6", score: 0 },
      ],
      transform: { x: 240, y: 160, width: 800, height: 440, zIndex: 10 },
      question: "Tuliskan pertanyaan kuis di sini...",
      explanation: "Penjelasan jawaban benar di sini.",
      options: [
        { id: `opt_1_${Date.now()}`, text: "Pilihan A", isCorrect: true },
        { id: `opt_2_${Date.now()}`, text: "Pilihan B", isCorrect: false },
        { id: `opt_3_${Date.now()}`, text: "Pilihan C", isCorrect: false },
        { id: `opt_4_${Date.now()}`, text: "Pilihan D", isCorrect: false },
      ],
      themeOverride: null,
    };

    const updatedSlide: Slide = {
      ...activeSlide,
      elements: [...activeSlide.elements, newQuiz],
    };

    updateProjectWithHistory({
      ...project,
      slides: project.slides.map((s) => (s.id === activeSlide.id ? updatedSlide : s)),
    });
    setSelectedElementId(newQuiz.id);
    showToast("Modul Kuis ditambahkan!");
  };

  const handleAddMemoryMatch = () => {
    const ts = Date.now();
    const newMemMatch: MemoryMatchElement = {
      id: `memory_${ts}`,
      type: "memoryMatch",
      title: "Game Pasangkan Kartu Memori",
      transform: { x: 240, y: 160, width: 800, height: 440, zIndex: 10 },
      pairs: [
        { id: `pair_1_${ts}`, cardA: "🇮🇩 Indonesia", cardB: "Jakarta" },
        { id: `pair_2_${ts}`, cardA: "🇯🇵 Jepang", cardB: "Tokyo" },
        { id: `pair_3_${ts}`, cardA: "🇫🇷 Prancis", cardB: "Paris" },
        { id: `pair_4_${ts}`, cardA: "🇬🇧 Inggris", cardB: "London" },
      ],
    };

    const updatedSlide: Slide = {
      ...activeSlide,
      elements: [...activeSlide.elements, newMemMatch],
    };

    updateProjectWithHistory({
      ...project,
      slides: project.slides.map((s) => (s.id === activeSlide.id ? updatedSlide : s)),
    });
    setSelectedElementId(newMemMatch.id);
    showToast("Game Pasangkan Kartu Memori ditambahkan!");
  };

  const handleAddScoreboard = () => {
    const newScoreboard: ScoreboardElement = {
      id: `scoreboard_${Date.now()}`,
      type: "scoreboard",
      title: "Rekap Evaluasi & Skor Siswa",
      subtitle: "Selamat, kamu telah menyelesaikan sesi latihan interaktif ini!",
      transform: { x: 240, y: 120, width: 800, height: 500, zIndex: 10 },
      showTime: true,
      showBadges: true,
    };

    const updatedSlide: Slide = {
      ...activeSlide,
      elements: [...activeSlide.elements, newScoreboard],
    };

    updateProjectWithHistory({
      ...project,
      slides: project.slides.map((s) => (s.id === activeSlide.id ? updatedSlide : s)),
    });
    setSelectedElementId(newScoreboard.id);
    showToast("Slide Summary / Scoreboard Evaluasi ditambahkan!");
  };

  const handleAddBranchingDecision = () => {
    const nextSlide = project.slides.find((s) => s.id !== activeSlide.id);
    const newBranching: BranchingDecisionElement = {
      id: `branching_${Date.now()}`,
      type: "branchingDecision",
      title: "Keputusan Skenario Kasus",
      description: "Tindakan medis / strategi apa yang akan Anda ambil pada tahap ini?",
      transform: { x: 280, y: 140, width: 720, height: 440, zIndex: 10 },
      cardTheme: "modernLight",
      options: [
        {
          id: `opt_${Date.now()}_1`,
          text: "Pilihan A: Lakukan tindakan darurat langsung",
          targetSlideId: nextSlide?.id,
          consequenceTitle: "Keputusan Risiko Tinggi",
          consequenceMessage: "Tindakan cepat diambil, namun pastikan parameter keselamatan sudah terpenuhi.",
          consequenceType: "warning",
          variableChanges: [
            { variableName: "Kondisi Pasien", delta: -10 },
            { variableName: "Kecepatan", delta: +20 },
          ],
        },
        {
          id: `opt_${Date.now()}_2`,
          text: "Pilihan B: Analisis ulang data sebelum bertindak",
          targetSlideId: nextSlide?.id,
          consequenceTitle: "Keputusan Tepat & Aman",
          consequenceMessage: "Analisis cermat mengurangi potensi kesalahan dan meningkatkan skor etika.",
          consequenceType: "positive",
          variableChanges: [
            { variableName: "Kondisi Pasien", delta: +15 },
            { variableName: "Skor Etika", delta: +10 },
          ],
        },
      ],
    };

    const updatedSlide: Slide = {
      ...activeSlide,
      elements: [...activeSlide.elements, newBranching],
    };

    updateProjectWithHistory({
      ...project,
      slides: project.slides.map((s) => (s.id === activeSlide.id ? updatedSlide : s)),
    });
    setSelectedElementId(newBranching.id);
    showToast("Kartu Simulasi Keputusan Cabang Cerita ditambahkan!");
  };

  const [isSfxMutedState, setIsSfxMutedState] = useState(false);
  const handleToggleSfxMute = () => {
    const nextState = !isSfxMutedState;
    setIsSfxMutedState(nextState);
    setSfxMuted(nextState);
    showToast(nextState ? "Suara SFX dimatikan." : "Suara SFX diaktifkan.");
  };

  // Update element transform (move/resize)
  const handleUpdateElementTransform = (
    elementId: string,
    newTransform: { x: number; y: number; width: number; height: number }
  ) => {
    setProject((prev) => {
      const activeSlide = prev.slides.find((s) => s.id === activeSlideId) || prev.slides[0];
      const updatedElements = activeSlide.elements.map((el) => {
        if (el.id !== elementId) return el;
        if (el.type === "draggable") {
          return {
            ...el,
            initialTransform: { ...el.initialTransform, ...newTransform },
          };
        }
        return {
          ...el,
          transform: { ...el.transform, ...newTransform },
        };
      });

      const updatedSlide = { ...activeSlide, elements: updatedElements };
      return {
        ...prev,
        slides: prev.slides.map((s) => (s.id === activeSlide.id ? updatedSlide : s)),
      };
    });
  };

  // Delete element
  const handleDeleteElement = (elementId: string) => {
    const updatedElements = activeSlide.elements.filter((e) => e.id !== elementId);
    const updatedSlide = { ...activeSlide, elements: updatedElements };
    updateProjectWithHistory({
      ...project,
      slides: project.slides.map((s) => (s.id === activeSlide.id ? updatedSlide : s)),
    });
    setSelectedElementId(null);
    showToast("Elemen dihapus.");
  };

  // Direct element property update handler (from Property Inspector)
  const handleUpdateElement = (updatedElement: SlideElement) => {
    let updatedElements = activeSlide.elements.map((e) =>
      e.id === updatedElement.id ? updatedElement : e
    );

    // Sync drag & drop activity settings across all drag/drop elements on the slide
    if (updatedElement.type === "draggable" || updatedElement.type === "dropZone") {
      const {
        evaluationMode,
        onWrongDrop,
        lockOnCorrect,
        showInstructionBanner,
        instructionText,
        boardImage,
      } = updatedElement;

      updatedElements = updatedElements.map((e) => {
        if (e.type === "draggable" || e.type === "dropZone") {
          return {
            ...e,
            ...(evaluationMode !== undefined && { evaluationMode }),
            ...(onWrongDrop !== undefined && { onWrongDrop }),
            ...(lockOnCorrect !== undefined && { lockOnCorrect }),
            ...(showInstructionBanner !== undefined && { showInstructionBanner }),
            ...(instructionText !== undefined && { instructionText }),
            ...(boardImage !== undefined && { boardImage }),
          };
        }
        return e;
      });
    }

    const updatedSlide = { ...activeSlide, elements: updatedElements };
    updateProjectWithHistory({
      ...project,
      slides: project.slides.map((s) => (s.id === activeSlide.id ? updatedSlide : s)),
    });
  };

  const handleBatchUpdateElements = (updatedList: SlideElement[]) => {
    const updateMap = new Map(updatedList.map((el) => [el.id, el]));
    const updatedElements = activeSlide.elements.map((el) => updateMap.get(el.id) || el);
    const updatedSlide = { ...activeSlide, elements: updatedElements };
    updateProjectWithHistory({
      ...project,
      slides: project.slides.map((s) => (s.id === activeSlide.id ? updatedSlide : s)),
    });
    showToast(`${updatedList.length} elemen berhasil dipasangkan/diperbarui!`);
  };

  const handleAddBatchPairs = (newElements: SlideElement[]) => {
    const updatedSlide = {
      ...activeSlide,
      elements: [...activeSlide.elements, ...newElements],
    };
    updateProjectWithHistory({
      ...project,
      slides: project.slides.map((s) => (s.id === activeSlide.id ? updatedSlide : s)),
    });
    showToast(`${Math.floor(newElements.length / 2)} pasangan baru berhasil dibuat otomatis!`);
  };

  const handleAddBatchQuizzes = (
    quizzes: ParsedQuizItem[],
    generationMode: "singleSlide" | "newSlides"
  ) => {
    if (quizzes.length === 0) return;

    if (generationMode === "singleSlide") {
      // Find if there is an existing quiz element on the active slide
      const selectedQuiz = activeSlide.elements.find(
        (e) => e.id === selectedElementId && e.type === "quiz"
      ) as QuizElement | undefined;
      const existingQuiz =
        selectedQuiz ||
        (activeSlide.elements.find((e) => e.type === "quiz") as QuizElement | undefined);

      if (existingQuiz) {
        const existingQs =
          existingQuiz.questions && existingQuiz.questions.length > 0
            ? existingQuiz.questions
            : [
                {
                  id: existingQuiz.id,
                  question: existingQuiz.question,
                  options: existingQuiz.options,
                  explanation: existingQuiz.explanation,
                },
              ];

        const newQs = quizzes.map((q, idx) => ({
          id: `q_${Date.now()}_${idx}`,
          question: q.question,
          options: q.options,
          explanation: q.explanation,
        }));

        const combinedQs = [...existingQs, ...newQs];
        const updatedQuizEl: QuizElement = {
          ...existingQuiz,
          question: combinedQs[0].question,
          options: combinedQs[0].options,
          explanation: combinedQs[0].explanation,
          questions: combinedQs,
        };

        const updatedSlide: Slide = {
          ...activeSlide,
          elements: activeSlide.elements.map((el) =>
            el.id === existingQuiz.id ? updatedQuizEl : el
          ),
        };

        updateProjectWithHistory({
          ...project,
          slides: project.slides.map((s) => (s.id === activeSlide.id ? updatedSlide : s)),
        });
        setSelectedElementId(existingQuiz.id);
        showToast(
          `Berhasil menambahkan ${quizzes.length} soal ke kuis interaktif (${combinedQs.length} total soal)!`
        );
        return;
      }

      const singleQuizQuestions = quizzes.map((q, idx) => ({
        id: `q_${Date.now()}_${idx}`,
        question: q.question,
        options: q.options,
        explanation: q.explanation,
      }));

      const newQuizElement: QuizElement = {
        id: `quiz_game_${Date.now()}`,
        type: "quiz",
        transform: {
          x: 200,
          y: 120,
          width: 880,
          height: 480,
          zIndex: 10 + activeSlide.elements.length,
        },
        question: quizzes[0].question,
        options: quizzes[0].options,
        explanation: quizzes[0].explanation,
        questions: singleQuizQuestions,
        themeOverride: null,
      };

      const updatedSlide: Slide = {
        ...activeSlide,
        elements: [...activeSlide.elements, newQuizElement],
      };

      updateProjectWithHistory({
        ...project,
        slides: project.slides.map((s) => (s.id === activeSlide.id ? updatedSlide : s)),
      });
      setSelectedElementId(newQuizElement.id);
      showToast(`Game kuis interaktif dengan ${quizzes.length} soal berhasil ditambahkan ke slide!`);
    } else {
      const baseBackground = activeSlide.background || {
        src: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1920&q=80",
        title: "Background Presentasi",
      };

      const ts = Date.now();
      const newSlides: Slide[] = quizzes.map((q, idx) => {
        const slideId = `slide_quiz_${ts}_${idx}`;
        const quizEl: QuizElement = {
          id: `quiz_el_${ts}_${idx}`,
          type: "quiz",
          transform: { x: 240, y: 140, width: 800, height: 450, zIndex: 10 },
          question: q.question,
          options: q.options,
          explanation: q.explanation,
          themeOverride: null,
        };

        return {
          id: slideId,
          title: `Kuis ${idx + 1}: ${q.question.slice(0, 24)}...`,
          order: project.slides.length + idx + 1,
          background: { ...baseBackground },
          elements: [quizEl],
        };
      });

      updateProjectWithHistory({
        ...project,
        slides: [...project.slides, ...newSlides],
      });

      setActiveSlideId(newSlides[0].id);
      showToast(`Otomatis menggenerate ${newSlides.length} slide kuis baru!`);
    }
  };

  const handleDuplicateElement = (element: SlideElement) => {
    const ts = Date.now();
    const newId = `${element.type}_dup_${ts}`;

    let duplicated: SlideElement;
    if (element.type === "draggable") {
      duplicated = {
        ...element,
        id: newId,
        label: `${element.label} (Copy)`,
        initialTransform: {
          ...element.initialTransform,
          x: element.initialTransform.x + 30,
          y: element.initialTransform.y + 30,
        },
      };
    } else {
      duplicated = {
        ...element,
        id: newId,
        transform: {
          ...element.transform,
          x: element.transform.x + 30,
          y: element.transform.y + 30,
        },
      } as SlideElement;
    }

    const updatedSlide = {
      ...activeSlide,
      elements: [...activeSlide.elements, duplicated],
    };

    updateProjectWithHistory({
      ...project,
      slides: project.slides.map((s) => (s.id === activeSlide.id ? updatedSlide : s)),
    });
    setSelectedElementId(newId);
    showToast("Elemen berhasil diduplikat.");
  };

  // Group elements handler
  const handleGroupElements = (elementIds: string[]) => {
    if (elementIds.length < 2) return;
    const groupId = `group_${Date.now()}`;
    const updatedElements = activeSlide.elements.map((el) => {
      if (elementIds.includes(el.id)) {
        return { ...el, groupId };
      }
      return el;
    });

    const updatedSlide = { ...activeSlide, elements: updatedElements };
    updateProjectWithHistory({
      ...project,
      slides: project.slides.map((s) => (s.id === activeSlide.id ? updatedSlide : s)),
    });

    showToast(`${elementIds.length} elemen berhasil dikelompokkan ke dalam Grup!`);
  };

  // Ungroup elements handler
  const handleUngroupElements = (groupId: string) => {
    const updatedElements = activeSlide.elements.map((el) => {
      if (el.groupId === groupId) {
        const { groupId: _, ...rest } = el;
        return rest as SlideElement;
      }
      return el;
    });

    const updatedSlide = { ...activeSlide, elements: updatedElements };
    updateProjectWithHistory({
      ...project,
      slides: project.slides.map((s) => (s.id === activeSlide.id ? updatedSlide : s)),
    });

    showToast("Grup elemen berhasil dibongkar.");
  };

  // Multi-transform update handler
  const handleUpdateMultipleTransforms = (
    updates: { id: string; transform: { x: number; y: number; width: number; height: number } }[]
  ) => {
    const updateMap = new Map(updates.map((u) => [u.id, u.transform]));
    setProject((prev) => {
      const activeSlide = prev.slides.find((s) => s.id === activeSlideId) || prev.slides[0];
      const updatedElements = activeSlide.elements.map((el) => {
        const newT = updateMap.get(el.id);
        if (!newT) return el;
        if (el.type === "draggable") {
          return { ...el, initialTransform: newT };
        } else {
          return { ...el, transform: newT };
        }
      });

      const updatedSlide = { ...activeSlide, elements: updatedElements };
      return {
        ...prev,
        slides: prev.slides.map((s) => (s.id === activeSlide.id ? updatedSlide : s)),
      };
    });
  };

  // Multi-delete handler
  const handleDeleteMultipleElements = (elementIds: string[]) => {
    const updatedElements = activeSlide.elements.filter((e) => !elementIds.includes(e.id));
    const updatedSlide = { ...activeSlide, elements: updatedElements };
    updateProjectWithHistory({
      ...project,
      slides: project.slides.map((s) => (s.id === activeSlide.id ? updatedSlide : s)),
    });
    setSelectedElementIds([]);
    showToast(`${elementIds.length} elemen berhasil dihapus.`);
  };

  // Export Standalone HTML
  const handleExportHtml = () => {
    const htmlString = generateStandaloneHtml(project);
    const blob = new Blob([htmlString], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${project.projectName.toLowerCase().replace(/\s+/g, "_")}_standalone.html`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("File Standalone HTML berhasil diekspor!");
  };

  // Save / Load JSON
  const handleExportJson = () => {
    const jsonStr = JSON.stringify(project, null, 2);
    const blob = new Blob([jsonStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${project.projectName.toLowerCase().replace(/\s+/g, "_")}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("File JSON proyek disimpannya!");
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const imported = JSON.parse(event.target?.result as string);
        if (imported && imported.slides) {
          updateProjectWithHistory(imported);
          setActiveSlideId(imported.slides[0].id);
          showToast("Proyek JSON berhasil dimuat!");
        }
      } catch (err) {
        showToast("Gagal membaca file JSON.");
      }
    };
    reader.readAsText(file);
  };

  // TTS Voice helper
  const handleSpeakText = async (text: string) => {
    try {
      const response = await fetch("/api/ai/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      const data = await response.json();
      if (data.audioBase64) {
        const snd = new Audio(`data:audio/wav;base64,${data.audioBase64}`);
        snd.play();
        return;
      }
    } catch (e) {
      console.warn("TTS API fallback to Web Speech Synthesis");
    }

    // Fallback Web Speech API
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "id-ID";
      window.speechSynthesis.speak(utterance);
    }
  };

  // AI Assistant Analysis Application
  const handleApplyAiAnalysis = (analysis: any) => {
    let newElements: SlideElement[] = [...activeSlide.elements];

    // Add suggested hotspots
    if (analysis.hotspots) {
      analysis.hotspots.forEach((h: any, i: number) => {
        newElements.push({
          id: `ai_hotspot_${Date.now()}_${i}`,
          type: "hotspot",
          label: h.label || "AI Hotspot",
          transform: {
            x: h.x || 300,
            y: h.y || 300,
            width: h.width || 200,
            height: h.height || 80,
            zIndex: 1,
          },
          action: { type: "nextSlide" },
        });
      });
    }

    // Add suggested drag-and-drop game items
    if (analysis.dragItems) {
      analysis.dragItems.forEach((d: any, i: number) => {
        const zoneId = `ai_zone_${Date.now()}_${i}`;
        const dragId = `ai_drag_${Date.now()}_${i}`;

        newElements.push({
          id: zoneId,
          type: "dropZone",
          label: d.zoneLabel || "Drop Target",
          transform: {
            x: d.zoneX || 700,
            y: d.zoneY || 200 + i * 180,
            width: d.width || 220,
            height: d.height || 140,
            zIndex: 1,
          },
          acceptsDraggableId: dragId,
        });

        newElements.push({
          id: dragId,
          type: "draggable",
          label: d.itemTitle || "Draggable Item",
          initialTransform: {
            x: d.itemX || 200,
            y: d.itemY || 200 + i * 180,
            width: d.width || 200,
            height: 60,
            zIndex: 2,
          },
          correctZoneId: zoneId,
        });
      });
    }

    // Add suggested Quiz
    if (analysis.quiz) {
      newElements.push({
        id: `ai_quiz_${Date.now()}`,
        type: "quiz",
        transform: { x: 240, y: 160, width: 800, height: 440, zIndex: 10 },
        question: analysis.quiz.question,
        explanation: analysis.quiz.explanation,
        options: analysis.quiz.options.map((opt: string, idx: number) => ({
          id: `opt_${idx}`,
          text: opt,
          isCorrect: idx === analysis.quiz.correctIndex,
        })),
        themeOverride: null,
      });
    }

    const updatedSlide = { ...activeSlide, elements: newElements };
    updateProjectWithHistory({
      ...project,
      slides: project.slides.map((s) => (s.id === activeSlide.id ? updatedSlide : s)),
    });
    showToast("Hasil rekomendasi AI Gemini berhasil diterapkan!");
  };

  const handleAddSearchQuizToSlide = (quizData: any) => {
    const newQuiz: QuizElement = {
      id: `quiz_search_${Date.now()}`,
      type: "quiz",
      transform: { x: 240, y: 160, width: 800, height: 440, zIndex: 10 },
      question: quizData.question,
      explanation: quizData.explanation,
      options: quizData.options.map((opt: string, idx: number) => ({
        id: `opt_s_${idx}`,
        text: opt,
        isCorrect: idx === quizData.correctIndex,
      })),
      themeOverride: null,
    };

    const updatedSlide = {
      ...activeSlide,
      elements: [...activeSlide.elements, newQuiz],
    };

    updateProjectWithHistory({
      ...project,
      slides: project.slides.map((s) => (s.id === activeSlide.id ? updatedSlide : s)),
    });
    showToast("Kuis pencarian web ditambahkan ke slide!");
  };

  const selectedElement =
    activeSlide.elements.find((e) => e.id === selectedElementId) || null;

  // Reset or Load Sample Demo Project
  const handleLoadDemoProject = () => {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(sampleProject));
    updateProjectWithHistory(sampleProject);
    setActiveSlideId(sampleProject.slides[0]?.id || "slide_1");
    setSelectedElementIds([]);
    showToast("Sampel Demo Tata Surya Interaktif v1 berhasil dimuat ulang!");
  };

  return (
    <div className={`w-screen h-screen flex flex-col font-sans overflow-hidden transition-colors duration-200 ${
      uiTheme === "light" ? "bg-slate-100 text-slate-800" : "bg-slate-900 text-slate-100"
    }`}>
      {/* Top Navigation & Creator Toolbar */}
      <EditorToolbar
        mode={mode}
        onToggleMode={(newMode) => {
          setMode(newMode);
          if (newMode === "play") setSelectedElementId(null);
        }}
        uiTheme={uiTheme}
        onToggleUiTheme={handleToggleUiTheme}
        onAddHotspot={handleAddHotspot}
        onAddDragDropPair={handleAddDragDropPair}
        onOpenBatchPairModal={() => setIsBatchPairModalOpen(true)}
        onAddQuiz={handleAddQuiz}
        onOpenBatchQuizModal={() => setIsBatchQuizModalOpen(true)}
        onAddMemoryMatch={handleAddMemoryMatch}
        onAddScoreboard={handleAddScoreboard}
        onAddBranchingDecision={handleAddBranchingDecision}
        onOpenBranchingFlowModal={() => setIsBranchingFlowModalOpen(true)}
        isSfxMuted={isSfxMutedState}
        onToggleSfxMute={handleToggleSfxMute}
        onOpenAiAssistant={() => setIsAiModalOpen(true)}
        onOpenThemeModal={() => setIsThemeModalOpen(true)}
        onToggleValidation={() => setIsValidationOpen(!isValidationOpen)}
        issueCount={validationIssues.length}
        onExportHtml={handleExportHtml}
        onExportJson={handleExportJson}
        onImportJson={handleImportJson}
        onLoadDemoProject={handleLoadDemoProject}
        onUndo={handleUndo}
        onRedo={handleRedo}
        canUndo={history.length > 0}
        canRedo={redoStack.length > 0}
        onOpenTechStackGuide={() => setIsTechGuideOpen(true)}
        showGrid={showGrid}
        onToggleGrid={() => setShowGrid(!showGrid)}
        isXRayActive={isXRayActive}
        onToggleXRay={() => setIsXRayActive(!isXRayActive)}
        zoom={canvasZoom}
        onZoomChange={setCanvasZoom}
        onToggleMobileThumbnails={() => setIsMobileThumbnailsOpen(!isMobileThumbnailsOpen)}
        onToggleMobileInspector={() => setIsMobileInspectorOpen(!isMobileInspectorOpen)}
        isMobileThumbnailsOpen={isMobileThumbnailsOpen}
        isMobileInspectorOpen={isMobileInspectorOpen}
        activeSlideIndex={project.slides.findIndex((s) => s.id === activeSlideId)}
        totalSlidesCount={project.slides.length}
        hasSelectedElement={!!selectedElement}
      />

      {/* Main Workspace Split Layout */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Desktop Left Thumbnails Navigator */}
        <div className="hidden md:flex h-full shrink-0">
          <SlideThumbnails
            slides={project.slides}
            activeSlideId={activeSlideId}
            uiTheme={uiTheme}
            onSelectSlide={(slideId) => {
              setActiveSlideId(slideId);
              setSelectedElementId(null);
            }}
            onAddSlide={handleAddSlide}
            onAddFullSlide={handleAddFullSlide}
            onDuplicateSlide={handleDuplicateSlide}
            onReorderSlide={handleReorderSlide}
            onDeleteSlide={handleDeleteSlide}
          />
        </div>

        {/* Mobile SlideThumbnails Drawer with Overlay */}
        {isMobileThumbnailsOpen && (
          <div className="fixed inset-0 z-50 md:hidden flex">
            <div
              className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm animate-in fade-in duration-200"
              onClick={() => setIsMobileThumbnailsOpen(false)}
            />
            <div className={`relative z-10 w-72 max-w-[85vw] h-full shadow-2xl animate-in slide-in-from-left duration-200 ${
              uiTheme === "light" ? "bg-slate-100" : "bg-slate-900"
            }`}>
              <SlideThumbnails
                slides={project.slides}
                activeSlideId={activeSlideId}
                uiTheme={uiTheme}
                onSelectSlide={(slideId) => {
                  setActiveSlideId(slideId);
                  setSelectedElementId(null);
                  setIsMobileThumbnailsOpen(false);
                }}
                onAddSlide={handleAddSlide}
                onAddFullSlide={handleAddFullSlide}
                onDuplicateSlide={handleDuplicateSlide}
                onReorderSlide={handleReorderSlide}
                onDeleteSlide={handleDeleteSlide}
                onCloseMobile={() => setIsMobileThumbnailsOpen(false)}
              />
            </div>
          </div>
        )}

        {/* Center Canvas Stage Viewport */}
        <main className={`flex-1 h-full relative flex items-center justify-center p-0 min-w-0 overflow-hidden transition-colors duration-200 ${
          uiTheme === "light" ? "bg-slate-200/80" : "bg-slate-900"
        }`}>
          <SlideRenderer
            project={project}
            slide={activeSlide}
            mode={mode}
            showGrid={showGrid}
            isXRayActive={isXRayActive}
            zoom={canvasZoom}
            onZoomChange={setCanvasZoom}
            selectedElementId={selectedElementId}
            selectedElementIds={selectedElementIds}
            onSelectElement={(id) => {
              setSelectedElementId(id);
              if (id) setIsMobileInspectorOpen(true);
            }}
            onSelectElements={(ids) => {
              setSelectedElementIds(ids);
              if (ids.length > 0) setIsMobileInspectorOpen(true);
            }}
            onUpdateElementTransform={handleUpdateElementTransform}
            onUpdateMultipleTransforms={handleUpdateMultipleTransforms}
            onGroupElements={handleGroupElements}
            onUngroupElements={handleUngroupElements}
            onDeleteMultipleElements={handleDeleteMultipleElements}
            onDeleteElement={handleDeleteElement}
            onEditElement={(el) => {
              setSelectedElementId(el.id);
              setIsMobileInspectorOpen(true);
            }}
            onDuplicateElement={handleDuplicateElement}
            onDuplicateSelected={handleDuplicateSelected}
            onAlignElement={handleAlignElements}
            onLayerElement={handleLayerElements}
            onNavigateSlide={(targetSlideId) => setActiveSlideId(targetSlideId)}
            onSpeakText={handleSpeakText}
            onShowToast={showToast}
          />
        </main>

        {/* Desktop Right Property Inspector Sidebar */}
        {mode === "edit" && (
          <div className="hidden md:flex h-full shrink-0">
            <PropertyInspector
              selectedElement={selectedElement}
              slides={project.slides}
              activeSlide={activeSlide}
              project={project}
              uiTheme={uiTheme}
              onUpdateElement={handleUpdateElement}
              onUpdateSlide={handleUpdateSlide}
              onBatchUpdateElements={handleBatchUpdateElements}
              onDeleteElement={handleDeleteElement}
              onDuplicateElement={handleDuplicateElement}
              onDuplicateElementToAllSlides={handleDuplicateElementToAllSlides}
              onAddDragDropPair={handleAddDragDropPair}
              onOpenBatchPairModal={() => setIsBatchPairModalOpen(true)}
              onOpenBatchQuizModal={() => setIsBatchQuizModalOpen(true)}
              onUngroupElement={handleUngroupElements}
              onAlignElement={handleAlignElements}
              onLayerElement={handleLayerElements}
              onClose={() => setSelectedElementId(null)}
            />
          </div>
        )}

        {/* Mobile Property Inspector Drawer with Overlay */}
        {mode === "edit" && isMobileInspectorOpen && (
          <div className="fixed inset-0 z-50 md:hidden flex justify-end">
            <div
              className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm animate-in fade-in duration-200"
              onClick={() => setIsMobileInspectorOpen(false)}
            />
            <div className={`relative z-10 w-80 max-w-[90vw] h-full shadow-2xl animate-in slide-in-from-right duration-200 ${
              uiTheme === "light" ? "bg-slate-100" : "bg-slate-900"
            }`}>
              <PropertyInspector
                selectedElement={selectedElement}
                slides={project.slides}
                activeSlide={activeSlide}
                project={project}
                uiTheme={uiTheme}
                onUpdateElement={handleUpdateElement}
                onUpdateSlide={handleUpdateSlide}
                onBatchUpdateElements={handleBatchUpdateElements}
                onDeleteElement={handleDeleteElement}
                onDuplicateElement={handleDuplicateElement}
                onDuplicateElementToAllSlides={handleDuplicateElementToAllSlides}
                onAddDragDropPair={handleAddDragDropPair}
                onOpenBatchPairModal={() => setIsBatchPairModalOpen(true)}
                onOpenBatchQuizModal={() => setIsBatchQuizModalOpen(true)}
                onUngroupElement={handleUngroupElements}
                onAlignElement={handleAlignElements}
                onLayerElement={handleLayerElements}
                onClose={() => {
                  setSelectedElementId(null);
                  setIsMobileInspectorOpen(false);
                }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Floating Diagnostics Validation Panel */}
      <ValidationPanel
        isOpen={isValidationOpen}
        onClose={() => setIsValidationOpen(false)}
        issues={validationIssues}
        onSelectSlide={setActiveSlideId}
        onSelectElement={setSelectedElementId}
      />

      {/* Theme Customizer Modal */}
      <ThemeModal
        isOpen={isThemeModalOpen}
        onClose={() => setIsThemeModalOpen(false)}
        theme={project.theme}
        onUpdateTheme={(newTheme) =>
          updateProjectWithHistory({ ...project, theme: newTheme })
        }
      />

      {/* AI Assistant Modal */}
      <AiAssistantModal
        isOpen={isAiModalOpen}
        onClose={() => setIsAiModalOpen(false)}
        activeSlide={activeSlide}
        onApplyAnalysisToSlide={handleApplyAiAnalysis}
        onAddSearchQuizToSlide={handleAddSearchQuizToSlide}
        onSpeakText={handleSpeakText}
      />

      {/* Tech Stack Architecture Specification Modal */}
      <TechStackGuide
        isOpen={isTechGuideOpen}
        onClose={() => setIsTechGuideOpen(false)}
      />

      {/* Batch Pair Creator Modal */}
      <BatchPairCreatorModal
        isOpen={isBatchPairModalOpen}
        onClose={() => setIsBatchPairModalOpen(false)}
        onAddBatchPairs={handleAddBatchPairs}
        existingElementsCount={activeSlide.elements.length}
      />

      {/* Batch Quiz Creator Modal */}
      <BatchQuizCreatorModal
        isOpen={isBatchQuizModalOpen}
        onClose={() => setIsBatchQuizModalOpen(false)}
        onAddBatchQuizzes={handleAddBatchQuizzes}
        existingElementsCount={activeSlide.elements.length}
      />

      {/* Branching Scenario Flow & Variable Map Modal */}
      <BranchingFlowModal
        isOpen={isBranchingFlowModalOpen}
        project={project}
        activeSlideId={activeSlideId}
        onClose={() => setIsBranchingFlowModalOpen(false)}
        onSelectSlide={(slideId) => {
          setActiveSlideId(slideId);
          setIsBranchingFlowModalOpen(false);
        }}
        onUpdateProject={(updatedProject) => {
          updateProjectWithHistory(updatedProject);
          showToast("Peta Alur Cabang Cerita & Variabel Skenario diperbarui!");
        }}
      />

      {/* Notification Toast */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 bg-indigo-600 text-white font-semibold text-xs px-4 py-3 rounded-xl shadow-2xl z-50 animate-in fade-in slide-in-from-bottom-3 duration-200 border border-indigo-400">
          ✨ {toastMessage}
        </div>
      )}
    </div>
  );
}
