import React, { useState, useEffect, useRef } from "react";
import { QuizTeam, EditorMode, SingleQuizQuestion } from "../../types";
import { Swords, Trophy, Crown, Medal, Shield, RotateCcw, Sparkles } from "lucide-react";
import { BaseQuizElementView, QuizElementViewProps } from "./QuizElementView";
import { QuizReviewModal } from "./QuizReviewModal";

// Custom hook for smooth number counter animation (easeOutCubic)
function useAnimatedNumber(targetValue: number, duration = 600): number {
  const [displayValue, setDisplayValue] = useState(targetValue);
  const startRef = useRef(targetValue);

  useEffect(() => {
    const start = startRef.current;
    const end = targetValue;
    if (start === end) return;

    const startTime = performance.now();
    let animationFrameId: number;

    const updateCounter = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(start + (end - start) * ease);

      setDisplayValue(current);

      if (progress < 1) {
        animationFrameId = requestAnimationFrame(updateCounter);
      } else {
        startRef.current = end;
      }
    };

    animationFrameId = requestAnimationFrame(updateCounter);

    return () => {
      cancelAnimationFrame(animationFrameId);
      startRef.current = end;
    };
  }, [targetValue, duration]);

  return displayValue;
}

const AnimatedScore: React.FC<{ value: number; duration?: number }> = ({ value, duration = 600 }) => {
  const animatedValue = useAnimatedNumber(value, duration);
  return <>{animatedValue}</>;
};

const DEFAULT_TEAMS: QuizTeam[] = [
  { id: "team_1", name: "Tim Merah", avatar: "🐉", color: "#ef4444", score: 0 },
  { id: "team_2", name: "Tim Biru", avatar: "⚡", color: "#3b82f6", score: 0 },
];

const DEFAULT_AVATARS = ["🐉", "⚡", "🦅", "🔥", "👑", "🚀", "💎", "🦊"];

interface ScorePopup {
  id: string;
  teamId: string;
  text: string;
}

