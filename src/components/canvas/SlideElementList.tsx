import React from "react";
import {
  Project,
  Slide,
  SlideElement,
  HotspotElement,
  DraggableElement,
  QuizElement,
  EditorMode,
} from "../../types";
import { HotspotElementView } from "../elements/HotspotElementView";
import { DropZoneElementView, DraggableElementView } from "../elements/DragDropElementView";
import { QuizElementView } from "../elements/QuizElementView";
import { MemoryMatchElementView } from "../elements/MemoryMatchElementView";
import { ScoreboardElementView } from "../elements/ScoreboardElementView";
import { BranchingDecisionElementView } from "../elements/BranchingDecisionElementView";
import { DecisionOption } from "../../types";

interface SlideElementListProps {
  slide: Slide;
  project: Project;
  mode: EditorMode;
  selectedIds: string[];
  dragState: Record<string, { x: number; y: number; isPlaced: boolean }>;
  shakingId: string | null;
  activeDraggingId?: string | null;
  quizAnswers: Record<string, { selectedOptId: string; isCorrect: boolean }>;
  memoryState: Record<
    string,
    { flippedCards: { id: string; pairId: string; cardType: "A" | "B"; content: string }[]; matchedPairIds: string[] }
  >;
  showHotspotHint: boolean;
  scale?: number;
  isXRayActive?: boolean;
  visitedHotspotIds?: Set<string>;
  completedSlideIds?: Set<string>;
  onUpdateElementTransform?: (
    elementId: string,
    newTransform: { x: number; y: number; width: number; height: number }
  ) => void;
  onUpdateElement?: (element: SlideElement) => void;
  startTimeRef: React.MutableRefObject<number>;
  setMemoryState: React.Dispatch<React.SetStateAction<any>>;
  setQuizAnswers: React.Dispatch<React.SetStateAction<any>>;
  setDragState: React.Dispatch<React.SetStateAction<any>>;
  onPointerDown: (
    e: React.PointerEvent,
    element: SlideElement,
    initialX: number,
    initialY: number
  ) => void;
  onHotspotClick: (element: HotspotElement) => void;
  onQuizSelect: (quiz: QuizElement, optionId: string) => void;
  onSpeakText?: (text: string) => void;
  onEditElement?: (element: SlideElement) => void;
  onDeleteElement?: (elementId: string) => void;
  onSelectBranchingOption?: (option: DecisionOption) => void;
}

