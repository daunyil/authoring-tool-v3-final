export interface CanvasResolution {
  width: number; // e.g. 1280
  height: number; // e.g. 720
}

export interface Transform {
  x: number;
  y: number;
  width: number;
  height: number;
  rotation?: number;
  zIndex?: number;
}

export type ActionType = "nextSlide" | "prevSlide" | "goToSlide" | "customUrl" | "popup" | "branchDecision";

export interface VariableChange {
  variableName: string;
  delta: number;
}

export interface HotspotAction {
  type: ActionType;
  targetSlideId?: string;
  url?: string;
  choiceLabel?: string;
  consequenceTitle?: string;
  consequenceMessage?: string;
  consequenceType?: "positive" | "warning" | "danger" | "info";
  variableChanges?: VariableChange[];
}

export type HotspotRole =
  | "INFO_PIN"
  | "BUTTON_ACTION"
  | "SECRET_AREA"
  | "PORTAL_SLIDE"
  | "PORTAL_NAV"
  | "AREA_HIGHLIGHT"
  | "BRANCHING_CHOICE";

export type HoverEffectStyle = "auto" | "glass" | "portal" | "pin" | "contour" | "stealth";

export interface HotspotElement {
  id: string;
  type: "hotspot";
  role?: HotspotRole;
  hoverEffectStyle?: HoverEffectStyle; // Manual override for hover visual effect
  label?: string;
  showLabel?: boolean; // Toggle show/hide label in Play mode
  transform: Transform;
  action: HotspotAction;
  shape?: "rectangle" | "circle";
  hasPulse?: boolean;
  animationStyle?: "shimmer" | "float" | "ripple" | "breathing" | "none"; // Ultra-subtle active hotspot animation
  pulseColor?: "sky" | "amber" | "emerald" | "purple" | "rose";
  icon?: "none" | "arrow" | "info" | "play" | "search" | "home" | "question" | "star";
  showTooltipOnHover?: boolean;
  tooltipTitle?: string;
  tooltipContent?: string;
  groupId?: string;
  opacity?: number; // 0 to 100 percentage (0 = secret invisible mode)
  isLocked?: boolean; // Hotspot Lock Condition toggle
  requiredCompletedSlideIds?: string[]; // Slide IDs required to be completed to unlock
  lockedMessage?: string; // Custom warning message when clicked while locked
  borderRadius?: number; // Corner radius in px for BUTTON_ACTION or rectangle hotspot (default: 12)
  backgroundColor?: string;
  textColor?: string;
  borderColor?: string;
  buttonText?: string; // Text for action button (default: "Klik Di Sini")
  buttonIcon?: string; // Optional icon for action button
}

export interface DropZoneElement {
  id: string;
  type: "dropZone";
  label?: string;
  showLabel?: boolean; // Toggle show/hide label in Play mode
  transform: Transform;
  acceptsDraggableId?: string; // correct draggable id for 1-to-1
  acceptsDraggableIds?: string[]; // correct draggable ids for multi-item / category mode
  capacityMode?: "single" | "multi"; // "single" = 1 item max, "multi" = category box
  maxCapacity?: number; // max allowed draggables inside
  activityGroupId?: string; // UUID for grouping elements generated from 1 batch or container game
  layoutMode?: "free" | "container";
  visualMode?: "stealth" | "preset" | "visible";
  bgOpacity?: number; // 0 to 100
  showBorder?: boolean;
  borderStyle?: "dashed" | "solid" | "none";
  borderRadius?: number;
  backgroundColor?: string;
  textColor?: string;
  borderColor?: string;
  gridLayout?: { rows: number; cols: number };
  groupId?: string;
  boardImage?: string;
  evaluationMode?: "instant" | "manual";
  onWrongDrop?: "bounce" | "stay";
  lockOnCorrect?: boolean;
  showInstructionBanner?: boolean;
  instructionText?: string;
  wrongAnswerFeedback?: string; // Teks pembahasan evaluasi jika jawaban salah
  evaluationExplanation?: string; // Alias untuk pembahasan evaluasi
  explanationNote?: string;
}

