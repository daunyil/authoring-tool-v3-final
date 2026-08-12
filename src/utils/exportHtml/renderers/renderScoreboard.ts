import { ScoreboardElement } from "../../../types";

/**
 * Generates runtime HTML string descriptor for ScoreboardElement.
 * Mirroring ScoreboardElementView.tsx in React Editor.
 */
export function renderScoreboardHTML(element: ScoreboardElement): string {
  const title = element.title || "Papan Skor Interaktif";

  return `
    <div id="scoreboard-${element.id}" 
         class="scoreboard-overlay"
         data-element-id="${element.id}">
      ${element.showTitle !== false ? `<div class="scoreboard-header">${escapeHtml(title)}</div>` : ''}
      <div class="scoreboard-body" id="scoreboard-body-${element.id}">
        <!-- Scoreboard rows rendered dynamically by runtimeJs -->
      </div>
    </div>
  `;
}

function escapeHtml(str: string): string {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
