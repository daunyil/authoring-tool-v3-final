import React, { useState } from "react";
import { QuizOption } from "../../types";
import {
  X,
  Sparkles,
  HelpCircle,
  CheckCircle2,
  AlertCircle,
  FileText,
  Copy,
  Layers,
  Presentation,
  ListPlus,
  Trash2,
} from "lucide-react";

export interface ParsedQuizItem {
  question: string;
  options: QuizOption[];
  explanation?: string;
  isValid: boolean;
  warning?: string;
}

interface BatchQuizCreatorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddBatchQuizzes: (
    quizzes: ParsedQuizItem[],
    mode: "singleSlide" | "newSlides"
  ) => void;
  existingElementsCount: number;
}

const DEMO_PRESETS = {
  science: `Siapakah penemu bola lampu pijar? = Albert Einstein, *Thomas Edison, Nikola Tesla, Alexander Graham Bell | Thomas Edison mematenkan bola lampu pijar yang praktis pada tahun 1879.
Planet terbesar di Tata Surya adalah = Mars, Venus, *Jupiter, Saturnus | Jupiter adalah planet gas raksasa terbesar di tata surya kita.
Organ utama sistem pernapasan manusia adalah = Hati, *Paru-Paru, Ginjal, Jantung | Paru-paru mengambil oksigen dan mengeluarkan karbon dioksida.`,
  math: `Berapakah hasil dari 15 x 6? = 80, *90, 85, 95 | 15 dikali 6 sama dengan 90.
Akar kuadrat dari 144 adalah = 10, 11, *12, 14 | 12 x 12 = 144.
Berapakah jumlah sudut dalam segitiga? = 90°, *180°, 270°, 360° | Jumlah seluruh sudut dalam segitiga selalu 180 derajat.`,
  general: `Ibu kota negara Indonesia adalah = Bandung, Surabaya, *Jakarta, Medan | Jakarta berstatus Daerah Khusus Jakarta sebagai ibu kota negara.
Lawan kata dari "Tinggi" adalah = Panjang, Lebar, *Rendah, Dalam | Rendah merupakan antonim resmi dari kata tinggi.`,
  multiline: `1. Siapakah penemu bola lampu pijar?
A. Albert Einstein
B. *Thomas Edison
C. Nikola Tesla
D. Alexander Graham Bell
Pembahasan: Thomas Edison mematenkan bola lampu pijar pada tahun 1879.

2. Planet terbesar di Tata Surya adalah
A. Mars
B. Venus
C. *Jupiter
D. Saturnus
Pembahasan: Jupiter adalah planet terbesar di sistem tata surya kita.`,
};