export interface DraggableElement {
  id: string;
  type: "draggable";
  label: string;
  showLabel?: boolean; // Toggle show/hide label overlay in Play mode
  assetId?: string;
  src?: string; // Image URL or text badge
  initialTransform: Transform;
  correctZoneId: string;
  correctZoneIds?: string[]; // for multi-zone category matching
  activityGroupId?: string; // UUID for grouping elements generated from 1 batch or container game
  groupId?: string;
  boardImage?: string;
  borderRadius?: number;
  backgroundColor?: string;
  textColor?: string;
  borderColor?: string;
  evaluationMode?: "instant" | "manual";
  onWrongDrop?: "bounce" | "stay";
  lockOnCorrect?: boolean;
  showInstructionBanner?: boolean;
  instructionText?: string;
  wrongAnswerFeedback?: string; // Teks pembahasan evaluasi jika jawaban salah
  evaluationExplanation?: string; // Alias untuk pembahasan evaluasi
  explanationNote?: string;
}

export interface QuizOption {
  id: string;
  text: string;
  isCorrect: boolean;
}

export interface SingleQuizQuestion {
  id: string;
  question: string;
  explanation?: string;
  options: QuizOption[];
  ttsAudioBase64?: string;
}

export interface ThemeOverride {
  backgroundColor?: string;
  borderRadius?: number;
  textColor?: string;
  buttonColor?: string;
  buttonHoverColor?: string;
  correctColor?: string;
  incorrectColor?: string;
}

export interface QuizTeam {
  id: string;
  name: string;
  color: string;
  avatar?: string; // Emoji / Mascot badge (e.g. 🐉, ⚡, 🦅, 🔥)
  score?: number;
}

export type QuizPresetTheme =
  | "modernDark"
  | "neonDark"
  | "softPastel"
  | "retroArcade"
  | "playful"
  | "emeraldMint"
  | "classic";

export type QuizQuestionTransition =
  | "fadeSlide"
  | "flipCard"
  | "bounceZoom"
  | "smoothExpand";

export interface QuizElement {
  id: string;
  type: "quiz";
  transform: Transform; // e.g. full slide overlay 0,0,1280,720
  question: string;
  explanation?: string;
  options: QuizOption[];
  questions?: SingleQuizQuestion[]; // Multi-question game sequence inside 1 slide
  autoNext?: boolean; // Automatically move to next question upon answering
  autoNextDelay?: number; // Delay in ms before auto-advancing (default: 3000)
  themePreset?: QuizPresetTheme;
  presetTheme?: QuizPresetTheme;
  questionTransition?: QuizQuestionTransition;
  themeOverride?: ThemeOverride | null;
  ttsAudioBase64?: string; // Generated TTS audio
  groupId?: string;
  quizMode?: "standard" | "team"; // Standard Individual Quiz vs Turn-Based Team Game
  variant?: "classic" | "arcade"; // Gamified visual variant (default: "arcade" for team game)
  gamifiedVariant?: "classic" | "arcade"; // Alias for variant
  teams?: QuizTeam[]; // Team configurations for turn-based team game mode
  pointsPerQuestion?: number; // Score points awarded per correct answer (default: 100)
  enableScreenShake?: boolean; // Enable 3D arcade screen shake & red glow on wrong answer (default: true)
  enableComboPop?: boolean; // Enable floating score & combo pop animation (default: true)
  enableStreakFlame?: boolean; // Enable win streak flame pulse indicator (default: true)
  enableRetroVfx?: boolean; // Enable Retro CRT scanline scan-overlay & neon glow effect (default: false)
  explanationDisplayMode?: "paged_step" | "review_only" | "direct" | "ondemand"; // Mode Tampilan Pembahasan: "paged_step" (Ganti Halaman/Tanpa Scroll), "review_only" (Modal Review Akhir), "direct" (Inline di Bawah), "ondemand" (Tombol Pop-up)
  vfxStyle?: "retro_pixel" | "fire_strike"; // Dual VFX System style: "retro_pixel" 8-Bit vs "fire_strike" Inferno
}

export interface MemoryMatchPair {
  id: string;
  cardA: string;
  cardB: string;
}

export interface MemoryMatchElement {
  id: string;
  type: "memoryMatch";
  transform: Transform;
  title?: string;
  showTitle?: boolean; // Toggle show/hide title in Play mode
  pairs: MemoryMatchPair[];
  themeOverride?: ThemeOverride | null;
  borderRadius?: number;
  backgroundColor?: string;
  textColor?: string;
  borderColor?: string;
  groupId?: string;
}