export const SlideElementList: React.FC<SlideElementListProps> = ({
  slide,
  project,
  mode,
  selectedIds,
  dragState,
  shakingId,
  activeDraggingId,
  quizAnswers,
  memoryState,
  showHotspotHint,
  scale = 1,
  isXRayActive = false,
  visitedHotspotIds,
  completedSlideIds,
  onUpdateElementTransform,
  onUpdateElement,
  startTimeRef,
  setMemoryState,
  setQuizAnswers,
  setDragState,
  onPointerDown,
  onHotspotClick,
  onQuizSelect,
  onSpeakText,
  onEditElement,
  onDeleteElement,
  onSelectBranchingOption,
}) => {
  // Find the single next active (unvisited & unlocked) hotspot on this slide for Guided Progression
  const slideHotspots = slide.elements.filter(
    (e): e is HotspotElement => e.type === "hotspot"
  );
  const firstUnvisitedHotspot = slideHotspots.find((h) => {
    const reqIds = h.requiredCompletedSlideIds || [];
    const isLocked =
      mode === "play" &&
      !!h.isLocked &&
      reqIds.length > 0 &&
      reqIds.some((sId) => !completedSlideIds?.has(sId));
    return !visitedHotspotIds?.has(h.id) && !isLocked;
  });

  // Sort elements so dropZone rendering happens BEFORE draggable rendering in DOM,
  // guaranteeing draggables are never submerged or dimmed under dropZones.
  const sortedElements = [...slide.elements].sort((a, b) => {
    if (a.type === "dropZone" && b.type !== "dropZone") return -1;
    if (a.type !== "dropZone" && b.type === "dropZone") return 1;
    if (a.type === "draggable" && b.type !== "draggable") return 1;
    if (a.type !== "draggable" && b.type === "draggable") return -1;
    return 0;
  });

  return (
    <>
      {sortedElements.map((element) => {
        const isSelected = selectedIds.includes(element.id) && mode === "edit";

        if (element.type === "hotspot") {
          const reqIds = element.requiredCompletedSlideIds || [];
          const isLocked =
            mode === "play" &&
            !!element.isLocked &&
            reqIds.length > 0 &&
            reqIds.some((sId) => !completedSlideIds?.has(sId));

          const isNextActiveHotspot = firstUnvisitedHotspot?.id === element.id;

          return (
            <HotspotElementView
              key={element.id}
              element={element}
              mode={mode}
              isSelected={isSelected}
              selectedCount={selectedIds.length}
              slides={project.slides}
              showHintPulse={showHotspotHint && isNextActiveHotspot}
              scale={scale}
              isXRayActive={isXRayActive}
              isVisited={visitedHotspotIds?.has(element.id)}
              isLocked={isLocked}
              isShaking={shakingId === element.id}
              onUpdateElementTransform={onUpdateElementTransform}
              onUpdateElement={onUpdateElement}
              onPointerDown={onPointerDown}
              onHotspotClick={onHotspotClick}
              onEditElement={onEditElement}
              onDeleteElement={onDeleteElement}
            />
          );
        }

        if (element.type === "dropZone") {
          const matchingDrag = slide.elements.find(
            (el): el is DraggableElement =>
              el.type === "draggable" && (el.correctZoneId === element.id || element.acceptsDraggableId === el.id)
          );
          const isMatched = matchingDrag ? !!dragState[matchingDrag.id]?.isPlaced : false;

          return (
            <DropZoneElementView
              key={element.id}
              element={element}
              allElements={slide.elements}
              mode={mode}
              isSelected={isSelected}
              selectedCount={selectedIds.length}
              isMatched={isMatched}
              isTargetActive={!!activeDraggingId}
              scale={scale}
              isXRayActive={isXRayActive}
              onUpdateElementTransform={onUpdateElementTransform}
              onPointerDown={onPointerDown}
              onEditElement={onEditElement}
              onDeleteElement={onDeleteElement}
            />
          );
        }

        if (element.type === "draggable") {
          const pos = dragState[element.id] || {
            x: element.initialTransform.x,
            y: element.initialTransform.y,
            isPlaced: false,
          };
          const isShaking = shakingId === element.id;

          return (
            <DraggableElementView
              key={element.id}
              element={element}
              allElements={slide.elements}
              mode={mode}
              isSelected={isSelected}
              selectedCount={selectedIds.length}
              pos={pos}
              isShaking={isShaking}
              isHeld={activeDraggingId === element.id}
              scale={scale}
              isXRayActive={isXRayActive}
              onUpdateElementTransform={onUpdateElementTransform}
              onPointerDown={onPointerDown}
              onEditElement={onEditElement}
              onDeleteElement={onDeleteElement}
            />
          );
        }

        if (element.type === "quiz") {
          const answerState = quizAnswers[element.id];

          return (
            <QuizElementView
              key={element.id}
              element={element}
              mode={mode}
              isSelected={isSelected}
              selectedCount={selectedIds.length}
              answerState={answerState}
              scale={scale}
              onUpdateElementTransform={onUpdateElementTransform}
              onPointerDown={onPointerDown}
              onQuizSelect={onQuizSelect}
              onSpeakText={onSpeakText}
              onEditElement={onEditElement}
              onDeleteElement={onDeleteElement}
            />
          );
        }

        if (element.type === "memoryMatch") {
          const memData = memoryState[element.id] || { flippedCards: [], matchedPairIds: [] };

          return (
            <MemoryMatchElementView
              key={element.id}
              element={element}
              mode={mode}
              isSelected={isSelected}
              selectedCount={selectedIds.length}
              memData={memData}
              setMemoryState={setMemoryState}
              onPointerDown={onPointerDown}
              onEditElement={onEditElement}
              onDeleteElement={onDeleteElement}
            />
          );
        }

        if (element.type === "scoreboard") {
          return (
            <ScoreboardElementView
              key={element.id}
              element={element}
              project={project}
              mode={mode}
              isSelected={isSelected}
              selectedCount={selectedIds.length}
              quizAnswers={quizAnswers}
              dragState={dragState}
              memoryState={memoryState}
              startTimeRef={startTimeRef}
              onResetScores={() => {
                setQuizAnswers({});
                setDragState({});
                setMemoryState({});
                startTimeRef.current = Date.now();
              }}
              onPointerDown={onPointerDown}
              onEditElement={onEditElement}
              onDeleteElement={onDeleteElement}
            />
          );
        }

        if (element.type === "branchingDecision") {
          return (
            <BranchingDecisionElementView
              key={element.id}
              element={element}
              mode={mode}
              isSelected={isSelected}
              selectedCount={selectedIds.length}
              scenarioVariables={project.scenarioVariables}
              onSelectOption={onSelectBranchingOption}
              onUpdateElementTransform={onUpdateElementTransform}
              onPointerDown={onPointerDown}
              onEditElement={onEditElement}
              onDeleteElement={onDeleteElement}
            />
          );
        }

        return null;
      })}
    </>
  );
};
