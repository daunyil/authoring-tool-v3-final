import React, { useState, useEffect, useRef } from "react";
import { Slide } from "../types";
import {
  Plus,
  ChevronUp,
  ChevronDown,
  Trash2,
  Image as ImageIcon,
  Copy,
  Sparkles,
  Upload,
  Palette,
  MousePointerClick,
  Move,
  Gamepad2,
  HelpCircle,
  Trophy,
  X,
} from "lucide-react";
import { slidePresets } from "../utils/slideTemplates";

const SlideThumbnailImage: React.FC<{ src?: string; title: string; index: number }> = ({
  src,
  title,
  index,
}) => {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  if (!src || src.trim() === "" || hasError) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 p-2 text-center select-none">
        <ImageIcon className="w-6 h-6 text-indigo-400/80 mb-1" />
        <span className="text-[10px] text-slate-300 font-bold line-clamp-1 px-1">
          {title || `Slide ${index + 1}`}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={title}
      className="w-full h-full object-cover"
      onError={() => setHasError(true)}
    />
  );
};

interface SlideThumbnailsProps {
  slides: Slide[];
  activeSlideId: string;
  uiTheme?: "dark" | "light";
  onSelectSlide: (slideId: string) => void;
  onAddSlide: (imageSrc: string, title?: string) => void;
  onAddFullSlide?: (slide: Slide) => void;
  onDuplicateSlide?: (slideId: string) => void;
  onReorderSlide: (slideId: string, direction: "up" | "down") => void;
  onDeleteSlide: (slideId: string) => void;
  onCloseMobile?: () => void;
}