export interface DecisionOption {
  id: string;
  text: string;
  targetSlideId?: string;
  consequenceTitle?: string;
  consequenceMessage?: string;
  consequenceType?: "positive" | "warning" | "danger" | "info";
  badgeText?: string; // e.g. "Rekomendasi", "Risiko Tinggi", "Etis"
  imageUrl?: string; // Gambar Ilustrasi / Foto Opsi Pilihan
  variableChanges?: VariableChange[];
}

export interface BranchingDecisionElement {
  id: string;
  type: "branchingDecision";
  transform: Transform;
  title?: string; // e.g. "Pilih Tindakan Medis Pertama"
  showTitle?: boolean; // Toggle show/hide title in Play mode
  description?: string; // e.g. "Pasien mengeluh sesak napas berat dan nyeri dada."
  options: DecisionOption[];
  optionLayout?: "list" | "cardsGrid"; // Layout list vertikal atau grid kartu bergambar
  imageStyle?: "fullCover" | "topFit" | "largeBanner" | "thumbnail"; // Gaya tampilan gambar opsi
  imageFit?: "cover" | "contain"; // Fit mode gambar (cover = isi penuh, contain = pas tanpa terpotong)
  cardTheme?: "glassDark" | "modernLight" | "medicalBlue" | "amberWarning" | "emeraldSuccess";
  showConsequenceModal?: boolean; // Tampilkan pop-up konsekuensi sebelum berpindah slide
  borderRadius?: number;
  backgroundColor?: string;
  textColor?: string;
  borderColor?: string;
  groupId?: string;
}

export interface ScoreboardElement {
  id: string;
  type: "scoreboard";
  transform: Transform;
  title?: string;
  showTitle?: boolean; // Toggle show/hide title in Play mode
  subtitle?: string;
  showTime?: boolean;
  showBadges?: boolean;
  borderRadius?: number;
  backgroundColor?: string;
  textColor?: string;
  borderColor?: string;
  groupId?: string;
}

export type SlideElement = (
  | HotspotElement
  | DropZoneElement
  | DraggableElement
  | QuizElement
  | MemoryMatchElement
  | ScoreboardElement
  | BranchingDecisionElement
) & { isGlobalNav?: boolean };

export interface SlideBackground {
  assetId?: string;
  src: string; // Image URL, data URL, or SVG data string
  title?: string;
}

export interface Slide {
  id: string;
  title: string;
  order: number;
  background: SlideBackground;
  elements: SlideElement[];
  requireAllHotspotsVisited?: boolean; // Gated Navigation toggle
  isCertificateGate?: boolean; // Completion Gate toggle (kunci slide sertifikat sampai 100% selesai)
  isScenarioEnding?: boolean; // Tandai slide ini sebagai akhir simulasi / evaluasi akhir
  endingTitle?: string; // e.g. "Evaluasi Akhir Skenario"
  endingMessage?: string;
}

export interface ScenarioVariable {
  id: string;
  name: string; // e.g. "Skor Keputusan", "Kondisi Pasien", "Anggaran"
  initialValue: number;
  min?: number;
  max?: number;
  unit?: string; // e.g. "pts", "%", "Rp"
  icon?: "heart" | "shield" | "star" | "coins" | "activity" | "award";
}

export interface QuizTheme {
  backgroundColor: string;
  borderRadius: number;
  textColor: string;
  buttonColor: string;
  buttonHoverColor: string;
  correctColor: string;
  incorrectColor: string;
}

export interface ProjectTheme {
  quizDefault: QuizTheme;
}

export interface Project {
  projectId: string;
  projectName: string;
  canvasResolution: CanvasResolution;
  theme: ProjectTheme;
  slides: Slide[];
  scenarioVariables?: ScenarioVariable[];
}

export type ValidationSeverity = "error" | "warning" | "info";

export interface ValidationIssue {
  id: string;
  slideId: string;
  slideTitle: string;
  elementId?: string;
  severity: ValidationSeverity;
  category: "bounds" | "orphaned_dropzone" | "invalid_nav" | "quiz_no_correct" | "missing_draggable";
  message: string;
  fixHint?: string;
}

export type EditorMode = "edit" | "play";
