import React, { useState, useRef, useEffect } from "react";
import { EditorMode, HotspotRole } from "../types";
import {
  MousePointerClick,
  Layers,
  HelpCircle,
  Undo2,
  Redo2,
  Palette,
  AlertTriangle,
  FileCode,
  Play,
  Edit,
  Code2,
  Grid,
  Sparkles,
  Gamepad2,
  Trophy,
  Volume2,
  VolumeX,
  Plus,
  ChevronDown,
  Settings2,
  Download,
  Upload,
  RotateCcw,
  Scan,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Compass,
  Target,
  EyeOff,
  MapPin,
  ExternalLink,
  Sun,
  Moon,
  GitFork,
} from "lucide-react";

interface EditorToolbarProps {
  mode: EditorMode;
  onToggleMode: (mode: EditorMode) => void;
  uiTheme?: "dark" | "light";
  onToggleUiTheme?: () => void;
  onAddHotspot: (rolePreset?: HotspotRole) => void;
  onAddDragDropPair: () => void;
  onOpenBatchPairModal?: () => void;
  onAddQuiz: () => void;
  onOpenBatchQuizModal?: () => void;
  onAddMemoryMatch?: () => void;
  onAddScoreboard?: () => void;
  onAddBranchingDecision?: () => void;
  onOpenBranchingFlowModal?: () => void;
  isSfxMuted?: boolean;
  onToggleSfxMute?: () => void;
  onOpenAiAssistant?: () => void;
  onOpenThemeModal: () => void;
  onToggleValidation: () => void;
  issueCount: number;
  onExportHtml: () => void;
  onExportJson: () => void;
  onImportJson: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onLoadDemoProject?: () => void;
  onUndo: () => void;
  onRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  onOpenTechStackGuide: () => void;
  showGrid?: boolean;
  onToggleGrid?: () => void;
  isXRayActive?: boolean;
  onToggleXRay?: () => void;
  zoom?: number | "fit";
  onZoomChange?: (zoom: number | "fit") => void;
  onToggleMobileThumbnails?: () => void;
  onToggleMobileInspector?: () => void;
  isMobileThumbnailsOpen?: boolean;
  isMobileInspectorOpen?: boolean;
  activeSlideIndex?: number;
  totalSlidesCount?: number;
  hasSelectedElement?: boolean;
}

