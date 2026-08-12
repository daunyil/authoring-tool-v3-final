import { Project, Slide, ValidationIssue } from "../types";

export function validateSlide(slide: Slide, project: Project): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const { width: canvasWidth, height: canvasHeight } = project.canvasResolution;
  const validSlideIds = new Set(project.slides.map((s) => s.id));

  // Find all draggables across the slide
  const slideDraggables = slide.elements.filter(
    (el): el is Extract<typeof el, { type: "draggable" }> => el.type === "draggable"
  );
  const slideDropZones = slide.elements.filter(
    (el): el is Extract<typeof el, { type: "dropZone" }> => el.type === "dropZone"
  );

  for (const element of slide.elements) {
    // 1. Check canvas bounds
    if (element.type === "hotspot" || element.type === "dropZone") {
      const { x, y, width, height } = element.transform;
      if (x < 0 || y < 0 || x + width > canvasWidth || y + height > canvasHeight) {
        issues.push({
          id: `bounds_${element.id}`,
          slideId: slide.id,
          slideTitle: slide.title,
          elementId: element.id,
          severity: "warning",
          category: "bounds",
          message: `Elemen "${element.type === "hotspot" ? "Hotspot" : "Drop Zone"}" berada di luar batas canvas (1280x720).`,
          fixHint: "Geser atau ubah ukuran elemen agar seluruhnya berada di dalam area canvas.",
        });
      }
    }

    if (element.type === "draggable") {
      const { x, y, width, height } = element.initialTransform;
      if (x < 0 || y < 0 || x + width > canvasWidth || y + height > canvasHeight) {
        issues.push({
          id: `bounds_${element.id}`,
          slideId: slide.id,
          slideTitle: slide.title,
          elementId: element.id,
          severity: "warning",
          category: "bounds",
          message: `Draggable Item "${element.label}" berada di luar batas canvas.`,
          fixHint: "Pindahkan posisi awal item ke dalam canvas.",
        });
      }

      // Check if correctZoneId points to an existing dropZone on this slide
      const targetZoneExists = slideDropZones.some((zone) => zone.id === element.correctZoneId);
      if (!targetZoneExists) {
        issues.push({
          id: `missing_target_${element.id}`,
          slideId: slide.id,
          slideTitle: slide.title,
          elementId: element.id,
          severity: "error",
          category: "missing_draggable",
          message: `Item "${element.label}" tidak memiliki Drop Zone target yang valid pada slide ini.`,
          fixHint: "Atur target Drop Zone yang sesuai untuk item drag ini.",
        });
      }
    }

    // 2. Check Drop Zone orphaned condition
    if (element.type === "dropZone") {
      const hasMatchingDraggable = slideDraggables.some(
        (drag) => drag.correctZoneId === element.id || element.acceptsDraggableId === drag.id
      );
      if (!hasMatchingDraggable) {
        issues.push({
          id: `dropzone_${element.id}`,
          slideId: slide.id,
          slideTitle: slide.title,
          elementId: element.id,
          severity: "error",
          category: "orphaned_dropzone",
          message: `Drop Zone "${element.label || element.id}" tidak memiliki Draggable Item pendamping.`,
          fixHint: "Tambahkan Draggable Item baru dan pilih Drop Zone ini sebagai targetnya.",
        });
      }
    }

    // 3. Check Hotspot navigation target
    if (element.type === "hotspot") {
      if (element.action.type === "goToSlide") {
        if (!element.action.targetSlideId) {
          issues.push({
            id: `hotspot_no_target_${element.id}`,
            slideId: slide.id,
            slideTitle: slide.title,
            elementId: element.id,
            severity: "error",
            category: "invalid_nav",
            message: `Hotspot "${element.label || "Navigasi"}" belum menentukan target slide tujuan.`,
            fixHint: "Pilih slide tujuan dari menu dropdown navigasi hotspot.",
          });
        } else if (!validSlideIds.has(element.action.targetSlideId)) {
          issues.push({
            id: `hotspot_invalid_target_${element.id}`,
            slideId: slide.id,
            slideTitle: slide.title,
            elementId: element.id,
            severity: "error",
            category: "invalid_nav",
            message: `Hotspot mengarah ke ID slide yang sudah dihapus (${element.action.targetSlideId}).`,
            fixHint: "Perbarui pilihan slide tujuan hotspot ke slide yang aktif.",
          });
        }
      }
    }

    // 4. Check Quiz has marked correct option
    if (element.type === "quiz") {
      const hasCorrect = element.options.some((opt) => opt.isCorrect);
      if (!hasCorrect) {
        issues.push({
          id: `quiz_no_correct_${element.id}`,
          slideId: slide.id,
          slideTitle: slide.title,
          elementId: element.id,
          severity: "error",
          category: "quiz_no_correct",
          message: `Soal Kuis "${element.question.substring(0, 30)}..." belum menandai pilihan jawaban yang benar.`,
          fixHint: "Edit kuis dan beri tanda centang pada opsi yang merupakan jawaban benar.",
        });
      }
    }
  }

  return issues;
}

export function validateProject(project: Project): ValidationIssue[] {
  let allIssues: ValidationIssue[] = [];
  for (const slide of project.slides) {
    const slideIssues = validateSlide(slide, project);
    allIssues = [...allIssues, ...slideIssues];
  }
  return allIssues;
}
