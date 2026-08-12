/**
 * Pure mathematical and layout helper functions shared between the React Editor
 * and the Standalone Export HTML engine.
 */

export function calculateGridSlot(
  index: number,
  cols: number = 3,
  slotWidth: number = 120,
  slotHeight: number = 120,
  gap: number = 10
): { x: number; y: number } {
  const safeCols = Math.max(1, cols);
  const row = Math.floor(index / safeCols);
  const col = index % safeCols;
  return {
    x: col * (slotWidth + gap),
    y: row * (slotHeight + gap)
  };
}

export function calculateQuizScore(
  userAnswers: Record<number, { isCorrect: boolean }>,
  pointsPerQuestion: number = 100
): { totalScore: number; correctCount: number; answeredCount: number } {
  let correctCount = 0;
  const answeredCount = Object.keys(userAnswers).length;
  
  for (const key in userAnswers) {
    if (userAnswers[key]?.isCorrect) {
      correctCount++;
    }
  }

  return {
    totalScore: correctCount * pointsPerQuestion,
    correctCount,
    answeredCount
  };
}

export function calculatePercentageScore(score: number, total: number): number {
  if (!total || total <= 0) return 0;
  return Math.round((score / total) * 100);
}

export function clamp(val: number, min: number, max: number): number {
  return Math.min(Math.max(val, min), max);
}

export function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}