export const EditorToolbar: React.FC<EditorToolbarProps> = ({
  mode,
  onToggleMode,
  uiTheme = "dark",
  onToggleUiTheme,
  onAddHotspot,
  onAddDragDropPair,
  onOpenBatchPairModal,
  onAddQuiz,
  onOpenBatchQuizModal,
  onAddMemoryMatch,
  onAddScoreboard,
  onAddBranchingDecision,
  onOpenBranchingFlowModal,
  isSfxMuted = false,
  onToggleSfxMute,
  onOpenAiAssistant,
  onOpenThemeModal,
  onToggleValidation,
  issueCount,
  onExportHtml,
  onExportJson,
  onImportJson,
  onLoadDemoProject,
  onUndo,
  onRedo,
  canUndo,
  canRedo,
  onOpenTechStackGuide,
  showGrid = false,
  onToggleGrid,
  isXRayActive = false,
  onToggleXRay,
  zoom = "fit",
  onZoomChange,
  onToggleMobileThumbnails,
  onToggleMobileInspector,
  isMobileThumbnailsOpen = false,
  isMobileInspectorOpen = false,
  activeSlideIndex = 0,
  totalSlidesCount = 1,
  hasSelectedElement = false,
}) => {
  const [isAddMenuOpen, setIsAddMenuOpen] = useState(false);
  const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);
  const addMenuRef = useRef<HTMLDivElement>(null);
  const moreMenuRef = useRef<HTMLDivElement>(null);

  // Close dropdowns on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (addMenuRef.current && !addMenuRef.current.contains(e.target as Node)) {
        setIsAddMenuOpen(false);
      }
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target as Node)) {
        setIsMoreMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

    const isLight = uiTheme === "light";

    return (
      <header className={`h-16 px-3 lg:px-5 flex items-center justify-between select-none z-40 gap-3 relative shrink-0 transition-colors duration-200 ${
        isLight ? "bg-slate-50/95 border-b border-slate-300/80 text-slate-800 shadow-xs" : "bg-slate-900/95 border-b border-slate-800 text-slate-100 shadow-md"
      }`}>
        {/* 1. Left Section: Logo, Title & Mode Switcher */}
        <div className="flex items-center gap-3 shrink-0">
          {/* Mobile Slide List Button */}
          {onToggleMobileThumbnails && (
            <button
              onClick={onToggleMobileThumbnails}
              className={`md:hidden px-2.5 py-1.5 rounded-lg border text-xs font-bold flex items-center gap-1.5 transition-colors ${
                isMobileThumbnailsOpen
                  ? "bg-indigo-600 border-indigo-500 text-white shadow-sm"
                  : isLight
                  ? "bg-slate-100 border-slate-300 text-slate-700 hover:bg-slate-200"
                  : "bg-slate-800 border-slate-700/80 text-slate-300 hover:bg-slate-700"
              }`}
              title="Buka Daftar Slide"
            >
              <Layers className="w-4 h-4 text-indigo-400" />
              <span className="font-mono text-[11px]">{activeSlideIndex + 1}/{totalSlidesCount}</span>
            </button>
          )}

          {/* Brand Logo & Title */}
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-indigo-600 via-purple-600 to-pink-500 flex items-center justify-center font-black text-white text-base shadow-md ring-1 ring-white/20 shrink-0">
              S
            </div>
            <div className="hidden sm:block">
              <div className="flex items-center gap-1.5">
                <h1 className={`text-xs font-bold tracking-wide uppercase ${isLight ? "text-slate-800" : "text-slate-100"}`}>
                  Slide Shower
                </h1>
                <span className="bg-indigo-500/20 text-indigo-400 text-[10px] px-1.5 py-0.5 rounded font-mono font-semibold border border-indigo-500/30">
                  PROD
                </span>
              </div>
              <p className={`text-[10px] font-medium leading-none mt-0.5 ${isLight ? "text-slate-500" : "text-slate-400"}`}>
                Authoring & Interactive Exporter
              </p>
            </div>
          </div>

          {/* Divider */}
          <div className={`h-5 w-px hidden sm:block ${isLight ? "bg-slate-200" : "bg-slate-800"}`} />

          {/* Mode Switcher */}
          <div className={`p-1 rounded-lg border flex items-center gap-1 ${
            isLight ? "bg-slate-100 border-slate-200" : "bg-slate-800/80 border-slate-700/80"
          }`}>
            <button
              onClick={() => onToggleMode("edit")}
              className={`px-2.5 py-1 rounded-md text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                mode === "edit"
                  ? "bg-indigo-600 text-white shadow-sm"
                  : isLight
                  ? "text-slate-600 hover:text-slate-900 hover:bg-slate-200/80"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-700/50"
              }`}
            >
              <Edit className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Edit</span>
            </button>
            <button
              onClick={() => onToggleMode("play")}
              className={`px-2.5 py-1 rounded-md text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                mode === "play"
                  ? "bg-emerald-600 text-white shadow-sm"
                  : isLight
                  ? "text-slate-600 hover:text-slate-900 hover:bg-slate-200/80"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-700/50"
              }`}
            >
              <Play className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Preview</span>
              <span className="sm:hidden">Play</span>
            </button>
          </div>

        {/* Mobile Property Inspector Drawer Button in Edit Mode */}
        {mode === "edit" && onToggleMobileInspector && (
          <button
            onClick={onToggleMobileInspector}
            className={`md:hidden px-2.5 py-1.5 rounded-lg border text-xs font-bold flex items-center gap-1.5 transition-colors ${
              isMobileInspectorOpen
                ? "bg-sky-600 border-sky-500 text-white shadow-sm"
                : hasSelectedElement
                ? "bg-sky-950/80 border-sky-500/80 text-sky-300 animate-pulse"
                : "bg-slate-800 border-slate-700/80 text-slate-300 hover:bg-slate-700"
            }`}
            title="Pengaturan Element"
          >
            <Settings2 className="w-4 h-4 text-sky-300" />
            <span className="text-[11px]">{hasSelectedElement ? "Inspektor ⚡" : "Panel"}</span>
          </button>
        )}
      </div>

      {/* 2. Middle Section: Primary "+ Tambah Element Interaktif" Dropdown */}
      {mode === "edit" && (
        <div className="relative shrink-0" ref={addMenuRef}>
          <button
            onClick={() => setIsAddMenuOpen(!isAddMenuOpen)}
            className="px-3.5 py-1.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-xs rounded-lg shadow-md flex items-center gap-2 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4 text-indigo-100" />
            <span className="hidden md:inline">Tambah Element Interaktif</span>
            <span className="md:hidden">Tambah</span>
            <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${isAddMenuOpen ? "rotate-180" : ""}`} />
          </button>

          {/* Categorized Dropdown Popover */}
          {isAddMenuOpen && (
            <div className={`absolute top-full left-1/2 -translate-x-1/2 mt-2 w-80 rounded-xl shadow-2xl p-2.5 z-50 animate-in fade-in slide-in-from-top-2 duration-150 max-h-[80vh] overflow-y-auto scrollbar-thin border ${
              isLight
                ? "bg-white border-slate-200 text-slate-800 shadow-slate-300/60"
                : "bg-slate-900 border-slate-700/80 text-slate-100 shadow-2xl"
            }`}>
              {/* Category 1: Hotspot Misi & Eksplorasi */}
              <div className={`text-[10px] font-extrabold uppercase tracking-wider px-2 py-1 flex items-center gap-1.5 border-b mb-1 ${
                isLight ? "text-sky-600 border-slate-200" : "text-sky-400 border-slate-800"
              }`}>
                <Target className="w-3.5 h-3.5" />
                <span>1. Hotspot Misi & Eksplorasi</span>
              </div>

              <div className="space-y-1 mb-2.5">
                <button
                  onClick={() => {
                    onAddHotspot("INFO_PIN");
                    setIsAddMenuOpen(false);
                  }}
                  className={`w-full p-2 rounded-lg text-left flex items-start gap-2.5 transition-colors group cursor-pointer ${
                    isLight ? "hover:bg-slate-100" : "hover:bg-slate-800"
                  }`}
                >
                  <div className={`p-1.5 rounded border group-hover:scale-105 transition-transform shrink-0 mt-0.5 ${
                    isLight
                      ? "bg-sky-50 text-sky-600 border-sky-200"
                      : "bg-sky-950 text-sky-400 border-sky-500/30"
                  }`}>
                    <MapPin className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <div className={`text-xs font-bold flex items-center gap-1 ${
                      isLight ? "text-slate-800 group-hover:text-sky-600" : "text-white group-hover:text-sky-300"
                    }`}>
                      <span>📌 Pin Info Misi</span>
                      <span className={`text-[9px] px-1 rounded font-mono ${
                        isLight ? "bg-sky-100 text-sky-700" : "bg-sky-500/20 text-sky-300"
                      }`}>Pop-up</span>
                    </div>
                    <div className={`text-[10px] ${isLight ? "text-slate-500" : "text-slate-400"}`}>
                      Jendela penjelasan saat diklik
                    </div>
                  </div>
                </button>

                <button
                  onClick={() => {
                    onAddHotspot("SECRET_AREA");
                    setIsAddMenuOpen(false);
                  }}
                  className={`w-full p-2 rounded-lg text-left flex items-start gap-2.5 transition-colors group cursor-pointer ${
                    isLight ? "hover:bg-slate-100" : "hover:bg-slate-800"
                  }`}
                >
                  <div className={`p-1.5 rounded border group-hover:scale-105 transition-transform shrink-0 mt-0.5 ${
                    isLight
                      ? "bg-emerald-50 text-emerald-600 border-emerald-200"
                      : "bg-emerald-950 text-emerald-400 border-emerald-500/30"
                  }`}>
                    <EyeOff className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <div className={`text-xs font-bold ${
                      isLight ? "text-slate-800 group-hover:text-emerald-600" : "text-white group-hover:text-emerald-300"
                    }`}>
                      🕵️ Tombol Canva (Stealth)
                    </div>
                    <div className={`text-[10px] ${isLight ? "text-slate-500" : "text-slate-400"}`}>
                      Area transparan (0% opacity) di atas gambar Canva
                    </div>
                  </div>
                </button>

                <button
                  onClick={() => {
                    onAddHotspot("AREA_HIGHLIGHT");
                    setIsAddMenuOpen(false);
                  }}
                  className={`w-full p-2 rounded-lg text-left flex items-start gap-2.5 transition-colors group cursor-pointer ${
                    isLight ? "hover:bg-slate-100" : "hover:bg-slate-800"
                  }`}
                >
                  <div className={`p-1.5 rounded border group-hover:scale-105 transition-transform shrink-0 mt-0.5 ${
                    isLight
                      ? "bg-purple-50 text-purple-600 border-purple-200"
                      : "bg-purple-950 text-purple-400 border-purple-500/30"
                  }`}>
                    <Scan className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <div className={`text-xs font-bold ${
                      isLight ? "text-slate-800 group-hover:text-purple-600" : "text-white group-hover:text-purple-300"
                    }`}>
                      🗺️ Sorotan Area (Peta/Anatomi)
                    </div>
                    <div className={`text-[10px] ${isLight ? "text-slate-500" : "text-slate-400"}`}>
                      Garis sorotan khusus wilayah objek gambar
                    </div>
                  </div>
                </button>
              </div>

              {/* Category 2: Navigasi & Transisi */}
              <div className={`text-[10px] font-extrabold uppercase tracking-wider px-2 py-1 flex items-center gap-1.5 border-b mb-1 ${
                isLight ? "text-indigo-600 border-slate-200" : "text-indigo-400 border-slate-800"
              }`}>
                <Compass className="w-3.5 h-3.5" />
                <span>2. Navigasi & Transisi</span>
              </div>

              <div className="space-y-1 mb-2.5">
                <button
                  onClick={() => {
                    onAddHotspot("PORTAL_SLIDE");
                    setIsAddMenuOpen(false);
                  }}
                  className={`w-full p-2 rounded-lg text-left flex items-start gap-2.5 transition-colors group cursor-pointer ${
                    isLight ? "hover:bg-slate-100" : "hover:bg-slate-800"
                  }`}
                >
                  <div className={`p-1.5 rounded border group-hover:scale-105 transition-transform shrink-0 mt-0.5 ${
                    isLight
                      ? "bg-indigo-50 text-indigo-600 border-indigo-200"
                      : "bg-indigo-950 text-indigo-400 border-indigo-500/30"
                  }`}>
                    <MousePointerClick className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <div className={`text-xs font-bold ${
                      isLight ? "text-slate-800 group-hover:text-indigo-600" : "text-white group-hover:text-indigo-300"
                    }`}>
                      🌀 Portal Transisi Slide
                    </div>
                    <div className={`text-[10px] ${isLight ? "text-slate-500" : "text-slate-400"}`}>
                      Lompat ke slide berikutnya atau slide spesifik
                    </div>
                  </div>
                </button>

                <button
                  onClick={() => {
                    onAddHotspot("BUTTON_ACTION");
                    setIsAddMenuOpen(false);
                  }}
                  className={`w-full p-2 rounded-lg text-left flex items-start gap-2.5 transition-colors group cursor-pointer ${
                    isLight ? "hover:bg-slate-100" : "hover:bg-slate-800"
                  }`}
                >
                  <div className={`p-1.5 rounded border group-hover:scale-105 transition-transform shrink-0 mt-0.5 ${
                    isLight
                      ? "bg-amber-50 text-amber-600 border-amber-200"
                      : "bg-amber-950 text-amber-400 border-amber-500/30"
                  }`}>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <div className={`text-xs font-bold ${
                      isLight ? "text-slate-800 group-hover:text-amber-600" : "text-white group-hover:text-amber-300"
                    }`}>
                      🔘 Tombol Aksi (Glass Pill)
                    </div>
                    <div className={`text-[10px] ${isLight ? "text-slate-500" : "text-slate-400"}`}>
                      Tombol visual berbentuk kapsul dengan URL/link
                    </div>
                  </div>
                </button>
              </div>

              {/* Category 3: Game & Evaluasi */}
              <div className={`text-[10px] font-extrabold uppercase tracking-wider px-2 py-1 flex items-center gap-1.5 border-b mb-1 ${
                isLight ? "text-emerald-600 border-slate-200" : "text-emerald-400 border-slate-800"
              }`}>
                <Gamepad2 className="w-3.5 h-3.5" />
                <span>3. Game & Evaluasi</span>
              </div>

              <div className="space-y-1">
                <button
                  onClick={() => {
                    onAddDragDropPair();
                    setIsAddMenuOpen(false);
                  }}
                  className={`w-full p-2 rounded-lg text-left flex items-start gap-2.5 transition-colors group cursor-pointer ${
                    isLight ? "hover:bg-slate-100" : "hover:bg-slate-800"
                  }`}
                >
                  <div className={`p-1.5 rounded border group-hover:scale-105 transition-transform shrink-0 mt-0.5 ${
                    isLight
                      ? "bg-amber-50 text-amber-600 border-amber-200"
                      : "bg-amber-950 text-amber-400 border-amber-500/30"
                  }`}>
                    <Layers className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <div className={`text-xs font-bold ${
                      isLight ? "text-slate-800 group-hover:text-amber-600" : "text-white group-hover:text-amber-300"
                    }`}>Pasangan Drag & Drop</div>
                    <div className={`text-[10px] ${isLight ? "text-slate-500" : "text-slate-400"}`}>Pencocokan 1 item ke drop zone target</div>
                  </div>
                </button>

                {onOpenBatchPairModal && (
                  <button
                    onClick={() => {
                      onOpenBatchPairModal();
                      setIsAddMenuOpen(false);
                    }}
                    className={`w-full p-2 rounded-lg text-left flex items-start gap-2.5 transition-colors group border cursor-pointer ${
                      isLight
                        ? "border-purple-200 bg-purple-50/70 hover:bg-purple-100/80"
                        : "border-purple-500/30 bg-purple-950/30 hover:bg-slate-800"
                    }`}
                  >
                    <div className={`p-1.5 rounded border group-hover:scale-105 transition-transform shrink-0 mt-0.5 ${
                      isLight
                        ? "bg-purple-100 text-purple-700 border-purple-300"
                        : "bg-purple-950 text-purple-300 border-purple-500/40"
                    }`}>
                      <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                    </div>
                    <div>
                      <div className={`text-xs font-bold flex items-center gap-1 ${
                        isLight ? "text-slate-800 group-hover:text-purple-700" : "text-white group-hover:text-purple-300"
                      }`}>
                        <span>Batch Pair Creator</span>
                        <span className={`text-[9px] font-extrabold px-1 py-0.2 rounded border ${
                          isLight
                            ? "bg-amber-100 text-amber-800 border-amber-300"
                            : "bg-amber-500/30 text-amber-300 border-amber-400/40"
                        }`}>BARU</span>
                      </div>
                      <div className={`text-[10px] ${isLight ? "text-slate-500" : "text-slate-400"}`}>Input banyak pasangan sekaligus via tabel</div>
                    </div>
                  </button>
                )}

                <button
                  onClick={() => {
                    onAddQuiz();
                    setIsAddMenuOpen(false);
                  }}
                  className={`w-full p-2 rounded-lg text-left flex items-start gap-2.5 transition-colors group cursor-pointer ${
                    isLight ? "hover:bg-slate-100" : "hover:bg-slate-800"
                  }`}
                >
                  <div className={`p-1.5 rounded border group-hover:scale-105 transition-transform shrink-0 mt-0.5 ${
                    isLight
                      ? "bg-indigo-50 text-indigo-600 border-indigo-200"
                      : "bg-indigo-950 text-indigo-400 border-indigo-500/30"
                  }`}>
                    <HelpCircle className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <div className={`text-xs font-bold ${
                      isLight ? "text-slate-800 group-hover:text-indigo-600" : "text-white group-hover:text-indigo-300"
                    }`}>Kuis Pilihan Ganda</div>
                    <div className={`text-[10px] ${isLight ? "text-slate-500" : "text-slate-400"}`}>Soal evaluasi dengan pembahasan jawaban</div>
                  </div>
                </button>

                {onOpenBatchQuizModal && (
                  <button
                    onClick={() => {
                      onOpenBatchQuizModal();
                      setIsAddMenuOpen(false);
                    }}
                    className={`w-full p-2 rounded-lg text-left flex items-start gap-2.5 transition-colors group border cursor-pointer ${
                      isLight
                        ? "border-purple-200 bg-purple-50/70 hover:bg-purple-100/80"
                        : "border-purple-500/30 bg-purple-950/30 hover:bg-slate-800"
                    }`}
                  >
                    <div className={`p-1.5 rounded border group-hover:scale-105 transition-transform shrink-0 mt-0.5 ${
                      isLight
                        ? "bg-purple-100 text-purple-700 border-purple-300"
                        : "bg-purple-950 text-purple-300 border-purple-500/40"
                    }`}>
                      <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                    </div>
                    <div>
                      <div className={`text-xs font-bold flex items-center gap-1 ${
                        isLight ? "text-slate-800 group-hover:text-purple-700" : "text-white group-hover:text-purple-300"
                      }`}>
                        <span>Batch Generator Kuis</span>
                        <span className={`text-[9px] font-extrabold px-1 py-0.2 rounded border ${
                          isLight
                            ? "bg-amber-100 text-amber-800 border-amber-300"
                            : "bg-amber-500/30 text-amber-300 border-amber-400/40"
                        }`}>PIPE</span>
                      </div>
                      <div className={`text-[10px] ${isLight ? "text-slate-500" : "text-slate-400"}`}>Generate banyak soal kuis sekaligus via teks</div>
                    </div>
                  </button>
                )}

                {onAddMemoryMatch && (
                  <button
                    onClick={() => {
                      onAddMemoryMatch();
                      setIsAddMenuOpen(false);
                    }}
                    className={`w-full p-2 rounded-lg text-left flex items-start gap-2.5 transition-colors group cursor-pointer ${
                      isLight ? "hover:bg-slate-100" : "hover:bg-slate-800"
                    }`}
                  >
                    <div className={`p-1.5 rounded border group-hover:scale-105 transition-transform shrink-0 mt-0.5 ${
                      isLight
                        ? "bg-emerald-50 text-emerald-600 border-emerald-200"
                        : "bg-emerald-950 text-emerald-400 border-emerald-500/30"
                    }`}>
                      <Gamepad2 className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <div className={`text-xs font-bold ${
                        isLight ? "text-slate-800 group-hover:text-emerald-600" : "text-white group-hover:text-emerald-300"
                      }`}>Game Memori Kartu</div>
                      <div className={`text-[10px] ${isLight ? "text-slate-500" : "text-slate-400"}`}>Permainan membalik kartu pencocokan</div>
                    </div>
                  </button>
                )}

                {onAddScoreboard && (
                  <button
                    onClick={() => {
                      onAddScoreboard();
                      setIsAddMenuOpen(false);
                    }}
                    className={`w-full p-2 rounded-lg text-left flex items-start gap-2.5 transition-colors group cursor-pointer ${
                      isLight ? "hover:bg-slate-100" : "hover:bg-slate-800"
                    }`}
                  >
                    <div className={`p-1.5 rounded border group-hover:scale-105 transition-transform shrink-0 mt-0.5 ${
                      isLight
                        ? "bg-purple-50 text-purple-600 border-purple-200"
                        : "bg-purple-950 text-purple-400 border-purple-500/30"
                    }`}>
                      <Trophy className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <div className={`text-xs font-bold ${
                        isLight ? "text-slate-800 group-hover:text-purple-600" : "text-white group-hover:text-purple-300"
                      }`}>Scoreboard / Summary</div>
                      <div className={`text-[10px] ${isLight ? "text-slate-500" : "text-slate-400"}`}>Halaman rekap hasil evaluasi & timer siswa</div>
                    </div>
                  </button>
                )}
              </div>

              {/* Category 4: Simulasi & Cabang Cerita */}
              <div className={`text-[10px] font-extrabold uppercase tracking-wider px-2 py-1 flex items-center gap-1.5 border-b mb-1 mt-2 ${
                isLight ? "text-purple-600 border-slate-200" : "text-indigo-400 border-slate-800"
              }`}>
                <GitFork className="w-3.5 h-3.5" />
                <span>4. Simulasi & Cabang Cerita</span>
              </div>

              <div className="space-y-1">
                {onAddBranchingDecision && (
                  <button
                    onClick={() => {
                      onAddBranchingDecision();
                      setIsAddMenuOpen(false);
                    }}
                    className={`w-full p-2 rounded-lg text-left flex items-start gap-2.5 transition-colors group border cursor-pointer ${
                      isLight
                        ? "border-indigo-200 bg-indigo-50/70 hover:bg-indigo-100/80"
                        : "border-indigo-500/40 bg-indigo-950/30 hover:bg-slate-800"
                    }`}
                  >
                    <div className={`p-1.5 rounded border group-hover:scale-105 transition-transform shrink-0 mt-0.5 ${
                      isLight
                        ? "bg-indigo-100 text-indigo-700 border-indigo-300"
                        : "bg-indigo-950 text-indigo-300 border-indigo-500/40"
                    }`}>
                      <GitFork className="w-3.5 h-3.5 text-indigo-600" />
                    </div>
                    <div>
                      <div className={`text-xs font-bold flex items-center gap-1 ${
                        isLight ? "text-slate-800 group-hover:text-indigo-700" : "text-white group-hover:text-indigo-300"
                      }`}>
                        <span>Simulasi Keputusan</span>
                        <span className={`text-[9px] font-extrabold px-1 py-0.2 rounded border ${
                          isLight
                            ? "bg-indigo-100 text-indigo-800 border-indigo-300"
                            : "bg-indigo-500/30 text-indigo-300 border-indigo-400/40"
                        }`}>CYOA</span>
                      </div>
                      <div className={`text-[10px] ${isLight ? "text-slate-500" : "text-slate-400"}`}>Kartu pilihan dengan skor variabel & konsekuensi</div>
                    </div>
                  </button>
                )}

                {onOpenBranchingFlowModal && (
                  <button
                    onClick={() => {
                      onOpenBranchingFlowModal();
                      setIsAddMenuOpen(false);
                    }}
                    className={`w-full p-2 rounded-lg text-left flex items-start gap-2.5 transition-colors group border cursor-pointer ${
                      isLight
                        ? "border-amber-200 bg-amber-50/70 hover:bg-amber-100/80"
                        : "border-amber-500/30 bg-amber-950/20 hover:bg-slate-800"
                    }`}
                  >
                    <div className={`p-1.5 rounded border group-hover:scale-105 transition-transform shrink-0 mt-0.5 ${
                      isLight
                        ? "bg-amber-100 text-amber-700 border-amber-300"
                        : "bg-amber-950 text-amber-300 border-amber-500/40"
                    }`}>
                      <Compass className="w-3.5 h-3.5 text-amber-600" />
                    </div>
                    <div>
                      <div className={`text-xs font-bold flex items-center gap-1 ${
                        isLight ? "text-slate-800 group-hover:text-amber-700" : "text-white group-hover:text-amber-300"
                      }`}>
                        <span>Peta Alur Cabang</span>
                        <span className={`text-[9px] font-extrabold px-1 py-0.2 rounded border ${
                          isLight
                            ? "bg-amber-100 text-amber-800 border-amber-300"
                            : "bg-amber-500/30 text-amber-300 border-amber-400/40"
                        }`}>FLOW</span>
                      </div>
                      <div className={`text-[10px] ${isLight ? "text-slate-500" : "text-slate-400"}`}>Peta visual cabang slide & kelola variabel skenario</div>
                    </div>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 3. Right Section: Consolidated Tools & Actions */}
      <div className="flex items-center gap-2 shrink-0">
        {/* Canvas & Editor Utilities Group */}
        <div className={`p-1 rounded-lg border flex items-center gap-1 ${
          isLight ? "bg-slate-100 border-slate-200" : "bg-slate-800/80 border-slate-700/80"
        }`}>
          {/* Undo / Redo */}
          <div className={`flex items-center pr-1 border-r gap-0.5 ${
            isLight ? "border-slate-200" : "border-slate-700/80"
          }`}>
            <button
              disabled={!canUndo}
              onClick={onUndo}
              className={`p-1.5 disabled:opacity-20 rounded transition-colors cursor-pointer ${
                isLight ? "text-slate-600 hover:text-slate-900 hover:bg-slate-200" : "text-slate-400 hover:text-white hover:bg-slate-700/50"
              }`}
              title="Undo (Ctrl+Z)"
            >
              <Undo2 className="w-3.5 h-3.5" />
            </button>
            <button
              disabled={!canRedo}
              onClick={onRedo}
              className={`p-1.5 disabled:opacity-20 rounded transition-colors cursor-pointer ${
                isLight ? "text-slate-600 hover:text-slate-900 hover:bg-slate-200" : "text-slate-400 hover:text-white hover:bg-slate-700/50"
              }`}
              title="Redo (Ctrl+Y)"
            >
              <Redo2 className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Zoom Controls */}
          {onZoomChange && (() => {
            const currZoomNum = typeof zoom === "number" ? zoom : 1;
            return (
              <div className={`hidden lg:flex items-center gap-0.5 px-1 border-r ${
                isLight ? "border-slate-200" : "border-slate-700/80"
              }`}>
                <button
                  onClick={() => {
                    if (zoom === "fit") onZoomChange(0.75);
                    else onZoomChange(Math.max(0.25, Math.round((currZoomNum - 0.25) * 100) / 100));
                  }}
                  className={`p-1 rounded transition-colors cursor-pointer ${
                    isLight ? "text-slate-600 hover:text-slate-900 hover:bg-slate-200" : "text-slate-400 hover:text-white hover:bg-slate-700/50"
                  }`}
                  title="Zoom Out (-)"
                >
                  <ZoomOut className="w-3.5 h-3.5" />
                </button>

                <select
                  value={zoom === "fit" ? "fit" : String(zoom)}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val === "fit") onZoomChange("fit");
                    else onZoomChange(parseFloat(val));
                  }}
                  className={`bg-transparent text-[11px] font-bold px-1 py-0.5 rounded cursor-pointer focus:outline-none ${
                    isLight ? "text-slate-700 hover:text-indigo-600" : "text-slate-200 hover:text-indigo-300"
                  }`}
                  title="Zoom Canvas"
                >
                  <option value="fit" className={isLight ? "bg-white text-slate-800" : "bg-slate-900 text-slate-200"}>Fit Auto</option>
                  <option value="0.5" className={isLight ? "bg-white text-slate-800" : "bg-slate-900 text-slate-200"}>50%</option>
                  <option value="0.75" className={isLight ? "bg-white text-slate-800" : "bg-slate-900 text-slate-200"}>75%</option>
                  <option value="1" className={isLight ? "bg-white text-slate-800" : "bg-slate-900 text-slate-200"}>100%</option>
                  <option value="1.25" className={isLight ? "bg-white text-slate-800" : "bg-slate-900 text-slate-200"}>125%</option>
                  <option value="1.5" className={isLight ? "bg-white text-slate-800" : "bg-slate-900 text-slate-200"}>150%</option>
                </select>

                <button
                  onClick={() => {
                    if (zoom === "fit") onZoomChange(1.25);
                    else onZoomChange(Math.min(3.0, Math.round((currZoomNum + 0.25) * 100) / 100));
                  }}
                  className={`p-1 rounded transition-colors cursor-pointer ${
                    isLight ? "text-slate-600 hover:text-slate-900 hover:bg-slate-200" : "text-slate-400 hover:text-white hover:bg-slate-700/50"
                  }`}
                  title="Zoom In (+)"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })()}

          {/* Grid Toggle */}
          {mode === "edit" && onToggleGrid && (
            <button
              onClick={onToggleGrid}
              className={`p-1.5 rounded transition-colors cursor-pointer ${
                showGrid
                  ? "bg-indigo-600/30 text-indigo-300"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-700/50"
              }`}
              title="Toggle Grid Canvas"
            >
              <Grid className="w-3.5 h-3.5" />
            </button>
          )}

          {/* X-Ray Toggle */}
          {mode === "edit" && onToggleXRay && (
            <button
              onClick={onToggleXRay}
              className={`p-1.5 rounded transition-colors cursor-pointer ${
                isXRayActive
                  ? "bg-cyan-500/20 text-cyan-300 font-bold"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-700/50"
              }`}
              title="Mode X-Ray: Redupkan Background & Tampilkan Border Neon"
            >
              <Scan className={`w-3.5 h-3.5 ${isXRayActive ? "text-cyan-400 animate-pulse" : ""}`} />
            </button>
          )}

          {/* SFX Mute Toggle */}
          {onToggleSfxMute && (
            <button
              onClick={onToggleSfxMute}
              className={`p-1.5 rounded transition-colors cursor-pointer ${
                isSfxMuted
                  ? "text-red-400 hover:bg-red-950/30"
                  : "text-emerald-400 hover:bg-slate-700/50"
              }`}
              title={isSfxMuted ? "SFX Suara Mati" : "SFX Suara Aktif"}
            >
              {isSfxMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
            </button>
          )}
        </div>

        {/* Design & Validation Group */}
        <div className="flex items-center gap-1.5">
          {/* UI Theme Light/Dark Mode Toggle Button */}
          {onToggleUiTheme && (
            <button
              onClick={onToggleUiTheme}
              className={`p-2 rounded-lg border transition-all cursor-pointer flex items-center justify-center ${
                isLight
                  ? "bg-amber-100/90 border-amber-300 text-amber-800 hover:bg-amber-200 shadow-xs"
                  : "bg-slate-800/80 hover:bg-slate-700/80 border-slate-700/80 text-amber-400"
              }`}
              title={isLight ? "Switch ke Dark Mode" : "Switch ke Light Mode (Warna Soft)"}
            >
              {isLight ? (
                <Sun className="w-4 h-4 text-amber-600 fill-amber-400 animate-in spin-in-90 duration-200" />
              ) : (
                <Moon className="w-4 h-4 text-indigo-300 animate-in spin-in-90 duration-200" />
              )}
            </button>
          )}

          {/* Branching Flow Map Modal Button */}
          {mode === "edit" && onOpenBranchingFlowModal && (
            <button
              onClick={onOpenBranchingFlowModal}
              className={`px-2.5 py-1.5 rounded-lg border font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer shadow-xs ${
                isLight
                  ? "border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-800"
                  : "border-amber-500/40 bg-amber-950/40 hover:bg-amber-900/50 text-amber-300"
              }`}
              title="Kelola Peta Alur Cabang Cerita & Variabel Skenario"
            >
              <GitFork className={`w-3.5 h-3.5 ${isLight ? "text-amber-600" : "text-amber-400"}`} />
              <span className="hidden lg:inline text-[11px]">Peta Cabang</span>
            </button>
          )}

          {/* Theme Modal Button */}
          <button
            onClick={onOpenThemeModal}
            className={`p-2 rounded-lg border transition-colors cursor-pointer ${
              isLight
                ? "bg-purple-50 hover:bg-purple-100 border-purple-200 text-purple-700"
                : "text-slate-300 hover:text-white bg-slate-800/80 hover:bg-slate-700/80 border-slate-700/80"
            }`}
            title="Atur Warna & Tema Kuis"
          >
            <Palette className="w-4 h-4 text-purple-500" />
          </button>

          {/* Validation Status Button */}
          <button
            onClick={onToggleValidation}
            className={`px-2.5 py-1.5 text-xs font-semibold rounded-lg border flex items-center gap-1.5 transition-colors cursor-pointer ${
              issueCount > 0
                ? isLight
                  ? "bg-amber-100 border-amber-300 text-amber-800 hover:bg-amber-200"
                  : "bg-amber-950/40 border-amber-600/60 text-amber-300 hover:bg-amber-900/40"
                : isLight
                ? "bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200"
                : "bg-slate-800/80 border-slate-700/80 text-slate-300 hover:bg-slate-700/80"
            }`}
            title="Panel Diagnostik & Validasi"
          >
            <AlertTriangle className={`w-3.5 h-3.5 ${issueCount > 0 ? (isLight ? "text-amber-600" : "text-amber-400") : "text-slate-400"}`} />
            <span className="hidden xl:inline">Validasi</span>
            {issueCount > 0 && (
              <span className="bg-amber-500 text-slate-950 font-extrabold text-[10px] px-1.5 py-0.2 rounded-full">
                {issueCount}
              </span>
            )}
          </button>
        </div>

        {/* Demo Project Button */}
        {onLoadDemoProject && (
          <button
            onClick={onLoadDemoProject}
            className={`hidden xl:flex px-2.5 py-1.5 font-bold text-xs rounded-lg items-center gap-1.5 transition-all cursor-pointer border ${
              isLight
                ? "bg-amber-50 hover:bg-amber-100 text-amber-800 border-amber-300"
                : "bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border-amber-500/40"
            }`}
            title="Muat Proyek Demo Tata Surya"
          >
            <RotateCcw className={`w-3.5 h-3.5 ${isLight ? "text-amber-600" : "text-amber-400"}`} />
            <span>Demo</span>
          </button>
        )}

        {/* Export HTML Primary Button */}
        <button
          onClick={onExportHtml}
          className="px-3 py-1.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs rounded-lg shadow-sm flex items-center gap-1.5 transition-all cursor-pointer"
          title="Ekspor File Standalone HTML"
        >
          <FileCode className="w-4 h-4" />
          <span className="hidden sm:inline">Export HTML</span>
        </button>

        {/* Secondary Actions Dropdown */}
        <div className="relative" ref={moreMenuRef}>
          <button
            onClick={() => setIsMoreMenuOpen(!isMoreMenuOpen)}
            className={`p-2 rounded-lg border transition-colors cursor-pointer ${
              isLight
                ? "bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200"
                : "text-slate-300 hover:text-white bg-slate-800/80 hover:bg-slate-700/80 border-slate-700/80"
            }`}
            title="Menu Tambahan (Proyek & Spec)"
          >
            <Settings2 className="w-4 h-4" />
          </button>

          {isMoreMenuOpen && (
            <div className={`absolute right-0 top-full mt-2 w-56 rounded-xl shadow-2xl p-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150 space-y-1 border ${
              isLight
                ? "bg-white border-slate-200 text-slate-800 shadow-slate-300/60"
                : "bg-slate-900 border-slate-700/80 text-slate-100 shadow-2xl"
            }`}>
              <button
                onClick={() => {
                  onExportJson();
                  setIsMoreMenuOpen(false);
                }}
                className={`w-full px-3 py-2 rounded-lg text-left text-xs font-semibold flex items-center gap-2.5 transition-colors cursor-pointer ${
                  isLight ? "hover:bg-slate-100 text-slate-800" : "hover:bg-slate-800 text-slate-200"
                }`}
              >
                <Download className="w-4 h-4 text-indigo-500" /> Simpan Proyek (JSON)
              </button>

              <label className={`w-full px-3 py-2 rounded-lg text-left text-xs font-semibold flex items-center gap-2.5 transition-colors cursor-pointer ${
                isLight ? "hover:bg-slate-100 text-slate-800" : "hover:bg-slate-800 text-slate-200"
              }`}>
                <Upload className="w-4 h-4 text-emerald-500" /> Buka Proyek (JSON)
                <input
                  type="file"
                  accept=".json"
                  onChange={(e) => {
                    onImportJson(e);
                    setIsMoreMenuOpen(false);
                  }}
                  className="hidden"
                />
              </label>

              {onLoadDemoProject && (
                <button
                  onClick={() => {
                    onLoadDemoProject();
                    setIsMoreMenuOpen(false);
                  }}
                  className={`w-full px-3 py-2 rounded-lg text-left text-xs font-semibold flex items-center gap-2.5 transition-colors border-t mt-1 pt-2 cursor-pointer ${
                    isLight
                      ? "hover:bg-amber-50 text-amber-900 border-slate-100"
                      : "hover:bg-amber-950/40 text-amber-300 border-slate-800"
                  }`}
                >
                  <RotateCcw className="w-4 h-4 text-amber-500" /> Muat Sampel Demo Tata Surya
                </button>
              )}

              <button
                onClick={() => {
                  onOpenTechStackGuide();
                  setIsMoreMenuOpen(false);
                }}
                className={`w-full px-3 py-2 rounded-lg text-left text-xs font-semibold flex items-center gap-2.5 transition-colors border-t mt-1 pt-2 cursor-pointer ${
                  isLight
                    ? "hover:bg-slate-100 text-slate-800 border-slate-100"
                    : "hover:bg-slate-800 text-slate-200 border-slate-800"
                }`}
              >
                <Code2 className="w-4 h-4 text-sky-500" /> Tech Spec & Arsitektur
              </button>

              {onOpenAiAssistant && (
                <button
                  onClick={() => {
                    onOpenAiAssistant();
                    setIsMoreMenuOpen(false);
                  }}
                  className={`w-full px-3 py-2 rounded-lg text-left text-xs font-semibold flex items-center gap-2.5 transition-colors cursor-pointer ${
                    isLight
                      ? "hover:bg-purple-50 text-purple-900"
                      : "hover:bg-purple-950/40 text-purple-300"
                  }`}
                >
                  <Sparkles className="w-4 h-4 text-purple-500" /> AI Assistant (Optional)
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
};