export const SlideThumbnails: React.FC<SlideThumbnailsProps> = ({
  slides,
  activeSlideId,
  uiTheme = "dark",
  onSelectSlide,
  onAddSlide,
  onAddFullSlide,
  onDuplicateSlide,
  onReorderSlide,
  onDeleteSlide,
  onCloseMobile,
}) => {
  const isLight = uiTheme === "light";
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    (Array.from(files) as File[]).forEach((file: File) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        const result = event.target?.result as string;
        if (result) {
          onAddSlide(result, file.name.replace(/\.[^/.]+$/, ""));
        }
      };
      reader.readAsDataURL(file);
    });
    setIsAddModalOpen(false);
  };

  const handleSelectPreset = (presetId: string) => {
    const preset = slidePresets.find((p) => p.id === presetId);
    if (!preset) return;
    const newSlide = preset.createSlide(slides.length + 1);
    if (onAddFullSlide) {
      onAddFullSlide(newSlide);
    } else {
      onAddSlide(newSlide.background.src, newSlide.title);
    }
    setIsAddModalOpen(false);
  };

  const renderPresetIcon = (iconName: string) => {
    switch (iconName) {
      case "MousePointerClick":
        return <MousePointerClick className="w-5 h-5 text-indigo-400" />;
      case "Move":
        return <Move className="w-5 h-5 text-sky-400" />;
      case "Gamepad2":
        return <Gamepad2 className="w-5 h-5 text-emerald-400" />;
      case "HelpCircle":
        return <HelpCircle className="w-5 h-5 text-amber-400" />;
      case "Trophy":
        return <Trophy className="w-5 h-5 text-rose-400" />;
      default:
        return <Palette className="w-5 h-5 text-purple-400" />;
    }
  };

  return (
    <div className={`w-64 flex flex-col h-full select-none relative max-w-full transition-colors duration-200 ${
      isLight ? "bg-slate-50/95 border-r border-slate-200/90 text-slate-800" : "bg-slate-900 border-r border-slate-800 text-slate-100"
    }`}>
      {/* Header */}
      <div className={`p-3.5 border-b flex items-center justify-between shrink-0 ${
        isLight ? "border-slate-200" : "border-slate-800"
      }`}>
        <div className="flex items-center gap-2">
          <ImageIcon className="w-4 h-4 text-indigo-500" />
          <h2 className={`text-sm font-bold ${isLight ? "text-slate-800" : "text-slate-200"}`}>Slide ({slides.length})</h2>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="bg-indigo-600 hover:bg-indigo-500 text-white px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 shadow-md shadow-indigo-900/40 hover:scale-102"
            title="Tambah Slide Baru"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah</span>
          </button>
          {onCloseMobile && (
            <button
              onClick={onCloseMobile}
              className="md:hidden p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
              title="Tutup Menu Slide"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Slide Thumbnails List */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3 scrollbar-thin">
        {slides.map((slide, index) => {
          const isActive = slide.id === activeSlideId;

          return (
            <div
              key={slide.id}
              onClick={() => {
                onSelectSlide(slide.id);
                if (onCloseMobile) onCloseMobile();
              }}
              className={`group relative rounded-xl border-2 p-2 cursor-pointer transition-all ${
                isActive
                  ? "border-indigo-500 bg-indigo-900/30 shadow-lg shadow-indigo-950/40 ring-1 ring-indigo-500"
                  : "border-slate-800 bg-slate-900/80 hover:border-slate-700 hover:bg-slate-850"
              }`}
            >
              {/* Slide Number Badge */}
              <div className="absolute top-3 left-3 bg-slate-900 text-indigo-300 font-bold text-xs px-2 py-0.5 rounded-md border border-slate-700/80 z-10 backdrop-blur-sm">
                #{index + 1}
              </div>

              {/* Thumbnail Image */}
              <div className="aspect-video w-full rounded-lg overflow-hidden bg-slate-900 border border-slate-700/70 mb-2 relative">
                <SlideThumbnailImage
                  src={slide.background?.src}
                  title={slide.title}
                  index={index}
                />
              </div>

              {/* Slide Title & Actions */}
              <div className="flex items-center justify-between gap-1 px-0.5">
                <span className="text-xs font-semibold text-slate-300 truncate max-w-[100px]">
                  {slide.title}
                </span>

                {/* Reorder, Duplicate & Delete Controls */}
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    disabled={index === 0}
                    onClick={(e) => {
                      e.stopPropagation();
                      onReorderSlide(slide.id, "up");
                    }}
                    className="p-1 text-slate-400 hover:text-indigo-400 disabled:opacity-30 disabled:hover:text-slate-400"
                    title="Naikkan Slide"
                  >
                    <ChevronUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    disabled={index === slides.length - 1}
                    onClick={(e) => {
                      e.stopPropagation();
                      onReorderSlide(slide.id, "down");
                    }}
                    className="p-1 text-slate-400 hover:text-indigo-400 disabled:opacity-30 disabled:hover:text-slate-400"
                    title="Turunkan Slide"
                  >
                    <ChevronDown className="w-3.5 h-3.5" />
                  </button>
                  {onDuplicateSlide && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDuplicateSlide(slide.id);
                      }}
                      className="p-1 text-slate-400 hover:text-emerald-400"
                      title="Duplikat Slide"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                  )}
                  {slides.length > 1 && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteSlide(slide.id);
                      }}
                      className="p-1 text-slate-400 hover:text-red-400"
                      title="Hapus Slide"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}

        {/* Big Add Slide Button at bottom of list */}
        <button
          onClick={() => setIsAddModalOpen(true)}
          className="w-full py-3.5 border-2 border-dashed border-slate-700/80 hover:border-indigo-400 bg-slate-900/60 hover:bg-indigo-900/20 text-slate-300 hover:text-indigo-200 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all group"
        >
          <Plus className="w-4 h-4 text-indigo-400 group-hover:scale-110 transition-transform" />
          <span>Tambah Slide Baru</span>
        </button>
      </div>

      {/* Footer Info */}
      <div className="p-3 border-t border-slate-800 text-[11px] text-slate-400 text-center font-medium">
        Klik + Tambah Slide untuk unggah hasil Canva atau buat template baru.
      </div>

      {/* Add Slide Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-2xl max-h-[85vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
            {/* Modal Header */}
            <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-850">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-indigo-400" />
                <h3 className="text-base font-bold text-white">Tambah Slide Baru</h3>
              </div>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="p-1 text-slate-400 hover:text-white rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-5 overflow-y-auto space-y-6 flex-1">
              {/* Option 1: Upload Canva Image */}
              <div>
                <label className="text-xs font-bold text-indigo-400 uppercase tracking-wider block mb-2">
                  1. Unggah Gambar Canva (PNG / JPG)
                </label>
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-indigo-500/50 hover:border-indigo-400 bg-indigo-950/20 hover:bg-indigo-950/40 p-5 rounded-xl text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-2 group"
                >
                  <Upload className="w-8 h-8 text-indigo-400 group-hover:scale-110 transition-transform" />
                  <p className="text-xs font-semibold text-slate-200">
                    Klik di sini untuk memilih file ekspor gambar dari Canva
                  </p>
                  <span className="text-[11px] text-slate-400">
                    Mendukung format PNG, JPG, WebP (bisa pilih banyak file)
                  </span>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </div>
              </div>

              {/* Option 2: Blank Canvas Color Presets */}
              <div>
                <label className="text-xs font-bold text-indigo-400 uppercase tracking-wider block mb-2">
                  2. Slide Polosan / Canvas Warna
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {slidePresets
                    .filter((p) => p.category === "blank")
                    .map((preset) => (
                      <button
                        key={preset.id}
                        onClick={() => handleSelectPreset(preset.id)}
                        className="p-3 bg-slate-950 border border-slate-800 hover:border-indigo-500 hover:bg-indigo-950/30 rounded-xl text-left transition-all flex flex-col items-start gap-1.5 group"
                      >
                        <div className="p-2 rounded-lg bg-slate-900 border border-slate-800 group-hover:border-indigo-500">
                          {renderPresetIcon(preset.iconName)}
                        </div>
                        <div>
                          <p className="text-xs font-bold text-slate-200 group-hover:text-indigo-300">
                            {preset.name}
                          </p>
                          <p className="text-[10px] text-slate-400 line-clamp-2 mt-0.5">
                            {preset.description}
                          </p>
                        </div>
                      </button>
                    ))}
                </div>
              </div>

              {/* Option 3: Interactive Template Presets */}
              <div>
                <label className="text-xs font-bold text-indigo-400 uppercase tracking-wider block mb-2">
                  3. Template Slide Interaktif Siap Pakai
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {slidePresets
                    .filter((p) => p.category === "template")
                    .map((preset) => (
                      <button
                        key={preset.id}
                        onClick={() => handleSelectPreset(preset.id)}
                        className="p-3.5 bg-slate-950 border border-slate-800 hover:border-indigo-500 hover:bg-indigo-950/40 rounded-xl text-left transition-all flex items-start gap-3 group"
                      >
                        <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 group-hover:border-indigo-500 shrink-0 mt-0.5">
                          {renderPresetIcon(preset.iconName)}
                        </div>
                        <div>
                          <p className="text-xs font-bold text-slate-100 group-hover:text-indigo-300">
                            {preset.name}
                          </p>
                          <p className="text-[11px] text-slate-400 mt-0.5">
                            {preset.description}
                          </p>
                        </div>
                      </button>
                    ))}
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-3.5 border-t border-slate-800 bg-slate-950/50 text-right">
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs rounded-xl transition-colors"
              >
                Batal
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
