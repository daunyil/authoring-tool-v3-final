import React, { useState, useEffect } from "react";
import { QuizElement, EditorMode, SlideElement, SingleQuizQuestion } from "../../types";
import { Volume2, CheckCircle, XCircle, Sparkles, Layers, RotateCcw, Trophy, Gamepad2, Eye, EyeOff, ArrowLeft, BookOpen } from "lucide-react";
import { ElementResizeHandles } from "./ElementResizeHandles";
import { TeamQuizElementView } from "./TeamQuizElementView";
import { QuizReviewModal } from "./QuizReviewModal";
import { playCorrectSfx, playIncorrectSfx, playVictorySfx, playClickSfx } from "../../utils/sfx";

export interface QuizElementViewProps {
  element: QuizElement;
  mode: EditorMode;
  isSelected: boolean;
  selectedCount: number;
  answerState?: { selectedOptId: string; isCorrect: boolean };
  scale?: number;
  onUpdateElementTransform?: (
    elementId: string,
    newTransform: { x: number; y: number; width: number; height: number }
  ) => void;
  onPointerDown: (e: React.PointerEvent, element: SlideElement, x: number, y: number) => void;
  onQuizSelect: (quiz: QuizElement, optionId: string) => void;
  onSpeakText?: (text: string) => void;
  onEditElement?: (element: SlideElement) => void;
  onDeleteElement?: (elementId: string) => void;

  headerExtension?: (info: {
    currentQIndex: number;
    totalQuestions: number;
    sizeRatio: number;
    activeAnswer?: { selectedOptId: string; isCorrect: boolean };
    userAnswers: Record<number, { selectedOptId: string; isCorrect: boolean }>;
    onSetQIndex?: (index: number) => void;
  }) => React.ReactNode;

  customVictoryScreen?: (info: {
    questionList: SingleQuizQuestion[];
    userAnswers: Record<number, { selectedOptId: string; isCorrect: boolean }>;
    onRestart: () => void;
    sizeRatio: number;
    onShowReviewInContainer: () => void;
  }) => React.ReactNode;

  onAnswerSelectExtra?: (qIndex: number, optionId: string, isCorrect: boolean) => void;
  onRestartExtra?: () => void;
  customNextButtonLabel?: (info: {
    currentQIndex: number;
    nextQIndex: number;
    totalQuestions: number;
    mode: EditorMode;
  }) => React.ReactNode;
}

