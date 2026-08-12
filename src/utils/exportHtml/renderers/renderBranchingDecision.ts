import { BranchingDecisionElement } from "../../../types";

/**
 * Generates runtime HTML string descriptor for BranchingDecisionElement.
 * Mirroring BranchingDecisionElementView.tsx in React Editor.
 */
export function renderBranchingDecisionHTML(element: BranchingDecisionElement): string {
  const theme = element.cardTheme || "glassDark";
  const optionLayout = element.optionLayout || "list";

  return `
    <div id="branching-${element.id}" 
         class="branching-decision-card theme-${theme} layout-${optionLayout}"
         data-element-id="${element.id}"
         data-card-theme="${theme}"
         data-layout="${optionLayout}">
      ${element.showTitle !== false && element.title ? `<h3 class="branching-title">${escapeHtml(element.title)}</h3>` : ''}
      ${element.description ? `<p class="branching-description">${escapeHtml(element.description)}</p>` : ''}
      <div class="branching-options-container" id="branching-opts-${element.id}">
        <!-- Options rendered dynamically by runtimeJs -->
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
