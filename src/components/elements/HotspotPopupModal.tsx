import React, { useState, useEffect } from "react";
import { Info, X, Volume2, VolumeX, Sparkles } from "lucide-react";

interface HotspotPopupModalProps {
  activePopup: { title: string; content: string } | null;
  onClose: () => void;
  onSpeakText?: (text: string) => void;
}

export const HotspotPopupModal: React.FC<HotspotPopupModalProps> = ({
  activePopup,
  onClose,
  onSpeakText,
}) => {
  const [isSpeaking, setIsSpeaking] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if ("speechSynthesis" in window) window.speechSynthesis.cancel();
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    };
  }, [onClose]);

  if (!activePopup) return null;

  const handleSpeak = () => {
    if (isSpeaking) {
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    const textToRead = `${activePopup.title}. ${activePopup.content}`;
    if (onSpeakText) {
      onSpeakText(textToRead);
      setIsSpeaking(true);
    } else if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(textToRead);
      utterance.lang = "id-ID";
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utterance);
      setIsSpeaking(true);
    }
  };

  const handleCloseModal = () => {
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    setIsSpeaking(false);
    onClose();
  };

  return (
    <div
      onClick={handleCloseModal}
      className="absolute inset-0 bg-slate-950/85 backdrop-blur-md z-50 flex items-center justify-center p-6 animate-in fade-in zoom-in-95 duration-200 select-text"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-slate-900 border border-indigo-500/50 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4 text-left relative divide-y divide-slate-800/60"
      >
        {/* Header */}
        <div className="flex items-start justify-between pb-3">
          <div className="flex items-center gap-2.5 text-indigo-300 font-bold text-lg pr-8">
            <div className="p-2 bg-indigo-950/80 border border-indigo-500/40 rounded-xl">
              <Info className="w-5 h-5 text-sky-400" />
            </div>
            <div>
              <span className="text-[10px] font-mono text-sky-400 uppercase tracking-widest block font-bold">
                Hotspot Informasi
              </span>
              <h3 className="text-base font-extrabold text-white">{activePopup.title}</h3>
            </div>
          </div>

          <button
            onClick={handleCloseModal}
            className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-lg transition-colors cursor-pointer"
            title="Tutup (Esc)"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Body */}
        <div className="pt-3 space-y-3">
          <div className="text-xs md:text-sm text-slate-200 leading-relaxed font-medium bg-slate-950/80 p-4 rounded-xl border border-slate-800/80 whitespace-pre-wrap">
            {activePopup.content}
          </div>

          {/* Action Row */}
          <div className="flex items-center justify-between pt-2">
            <button
              onClick={handleSpeak}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
                isSpeaking
                  ? "bg-amber-600 text-white animate-pulse"
                  : "bg-indigo-950 hover:bg-indigo-900 text-indigo-300 border border-indigo-500/30"
              }`}
            >
              {isSpeaking ? (
                <>
                  <VolumeX className="w-3.5 h-3.5" /> Hentikan Audio
                </>
              ) : (
                <>
                  <Volume2 className="w-3.5 h-3.5 text-indigo-400" /> Dengarkan Voice AI <Sparkles className="w-3 h-3 text-amber-400" />
                </>
              )}
            </button>

            <button
              onClick={handleCloseModal}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl transition-all shadow-md hover:shadow-indigo-500/25 cursor-pointer"
            >
              Tutup Pop-up
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