export const BatchQuizCreatorModal: React.FC<BatchQuizCreatorModalProps> = ({
  isOpen,
  onClose,
  onAddBatchQuizzes,
}) => {
  const [inputText, setInputText] = useState<string>(DEMO_PRESETS.science);
  const [generationMode, setGenerationMode] = useState<"singleSlide" | "newSlides">(
    "singleSlide"
  );
  const [copiedSyntax, setCopiedSyntax] = useState(false);

  if (!isOpen) return null;

  // Parser logic for pipe syntax and multi-line formats
  const parseLines = (text: string): ParsedQuizItem[] => {
    if (!text.trim()) return [];

    const rawLines = text
      .split("\n")
      .map((l) => l.trim())
      .filter((l) => l.length > 0 && !l.startsWith("#") && !l.startsWith("//"));

    if (rawLines.length === 0) return [];

    // Check if input uses multi-line format (options on separate lines starting with A., B., etc.)
    const isMultiLineFormat = rawLines.some(
      (line) =>
        /^[a-eA-E1-5][\.\)]\s+/.test(line) ||
        /^(kunci|jawaban|pembahasan|penjelasan):/i.test(line)
    );

    if (isMultiLineFormat) {
      return parseMultiLineText(rawLines);
    }

    return rawLines.map((line, lineIdx) => parseSingleLineQuestion(line, lineIdx));
  };

  const parseSingleLineQuestion = (line: string, lineIdx: number): ParsedQuizItem => {
    let explanation: string | undefined = undefined;
    let mainPart = line;

    if (line.includes("|")) {
      const pipeParts = line.split("|");
      mainPart = pipeParts[0].trim();
      explanation = pipeParts[1] ? pipeParts[1].trim() : undefined;
    } else if (/pembahasan:|penjelasan:/i.test(line)) {
      const match = line.match(/(.*?)(?:pembahasan:|penjelasan:)(.*)/i);
      if (match) {
        mainPart = match[1].trim();
        explanation = match[2].trim();
      }
    }

    // Clean leading question numbers e.g., "1. ", "1) ", "Soal 1: "
    mainPart = mainPart.replace(/^(soal\s*\d+[:\.]?|\d+[\.\)]\s*)/i, "").trim();

    // Check for explicit key marker at the end e.g., "Kunci: B"
    let explicitKeyLetter: string | null = null;
    const keyMatch = mainPart.match(/(?:kunci|jawaban|ans|correct)\s*[:=]\s*([a-eA-E1-5])/i);
    if (keyMatch) {
      explicitKeyLetter = keyMatch[1].toUpperCase();
      mainPart = mainPart.replace(/(?:kunci|jawaban|ans|correct)\s*[:=]\s*[a-eA-E1-5]/i, "").trim();
    }

    let questionPart = "";
    let optionsPart = "";

    if (mainPart.includes("=")) {
      const eqIdx = mainPart.indexOf("=");
      questionPart = mainPart.substring(0, eqIdx).trim();
      optionsPart = mainPart.substring(eqIdx + 1).trim();
    } else if (mainPart.includes(":")) {
      const colIdx = mainPart.indexOf(":");
      questionPart = mainPart.substring(0, colIdx).trim();
      optionsPart = mainPart.substring(colIdx + 1).trim();
    } else if (mainPart.includes("?")) {
      const qIdx = mainPart.indexOf("?");
      questionPart = mainPart.substring(0, qIdx + 1).trim();
      optionsPart = mainPart.substring(qIdx + 1).trim();
    } else {
      const optionMarkerMatch = mainPart.match(/^(.*?)(?=[a-eA-E1-5][\.\)]|\*|,)/);
      if (optionMarkerMatch && optionMarkerMatch[1].trim().length > 3) {
        questionPart = optionMarkerMatch[1].trim();
        optionsPart = mainPart.substring(questionPart.length).trim();
      } else {
        questionPart = mainPart;
      }
    }

    if (!questionPart || !optionsPart) {
      return {
        question: mainPart || `Soal ${lineIdx + 1}`,
        options: [
          { id: `opt_${lineIdx}_a`, text: "Opsi 1", isCorrect: true },
          { id: `opt_${lineIdx}_b`, text: "Opsi 2", isCorrect: false },
        ],
        explanation,
        isValid: false,
        warning: "Gunakan '=', ':', atau '?' untuk memisahkan pertanyaan dan opsi.",
      };
    }

    const delimiter = optionsPart.includes(";") ? ";" : ",";
    const rawOptions = optionsPart
      .split(delimiter)
      .map((o) => o.trim())
      .filter(Boolean);

    let hasCorrect = false;

    const options: QuizOption[] = rawOptions.map((optText, optIdx) => {
      let clean = optText.replace(/^[a-eA-E1-5][\.\)]\s*/, "").trim();
      let isCorrect = false;

      if (clean.includes("*")) {
        isCorrect = true;
        clean = clean.replace(/\*/g, "").trim();
      }

      if (/\((benar|correct|v|kunci)\)|\[(benar|v|x)\]/i.test(clean)) {
        isCorrect = true;
        clean = clean.replace(/\((benar|correct|v|kunci)\)|\[(benar|v|x)\]/gi, "").trim();
      }

      const letter = String.fromCharCode(65 + optIdx);
      if (explicitKeyLetter && (explicitKeyLetter === letter || explicitKeyLetter === String(optIdx + 1))) {
        isCorrect = true;
      }

      if (isCorrect) hasCorrect = true;

      return {
        id: `opt_${lineIdx}_${optIdx}_${Date.now()}`,
        text: clean || `Opsi ${optIdx + 1}`,
        isCorrect,
      };
    });

    let warning: string | undefined = undefined;
    if (!hasCorrect && options.length > 0) {
      options[0].isCorrect = true;
      warning = "Tanda '*' tidak ditemukan. Opsi 1 (A) otomatis dijadikan kunci jawaban.";
    }

    return {
      question: questionPart,
      options:
        options.length >= 2
          ? options
          : [
              { id: `opt_${lineIdx}_a`, text: options[0]?.text || "Opsi A", isCorrect: true },
              { id: `opt_${lineIdx}_b`, text: "Opsi B", isCorrect: false },
            ],
      explanation,
      isValid: options.length >= 2 && questionPart.length > 0,
      warning: options.length < 2 ? "Kurang dari 2 opsi jawaban." : warning,
    };
  };

  const parseMultiLineText = (lines: string[]): ParsedQuizItem[] => {
    const items: ParsedQuizItem[] = [];
    let currentQuestion = "";
    let currentOptions: QuizOption[] = [];
    let currentExplanation: string | undefined = undefined;
    let explicitKeyLetter: string | null = null;

    const finalizeCurrent = () => {
      if (!currentQuestion && currentOptions.length === 0) return;

      let qText = currentQuestion.replace(/^(soal\s*\d+[:\.]?|\d+[\.\)]\s*)/i, "").trim();
      if (!qText) qText = `Soal ${items.length + 1}`;

      if (explicitKeyLetter) {
        currentOptions.forEach((opt, idx) => {
          const letter = String.fromCharCode(65 + idx);
          if (explicitKeyLetter === letter || explicitKeyLetter === String(idx + 1)) {
            opt.isCorrect = true;
          }
        });
      }

      let hasCorrect = currentOptions.some((o) => o.isCorrect);
      let warning: string | undefined = undefined;
      if (!hasCorrect && currentOptions.length > 0) {
        currentOptions[0].isCorrect = true;
        warning = "Kunci jawaban tidak ditandai (*). Opsi A otomatis dijadikan jawaban.";
      }

      items.push({
        question: qText,
        options:
          currentOptions.length >= 2
            ? currentOptions
            : [
                { id: `opt_m_${items.length}_a`, text: "Opsi A", isCorrect: true },
                { id: `opt_m_${items.length}_b`, text: "Opsi B", isCorrect: false },
              ],
        explanation: currentExplanation,
        isValid: currentOptions.length >= 2 && qText.length > 0,
        warning,
      });

      currentQuestion = "";
      currentOptions = [];
      currentExplanation = undefined;
      explicitKeyLetter = null;
    };

    lines.forEach((line) => {
      const isOptionLine =
        /^(\*?\s*[a-eA-E1-5][\.\)]|\*)/.test(line) ||
        /^\*\s+/.test(line);

      const isKeyLine = /^(kunci|jawaban|ans|correct)\s*[:=]/i.test(line);
      const isExplanationLine = /^(pembahasan|penjelasan|explanation)\s*[:=]|^\|/i.test(line);

      if (isKeyLine) {
        const match = line.match(/(?:kunci|jawaban|ans|correct)\s*[:=]\s*([a-eA-E1-5])/i);
        if (match) explicitKeyLetter = match[1].toUpperCase();
      } else if (isExplanationLine) {
        currentExplanation = line.replace(/^(pembahasan|penjelasan|explanation)\s*[:=]|^\|/i, "").trim();
      } else if (isOptionLine) {
        let isStar = line.includes("*") || /\((benar|correct|v)\)|\[(benar|v)\]/i.test(line);
        let cleanText = line
          .replace(/^(\*?\s*[a-eA-E1-5][\.\)]|\*)/, "")
          .replace(/\*/g, "")
          .replace(/\((benar|correct|v)\)|\[(benar|v)\]/gi, "")
          .trim();

        currentOptions.push({
          id: `opt_m_${items.length}_${currentOptions.length}_${Date.now()}`,
          text: cleanText || `Opsi ${currentOptions.length + 1}`,
          isCorrect: isStar,
        });
      } else {
        if (currentOptions.length > 0) {
          finalizeCurrent();
        }

        if (line.includes("|")) {
          const parts = line.split("|");
          currentQuestion = parts[0].trim();
          currentExplanation = parts[1] ? parts[1].trim() : undefined;
        } else {
          currentQuestion = currentQuestion ? `${currentQuestion} ${line}` : line;
        }
      }
    });

    finalizeCurrent();
    return items;
  };

  const parsedQuizzes = parseLines(inputText);
  const validCount = parsedQuizzes.filter((q) => q.isValid).length;

  const handleCopySyntax = () => {
    navigator.clipboard.writeText(
      "Pertanyaan = Opsi 1, *Opsi Benar, Opsi 3, Opsi 4 | Penjelasan Jawaban"
    );
    setCopiedSyntax(true);
    setTimeout(() => setCopiedSyntax(false), 2000);
  };

  const handleGenerate = () => {
    const validQuizzes = parsedQuizzes.filter((q) => q.question.length > 0);
    if (validQuizzes.length === 0) return;
    onAddBatchQuizzes(validQuizzes, generationMode);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto select-none animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-700/80 rounded-3xl shadow-2xl w-full max-w-4xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header Modal */}
        <div className="p-5 bg-gradient-to-r from-indigo-950 via-purple-950 to-slate-900 border-b border-slate-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-gradient-to-tr from-indigo-600 to-purple-600 rounded-2xl text-white shadow-lg shadow-indigo-950/80 ring-1 ring-white/20">
              <Sparkles className="w-6 h-6 text-amber-300 animate-pulse" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-white flex items-center gap-2">
                <span>⚡ Batch Generator Kuis Interaktif</span>
                <span className="bg-amber-500/20 text-amber-300 text-[10px] font-mono px-2 py-0.5 rounded-full border border-amber-500/30">
                  Pipe Syntax
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Ketik atau paste banyak soal kuis sekaligus dalam hitungan detik.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800/80 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6 scrollbar-thin">
          {/* Syntax Help Box */}
          <div className="bg-slate-950/80 border border-indigo-500/30 rounded-2xl p-4 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold text-indigo-300">
                <FileText className="w-4 h-4 text-indigo-400" />
                <span>Format Teks Pipe Syntax:</span>
              </div>
              <button
                onClick={handleCopySyntax}
                className="px-2.5 py-1 text-[11px] font-bold bg-indigo-950 text-indigo-300 hover:bg-indigo-900 border border-indigo-500/40 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Copy className="w-3 h-3" />
                <span>{copiedSyntax ? "Tersalin!" : "Salin Format"}</span>
              </button>
            </div>
            <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3 font-mono text-xs text-emerald-300 leading-relaxed overflow-x-auto">
              Pertanyaan = Opsi A, <span className="text-amber-300 font-bold">*Opsi Benar</span>, Opsi C, Opsi D <span className="text-indigo-400">| Pembahasan/Penjelasan</span>
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-slate-400">
              <span className="flex items-center gap-1 text-amber-300">
                <span className="font-bold">*</span> Tanda bintang menandakan kunci jawaban benar.
              </span>
              <span className="flex items-center gap-1 text-indigo-300">
                <span className="font-bold">|</span> Tanda pipe memisahkan pertanyaan dengan penjelasan.
              </span>
            </div>
          </div>

          {/* Presets & Input Text Area */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <ListPlus className="w-4 h-4 text-purple-400" />
                <span>Input Teks Soal (1 Baris = 1 Soal)</span>
              </label>

              {/* Quick Presets */}
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] text-slate-400">Contoh:</span>
                <button
                  onClick={() => setInputText(DEMO_PRESETS.science)}
                  className="px-2 py-0.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] font-semibold rounded-lg border border-slate-700 transition-colors"
                >
                  🧪 Sains / IPA
                </button>
                <button
                  onClick={() => setInputText(DEMO_PRESETS.math)}
                  className="px-2 py-0.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] font-semibold rounded-lg border border-slate-700 transition-colors"
                >
                  📐 Matematika
                </button>
                <button
                  onClick={() => setInputText(DEMO_PRESETS.general)}
                  className="px-2 py-0.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] font-semibold rounded-lg border border-slate-700 transition-colors"
                >
                  🌍 Umum
                </button>
                <button
                  onClick={() => setInputText(DEMO_PRESETS.multiline)}
                  className="px-2 py-0.5 bg-slate-800 hover:bg-slate-700 text-purple-300 text-[11px] font-semibold rounded-lg border border-purple-500/30 transition-colors"
                >
                  📝 Multi-Baris / Word
                </button>
                <button
                  onClick={() => setInputText("")}
                  className="p-1 text-slate-500 hover:text-red-400 rounded-lg transition-colors"
                  title="Bersihkan Teks"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <textarea
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Ketik soal di sini...\nContoh: Siapakah penemu bola lampu? = Albert Einstein, *Thomas Edison, Nikola Tesla | Thomas Edison mematenkan bola lampu."
              rows={6}
              className="w-full bg-slate-950 border border-slate-700/80 rounded-2xl p-4 text-xs font-mono text-slate-200 placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all leading-relaxed shadow-inner"
            />
          </div>

          {/* Mode Pembuatan (Generation Mode) */}
          <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-4 space-y-3">
            <label className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-emerald-400" />
              <span>Pilih Mode Pembuatan Slide</span>
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setGenerationMode("newSlides")}
                className={`p-3.5 rounded-xl border text-left flex items-start gap-3 transition-all cursor-pointer ${
                  generationMode === "newSlides"
                    ? "bg-indigo-950/80 border-indigo-500/80 text-white shadow-lg shadow-indigo-950/60 ring-2 ring-indigo-500/50"
                    : "bg-slate-900 border-slate-800 text-slate-400 hover:bg-slate-800"
                }`}
              >
                <div className="p-2 rounded-lg bg-indigo-500/20 text-indigo-300 shrink-0">
                  <Presentation className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-bold text-white">
                    Slide Baru Per Soal (Model PPT)
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    Membuat 1 slide presentasi terpisah untuk setiap pertanyaan.
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setGenerationMode("singleSlide")}
                className={`p-3.5 rounded-xl border text-left flex items-start gap-3 transition-all cursor-pointer ${
                  generationMode === "singleSlide"
                    ? "bg-purple-950/80 border-purple-500/80 text-white shadow-lg shadow-purple-950/60 ring-2 ring-purple-500/50"
                    : "bg-slate-900 border-slate-800 text-slate-400 hover:bg-slate-800"
                }`}
              >
                <div className="p-2 rounded-lg bg-purple-500/20 text-purple-300 shrink-0">
                  <Sparkles className="w-5 h-5 text-amber-300" />
                </div>
                <div>
                  <div className="text-xs font-bold text-white flex items-center gap-1.5">
                    <span>🎮 Multi-Soal Game (1 Slide)</span>
                    <span className="text-[9px] bg-emerald-500/20 text-emerald-300 font-extrabold px-1.5 py-0.2 rounded border border-emerald-500/30">
                      Rekomendasi
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    Semua soal digabung dalam 1 widget kuis interaktif yang bisa berganti soal & skor seperti game!
                  </div>
                </div>
              </button>
            </div>
          </div>

          {/* Live Preview Section */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Hasil Parsing Live Preview ({validCount} Soal Siap)</span>
              </span>
              <span className="text-[11px] font-mono text-slate-400">
                Total Baris: {parsedQuizzes.length}
              </span>
            </div>

            {parsedQuizzes.length === 0 ? (
              <div className="p-8 text-center bg-slate-950/40 border border-slate-800 rounded-2xl text-slate-500 text-xs italic">
                Ketikkan atau paste soal di atas untuk melihat preview langsung di sini...
              </div>
            ) : (
              <div className="space-y-3 max-h-60 overflow-y-auto p-1 scrollbar-thin">
                {parsedQuizzes.map((quiz, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 bg-slate-950 border border-slate-800/90 rounded-2xl space-y-2.5 transition-colors hover:border-slate-700"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <span className="w-5 h-5 rounded-full bg-indigo-500/20 border border-indigo-500/40 text-indigo-300 font-extrabold text-[10px] flex items-center justify-center shrink-0">
                          {idx + 1}
                        </span>
                        <h4 className="text-xs font-bold text-slate-100 leading-snug">
                          {quiz.question}
                        </h4>
                      </div>

                      {quiz.warning && (
                        <div className="text-[10px] text-amber-300 bg-amber-950/60 border border-amber-800/60 px-2 py-0.5 rounded-lg flex items-center gap-1 shrink-0">
                          <AlertCircle className="w-3 h-3 text-amber-400" />
                          <span>{quiz.warning}</span>
                        </div>
                      )}
                    </div>

                    {/* Options List */}
                    <div className="grid grid-cols-2 gap-2">
                      {quiz.options.map((opt, optIdx) => (
                        <div
                          key={optIdx}
                          className={`px-3 py-1.5 rounded-xl text-xs font-medium border flex items-center justify-between ${
                            opt.isCorrect
                              ? "bg-emerald-950/60 border-emerald-500/60 text-emerald-200 font-bold"
                              : "bg-slate-900/80 border-slate-800 text-slate-300"
                          }`}
                        >
                          <span className="truncate">{opt.text}</span>
                          {opt.isCorrect && (
                            <span className="text-[10px] bg-emerald-500 text-slate-950 font-extrabold px-1.5 py-0.2 rounded shrink-0 ml-1">
                              Kunci ✓
                            </span>
                          )}
                        </div>
                      ))}
                    </div>

                    {/* Explanation */}
                    {quiz.explanation && (
                      <div className="text-[11px] text-indigo-300 bg-indigo-950/40 border border-indigo-500/30 p-2 rounded-xl flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                        <span className="italic">{quiz.explanation}</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-5 bg-slate-950 border-t border-slate-800 flex items-center justify-between shrink-0">
          <button
            onClick={onClose}
            className="px-4 py-2 text-slate-400 hover:text-white font-bold text-xs rounded-xl hover:bg-slate-800 transition-colors"
          >
            Batal
          </button>

          <button
            disabled={validCount === 0}
            onClick={handleGenerate}
            className="px-6 py-2.5 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 hover:from-indigo-500 hover:to-pink-500 disabled:opacity-40 text-white font-extrabold text-xs rounded-xl shadow-xl shadow-indigo-950/80 flex items-center gap-2 transition-all hover:scale-102 cursor-pointer disabled:cursor-not-allowed"
          >
            <Sparkles className="w-4 h-4 text-amber-300 animate-spin" style={{ animationDuration: "3s" }} />
            <span>
              Generate {validCount} Soal Kuis {generationMode === "newSlides" ? "(Slide Baru)" : ""}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
