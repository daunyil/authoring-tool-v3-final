import { DropZoneElement, DraggableElement } from "../../../types";

/**
 * Generates runtime HTML string descriptors for DropZoneElement & DraggableElement.
 * Mirroring DragDropElementView.tsx in React Editor.
 */
export function renderDropZoneHTML(element: DropZoneElement): string {
  const visualMode = element.visualMode || "visible";
  const borderStyle = element.borderStyle || "dashed";
  const capacityMode = element.capacityMode || "single";

  return `
    <div id="dropzone-${element.id}" 
         class="dropzone-area mode-${visualMode} border-${borderStyle} capacity-${capacityMode}"
         data-element-id="${element.id}"
         data-accepts="${element.acceptsDraggableId || (element.acceptsDraggableIds ? element.acceptsDraggableIds.join(',') : '')}"
         data-capacity-mode="${capacityMode}">
      ${element.showLabel !== false && element.label ? `<div class="dropzone-header-badge">${escapeHtml(element.label)}</div>` : ''}
      <div class="dropzone-slot-grid" id="grid-${element.id}"></div>
    </div>
  `;
}

export function renderDraggableHTML(element: DraggableElement): string {
  return `
    <div id="draggable-${element.id}" 
         class="draggable-card"
         data-element-id="${element.id}"
         data-correct-zone="${element.correctZoneId || (element.correctZoneIds ? element.correctZoneIds.join(',') : '')}"
         draggable="true">
      ${element.src ? `<img src="${element.src}" class="draggable-img" alt="${escapeHtml(element.label)}" />` : ''}
      ${element.showLabel !== false ? `<span class="draggable-text">${escapeHtml(element.label)}</span>` : ''}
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