export const BaseQuizElementView: React.FC<QuizElementViewProps> = (props) => {
  const {
    element,
    mode,
    isSelected,
    selectedCount,
    answerState,
    scale = 1,
    onUpdateElementTransform,
    onPointerDown,
    onQuizSelect,
    onSpeakText,
    onEditElement,
    onDeleteElement,
    headerExtension,
    customVictoryScreen,
    onAnswerSelectExtra,
    onRestartExtra,
    customNextButtonLabel,
  } = props;
  const { x, y, width, height } = element.transform;

  // Build full question list from questions array or fallback single question
  const questionList: SingleQuizQuestion[] =
    element.questions && element.questions.length > 0
      ? element.questions
      : [
          {
            id: element.id,
            question: element.question,
            explanation: element.explanation,
            options: element.options,
            ttsAudioBase64: element.ttsAudioBase64,
          },
        ];

  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<
    Record<number, { selectedOptId: string; isCorrect: boolean }>
  >({});
  const [isFinished, setIsFinished] = useState(false);
  const [isShaking, setIsShaking] = useState(false);
  const [vfxPop, setVfxPop] = useState<{ text: string; key: number } | null>(null);
  const [streakCount, setStreakCount] = useState(0);
  const [isReviewOpen, setIsReviewOpen] = useState(false);
  const [isReviewingInContainer, setIsReviewingInContainer] = useState(false);
  const [reviewQIndex, setReviewQIndex] = useState(0);
  const [showExplanationOnDemand, setShowExplanationOnDemand] = useState(false);
  const [editorPreviewPage, setEditorPreviewPage] = useState<"question" | "explanation">("question");
  const [explanationSubPage, setExplanationSubPage] = useState(0);
  const autoNextTimerRef = React.useRef<NodeJS.Timeout | null>(null);

  // Reset local state when element changes or mode changes
  useEffect(() => {
    if (autoNextTimerRef.current) clearTimeout(autoNextTimerRef.current);
    setCurrentQIndex(0);
    setUserAnswers({});
    setIsFinished(false);
    setStreakCount(0);
    setVfxPop(null);
    setIsShaking(false);
    setIsReviewOpen(false);
    setIsReviewingInContainer(false);
    setReviewQIndex(0);
    setShowExplanationOnDemand(false);
    setEditorPreviewPage("question");
    setExplanationSubPage(0);
  }, [element.id, mode]);

  // Sync answerState from parent if single question
  useEffect(() => {
    if (answerState && questionList.length === 1) {
      setUserAnswers({ 0: answerState });
    }
  }, [answerState, questionList.length]);

  // Clean up autoNext timer on unmount
  useEffect(() => {
    return () => {
      if (autoNextTimerRef.current) clearTimeout(autoNextTimerRef.current);
    };
  }, []);

  const activeQuestion = questionList[currentQIndex] || questionList[0];
  const activeAnswer = userAnswers[currentQIndex];

  const handleNextQuestion = () => {
    if (autoNextTimerRef.current) clearTimeout(autoNextTimerRef.current);
    setEditorPreviewPage("question");
    setExplanationSubPage(0);
    setShowExplanationOnDemand(false);
    if (currentQIndex < questionList.length - 1) {
      playClickSfx();
      setCurrentQIndex((prev) => prev + 1);
    } else {
      playVictorySfx();
      setIsFinished(true);
    }
  };

  const handleSelectOption = (optionId: string) => {
    const opt = activeQuestion.options.find((o) => o.id === optionId);
    if (!opt) return;

    const isCorrect = opt.isCorrect;
    if (isCorrect) {
      playCorrectSfx();
      const newStreak = streakCount + 1;
      setStreakCount(newStreak);
      if (element.quizMode === "team" && element.enableComboPop !== false) {
        const pts = element.pointsPerQuestion || 100;
        const isRetro = element.vfxStyle === "retro_pixel" || element.enableRetroVfx;

        let comboText = `+${pts} PTS! 🌟`;
        if (newStreak === 1) {
          comboText = isRetro ? `+${pts} PTS! GREAT HIT! ⚡` : `+${pts} PTS! IGNITE! 🔥`;
        } else if (newStreak === 2) {
          comboText = isRetro ? `+${pts} PTS! COMBO x2! ⚡` : `+${pts} PTS! FIRESTRIKE x2! ⚡🔥`;
        } else if (newStreak === 3) {
          comboText = isRetro ? `+${pts} PTS! SUPER COMBO x3! 🚀` : `+${pts} PTS! INFERNO x3! 🚀🔥`;
        } else if (newStreak >= 4) {
          comboText = isRetro ? `+${pts} PTS! UNSTOPPABLE! 👑` : `+${pts} PTS! SUPERNOVA! 👑🔥`;
        }

        setVfxPop({ text: comboText, key: Date.now() });
      }
    } else {
      playIncorrectSfx();
      setStreakCount(0);
      if (element.enableScreenShake !== false) {
        setIsShaking(true);
        setTimeout(() => setIsShaking(false), 450);
      }
    }

    setUserAnswers((prev) => ({
      ...prev,
      [currentQIndex]: { selectedOptId: optionId, isCorrect },
    }));

    onQuizSelect(element, optionId);
    onAnswerSelectExtra?.(currentQIndex, optionId, isCorrect);

    const currentDisplayMode = element.explanationDisplayMode || "paged_step";
    if (currentDisplayMode === "paged_step" && !element.autoNext && activeQuestion.explanation) {
      setEditorPreviewPage("explanation");
      setExplanationSubPage(0);
    }

    // Auto-Next feature: Automatically move to next question after configured delay (default 3000ms)
    if (element.autoNext) {
      if (autoNextTimerRef.current) clearTimeout(autoNextTimerRef.current);
      const delayMs = element.autoNextDelay ?? 3000;
      autoNextTimerRef.current = setTimeout(() => {
        handleNextQuestion();
      }, delayMs);
    }
  };

  const handleRestartQuiz = () => {
    if (autoNextTimerRef.current) clearTimeout(autoNextTimerRef.current);
    playClickSfx();
    setUserAnswers({});
    setCurrentQIndex(0);
    setIsFinished(false);
    setIsReviewingInContainer(false);
    setReviewQIndex(0);
    setStreakCount(0);
    setVfxPop(null);
    setIsShaking(false);
    onRestartExtra?.();
  };

  const curWidth = width || 560;
  const curHeight = height || 320;
  const widthScale = curWidth / 560;
  const heightScale = curHeight > 100 ? curHeight / 320 : widthScale;
  // Dynamic container scale factor (min 0.75 to max 2.2)
  const sizeRatio = Math.max(0.75, Math.min(2.2, widthScale * 0.55 + heightScale * 0.45));

  const answerList = Object.values(userAnswers) as { selectedOptId: string; isCorrect: boolean }[];
  const correctAnswersCount = answerList.filter((a) => a && a.isCorrect).length;
  const scorePct = questionList.length > 0 ? Math.round((correctAnswersCount / questionList.length) * 100) : 0;

  const preset = element.presetTheme || element.themePreset || "modernDark";

  let presetClasses = "";
  let optionBtnClass = "bg-slate-800/95 border-slate-600/90 text-white font-bold hover:bg-slate-700/90 hover:border-indigo-400 shadow-sm";
  let letterBadgeClass = "bg-indigo-600 text-white font-black border border-indigo-400/60 shadow-sm";
  let textColorClass = "text-white font-extrabold";
  let subtextColorClass = "text-slate-200 font-medium";
  let headerTextClass = "text-white font-extrabold";
  let headerBadgeClass = "bg-slate-800 text-white font-bold border border-slate-600";
  let headerTabBgClass = "bg-slate-800 text-slate-200 hover:bg-slate-700 font-bold";
  let explanationBoxClass = "bg-slate-800/95 border-indigo-400/50 text-white shadow-md";
  let explanationHeaderClass = "text-amber-300 font-black";
  let explanationTextClass = "text-slate-100 font-medium";
  let cardBgClass = "bg-slate-800/80 border-slate-600/70 text-white";
  let scorePctColorClass = "text-amber-300 font-black";

  if (preset === "neonDark") {
    presetClasses = "bg-slate-900 border-2 border-cyan-400 text-cyan-50 shadow-xl rounded-2xl";
    optionBtnClass = "bg-slate-800/95 border-cyan-500/60 text-white font-bold hover:bg-slate-750 hover:border-cyan-300 shadow-sm";
    letterBadgeClass = "bg-cyan-500 text-slate-950 font-black border border-cyan-300";
    textColorClass = "text-cyan-50 font-extrabold";
    subtextColorClass = "text-cyan-100 font-semibold";
    headerTextClass = "text-cyan-100 font-extrabold";
    headerBadgeClass = "bg-slate-800 text-cyan-200 border border-cyan-400/60 font-bold";
    headerTabBgClass = "bg-slate-800 text-cyan-300 hover:bg-slate-700 font-bold";
    explanationBoxClass = "bg-slate-800/95 border-cyan-400/60 text-white shadow-md";
    explanationHeaderClass = "text-cyan-300 font-black";
    explanationTextClass = "text-cyan-100 font-medium";
    cardBgClass = "bg-slate-800 border-cyan-400/50 text-white";
    scorePctColorClass = "text-cyan-300 font-black";
  } else if (preset === "softPastel") {
    presetClasses = "bg-rose-50 border-2 border-rose-300 text-slate-900 shadow-2xl rounded-3xl backdrop-blur-md";
    optionBtnClass = "bg-white border-2 border-rose-200 text-slate-900 font-extrabold hover:bg-rose-100/90 hover:border-rose-400 shadow-sm";
    letterBadgeClass = "bg-rose-600 text-white font-black shadow-sm";
    textColorClass = "text-slate-900 font-black";
    subtextColorClass = "text-slate-700 font-bold";
    headerTextClass = "text-rose-950 font-black";
    headerBadgeClass = "bg-rose-200 text-rose-950 border border-rose-300 font-extrabold";
    headerTabBgClass = "bg-rose-200/80 text-rose-900 hover:bg-rose-300 font-extrabold";
    explanationBoxClass = "bg-white border-2 border-rose-300 text-slate-900 shadow-md";
    explanationHeaderClass = "text-rose-900 font-black";
    explanationTextClass = "text-slate-900 font-extrabold";
    cardBgClass = "bg-white border-2 border-rose-300 text-slate-900 shadow-sm";
    scorePctColorClass = "text-rose-700 font-black";
  } else if (preset === "retroArcade") {
    presetClasses = "bg-slate-900 border-2 border-amber-400 text-amber-100 shadow-xl rounded-xl font-mono";
    optionBtnClass = "bg-slate-800 border-2 border-amber-500/80 text-white font-black hover:bg-slate-700 hover:border-amber-300 shadow-sm";
    letterBadgeClass = "bg-amber-400 text-slate-950 font-black shadow-sm";
    textColorClass = "text-amber-100 font-black";
    subtextColorClass = "text-amber-200 font-bold";
    headerTextClass = "text-amber-200 font-black";
    headerBadgeClass = "bg-slate-800 text-amber-200 border border-amber-400/60 font-bold";
    headerTabBgClass = "bg-slate-800 text-amber-300 hover:bg-slate-700 font-bold";
    explanationBoxClass = "bg-slate-800 border-2 border-amber-400/80 text-white";
    explanationHeaderClass = "text-amber-300 font-black";
    explanationTextClass = "text-amber-100 font-medium";
    cardBgClass = "bg-slate-800 border-amber-400/60 text-white";
    scorePctColorClass = "text-amber-300 font-black";
  } else if (preset === "playful") {
    presetClasses = "bg-gradient-to-br from-indigo-950 via-purple-950 to-pink-950 border-2 border-pink-400/60 text-pink-50 shadow-2xl rounded-3xl";
    optionBtnClass = "bg-purple-900/80 border-2 border-pink-400/50 text-white font-extrabold hover:bg-purple-800 shadow-sm";
    letterBadgeClass = "bg-pink-500 text-white font-black border border-pink-300 shadow-sm";
    textColorClass = "text-pink-50 font-extrabold";
    subtextColorClass = "text-pink-200 font-medium";
    headerTextClass = "text-pink-100 font-extrabold";
    headerBadgeClass = "bg-purple-900 text-pink-200 border border-pink-400/60 font-bold";
    headerTabBgClass = "bg-purple-900/80 text-pink-300 hover:bg-purple-800 font-bold";
    explanationBoxClass = "bg-purple-900/90 border-2 border-pink-400/60 text-white";
    explanationHeaderClass = "text-pink-300 font-black";
    explanationTextClass = "text-pink-100 font-medium";
    cardBgClass = "bg-purple-900/80 border-pink-400/50 text-white";
    scorePctColorClass = "text-pink-300 font-black";
  } else if (preset === "emeraldMint") {
    presetClasses = "bg-emerald-950 border-2 border-emerald-400/70 text-emerald-50 shadow-xl rounded-2xl";
    optionBtnClass = "bg-emerald-900/85 border-2 border-emerald-500/50 text-white font-extrabold hover:bg-emerald-800 shadow-sm";
    letterBadgeClass = "bg-emerald-500 text-slate-950 font-black border border-emerald-300 shadow-sm";
    textColorClass = "text-emerald-50 font-extrabold";
    subtextColorClass = "text-emerald-200 font-medium";
    headerTextClass = "text-emerald-100 font-extrabold";
    headerBadgeClass = "bg-emerald-900 text-emerald-200 border border-emerald-400/60 font-bold";
    headerTabBgClass = "bg-emerald-900/80 text-emerald-300 hover:bg-emerald-800 font-bold";
    explanationBoxClass = "bg-emerald-900/90 border-2 border-emerald-400/60 text-white";
    explanationHeaderClass = "text-emerald-300 font-black";
    explanationTextClass = "text-emerald-100 font-medium";
    cardBgClass = "bg-emerald-900/80 border-emerald-400/50 text-white";
    scorePctColorClass = "text-emerald-300 font-black";
  } else if (preset === "classic") {
    presetClasses = "bg-slate-900 border-2 border-slate-600 text-slate-100 shadow-xl rounded-2xl";
    optionBtnClass = "bg-slate-800 border border-slate-600 text-white font-extrabold hover:bg-slate-700 shadow-sm";
    letterBadgeClass = "bg-indigo-600 text-white font-black shadow-sm";
    textColorClass = "text-white font-extrabold";
    subtextColorClass = "text-slate-200 font-medium";
    headerTextClass = "text-white font-extrabold";
    headerBadgeClass = "bg-slate-800 text-white border border-slate-600 font-bold";
    headerTabBgClass = "bg-slate-800 text-slate-200 hover:bg-slate-700 font-bold";
    explanationBoxClass = "bg-slate-800 border-2 border-slate-600 text-white";
    explanationHeaderClass = "text-amber-300 font-black";
    explanationTextClass = "text-slate-100 font-medium";
    cardBgClass = "bg-slate-800 border border-slate-600 text-white";
    scorePctColorClass = "text-amber-300 font-black";
  } else {
    // modernDark (Soft Modern Dark with High-Contrast Text for Projector)
    presetClasses = "bg-slate-900 border-2 border-indigo-400/40 text-slate-100 shadow-2xl backdrop-blur-md rounded-3xl";
    optionBtnClass = "bg-slate-800/95 border border-slate-600/80 text-white font-extrabold hover:bg-slate-700 hover:border-indigo-400 shadow-sm";
    letterBadgeClass = "bg-indigo-600 text-white font-black border border-indigo-400/60 shadow-sm";
    textColorClass = "text-white font-extrabold";
    subtextColorClass = "text-slate-200 font-medium";
    headerTextClass = "text-white font-extrabold";
    headerBadgeClass = "bg-slate-800 text-slate-100 border border-slate-600/80 font-bold";
    headerTabBgClass = "bg-slate-800 text-slate-200 hover:bg-slate-700 font-bold";
    explanationBoxClass = "bg-slate-800/95 border-2 border-indigo-400/40 text-white shadow-md";
    explanationHeaderClass = "text-amber-300 font-black";
    explanationTextClass = "text-slate-100 font-medium";
    cardBgClass = "bg-slate-800/80 border border-slate-600/60 text-white";
    scorePctColorClass = "text-amber-300 font-black";
  }

  const transitionType = element.questionTransition || "fadeSlide";
  let transitionAnimClass = "animate-in fade-in slide-in-from-right-4 duration-300";

  if (transitionType === "flipCard") {
    transitionAnimClass = "animate-in fade-in zoom-in-90 spin-in-1 duration-300";
  } else if (transitionType === "bounceZoom") {
    transitionAnimClass = "animate-in fade-in zoom-in-75 duration-300 ease-out";
  } else if (transitionType === "smoothExpand") {
    transitionAnimClass = "animate-in fade-in slide-in-from-top-2 duration-300";
  }

  const iconPx = Math.round(20 * sizeRatio);

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      onPointerDown={(e) => onPointerDown(e, element, x, y)}
      style={{
        left: `${x}px`,
        top: `${y}px`,
        width: `${width}px`,
        height: "auto",
        minHeight: height ? `${height}px` : "fit-content",
        padding: `${Math.max(8, Math.round(12 * sizeRatio))}px`,
        overflow: "visible",
        ...(element.themeOverride?.backgroundColor ? { backgroundColor: element.themeOverride.backgroundColor } : {}),
        ...(element.themeOverride?.textColor ? { color: element.themeOverride.textColor } : {}),
        ...(element.themeOverride?.borderRadius !== undefined ? { borderRadius: `${element.themeOverride.borderRadius}px` } : {}),
      }}
      className={`absolute h-auto flex flex-col justify-start overflow-visible border-2 transition-all duration-300 ${presetClasses} ${
        isShaking ? "animate-arcade-shake border-rose-500 shadow-[0_0_25px_rgba(244,63,94,0.7)]" : ""
      } ${
        isSelected ? "ring-2 ring-indigo-400 border-indigo-400 shadow-indigo-950/80" : ""
      }`}
    >
      {/* Big Streak Anchor Floating Animated Score / Combo VFX Pop (top-3 left-1/2 -translate-x-1/2) */}
      {vfxPop && (
        <div
          key={vfxPop.key}
          style={{ willChange: "transform, opacity" }}
          className={`absolute top-3 left-1/2 -translate-x-1/2 font-black px-4 py-1.5 rounded-full shadow-2xl border-2 z-[100] pointer-events-none animate-float-up-pop flex items-center gap-1.5 text-xs sm:text-sm md:text-base whitespace-nowrap ${
            (element.vfxStyle === "retro_pixel" || element.enableRetroVfx)
              ? "bg-slate-950 text-yellow-300 border-purple-400 font-mono shadow-[0_0_15px_rgba(168,85,247,0.8)] [text-shadow:_1px_1px_0_#000]"
              : "bg-gradient-to-r from-amber-500 via-orange-500 to-red-500 text-slate-950 border-amber-200 shadow-[0_0_20px_rgba(245,158,11,0.9)]"
          }`}
        >
          <span>{vfxPop.text}</span>
        </div>
      )}

      {/* Retro Arcade CRT Scanline & Rolling Line Overlay */}
      {element.enableRetroVfx && (
        <div className="absolute inset-0 rounded-2xl overflow-hidden pointer-events-none z-40">
          <div className="absolute inset-0 retro-crt-overlay opacity-80" />
          <div className="retro-scanline-bar" />
        </div>
      )}

      {/* Top Header: Render extension if passed, otherwise default individual header */}
      {headerExtension ? (
        headerExtension({
          currentQIndex,
          totalQuestions: questionList.length,
          sizeRatio,
          activeAnswer,
          userAnswers,
          onSetQIndex: setCurrentQIndex,
          isFinished,
        })
      ) : (
        <div className="w-full shrink-0 mb-2">
          {/* Unified Question Progress Header for Both Edit and Play Modes */}
          <div className="flex items-center justify-between border-b border-white/10 pb-2 mb-1 gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span style={{ fontSize: `${Math.round(14 * sizeRatio)}px` }} className="font-black uppercase tracking-wider text-purple-400 flex items-center gap-1.5 shrink-0">
                <Gamepad2 style={{ width: `${iconPx}px`, height: `${iconPx}px` }} />
                <span className="hidden xs:inline">Kuis Interaktif</span>
              </span>
              <span
                style={{
                  fontSize: `${Math.round(12 * sizeRatio)}px`,
                  padding: `${Math.round(2 * sizeRatio)}px ${Math.round(8 * sizeRatio)}px`,
                }}
                className={`font-bold rounded-full shrink-0 ${headerBadgeClass}`}
              >
                Soal {currentQIndex + 1} / {questionList.length}
              </span>

              {/* Editor Mode Page Preview Switcher (Soal vs Pembahasan) */}
              {mode === "edit" && activeQuestion.explanation && (
                <div className="flex items-center gap-1 bg-black/40 p-0.5 rounded-lg border border-white/10 shrink-0 ml-1">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setEditorPreviewPage("question");
                    }}
                    className={`px-2 py-0.5 rounded text-[10px] font-extrabold transition-all cursor-pointer ${
                      editorPreviewPage === "question"
                        ? "bg-indigo-600 text-white shadow-sm border border-indigo-400"
                        : "text-slate-300 hover:bg-white/10"
                    }`}
                    title="Preview Hal. 1 (Soal & Opsi)"
                  >
                    📄 Soal
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setEditorPreviewPage("explanation");
                    }}
                    className={`px-2 py-0.5 rounded text-[10px] font-extrabold transition-all cursor-pointer ${
                      editorPreviewPage === "explanation"
                        ? "bg-amber-600 text-white shadow-sm border border-amber-400"
                        : "text-slate-300 hover:bg-white/10"
                    }`}
                    title="Preview Hal. 2 (Pembahasan)"
                  >
                    💡 Pembahasan
                  </button>
                </div>
              )}

              {/* Animated Win Streak Flame Indicator */}
              {streakCount >= 2 && (
                <div className="flex items-center gap-1 bg-gradient-to-r from-amber-500/20 via-orange-500/30 to-red-500/20 border border-amber-400/60 px-2 py-0.5 rounded-full shadow-md animate-flame-pulse shrink-0">
                  <span className="text-amber-300 font-black text-xs flex items-center gap-1">
                    <span>🔥</span>
                    <span>Streak {streakCount}x!</span>
                  </span>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {/* AutoNext Timer Badge on Top */}
              {activeAnswer && element.autoNext && (
                <div
                  style={{
                    padding: `${Math.round(2 * sizeRatio)}px ${Math.round(8 * sizeRatio)}px`,
                  }}
                  className="flex items-center gap-1.5 bg-emerald-950/80 border border-emerald-500/50 rounded-full animate-in fade-in"
                >
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping shrink-0" />
                  <span style={{ fontSize: `${Math.round(11 * sizeRatio)}px` }} className="font-bold text-emerald-300">
                    Otomatis: {((element.autoNextDelay ?? 3000) / 1000).toFixed(1)}s
                  </span>
                </div>
              )}

              {/* Mini Progress Dots (Clickable for Question Navigation in All Modes) */}
              <div className="flex items-center gap-1.5">
                {questionList.map((_, idx) => {
                  const ans = userAnswers[idx];
                  let dotColor = "bg-white/20 border-white/20";
                  if (ans) {
                    dotColor = ans.isCorrect
                      ? "bg-emerald-500 border-emerald-300 shadow-emerald-500/50"
                      : "bg-rose-500 border-rose-300 shadow-rose-500/50";
                  } else if (idx === currentQIndex) {
                    dotColor = "bg-indigo-400 border-indigo-200 animate-pulse ring-2 ring-indigo-400/50";
                  }

                  const dotPx = Math.round(10 * sizeRatio);
                  return (
                    <button
                      key={idx}
                      onClick={(e) => {
                        e.stopPropagation();
                        setCurrentQIndex(idx);
                      }}
                      style={{ width: `${dotPx}px`, height: `${dotPx}px` }}
                      className={`rounded-full border transition-all cursor-pointer hover:scale-125 ${dotColor}`}
                      title={`Soal ${idx + 1}`}
                    />
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Body */}
      {isFinished ? (
        isReviewingInContainer ? (
          /* In-Place Review Screen inside the fixed container (No Popup Modal!) */
          <div className="flex-1 min-h-0 w-full flex flex-col justify-between gap-2 p-2 animate-in fade-in zoom-in-95 duration-200 overflow-hidden h-full max-h-full">
            {/* Review Header Bar */}
            <div className="flex items-center justify-between gap-2 shrink-0 border-b border-white/10 pb-1.5">
              <div className="flex items-center gap-1.5 min-w-0">
                <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
                <span className={`font-black text-xs sm:text-sm truncate ${textColorClass}`}>
                  Pembahasan Soal ({reviewQIndex + 1}/{questionList.length})
                </span>
              </div>

              {/* Question Selector / Prev Next */}
              <div className="flex items-center gap-1 shrink-0">
                <button
                  disabled={reviewQIndex === 0}
                  onClick={() => setReviewQIndex((prev) => Math.max(0, prev - 1))}
                  className="px-2 py-0.5 rounded-lg bg-white/10 hover:bg-white/20 disabled:opacity-30 text-white font-bold text-xs transition-all cursor-pointer border border-white/20"
                >
                  ◄ Prev
                </button>
                <span className="text-[11px] font-extrabold text-amber-300 px-1.5">
                  #{reviewQIndex + 1}
                </span>
                <button
                  disabled={reviewQIndex >= questionList.length - 1}
                  onClick={() => setReviewQIndex((prev) => Math.min(questionList.length - 1, prev + 1))}
                  className="px-2 py-0.5 rounded-lg bg-white/10 hover:bg-white/20 disabled:opacity-30 text-white font-bold text-xs transition-all cursor-pointer border border-white/20"
                >
                  Next ►
                </button>
              </div>
            </div>

            {/* Active Review Question Body */}
            {(() => {
              const revQ = questionList[reviewQIndex] || questionList[0];
              const revAns = userAnswers[reviewQIndex];
              const isCorrect = revAns?.isCorrect;

              return (
                <div className="flex-1 min-h-0 flex flex-col justify-between gap-2 overflow-y-auto custom-scrollbar pr-1">
                  {/* Question Header & Text */}
                  <div className="space-y-1 shrink-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] uppercase tracking-wider font-extrabold text-indigo-300">
                        Soal #{reviewQIndex + 1} dari {questionList.length}
                      </span>
                      {revAns ? (
                        <span className={`text-[10px] font-black px-2 py-0.5 rounded-full border ${
                          isCorrect
                            ? "bg-emerald-500/20 text-emerald-300 border-emerald-400/40"
                            : "bg-rose-500/20 text-rose-300 border-rose-400/40"
                        }`}>
                          {isCorrect ? "✅ Jawaban Kamu Benar" : "❌ Jawaban Kamu Salah"}
                        </span>
                      ) : (
                        <span className="text-[10px] font-bold text-slate-400">Belum Dijawab</span>
                      )}
                    </div>
                    <p style={{ fontSize: `${Math.max(12, Math.round(14 * sizeRatio))}px` }} className={`font-extrabold leading-snug ${textColorClass}`}>
                      {revQ.question}
                    </p>
                  </div>

                  {/* Correct Answer Badge / Key (No Options List!) */}
                  {(() => {
                    const correctOpt = revQ.options?.find((o) => o.isCorrect);
                    return (
                      correctOpt && (
                        <div className="p-2 rounded-xl bg-emerald-950/60 border border-emerald-500/40 text-emerald-200 text-xs font-extrabold flex items-center justify-between gap-2 shrink-0">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                            <span className="truncate">Kunci Jawaban: <b>{correctOpt.text}</b></span>
                          </div>
                          <span className="text-[10px] bg-emerald-500/30 text-emerald-300 px-2 py-0.5 rounded-md border border-emerald-400/30 uppercase shrink-0 font-black">
                            BENAR
                          </span>
                        </div>
                      )
                    );
                  })()}

                  {/* Explanation Box - Fills available height */}
                  <div className={`flex-1 min-h-0 rounded-2xl border p-3 flex flex-col gap-1.5 shadow-inner overflow-y-auto custom-scrollbar ${explanationBoxClass}`}>
                    <span className={`font-black text-xs sm:text-sm uppercase tracking-wider flex items-center gap-1.5 shrink-0 ${explanationHeaderClass}`}>
                      <BookOpen className="w-4 h-4 text-amber-300 shrink-0" />
                      <span>Pembahasan Edukatif:</span>
                    </span>
                    <p className={`text-xs sm:text-sm leading-relaxed whitespace-pre-line flex-1 overflow-y-auto custom-scrollbar ${explanationTextClass}`}>
                      {revQ.explanation || "Belum ada catatan pembahasan tertulis untuk soal ini."}
                    </p>
                  </div>
                </div>
              );
            })()}

            {/* Footer Controls inside container */}
            <div className="flex items-center justify-between gap-2 pt-1 border-t border-white/10 shrink-0 w-full">
              <button
                onClick={() => setIsReviewingInContainer(false)}
                style={{
                  fontSize: `${Math.max(10, Math.round(12 * sizeRatio))}px`,
                  padding: `${Math.max(4, Math.round(6 * sizeRatio))}px ${Math.max(8, Math.round(12 * sizeRatio))}px`,
                }}
                className="rounded-xl bg-white/10 hover:bg-white/20 text-slate-200 font-bold flex items-center gap-1 transition-all cursor-pointer border border-white/20 shrink-0"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Kembali ke Skor</span>
              </button>

              <button
                onClick={handleRestartQuiz}
                style={{
                  fontSize: `${Math.max(11, Math.round(12 * sizeRatio))}px`,
                  padding: `${Math.max(5, Math.round(6 * sizeRatio))}px ${Math.max(10, Math.round(14 * sizeRatio))}px`,
                }}
                className="bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold rounded-xl shadow-lg flex items-center gap-1.5 transition-all hover:scale-105 active:scale-95 cursor-pointer border border-emerald-400 shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Ulangi Kuis 🔄</span>
              </button>
            </div>
          </div>
        ) : customVictoryScreen ? (
          customVictoryScreen({
            questionList,
            userAnswers,
            onRestart: handleRestartQuiz,
            sizeRatio,
            onShowReviewInContainer: () => setIsReviewingInContainer(true),
          })
        ) : (
          <div
            style={{ gap: `${Math.round(6 * sizeRatio)}px` }}
            className="flex-1 min-h-0 w-full flex flex-col items-center justify-between text-center p-2 animate-in fade-in zoom-in-95 duration-200 overflow-hidden h-full max-h-full"
          >
            <div className="flex flex-col items-center shrink-0">
              <div
                style={{
                  width: `${Math.round(40 * sizeRatio)}px`,
                  height: `${Math.round(40 * sizeRatio)}px`,
                }}
                className="rounded-2xl bg-gradient-to-tr from-amber-500 to-yellow-300 flex items-center justify-center text-slate-950 shadow-xl border-2 border-amber-200 shrink-0 mb-1"
              >
                <Trophy style={{ width: `${Math.round(22 * sizeRatio)}px`, height: `${Math.round(22 * sizeRatio)}px` }} />
              </div>

              <div>
                <h3 style={{ fontSize: `${Math.round(17 * sizeRatio)}px` }} className={`font-black leading-snug ${textColorClass}`}>
                  Hasil Kuis Interaktif
                </h3>
                <p style={{ fontSize: `${Math.round(11 * sizeRatio)}px` }} className={`font-medium leading-tight ${subtextColorClass}`}>
                  Kamu berhasil menyelesaikan {questionList.length} soal!
                </p>
              </div>
            </div>

            <div
              style={{
                padding: `${Math.round(8 * sizeRatio)}px ${Math.round(12 * sizeRatio)}px`,
                gap: `${Math.round(3 * sizeRatio)}px`,
              }}
              className={`rounded-2xl border w-full max-w-sm flex flex-col items-center backdrop-blur-md shrink-0 ${cardBgClass}`}
            >
              <div style={{ fontSize: `${Math.round(32 * sizeRatio)}px` }} className={`font-black font-mono leading-none ${scorePctColorClass}`}>
                {scorePct}%
              </div>
              <div style={{ fontSize: `${Math.round(12 * sizeRatio)}px` }} className={`font-extrabold ${textColorClass}`}>
                {correctAnswersCount} dari {questionList.length} Soal Benar
              </div>
              <p style={{ fontSize: `${Math.round(11 * sizeRatio)}px` }} className="text-amber-500 font-semibold leading-snug">
                {scorePct === 100
                  ? "🎉 Sempurna! Kamu menguasai materi ini!"
                  : scorePct >= 70
                  ? "👍 Bagus Sekali! Pemahaman kamu sangat baik!"
                  : "💪 Terus Berlatih! Coba lagi untuk nilai sempurna."}
              </p>
            </div>

            <div className="flex items-center justify-center gap-2 shrink-0 mt-1">
              <button
                onClick={() => setIsReviewingInContainer(true)}
                style={{
                  fontSize: `${Math.round(12 * sizeRatio)}px`,
                  padding: `${Math.round(6 * sizeRatio)}px ${Math.round(12 * sizeRatio)}px`,
                }}
                className="rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold shadow-xl flex items-center gap-1.5 transition-all hover:scale-105 cursor-pointer border border-indigo-400 shrink-0"
              >
                <Sparkles style={{ width: `${iconPx}px`, height: `${iconPx}px` }} className="text-amber-300" />
                <span>🔍 Review Soal & Pembahasan</span>
              </button>

              <button
                onClick={handleRestartQuiz}
                style={{
                  fontSize: `${Math.round(12 * sizeRatio)}px`,
                  padding: `${Math.round(6 * sizeRatio)}px ${Math.round(12 * sizeRatio)}px`,
                }}
                className="rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold shadow-xl flex items-center gap-2 transition-all hover:scale-105 cursor-pointer border border-emerald-400 shrink-0"
              >
                <RotateCcw style={{ width: `${iconPx}px`, height: `${iconPx}px` }} />
                <span>Main / Ulangi 🔄</span>
              </button>
            </div>
          </div>
        )
      ) : (
        (() => {
          const currentDisplayMode = element.explanationDisplayMode || "paged_step";
          const isShowingExplanationPage =
            (mode === "edit" && editorPreviewPage === "explanation" && !!activeQuestion.explanation) ||
            (mode === "play" &&
              activeAnswer &&
              !element.autoNext &&
              !!activeQuestion.explanation &&
              currentDisplayMode === "paged_step" &&
              editorPreviewPage === "explanation");

          // Helper to split explanation into list/page chunks if long or multi-paragraph
          const getExplanationPages = (text?: string): string[] => {
            if (!text || !text.trim()) return [];
            const paragraphs = text.split(/\n\n+/).map((p) => p.trim()).filter(Boolean);
            if (paragraphs.length > 1) {
              return paragraphs;
            }
            if (text.length > 240) {
              const lines = text.split(/\n+/).map((l) => l.trim()).filter(Boolean);
              if (lines.length > 1) return lines;
              const sentences = text.match(/[^.!?]+[.!?]+|[^.!?]+$/g) || [text];
              const pages: string[] = [];
              let currentChunk = "";
              for (const sentence of sentences) {
                if (currentChunk && (currentChunk.length + sentence.length) > 200) {
                  pages.push(currentChunk.trim());
                  currentChunk = sentence;
                } else {
                  currentChunk += (currentChunk ? " " : "") + sentence;
                }
              }
              if (currentChunk.trim()) pages.push(currentChunk.trim());
              return pages.length > 0 ? pages : [text];
            }
            return [text];
          };

          const expPages = getExplanationPages(activeQuestion.explanation);
          const totalExpPages = expPages.length;
          const safeSubPage = Math.min(explanationSubPage, Math.max(0, totalExpPages - 1));
          const currentExpText = expPages[safeSubPage] || activeQuestion.explanation;

          if (isShowingExplanationPage) {
            // PAGE 2: HALAMAN PEMBAHASAN (REUSES SAME QUESTION CONTAINER & HEADER STRUCTURE)
            return (
              <div key={`exp_page_${currentQIndex}_${safeSubPage}`} className={`relative flex-1 w-full flex flex-col justify-between gap-2.5 overflow-hidden animate-in fade-in zoom-in-95 duration-200 ${transitionAnimClass}`}>
                <div className="flex-1 flex flex-col justify-between gap-2.5 min-h-0">
                  {/* Question Text & TTS - EXACT REUSE FROM QUESTION PAGE */}
                  {(() => {
                    const qLen = activeQuestion.question?.length || 0;
                    const baseQSize = qLen > 110 ? 14 : qLen > 60 ? 16 : 18;
                    const calculatedQSize = Math.max(12, Math.round(baseQSize * sizeRatio));

                    return (
                      <div className="flex items-start justify-between gap-3 mb-0.5 shrink-0">
                        <div
                          style={{
                            fontSize: `${calculatedQSize}px`,
                            lineHeight: 1.3,
                          }}
                          className={`font-extrabold break-words flex-1 min-w-0 max-h-24 sm:max-h-28 overflow-y-auto custom-scrollbar pr-1 ${textColorClass}`}
                        >
                          <span className="flex items-start gap-2">
                            <span>{activeQuestion.question}</span>
                            {mode === "edit" && element.groupId && (
                              <Layers style={{ width: `${iconPx}px`, height: `${iconPx}px` }} className="text-amber-300 shrink-0 inline mt-1" />
                            )}
                          </span>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onSpeakText?.(activeQuestion.question);
                          }}
                          style={{
                            padding: `${Math.max(5, Math.round(7 * sizeRatio))}px`,
                            borderRadius: `${Math.max(8, Math.round(10 * sizeRatio))}px`,
                          }}
                          className="bg-indigo-500/20 hover:bg-indigo-500/40 text-indigo-300 transition-colors shrink-0 cursor-pointer"
                          title="Bacakan Soal dengan Audio AI (TTS)"
                        >
                          <Volume2 style={{ width: `${Math.max(16, Math.round(20 * sizeRatio))}px`, height: `${Math.max(16, Math.round(20 * sizeRatio))}px` }} />
                        </button>
                      </div>
                    );
                  })()}

                  {/* Explanation Content Box - Takes available middle height replacing option buttons */}
                  <div className={`flex-1 min-h-0 rounded-2xl border p-3 flex flex-col justify-between gap-2 shadow-inner overflow-y-auto custom-scrollbar ${explanationBoxClass}`}>
                    <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-2 shrink-0">
                      <span className={`font-black text-xs sm:text-sm uppercase tracking-wider flex items-center gap-1.5 ${explanationHeaderClass}`}>
                        <BookOpen className="w-4 h-4 text-amber-300 shrink-0" />
                        <span>Pembahasan Edukatif {totalExpPages > 1 ? `(${safeSubPage + 1}/${totalExpPages})` : ""}:</span>
                      </span>

                      {activeAnswer ? (
                        <span className={`text-[10px] font-black px-2 py-0.5 rounded-full border shrink-0 ${
                          activeAnswer.isCorrect
                            ? "bg-emerald-500/20 text-emerald-300 border-emerald-400/40"
                            : "bg-rose-500/20 text-rose-300 border-rose-400/40"
                        }`}>
                          {activeAnswer.isCorrect ? `✅ Benar (+${element.pointsPerQuestion || 100} PTS)` : "❌ Jawaban Belum Tepat"}
                        </span>
                      ) : (
                        totalExpPages > 1 && (
                          <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-md bg-white/10 border border-white/20 shrink-0 text-amber-300">
                            Hal. {safeSubPage + 1} / {totalExpPages}
                          </span>
                        )
                      )}
                    </div>

                    <p className={`text-xs sm:text-sm leading-relaxed whitespace-pre-line flex-1 overflow-y-auto custom-scrollbar ${explanationTextClass}`}>
                      {currentExpText}
                    </p>

                    {/* Correct Answer Reminder if Incorrect */}
                    {activeAnswer && !activeAnswer.isCorrect && (
                      <div className="p-2 rounded-xl bg-emerald-950/60 border border-emerald-500/40 text-emerald-200 text-xs font-bold flex items-center gap-2 mt-2 shrink-0">
                        <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                        <span className="truncate">Jawaban Benar: <b>{activeQuestion.options.find((o) => o.isCorrect)?.text}</b></span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Page 2 Navigation Footer */}
                <div className="flex items-center justify-between gap-2 pt-1 border-t border-white/10 shrink-0 w-full">
                  {safeSubPage > 0 ? (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setExplanationSubPage((prev) => Math.max(0, prev - 1));
                      }}
                      style={{
                        fontSize: `${Math.max(10, Math.round(12 * sizeRatio))}px`,
                        padding: `${Math.max(4, Math.round(6 * sizeRatio))}px ${Math.max(8, Math.round(12 * sizeRatio))}px`,
                      }}
                      className="rounded-xl bg-white/10 hover:bg-white/20 text-slate-200 font-bold flex items-center gap-1 transition-all cursor-pointer border border-white/20"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>Pembahasan Sblmnya</span>
                    </button>
                  ) : (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setEditorPreviewPage("question");
                      }}
                      style={{
                        fontSize: `${Math.max(10, Math.round(12 * sizeRatio))}px`,
                        padding: `${Math.max(4, Math.round(6 * sizeRatio))}px ${Math.max(8, Math.round(12 * sizeRatio))}px`,
                      }}
                      className="rounded-xl bg-white/10 hover:bg-white/20 text-slate-200 font-bold flex items-center gap-1 transition-all cursor-pointer border border-white/20"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>Lihat Soal Kembali</span>
                    </button>
                  )}

                  {safeSubPage < totalExpPages - 1 ? (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setExplanationSubPage((prev) => prev + 1);
                      }}
                      style={{
                        fontSize: `${Math.max(11, Math.round(13 * sizeRatio))}px`,
                        padding: `${Math.max(5, Math.round(7 * sizeRatio))}px ${Math.max(10, Math.round(14 * sizeRatio))}px`,
                      }}
                      className="bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold rounded-xl shadow-lg flex items-center gap-1.5 transition-all hover:scale-105 active:scale-95 cursor-pointer ml-auto shrink-0 border border-indigo-400"
                    >
                      <span>Pembahasan Lanjut ({safeSubPage + 2}/{totalExpPages}) ➔</span>
                    </button>
                  ) : (
                    <button
                      onClick={handleNextQuestion}
                      style={{
                        fontSize: `${Math.max(11, Math.round(13 * sizeRatio))}px`,
                        padding: `${Math.max(5, Math.round(7 * sizeRatio))}px ${Math.max(10, Math.round(14 * sizeRatio))}px`,
                      }}
                      className="bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold rounded-xl shadow-lg flex items-center gap-1.5 transition-all hover:scale-105 active:scale-95 cursor-pointer ml-auto shrink-0 border border-emerald-400"
                    >
                      <span>
                        {customNextButtonLabel
                          ? customNextButtonLabel({
                              currentQIndex,
                              nextQIndex: currentQIndex + 1,
                              totalQuestions: questionList.length,
                              mode,
                            })
                          : currentQIndex < questionList.length - 1
                          ? "Soal Berikutnya ➔"
                          : "Lihat Hasil Kuis 🏆"}
                      </span>
                    </button>
                  )}
                </div>
              </div>
            );
          }

          {/* PAGE 1: HALAMAN SOAL & OPSI JAWABAN (FULL CONTAINER HEIGHT) */}
          return (
            <div key={`q_page_${currentQIndex}`} className={`relative flex-1 w-full flex flex-col justify-between gap-2.5 overflow-hidden ${transitionAnimClass}`}>
              <div className="flex-1 flex flex-col justify-between gap-2.5 min-h-0">
                {/* Question Text & TTS */}
                {(() => {
                  const qLen = activeQuestion.question?.length || 0;
                  const baseQSize = qLen > 110 ? 15 : qLen > 60 ? 17 : 20;
                  const calculatedQSize = Math.max(13, Math.round(baseQSize * sizeRatio));

                  return (
                    <div className="flex items-start justify-between gap-3 mb-0.5 shrink-0">
                      <div
                        style={{
                          fontSize: `${calculatedQSize}px`,
                          lineHeight: 1.3,
                        }}
                        className={`font-extrabold break-words flex-1 min-w-0 max-h-28 sm:max-h-32 overflow-y-auto custom-scrollbar pr-1 ${textColorClass}`}
                      >
                        <span className="flex items-start gap-2">
                          <span>{activeQuestion.question}</span>
                          {mode === "edit" && element.groupId && (
                            <Layers style={{ width: `${iconPx}px`, height: `${iconPx}px` }} className="text-amber-300 shrink-0 inline mt-1" />
                          )}
                        </span>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onSpeakText?.(activeQuestion.question);
                        }}
                        style={{
                          padding: `${Math.max(5, Math.round(7 * sizeRatio))}px`,
                          borderRadius: `${Math.max(8, Math.round(10 * sizeRatio))}px`,
                        }}
                        className="bg-indigo-500/20 hover:bg-indigo-500/40 text-indigo-300 transition-colors shrink-0 cursor-pointer"
                        title="Bacakan Soal dengan Audio AI (TTS)"
                      >
                        <Volume2 style={{ width: `${Math.max(16, Math.round(20 * sizeRatio))}px`, height: `${Math.max(16, Math.round(20 * sizeRatio))}px` }} />
                      </button>
                    </div>
                  );
                })()}

                {/* Options Layout */}
                {(() => {
                  const maxOptLength = Math.max(...activeQuestion.options.map((o) => (o.text || "").length), 0);
                  const isNarrowContainer = curWidth < 400;
                  const isLongOption = maxOptLength > 30 || activeQuestion.options.length > 4;
                  const isSingleCol = isNarrowContainer || isLongOption;

                  return (
                    <div
                      style={{ gap: `${Math.max(4, Math.round(6 * sizeRatio))}px` }}
                      className={
                        isSingleCol
                          ? "flex flex-col flex-1 w-full min-h-0 overflow-y-auto custom-scrollbar pr-0.5"
                          : "grid grid-cols-2 flex-1 w-full min-h-0 overflow-y-auto custom-scrollbar pr-0.5"
                      }
                    >
                      {activeQuestion.options.map((option, optIdx) => {
                        const isSelectedOpt = activeAnswer?.selectedOptId === option.id;
                        const isCorrectOpt = option.isCorrect;
                        const letterLabel = String.fromCharCode(65 + optIdx);

                        const activeVariant = element.variant || element.gamifiedVariant || (element.quizMode === "team" ? "arcade" : "classic");
                        const isArcade = activeVariant === "arcade";

                        let btnStyle: React.CSSProperties = {
                          padding: `${Math.max(5, Math.round(7 * sizeRatio))}px ${Math.max(8, Math.round(12 * sizeRatio))}px`,
                          ...(element.themeOverride?.buttonColor && !activeAnswer ? { backgroundColor: element.themeOverride.buttonColor } : {}),
                        };

                        let statusClass = optionBtnClass;
                        if (activeAnswer) {
                          if (isCorrectOpt) {
                            statusClass = isArcade
                              ? "bg-emerald-600 border-b-4 border-emerald-700 text-white shadow-[0_4px_0_0_#047857]"
                              : "bg-emerald-600 border-emerald-400 text-white shadow-emerald-900/50";
                          } else if (isSelectedOpt && !isCorrectOpt) {
                            statusClass = isArcade
                              ? "bg-rose-600 border-b-4 border-rose-700 text-white shadow-[0_4px_0_0_#be123c]"
                              : "bg-rose-600 border-rose-400 text-white shadow-rose-900/50";
                          } else {
                            statusClass += " opacity-50";
                          }
                        } else if (isArcade) {
                          statusClass += " border-b-4 border-slate-700/80 shadow-[0_4px_0_0_rgba(0,0,0,0.35)]";
                        }

                        const optIconPx = Math.max(16, Math.round(20 * sizeRatio));
                        const optLen = option.text?.length || 0;
                        const baseOptSize = optLen > 60 ? 12 : optLen > 35 ? 13 : 15;
                        const calculatedOptSize = Math.max(11, Math.round(baseOptSize * sizeRatio));

                        return (
                          <button
                            key={option.id}
                            disabled={!!activeAnswer}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleSelectOption(option.id);
                            }}
                            style={btnStyle}
                            className={`w-full h-auto flex items-center justify-between gap-2 rounded-xl font-semibold text-left border transition-all leading-snug whitespace-normal break-words ${statusClass} ${
                              !activeAnswer
                                ? isArcade
                                  ? "hover:-translate-y-0.5 active:translate-y-1 active:border-b-0 active:shadow-none cursor-pointer"
                                  : "hover:brightness-110 active:scale-98 cursor-pointer"
                                : "cursor-default"
                            }`}
                          >
                            <div className="flex items-center gap-2 flex-1 min-w-0">
                              <span
                                style={{
                                  fontSize: `${Math.max(11, Math.round(12 * sizeRatio))}px`,
                                  width: isArcade ? `${Math.max(22, Math.round(26 * sizeRatio))}px` : undefined,
                                  height: isArcade ? `${Math.max(22, Math.round(26 * sizeRatio))}px` : undefined,
                                  padding: !isArcade ? `${Math.max(2, Math.round(3 * sizeRatio))}px ${Math.max(6, Math.round(8 * sizeRatio))}px` : undefined,
                                }}
                                className={`shrink-0 flex items-center justify-center rounded-lg font-black ${
                                  isArcade
                                    ? "bg-indigo-500/25 border border-indigo-400/40 text-indigo-300 shadow-sm"
                                    : letterBadgeClass
                                }`}
                              >
                                {letterLabel}
                              </span>
                              <span
                                style={{
                                  fontSize: `${calculatedOptSize}px`,
                                  lineHeight: 1.25,
                                }}
                                className="flex-1 min-w-0 font-semibold break-words"
                              >
                                {option.text}
                              </span>
                            </div>
                            {activeAnswer && isCorrectOpt && (
                              <CheckCircle style={{ width: `${optIconPx}px`, height: `${optIconPx}px` }} className="text-emerald-200 shrink-0 ml-1" />
                            )}
                            {activeAnswer && isSelectedOpt && !isCorrectOpt && (
                              <XCircle style={{ width: `${optIconPx}px`, height: `${optIconPx}px` }} className="text-red-200 shrink-0 ml-1" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  );
                })()}
              </div>

              {/* Legacy Inline Explanation or Review-Only Next Button */}
              {(activeAnswer || (mode === "edit" && currentDisplayMode === "direct" && !!activeQuestion.explanation)) && (
                <div className="shrink-0 w-full space-y-2 pt-1 border-t border-white/10">
                  {(currentDisplayMode === "direct" || currentDisplayMode === "ondemand") && activeQuestion.explanation && (
                    <div className="w-full space-y-1">
                      {currentDisplayMode === "ondemand" && !element.autoNext && activeAnswer && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setShowExplanationOnDemand((prev) => !prev);
                          }}
                          style={{ fontSize: `${Math.max(10, Math.round(12 * sizeRatio))}px` }}
                          className="flex items-center gap-1.5 text-indigo-300 hover:text-indigo-200 font-extrabold cursor-pointer transition-colors px-2 py-1 rounded-lg bg-indigo-500/20 border border-indigo-400/30 hover:bg-indigo-500/30 w-fit"
                        >
                          {showExplanationOnDemand ? (
                            <>
                              <EyeOff className="w-3.5 h-3.5" />
                              <span>Sembunyikan Pembahasan</span>
                            </>
                          ) : (
                            <>
                              <Eye className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
                              <span>💡 Lihat Pembahasan Soal Ini</span>
                            </>
                          )}
                        </button>
                      )}

                      {(element.autoNext || currentDisplayMode === "direct" || (currentDisplayMode === "ondemand" && showExplanationOnDemand)) && (
                        <div
                          style={{
                            padding: `${Math.max(8, Math.round(10 * sizeRatio))}px ${Math.max(10, Math.round(12 * sizeRatio))}px`,
                          }}
                          className={`rounded-xl border font-medium leading-relaxed flex items-start gap-2.5 animate-in fade-in duration-200 w-full max-h-32 overflow-y-auto custom-scrollbar shadow-md ${explanationBoxClass}`}
                        >
                          <Sparkles
                            style={{
                              width: `${Math.max(16, Math.round(18 * sizeRatio))}px`,
                              height: `${Math.max(16, Math.round(18 * sizeRatio))}px`,
                            }}
                            className={`${explanationHeaderClass} shrink-0 mt-0.5`}
                          />
                          <div className="flex-1 min-w-0">
                            <span
                              style={{ fontSize: `${Math.max(11, Math.round(13 * sizeRatio))}px` }}
                              className={`font-extrabold block mb-1 leading-snug ${explanationHeaderClass}`}
                            >
                              💡 Pembahasan Edukatif:
                            </span>
                            <span
                              style={{ fontSize: `${Math.max(11, Math.round(13 * sizeRatio))}px` }}
                              className={`break-words whitespace-normal leading-relaxed block ${explanationTextClass}`}
                            >
                              {activeQuestion.explanation}
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {activeAnswer && (
                    <div className="flex items-center justify-end gap-2 w-full">
                      <button
                        onClick={handleNextQuestion}
                        style={{
                          fontSize: `${Math.max(11, Math.round(13 * sizeRatio))}px`,
                          padding: `${Math.max(5, Math.round(7 * sizeRatio))}px ${Math.max(10, Math.round(14 * sizeRatio))}px`,
                        }}
                        className="bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold rounded-xl shadow-lg flex items-center gap-1.5 transition-all hover:scale-105 active:scale-95 cursor-pointer ml-auto shrink-0 border border-emerald-400"
                      >
                        <span>
                          {customNextButtonLabel
                            ? customNextButtonLabel({
                                currentQIndex,
                                nextQIndex: currentQIndex + 1,
                                totalQuestions: questionList.length,
                                mode,
                              })
                            : currentQIndex < questionList.length - 1
                            ? "Soal Berikutnya ➔"
                            : "Lihat Hasil Kuis 🏆"}
                        </span>
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })()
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

      {/* Review Soal & Pembahasan Modal */}
      <QuizReviewModal
        isOpen={isReviewOpen}
        onClose={() => setIsReviewOpen(false)}
        questions={questionList}
        userAnswers={userAnswers}
        teamList={element.teams}
        isTeamMode={element.quizMode === "team"}
        onSpeakText={onSpeakText}
      />
    </div>
  );
};

export const QuizElementView: React.FC<QuizElementViewProps> = (props) => {
  if (props.element.quizMode !== "standard") {
    return <TeamQuizElementView {...props} />;
  }
  return <BaseQuizElementView {...props} />;
};
