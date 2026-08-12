import { MemoryMatchElement } from "../../../types";

/**
 * Generates runtime HTML string descriptor for MemoryMatchElement.
 * Mirroring MemoryMatchElementView.tsx in React Editor.
 */
export function renderMemoryMatchHTML(element: MemoryMatchElement): string {
  const pairCount = element.pairs ? element.pairs.length : 0;
  const title = element.title || "Game Catur Memori (Memory Match)";

  return `
    <div id="memory-${element.id}" 
         class="memory-game-container"
         data-element-id="${element.id}"
         data-pair-count="${pairCount}">
      ${element.showTitle !== false ? `<div class="memory-game-title">${escapeHtml(title)}</div>` : ''}
      <div class="memory-board-grid" id="memory-grid-${element.id}">
        <!-- Memory cards grid dynamically initialized by runtimeJs -->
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
