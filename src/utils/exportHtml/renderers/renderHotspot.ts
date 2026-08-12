import { HotspotElement } from "../../../types";

/**
 * Generates runtime HTML string or descriptor for HotspotElement.
 * Mirroring HotspotElementView.tsx in React Editor.
 */
export function renderHotspotHTML(element: HotspotElement): string {
  const role = element.role || "BUTTON_ACTION";
  const actionType = element.action?.type || "nextSlide";
  const label = element.label || element.buttonText || "Interaksi Hotspot";
  const shape = element.shape || "rectangle";
  const pulseColor = element.pulseColor || "sky";
  const animStyle = element.animationStyle || "ripple";

  return `
    <div id="hotspot-${element.id}" 
         class="hotspot-element shape-${shape} role-${role} anim-${animStyle} pulse-${pulseColor}"
         data-element-id="${element.id}"
         data-action-type="${actionType}"
         data-target-slide="${element.action?.targetSlideId || ''}">
      <div class="hotspot-content">
        ${element.showLabel !== false ? `<span class="hotspot-label">${escapeHtml(label)}</span>` : ''}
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
