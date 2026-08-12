import { SlideElement } from "../../../types";
import { renderHotspotHTML } from "./renderHotspot";
import { renderQuizHTML } from "./renderQuiz";
import { renderDropZoneHTML, renderDraggableHTML } from "./renderDragDrop";
import { renderMemoryMatchHTML } from "./renderMemoryMatch";
import { renderBranchingDecisionHTML } from "./renderBranchingDecision";
import { renderScoreboardHTML } from "./renderScoreboard";

/**
 * Main element HTML dispatcher using TypeScript Exhaustive Checking.
 * Guarantees that every single SlideElement type in React is strictly mapped in Export HTML.
 */
export function renderElementHTML(element: SlideElement): string {
  switch (element.type) {
    case "hotspot":
      return renderHotspotHTML(element);
    case "quiz":
      return renderQuizHTML(element);
    case "dropZone":
      return renderDropZoneHTML(element);
    case "draggable":
      return renderDraggableHTML(element);
    case "memoryMatch":
      return renderMemoryMatchHTML(element);
    case "branchingDecision":
      return renderBranchingDecisionHTML(element);
    case "scoreboard":
      return renderScoreboardHTML(element);
    default: {
      // TypeScript will force a compile-time build error if a new element type is added to SlideElement without being mapped!
      const _exhaustiveCheck: never = element;
      return _exhaustiveCheck;
    }
  }
}
