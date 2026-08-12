import React, { useState } from "react";
import { Slide } from "../types";
import { Sparkles, Scan, Globe, Volume2, Loader2, CheckCircle2, X } from "lucide-react";

interface AiAssistantModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeSlide: Slide;
  onApplyAnalysisToSlide: (analysisData: any) => void;
  onAddSearchQuizToSlide: (quizData: any) => void;
  onSpeakText: (text: string) => void;
}

export const AiAssistantModal: React.FC<AiAssistantModalProps> = ({
  isOpen,
  onClose,
  activeSlide,
  onApplyAnalysisToSlide,
  onAddSearchQuizToSlide,
  onSpeakText,
}) => {
  const [activeTab, setActiveTab] = useState<"vision" | "search" | "tts">("vision");

  // Loading states
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Vision Analysis Result
  const [visionResult, setVisionResult] = useState<any | null>(null);

  // Search Quiz
  const [searchTopic, setSearchTopic] = useState("Sistem Tata Surya");
  const [searchQuizResult, setSearchQuizResult] = useState<any | null>(null);
  const [searchSources, setSearchSources] = useState<any[]>([]);

  // TTS Text
  const [ttsText, setTtsText] = useState("Selamat datang di media pembelajaran interaktif!");

  if (!isOpen) return null;

  // 1. Analyze Slide Image with gemini-3.1-pro-preview
  const handleAnalyzeSlide = async () => {
    setIsLoading(true);
    setErrorMessage(null);
    setVisionResult(null);

    try {
      const response = await fetch("/api/ai/analyze-slide", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64: activeSlide.background.src,
          slideTitle: activeSlide.title,
        }),
      });

      const data = await response.json();
      if (!data.success) {
        throw new Error(data.error || "Gagal melakukan analisis gambar slide.");
      }

      setVisionResult(data.analysis);
    } catch (err: any) {
      setErrorMessage(err.message || "Gagal menghubungi server AI.");
    } finally {
      setIsLoading(false);
    }
  };

  // 2. Generate Search Grounded Quiz with gemini-3.5-flash
  const handleGenerateSearchQuiz = async () => {
    if (!searchTopic.trim()) return;
    setIsLoading(true);
    setErrorMessage(null);
    setSearchQuizResult(null);

    try {
      const response = await fetch("/api/ai/search-quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: searchTopic }),
      });

      const data = await response.json();
      if (!data.success) {
        throw new Error(data.error || "Gagal membuat kuis berbasis pencarian web.");
      }

      setSearchQuizResult(data.quiz);
      setSearchSources(data.sources || []);
    } catch (err: any) {
      setErrorMessage(err.message || "Gagal menghubungi server AI.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="p-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-purple-400" />
            <h3 className="font-bold text-base text-white">Asisten Kurikulum AI Gemini</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Feature Tabs */}
        <div className="p-2 bg-slate-950/50 border-b border-slate-800 flex gap-2">
          <button
            onClick={() => setActiveTab("vision")}
            className={`flex-1 py-2 text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 transition-all ${
              activeTab === "vision"
                ? "bg-purple-600 text-white shadow-md"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Scan className="w-3.5 h-3.5" /> Analisis Slide Gambar
          </button>

          <button
            onClick={() => setActiveTab("search")}
            className={`flex-1 py-2 text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 transition-all ${
              activeTab === "search"
                ? "bg-indigo-600 text-white shadow-md"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Globe className="w-3.5 h-3.5" /> Kuis Pencarian Web
          </button>

          <button
            onClick={() => setActiveTab("tts")}
            className={`flex-1 py-2 text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 transition-all ${
              activeTab === "tts"
                ? "bg-sky-600 text-white shadow-md"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Volume2 className="w-3.5 h-3.5" /> Audio Narasi (TTS)
          </button>
        </div>

        {/* Tab Content */}
        <div className="p-6 flex-1 overflow-y-auto space-y-4">
          {errorMessage && (
            <div className="p-3.5 bg-red-950/60 border border-red-800 rounded-xl text-red-200 text-xs font-medium">
              ⚠️ {errorMessage}
            </div>
          )}

          {/* TAB 1: VISION SLIDE ANALYSIS */}
          {activeTab === "vision" && (
            <div className="space-y-4">
              <div className="p-3.5 bg-slate-950 rounded-xl border border-slate-800 text-xs text-slate-300 leading-relaxed flex items-start gap-3">
                <Scan className="w-5 h-5 text-purple-400 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-white block">Analisis Gambar Multimodal (gemini-3.1-pro-preview)</span>
                  Model AI akan memindai latar belakang slide Canva saat ini (<strong>{activeSlide.title}</strong>), lalu secara otomatis mendeteksi area hotspot, elemen game matching, dan kuis pilihan ganda yang cocok!
                </div>
              </div>

              <div className="aspect-video w-full rounded-xl overflow-hidden border border-slate-800 bg-slate-950 relative">
                {activeSlide.background?.src ? (
                  <img
                    src={activeSlide.background.src}
                    alt="Slide background"
                    className="w-full h-full object-contain"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none';
                    }}
                  />
                ) : null}
              </div>

              <button
                disabled={isLoading}
                onClick={handleAnalyzeSlide}
                className="w-full py-3 bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white font-bold text-sm rounded-xl shadow-lg flex items-center justify-center gap-2 transition-all"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" /> Menganalisis Gambar Slide...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" /> Pindai & Rekomendasikan Interaksi
                  </>
                )}
              </button>

              {/* Result Preview */}
              {visionResult && (
                <div className="p-4 bg-slate-950 rounded-xl border border-purple-900/60 space-y-3 animate-in fade-in">
                  <div className="font-bold text-sm text-purple-300">💡 Hasil Rekomendasi AI:</div>
                  <p className="text-xs text-slate-300">{visionResult.summary}</p>

                  <div className="text-xs space-y-1 font-mono text-slate-400">
                    <div>• Hotspots Ditemukan: {visionResult.hotspots?.length || 0}</div>
                    <div>• Elemen Drag Match: {visionResult.dragItems?.length || 0}</div>
                    <div>• Kuis Terdeteksi: {visionResult.quiz ? "1 Soal" : "Tidak ada"}</div>
                  </div>

                  <button
                    onClick={() => {
                      onApplyAnalysisToSlide(visionResult);
                      onClose();
                    }}
                    className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-lg flex items-center justify-center gap-1.5 shadow"
                  >
                    <CheckCircle2 className="w-4 h-4" /> Terapkan ke Slide Ini
                  </button>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: SEARCH GROUNDED QUIZ */}
          {activeTab === "search" && (
            <div className="space-y-4">
              <div className="p-3.5 bg-slate-950 rounded-xl border border-slate-800 text-xs text-slate-300 leading-relaxed flex items-start gap-3">
                <Globe className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-white block">Google Search Grounding (gemini-3.5-flash)</span>
                  Buat soal kuis edukatif faktual berdasarkan informasi Google Search secara otomatis.
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">
                  Topik Pembelajaran
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={searchTopic}
                    onChange={(e) => setSearchTopic(e.target.value)}
                    placeholder="Contoh: Fotosintesis, Kerajaan Majapahit, Rumus Fisika..."
                    className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white"
                  />
                  <button
                    disabled={isLoading}
                    onClick={handleGenerateSearchQuiz}
                    className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 shrink-0"
                  >
                    {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Buat Kuis"}
                  </button>
                </div>
              </div>

              {searchQuizResult && (
                <div className="p-4 bg-slate-950 rounded-xl border border-indigo-900/60 space-y-3">
                  <div className="font-bold text-sm text-indigo-200">
                    ❓ {searchQuizResult.question}
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    {searchQuizResult.options?.map((opt: string, i: number) => (
                      <div
                        key={i}
                        className={`p-2.5 rounded-lg border font-medium ${
                          i === searchQuizResult.correctIndex
                            ? "bg-emerald-950/60 border-emerald-500 text-emerald-200"
                            : "bg-slate-900 border-slate-800 text-slate-300"
                        }`}
                      >
                        {opt} {i === searchQuizResult.correctIndex && "✓ (Jawaban Benar)"}
                      </div>
                    ))}
                  </div>

                  {searchSources.length > 0 && (
                    <div className="text-[11px] text-slate-400 space-y-1 border-t border-slate-800 pt-2">
                      <span className="font-semibold text-slate-300">Sumber Referensi Pencarian:</span>
                      {searchSources.map((s, idx) => (
                        <div key={idx} className="truncate">
                          🔗 <a href={s.uri} target="_blank" rel="noreferrer" className="hover:underline text-indigo-400">{s.title}</a>
                        </div>
                      ))}
                    </div>
                  )}

                  <button
                    onClick={() => {
                      onAddSearchQuizToSlide(searchQuizResult);
                      onClose();
                    }}
                    className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-lg flex items-center justify-center gap-1.5"
                  >
                    <CheckCircle2 className="w-4 h-4" /> Tambahkan Kuis Ini ke Slide
                  </button>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: TEXT TO SPEECH NARRATOR */}
          {activeTab === "tts" && (
            <div className="space-y-4">
              <div className="p-3.5 bg-slate-950 rounded-xl border border-slate-800 text-xs text-slate-300 leading-relaxed flex items-start gap-3">
                <Volume2 className="w-5 h-5 text-sky-400 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-white block">Text-to-Speech AI (gemini-3.1-flash-tts-preview)</span>
                  Hasilkan audio narasi yang ramah dan jelas untuk mendengarkan petunjuk slide atau soal kuis.
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">
                  Teks yang Ingin Dibacakan
                </label>
                <textarea
                  rows={4}
                  value={ttsText}
                  onChange={(e) => setTtsText(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-xs text-white"
                />
              </div>

              <button
                onClick={() => onSpeakText(ttsText)}
                className="w-full py-3 bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs rounded-xl shadow flex items-center justify-center gap-2"
              >
                <Volume2 className="w-4 h-4" /> Putar Audio Narasi AI
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