export const TeamQuizElementView: React.FC<QuizElementViewProps> = (props) => {
  const { element, mode } = props;

  const teamList: QuizTeam[] =
    element.teams && element.teams.length >= 2 ? element.teams : DEFAULT_TEAMS;

  const pointsPerQuestion = element.pointsPerQuestion || 100;
  const variant = element.variant || element.gamifiedVariant || "arcade";
  const isArcade = variant === "arcade";

  const [teamScores, setTeamScores] = useState<Record<string, number>>(() => {
    const initial: Record<string, number> = {};
    teamList.forEach((t) => (initial[t.id] = 0));
    return initial;
  });

  const [teamStreaks, setTeamStreaks] = useState<Record<string, number>>(() => {
    const initial: Record<string, number> = {};
    teamList.forEach((t) => (initial[t.id] = 0));
    return initial;
  });

  const [popups, setPopups] = useState<ScorePopup[]>([]);
  const [isReviewOpen, setIsReviewOpen] = useState(false);
  const [teamUserAnswers, setTeamUserAnswers] = useState<
    Record<number, { selectedOptionId: string; isCorrect: boolean; teamId?: string; teamName?: string }>
  >({});

  // Reset scores when element or mode changes
  useEffect(() => {
    const initial: Record<string, number> = {};
    teamList.forEach((t) => {
      initial[t.id] = 0;
    });
    setTeamScores(initial);
    setTeamStreaks(initial);
    setPopups([]);
    setIsReviewOpen(false);
    setTeamUserAnswers({});
  }, [element.id, mode, teamList.length]);

  const handleAnswerSelectExtra = (qIndex: number, optionId: string, isCorrect: boolean) => {
    const activeTeamIndex = qIndex % teamList.length;
    const activeTeam = teamList[activeTeamIndex] || teamList[0];

    // Track user answers with team attribution
    setTeamUserAnswers((prev) => ({
      ...prev,
      [qIndex]: {
        selectedOptionId: optionId,
        isCorrect,
        teamId: activeTeam.id,
        teamName: activeTeam.name,
      },
    }));

    if (isCorrect) {
      const newStreak = (teamStreaks[activeTeam.id] || 0) + 1;
      setTeamStreaks((prev) => ({
        ...prev,
        [activeTeam.id]: newStreak,
      }));

      setTeamScores((prev) => ({
        ...prev,
        [activeTeam.id]: (prev[activeTeam.id] || 0) + pointsPerQuestion,
      }));

      if (element.enableComboPop !== false) {
        // Trigger escalation popup animation based on Dual VFX System
        const popupId = `popup_${Date.now()}_${Math.random()}`;
        const isRetro = element.vfxStyle === "retro_pixel" || element.enableRetroVfx;
        
        let comboText = `+${pointsPerQuestion} PTS! 🌟`;
        if (newStreak === 1) {
          comboText = isRetro ? `+${pointsPerQuestion} PTS! GREAT HIT! ⚡` : `+${pointsPerQuestion} PTS! IGNITE! 🔥`;
        } else if (newStreak === 2) {
          comboText = isRetro ? `+${pointsPerQuestion} PTS! COMBO x2! ⚡` : `+${pointsPerQuestion} PTS! FIRESTRIKE x2! ⚡🔥`;
        } else if (newStreak === 3) {
          comboText = isRetro ? `+${pointsPerQuestion} PTS! SUPER COMBO x3! 🚀` : `+${pointsPerQuestion} PTS! INFERNO x3! 🚀🔥`;
        } else if (newStreak >= 4) {
          comboText = isRetro ? `+${pointsPerQuestion} PTS! UNSTOPPABLE! 👑` : `+${pointsPerQuestion} PTS! SUPERNOVA! 👑🔥`;
        }

        setPopups((prev) => [
          ...prev,
          {
            id: popupId,
            teamId: activeTeam.id,
            text: comboText,
          },
        ]);

        // Automatic DOM Cleanup after 0.9s (GPU Acceleration Guardrail)
        setTimeout(() => {
          setPopups((prev) => prev.filter((p) => p.id !== popupId));
        }, 900);
      }
    } else {
      setTeamStreaks((prev) => ({
        ...prev,
        [activeTeam.id]: 0,
      }));
    }
  };

  const handleRestartExtra = () => {
    const initial: Record<string, number> = {};
    teamList.forEach((t) => (initial[t.id] = 0));
    setTeamScores(initial);
    setTeamStreaks(initial);
    setPopups([]);
    setIsReviewOpen(false);
    setTeamUserAnswers({});
  };

  const maxScore = Math.max(...(Object.values(teamScores) as number[]), 1);

  // Header extension: Scoreboard & Turn Indicator at the TOP of the base quiz
  const renderTeamHeader = ({
    currentQIndex,
    totalQuestions,
    sizeRatio,
    userAnswers,
    onSetQIndex,
    isFinished,
  }: {
    currentQIndex: number;
    totalQuestions: number;
    sizeRatio: number;
    activeAnswer?: { selectedOptId: string; isCorrect: boolean };
    userAnswers: Record<number, { selectedOptId: string; isCorrect: boolean }>;
    onSetQIndex?: (index: number) => void;
    isFinished?: boolean;
  }) => {
    // Completely hide/unmount gameplay headers when quiz is finished on Leaderboard view
    if (isFinished) {
      return null;
    }

    const activeTeamIndex = currentQIndex % teamList.length;
    const activeTeam = teamList[activeTeamIndex] || teamList[0];
    const activeAvatar = activeTeam.avatar || DEFAULT_AVATARS[activeTeamIndex % DEFAULT_AVATARS.length];
    const activeStreak = teamStreaks[activeTeam.id] || 0;

    const iconPx = Math.round(18 * sizeRatio);
    const titleFontSize = Math.round(14 * sizeRatio);
    const badgeFontSize = Math.round(12 * sizeRatio);

    return (
      <div className="w-full shrink-0 mb-2 border-b border-white/10 pb-2 flex flex-col gap-1.5">
        {/* CSS Keyframes for Horizontal Side-Drift +100 PTS Animation */}
        <style>{`
          @keyframes sidePopDrift {
            0% {
              opacity: 0;
              transform: scale(0.5) translateX(0px);
            }
            25% {
              opacity: 1;
              transform: scale(1.2) translateX(4px);
            }
            75% {
              opacity: 0.95;
              transform: scale(1.1) translateX(12px);
            }
            100% {
              opacity: 0;
              transform: scale(0.9) translateX(18px);
            }
          }
          .animate-side-pop {
            animation: sidePopDrift 0.8s ease-out forwards;
          }
        `}</style>

        {/* Top Bar: Compact Slim Mini Bar */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span
              style={{
                fontSize: `${badgeFontSize}px`,
                padding: `${Math.round(2 * sizeRatio)}px ${Math.round(8 * sizeRatio)}px`,
              }}
              className="font-black uppercase tracking-wider bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 rounded-md flex items-center gap-1 shrink-0 shadow-sm"
            >
              <Swords style={{ width: `${Math.round(12 * sizeRatio)}px`, height: `${Math.round(12 * sizeRatio)}px` }} />
              <span>{isArcade ? "BATTLE ARENA ⚔️" : "GAME TIM"}</span>
            </span>

            <span
              style={{
                fontSize: `${badgeFontSize}px`,
                padding: `${Math.round(2 * sizeRatio)}px ${Math.round(8 * sizeRatio)}px`,
              }}
              className="font-bold bg-white/15 rounded-full text-slate-100 shrink-0"
            >
              Soal {currentQIndex + 1} / {totalQuestions}
            </span>

            {/* Active Team Win Streak Flame Badge */}
            {element.enableStreakFlame !== false && activeStreak >= 2 && (
              <span
                style={{
                  fontSize: `${badgeFontSize}px`,
                  padding: `${Math.round(2 * sizeRatio)}px ${Math.round(8 * sizeRatio)}px`,
                }}
                className="font-black bg-gradient-to-r from-amber-500 via-orange-500 to-red-500 text-slate-950 rounded-full flex items-center gap-1 shrink-0 shadow-md animate-flame-pulse"
              >
                <span>🔥</span>
                <span>{activeTeam.name} Streak {activeStreak}x!</span>
              </span>
            )}
          </div>

          {/* Right Controls: Clickable Question Progress Dots in All Modes */}
          <div className="flex items-center gap-1 shrink-0">
            {Array.from({ length: totalQuestions }).map((_, idx) => {
              const ans = userAnswers[idx];
              let dotColor = "bg-white/20 border-white/20";
              if (ans) {
                dotColor = ans.isCorrect
                  ? "bg-emerald-500 border-emerald-300 shadow-emerald-500/50"
                  : "bg-rose-500 border-rose-300 shadow-rose-500/50";
              } else if (idx === currentQIndex) {
                dotColor = "bg-amber-400 border-amber-200 animate-pulse ring-2 ring-amber-400/50";
              }

              const dotPx = Math.round(9 * sizeRatio);
              return (
                <button
                  key={idx}
                  onClick={(e) => {
                    e.stopPropagation();
                    onSetQIndex?.(idx);
                  }}
                  style={{ width: `${dotPx}px`, height: `${dotPx}px` }}
                  className={`rounded-full border transition-all cursor-pointer hover:scale-125 ${dotColor}`}
                  title={`Soal ${idx + 1}`}
                />
              );
            })}
          </div>
        </div>

        {/* Live VS Scoreboard Stage */}
        <div
          className={`grid gap-1.5 sm:gap-2 pt-0.5 relative items-stretch ${
            teamList.length <= 2
              ? "grid-cols-2"
              : teamList.length === 3
              ? "grid-cols-3"
              : "grid-cols-2 sm:grid-cols-4"
          }`}
        >
          {/* Circular VS Badge Centered Between 2 Teams */}
          {teamList.length === 2 && (
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 shrink-0 z-20 pointer-events-none">
              <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-slate-950 border-2 border-amber-400 flex flex-col items-center justify-center shrink-0 shadow-[0_0_12px_rgba(251,191,36,0.6)] select-none">
                <Swords className="w-3 h-3 text-amber-300 -mb-0.5 shrink-0" />
                <span className="text-amber-400 font-black text-[9px] md:text-[10px] leading-none tracking-wider">
                  VS
                </span>
              </div>
            </div>
          )}

          {teamList.map((team, idx) => {
            const isCurrentTurn = idx === activeTeamIndex;
            const score = teamScores[team.id] || 0;
            const avatar = team.avatar || DEFAULT_AVATARS[idx % DEFAULT_AVATARS.length];
            const isManyTeams = teamList.length >= 4;

            // Determine dynamic active turn styling & Card Aura Evolution based on win streak
            const getActiveTurnStyle = () => {
              const teamStreak = teamStreaks[team.id] || 0;
              const isFirestrike = element.vfxStyle === "fire_strike" || !element.enableRetroVfx;

              // Streak 3x+ Critical Mode: Cyan Neon Fire Aura
              if (isFirestrike && teamStreak >= 3) {
                return "bg-gradient-to-r from-cyan-600 via-teal-500 to-cyan-600 border-2 border-cyan-300 shadow-[0_0_30px_rgba(6,182,212,1)] text-white rounded-2xl animate-pulse";
              }

              // Streak 2x: Orange Fire
              if (isFirestrike && teamStreak === 2) {
                return "bg-gradient-to-r from-amber-600 via-orange-600 to-amber-600 border-2 border-orange-400 shadow-[0_0_22px_rgba(249,115,22,0.8)] text-white rounded-2xl animate-pulse";
              }

              const color = (team.color || "").toLowerCase();
              const name = (team.name || "").toLowerCase();

              // Blue Team
              if (
                color.includes("3b82f6") ||
                color.includes("2563eb") ||
                color.includes("blue") ||
                name.includes("biru") ||
                name.includes("blue") ||
                (idx === 1 && !name.includes("merah") && !color.includes("ef4444"))
              ) {
                return "bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-600 border-2 border-blue-400/90 shadow-[0_0_20px_rgba(59,130,246,0.6)] text-white rounded-2xl";
              }

              // Green Team
              if (
                color.includes("10b981") ||
                color.includes("green") ||
                name.includes("hijau")
              ) {
                return "bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-600 border-2 border-emerald-400/90 shadow-[0_0_20px_rgba(16,185,129,0.6)] text-white rounded-2xl";
              }

              // Red/Rose Team
              return "bg-gradient-to-r from-rose-600 via-pink-600 to-rose-600 border-2 border-rose-400/90 shadow-[0_0_20px_rgba(244,63,94,0.6)] text-white rounded-2xl";
            };

            const cardPadding = isManyTeams
              ? `${Math.max(4, Math.round(5 * sizeRatio))}px ${Math.max(6, Math.round(8 * sizeRatio))}px`
              : `${Math.max(6, Math.round(8 * sizeRatio))}px ${Math.max(8, Math.round(12 * sizeRatio))}px`;

            return (
              <div
                key={team.id}
                style={{ padding: cardPadding }}
                className={`relative flex flex-col justify-between min-h-[50px] sm:min-h-[56px] transition-all overflow-hidden ${
                  isCurrentTurn
                    ? getActiveTurnStyle()
                    : "bg-slate-900/90 border border-slate-700/80 text-slate-300 rounded-2xl"
                }`}
              >
                {/* Top Row: Avatar + Team Name (Left) & GILIRAN / WAIT / STREAK Badge (Right) */}
                <div className="flex items-center justify-between gap-1 w-full min-w-0">
                  <div className="flex items-center gap-1 min-w-0 flex-1 truncate">
                    <span className="text-xs sm:text-sm shrink-0">{avatar}</span>
                    <span
                      style={{
                        fontSize: isManyTeams
                          ? `${Math.max(10, Math.round(11 * sizeRatio))}px`
                          : `${Math.max(11, Math.round(13 * sizeRatio))}px`,
                      }}
                      className="font-black truncate uppercase tracking-wide leading-tight text-white"
                    >
                      {team.name}
                    </span>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    {teamStreaks[team.id] && teamStreaks[team.id] >= 2 ? (
                      <span className="bg-gradient-to-r from-amber-500 via-orange-500 to-red-500 text-slate-950 font-black text-[8px] sm:text-[9px] px-1.5 py-0.5 rounded-full uppercase tracking-wider flex items-center gap-0.5 animate-flame-pulse shadow-sm shrink-0">
                        🔥{teamStreaks[team.id]}x
                      </span>
                    ) : null}
                    {isCurrentTurn ? (
                      <span className="bg-amber-400 text-slate-950 text-[9px] sm:text-[10px] font-black px-1.5 sm:px-2 py-0.5 rounded-full uppercase tracking-wider shrink-0 flex items-center gap-0.5 shadow-sm">
                        ⚡ GILIRAN
                      </span>
                    ) : (
                      <span className="bg-slate-800/80 text-slate-400 border border-slate-700/60 text-[8px] sm:text-[9px] font-extrabold px-1.5 py-0.5 rounded-full uppercase tracking-widest shrink-0">
                        WAIT
                      </span>
                    )}
                  </div>
                </div>

                {/* Bottom Row: Score Number (Left) & PTS Label (Right) */}
                <div className="flex items-end justify-between w-full mt-1">
                  <div className="flex items-center gap-1.5 relative">
                    <span
                      style={{
                        fontSize: isManyTeams
                          ? `${Math.max(16, Math.round(20 * sizeRatio))}px`
                          : `${Math.max(18, Math.round(24 * sizeRatio))}px`,
                      }}
                      className={`font-black font-mono leading-none tracking-tight ${
                        isCurrentTurn ? "text-amber-300 drop-shadow-sm" : "text-slate-300"
                      }`}
                    >
                      <AnimatedScore value={score} />
                    </span>

                    {/* Horizontal Side-Pop "+100 PTS!" Animation with GPU Acceleration Guardrail */}
                    {popups
                      .filter((p) => p.teamId === team.id)
                      .map((p) => {
                        const isRightCol = (idx + 1) % 2 === 0 || (isManyTeams && idx >= 2);
                        return (
                          <span
                            key={p.id}
                            style={{ willChange: "transform, opacity" }}
                            className={`animate-side-pop pointer-events-none absolute top-1/2 -translate-y-1/2 whitespace-nowrap font-black text-yellow-300 text-xs md:text-sm drop-shadow-[0_0_12px_rgba(250,204,21,0.95)] z-30 [text-shadow:_1px_1px_0_#000] ${
                              isRightCol ? "right-full mr-1.5" : "left-full ml-1.5"
                            }`}
                          >
                            {p.text}
                          </span>
                        );
                      })}
                  </div>

                  <span
                    className={`text-[9px] sm:text-[10px] md:text-xs font-black uppercase tracking-wider ${
                      isCurrentTurn ? "text-amber-200/90" : "text-slate-400"
                    }`}
                  >
                    PTS
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  // Custom victory screen for Team Leaderboard (Supports 3D Gamified Podium)
  const renderTeamVictoryScreen = ({
    onRestart,
    sizeRatio,
    onShowReviewInContainer,
  }: {
    onRestart: () => void;
    sizeRatio: number;
    onShowReviewInContainer: () => void;
  }) => {
    const sortedTeams = [...teamList].sort(
      (a, b) => (teamScores[b.id] || 0) - (teamScores[a.id] || 0)
    );
    const winningTeam = sortedTeams[0];
    const preset = element.presetTheme || element.themePreset || "modernDark";
    const isLight = preset === "softPastel";
    const textMainClass = isLight ? "text-slate-800" : "text-white";
    const textSubClass = isLight ? "text-slate-600" : "text-slate-300";

    const winnerAvatar = winningTeam?.avatar || DEFAULT_AVATARS[0];

    return (
      <div
        style={{ gap: `${Math.max(6, Math.round(8 * sizeRatio))}px` }}
        className="flex-1 min-h-0 w-full h-full flex flex-col items-center justify-between text-center p-2 md:p-3 animate-in fade-in zoom-in-95 duration-200 overflow-hidden"
      >
        {/* Top Header: Clean, Slim Title Bar */}
        <div className="flex items-center justify-between w-full border-b border-white/10 pb-2 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <span className="bg-amber-400/20 border border-amber-400/40 p-1.5 rounded-xl text-amber-300 shrink-0 shadow-sm">
              <Trophy className="w-4 h-4 md:w-5 md:h-5 text-amber-300" />
            </span>
            <div className="text-left min-w-0">
              <h3 className={`font-black text-xs md:text-sm leading-tight tracking-wide ${textMainClass}`}>
                🏆 REKAP HASIL PERTANDINGAN
              </h3>
              <p className={`text-[10px] md:text-xs font-semibold ${textSubClass}`}>
                Klasemen Akhir Game Tim
              </p>
            </div>
          </div>
          <span className="bg-amber-400 text-slate-950 font-black px-2.5 py-1 rounded-full text-[10px] uppercase tracking-wider shrink-0 shadow-md">
            SELESAI 🏁
          </span>
        </div>

        {/* Victory Announcement Banner */}
        <div className="w-full max-w-md bg-gradient-to-r from-amber-500/20 via-yellow-400/25 to-amber-500/20 border border-amber-400/40 py-1.5 px-3 rounded-2xl flex items-center justify-center gap-2 text-amber-300 font-black text-xs md:text-sm shadow-sm shrink-0">
          <Crown className="w-4 h-4 text-amber-300 fill-amber-300 shrink-0" />
          <span className="truncate uppercase tracking-wider">
            {winningTeam ? `${winningTeam.name} JUARA 1!` : "PERTANDINGAN SELESAI!"}
          </span>
          <span className="shrink-0">🎉</span>
        </div>

        {/* 3D Gamified Podium Stage */}
        <div className="w-full flex-1 min-h-0 flex flex-col justify-center items-center my-1 overflow-hidden">
          <div className="flex items-end justify-center gap-2.5 sm:gap-4 w-full max-w-lg h-full max-h-[220px] px-1 pt-2 pb-1">
            {/* 2nd Place Podium (Silver - Left) */}
            {sortedTeams[1] && (
              <div className="flex flex-col items-center justify-between w-1/3 h-[85%] bg-gradient-to-t from-slate-900 via-slate-800 to-slate-700 border-2 border-slate-300/80 rounded-2xl p-2.5 shadow-xl relative min-w-0">
                <div className="flex flex-col items-center w-full">
                  <span className="bg-slate-800 text-slate-200 border border-slate-500 text-[9px] md:text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider mb-1 shadow-sm flex items-center gap-1">
                    <Medal className="w-3 h-3 text-slate-300" /> #2
                  </span>
                  <span className="text-2xl md:text-3xl drop-shadow">{sortedTeams[1].avatar || "⚡"}</span>
                  <span className="text-xs md:text-sm font-black text-slate-100 uppercase tracking-wide truncate w-full px-1 mt-0.5">
                    {sortedTeams[1].name}
                  </span>
                </div>
                <div className="bg-slate-900/90 text-amber-300 font-black font-mono text-xs md:text-sm py-1 px-2 rounded-xl border border-slate-700/80 w-full text-center shadow-inner">
                  <AnimatedScore value={teamScores[sortedTeams[1].id] || 0} /> PTS
                </div>
              </div>
            )}

            {/* 1st Place Podium (Gold - Center - Highest) */}
            {winningTeam && (
              <div className="flex flex-col items-center justify-between w-2/5 h-[100%] bg-gradient-to-t from-amber-950 via-amber-600 to-yellow-400 border-2 border-yellow-200 text-slate-950 rounded-2xl p-3 shadow-[0_0_25px_rgba(245,158,11,0.6)] relative z-10 min-w-0 transition-transform hover:scale-[1.02]">
                <div className="flex flex-col items-center w-full">
                  <span className="bg-yellow-300 text-slate-950 border border-yellow-100 text-[10px] md:text-xs font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider mb-1 shadow-md flex items-center gap-1">
                    <Trophy className="w-3 h-3 text-slate-950 fill-slate-950" /> #1 JUARA
                  </span>
                  <span className="text-3xl md:text-4xl drop-shadow-md my-0.5">{winnerAvatar}</span>
                  <span className="text-xs md:text-sm font-black text-slate-950 uppercase tracking-wide truncate w-full px-1">
                    {winningTeam.name}
                  </span>
                </div>
                <div className="bg-yellow-300 text-slate-950 font-black font-mono text-sm md:text-base py-1 px-2.5 rounded-xl border border-yellow-100 w-full text-center shadow-md">
                  <AnimatedScore value={teamScores[winningTeam.id] || 0} /> PTS
                </div>
              </div>
            )}

            {/* 3rd Place Podium (Bronze - Right, if 3+ teams) */}
            {sortedTeams[2] && (
              <div className="flex flex-col items-center justify-between w-1/3 h-[75%] bg-gradient-to-t from-amber-950 via-amber-900 to-amber-700 border-2 border-amber-600/80 rounded-2xl p-2.5 shadow-lg relative min-w-0">
                <div className="flex flex-col items-center w-full">
                  <span className="bg-amber-900/80 text-amber-200 border border-amber-600 text-[9px] md:text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider mb-1 shadow-sm flex items-center gap-1">
                    <Medal className="w-3 h-3 text-amber-400" /> #3
                  </span>
                  <span className="text-2xl md:text-3xl drop-shadow">{sortedTeams[2].avatar || "🦅"}</span>
                  <span className="text-xs md:text-sm font-black text-amber-100 uppercase tracking-wide truncate w-full px-1 mt-0.5">
                    {sortedTeams[2].name}
                  </span>
                </div>
                <div className="bg-amber-950/90 text-amber-300 font-black font-mono text-xs md:text-sm py-1 px-2 rounded-xl border border-amber-800/80 w-full text-center shadow-inner">
                  <AnimatedScore value={teamScores[sortedTeams[2].id] || 0} /> PTS
                </div>
              </div>
            )}
          </div>

          {/* Teams #4+ Standings list if any */}
          {sortedTeams.length > 3 && (
            <div className="w-full max-w-md flex flex-col gap-1 overflow-y-auto max-h-24 px-1 py-1 border-t border-white/10 shrink-0 mt-1">
              {sortedTeams.slice(3).map((team, idx) => (
                <div key={team.id} className="flex items-center justify-between text-xs bg-slate-900/90 px-3 py-1.5 rounded-xl border border-slate-700">
                  <span className="font-bold text-slate-200 truncate">#{idx + 4} {team.avatar || "🎮"} {team.name}</span>
                  <span className="font-mono font-black text-amber-400"><AnimatedScore value={teamScores[team.id] || 0} /> PTS</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Action Buttons: Review Pembahasan + Play/Restart Game */}
        <div className="flex flex-wrap items-center justify-center gap-2 mt-1 shrink-0">
          <button
            onClick={onShowReviewInContainer}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold shadow-md flex items-center justify-center gap-2 transition-all hover:scale-105 active:scale-95 cursor-pointer border border-indigo-400 text-xs uppercase tracking-wider"
          >
            <Sparkles className="w-4 h-4 text-amber-300" />
            <span>🔍 REVIEW SOAL & PEMBAHASAN</span>
          </button>
          <button
            onClick={onRestart}
            className="px-5 py-2 rounded-xl bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 hover:from-amber-300 hover:to-yellow-300 text-slate-950 font-black shadow-md flex items-center justify-center gap-2 transition-all hover:scale-105 active:scale-95 cursor-pointer border border-yellow-200 text-xs uppercase tracking-wider"
          >
            <RotateCcw className="w-4 h-4 text-slate-950" />
            <span>MAIN / ULANGI GAME 🎮</span>
          </button>
        </div>
      </div>
    );
  };

  const renderCustomNextButtonLabel = ({
    nextQIndex,
    totalQuestions,
    mode: currentMode,
  }: {
    currentQIndex: number;
    nextQIndex: number;
    totalQuestions: number;
    mode: EditorMode;
  }) => {
    if (nextQIndex < totalQuestions) {
      const nextTeamIndex = nextQIndex % teamList.length;
      const nextTeam = teamList[nextTeamIndex] || teamList[0];
      const avatar = nextTeam.avatar || DEFAULT_AVATARS[nextTeamIndex % DEFAULT_AVATARS.length];

      return (
        <span className="flex items-center gap-1.5 font-black uppercase tracking-wide">
          <span>⚡ GILIRAN:</span>
          <span className="flex items-center gap-1 text-amber-200">
            <span>{avatar}</span>
            <span>{nextTeam.name}</span>
          </span>
          <span>➔</span>
        </span>
      );
    }

    return (
      <span className="flex items-center gap-1.5 font-black uppercase tracking-wide">
        <span>🏆 LIHAT HASIL GAME TIM</span>
      </span>
    );
  };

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

  return (
    <>
      <BaseQuizElementView
        {...props}
        headerExtension={renderTeamHeader}
        customVictoryScreen={renderTeamVictoryScreen}
        customNextButtonLabel={renderCustomNextButtonLabel}
        onAnswerSelectExtra={handleAnswerSelectExtra}
        onRestartExtra={handleRestartExtra}
      />
      <QuizReviewModal
        isOpen={isReviewOpen}
        onClose={() => setIsReviewOpen(false)}
        questions={questionList}
        userAnswers={teamUserAnswers}
        teamList={teamList}
        isTeamMode={true}
        onSpeakText={props.onSpeakText}
      />
    </>
  );
};
