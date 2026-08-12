import { QuizElement } from "../../../types";

/**
 * Generates runtime HTML string descriptor for QuizElement.
 * Mirroring QuizElementView.tsx & TeamQuizElementView.tsx in React Editor.
 */
export function renderQuizHTML(element: QuizElement): string {
  const preset = element.presetTheme || element.themePreset || element.themeOverride?.backgroundColor ? "custom" : "modernDark";
  const quizMode = element.quizMode || "standard";
  const questionCount = element.questions ? element.questions.length : 1;

  return `
    <div id="quiz-${element.id}" 
         class="quiz-overlay quiz-theme-${preset} mode-${quizMode}"
         data-element-id="${element.id}"
         data-quiz-mode="${quizMode}"
         data-question-count="${questionCount}"
         data-auto-next="${element.autoNext ? 'true' : 'false'}"
         data-points-per-question="${element.pointsPerQuestion || 100}">
      <div class="quiz-container-inner" id="quiz-inner-${element.id}">
        <!-- Dynamic Quiz State rendered by runtimeJs -->
      </div>
    </div>
  `;
}
