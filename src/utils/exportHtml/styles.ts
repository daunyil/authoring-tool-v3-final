export function getStandaloneStyles(): string {
  return `
    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
      user-select: none;
      -webkit-user-select: none;
    }

    body, html {
      width: 100%;
      height: 100%;
      background-color: #090d16;
      font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      color: #fff;
      touch-action: manipulation;
    }

    /* Container Viewport & Responsive Scaling */
    #stage-viewport {
      position: relative;
      width: 100vw;
      height: calc(100vh - 65px);
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
      touch-action: none;
    }

    #stage-canvas {
      position: relative;
      width: 1280px;
      height: 720px;
      background-size: cover;
      background-position: center;
      background-color: #0f172a;
      box-shadow: 0 25px 50px -12px rgba(0,0,0,0.85), 0 0 0 1px rgba(255,255,255,0.1);
      transform-origin: center center;
      border-radius: 12px;
      overflow: hidden;
      touch-action: none;
    }

    /* Hotspot Roles, Visited & Locked States */
    .hotspot-visited-badge {
      position: absolute;
      top: -6px;
      right: -6px;
      background: #16a34a;
      color: #ffffff;
      border: 1.5px solid #ffffff;
      border-radius: 50%;
      width: 18px;
      height: 18px;
      font-size: 11px;
      font-weight: 900;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 2px 5px rgba(0,0,0,0.4);
      z-index: 25;
      pointer-events: none;
    }

    .hotspot-locked {
      filter: grayscale(0.8) opacity(0.65) !important;
      cursor: not-allowed !important;
      pointer-events: auto !important;
    }

    .hotspot-locked-icon {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      background: rgba(15, 23, 42, 0.85);
      border: 1px solid rgba(239, 68, 68, 0.6);
      color: #f87171;
      padding: 4px 8px;
      border-radius: 20px;
      font-size: 11px;
      font-weight: 800;
      display: flex;
      align-items: center;
      gap: 4px;
      box-shadow: 0 4px 10px rgba(0,0,0,0.5);
      z-index: 20;
    }

    /* Hotspot Animation Keyframes */
    @keyframes shimmer {
      0% { transform: translateX(-100%) rotate(25deg); }
      100% { transform: translateX(200%) rotate(25deg); }
    }
    .anim-shimmer {
      position: relative;
      overflow: hidden !important;
    }
    .anim-shimmer::after {
      content: '';
      position: absolute;
      top: -50%;
      left: -50%;
      width: 50%;
      height: 200%;
      background: linear-gradient(90deg, transparent, rgba(255,255,255,0.35), transparent);
      animation: shimmer 2.5s infinite;
      pointer-events: none;
    }

    @keyframes float {
      0%, 100% { transform: translateY(0); }
      50% { transform: translateY(-6px); }
    }
    .anim-float { animation: float 3s ease-in-out infinite !important; }

    @keyframes breathing {
      0%, 100% { transform: scale(1); opacity: 0.9; }
      50% { transform: scale(1.04); opacity: 1; }
    }
    .anim-breathing { animation: breathing 2.5s ease-in-out infinite !important; }

    @keyframes ripple {
      0% { box-shadow: 0 0 0 0 rgba(56, 189, 248, 0.7); }
      70% { box-shadow: 0 0 0 14px rgba(56, 189, 248, 0); }
      100% { box-shadow: 0 0 0 0 rgba(56, 189, 248, 0); }
    }
    .anim-ripple { animation: ripple 2s cubic-bezier(0, 0, 0.2, 1) infinite !important; }

    /* Quiz Themes */
    .quiz-theme-modernDark {
      --quiz-bg: #1e1b4b;
      --quiz-border: rgba(99, 102, 241, 0.5);
      --quiz-btn: #3730a3;
      --quiz-btn-hover: #4338ca;
      --quiz-text: #f8fafc;
      --quiz-radius: 20px;
    }
    .quiz-theme-neonDark {
      --quiz-bg: #090d16;
      --quiz-border: #38bdf8;
      --quiz-btn: rgba(14, 165, 233, 0.15);
      --quiz-btn-hover: rgba(14, 165, 233, 0.35);
      --quiz-text: #38bdf8;
      --quiz-radius: 16px;
      box-shadow: 0 0 30px rgba(56, 189, 248, 0.25) !important;
    }
    .quiz-theme-softPastel {
      --quiz-bg: #1e293b;
      --quiz-border: rgba(148, 163, 184, 0.3);
      --quiz-btn: #334155;
      --quiz-btn-hover: #475569;
      --quiz-text: #f1f5f9;
      --quiz-radius: 24px;
    }
    .quiz-theme-cyberpunk {
      --quiz-bg: #18181b;
      --quiz-border: #a855f7;
      --quiz-btn: #27272a;
      --quiz-btn-hover: #3f3f46;
      --quiz-text: #e9d5ff;
      --quiz-radius: 12px;
      box-shadow: 0 0 25px rgba(168, 85, 247, 0.3) !important;
    }
    .quiz-theme-gameConsole {
      --quiz-bg: #0f172a;
      --quiz-border: #f59e0b;
      --quiz-btn: #1e293b;
      --quiz-btn-hover: #334155;
      --quiz-text: #fef3c7;
      --quiz-radius: 16px;
    }

    /* Branching Card Themes */
    .branching-card-glassDark {
      background: rgba(15, 23, 42, 0.88) !important;
      border: 1.5px solid rgba(129, 140, 248, 0.4) !important;
      backdrop-filter: blur(12px) !important;
      color: #f8fafc !important;
    }
    .branching-card-medicalBlue {
      background: linear-gradient(135deg, #0f172a 0%, #1e3a8a 100%) !important;
      border: 1.5px solid #38bdf8 !important;
      color: #f0f9ff !important;
      box-shadow: 0 20px 30px -10px rgba(14, 165, 233, 0.3) !important;
    }
    .branching-card-amberWarning {
      background: linear-gradient(135deg, #1c1917 0%, #451a03 100%) !important;
      border: 1.5px solid #f59e0b !important;
      color: #fffbeb !important;
      box-shadow: 0 20px 30px -10px rgba(245, 158, 11, 0.3) !important;
    }
    .branching-card-emeraldSuccess {
      background: linear-gradient(135deg, #064e3b 0%, #022c22 100%) !important;
      border: 1.5px solid #34d399 !important;
      color: #ecfdf5 !important;
      box-shadow: 0 20px 30px -10px rgba(52, 211, 153, 0.3) !important;
    }
    .branching-card-cyberpunkPurple {
      background: linear-gradient(135deg, #18181b 0%, #3b0764 100%) !important;
      border: 1.5px solid #c084fc !important;
      color: #faf5ff !important;
      box-shadow: 0 20px 30px -10px rgba(192, 132, 252, 0.3) !important;
    }
    .branching-card-minimalSlate {
      background: #1e293b !important;
      border: 1px solid #475569 !important;
      color: #f8fafc !important;
    }

    /* Scenario Variables HUD Banner */
    #scenario-hud {
      position: absolute;
      top: 12px;
      left: 50%;
      transform: translateX(-50%);
      z-index: 90;
      display: flex;
      gap: 10px;
      align-items: center;
      background: rgba(15, 23, 42, 0.85);
      border: 1px solid rgba(255,255,255,0.15);
      backdrop-filter: blur(10px);
      padding: 6px 16px;
      border-radius: 30px;
      box-shadow: 0 8px 20px rgba(0,0,0,0.5);
      max-width: 90%;
      overflow-x: auto;
    }
    .hud-variable-pill {
      display: flex;
      align-items: center;
      gap: 6px;
      background: rgba(30, 41, 59, 0.8);
      border: 1px solid rgba(148, 163, 184, 0.25);
      padding: 4px 10px;
      border-radius: 20px;
      font-size: 12px;
      font-weight: 700;
      color: #38bdf8;
      white-space: nowrap;
    }
    .hud-variable-pill.danger { color: #f87171; border-color: rgba(248, 113, 113, 0.4); }
    .hud-variable-pill.success { color: #4ade80; border-color: rgba(74, 222, 128, 0.4); }

    /* Player Navigation Controls Bar Progress Badge */
    .hotspot-progress-pill {
      display: flex;
      align-items: center;
      gap: 6px;
      background: rgba(30, 41, 59, 0.9);
      border: 1px solid rgba(56, 189, 248, 0.3);
      color: #38bdf8;
      padding: 4px 12px;
      border-radius: 20px;
      font-size: 12px;
      font-weight: 800;
      white-space: nowrap;
    }
    .hotspot-progress-pill.completed {
      background: rgba(22, 163, 74, 0.2);
      border-color: #22c55e;
      color: #4ade80;
    }
    .hotspot-area {
      position: absolute;
      cursor: pointer;
      z-index: 10;
      transition: background-color 0.2s, transform 0.15s;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .hotspot-area::before {
      content: '';
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      min-width: 44px;
      min-height: 44px;
      width: 100%;
      height: 100%;
      pointer-events: auto;
      z-index: 0;
    }
    .hotspot-area.circle {
      border-radius: 50% !important;
    }

    @keyframes portal-ripple {
      0% { transform: scale(0.95); opacity: 0.8; }
      100% { transform: scale(1.35); opacity: 0; }
    }

    .hotspot-area.hover-glass {
      background-color: rgba(255, 255, 255, 0.10) !important;
      border: 1px solid rgba(255, 255, 255, 0.25) !important;
      backdrop-filter: blur(4px) !important;
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.15) !important;
      transition: all 0.2s ease-out !important;
    }
    .hotspot-area.hover-glass:hover {
      background-color: rgba(255, 255, 255, 0.20) !important;
      border-color: rgba(255, 255, 255, 0.45) !important;
      transform: translateY(-2px) !important;
      box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.25) !important;
    }
    .hotspot-area.hover-glass:active {
      transform: translateY(0) scale(0.96) !important;
    }

    .hotspot-area.hover-portal {
      background-color: rgba(56, 189, 248, 0.10) !important;
      border: 2px solid rgba(56, 189, 248, 0.6) !important;
      box-shadow: 0 0 12px rgba(56, 189, 248, 0.3) !important;
      transition: all 0.2s ease-out !important;
      position: absolute;
      overflow: visible !important;
    }
    .hotspot-area.hover-portal:hover {
      background-color: rgba(56, 189, 248, 0.15) !important;
      border-color: rgba(125, 211, 252, 0.9) !important;
      box-shadow: 0 0 20px rgba(56, 189, 248, 0.5) !important;
      transform: scale(1.03) !important;
    }
    .hotspot-area.hover-portal:active {
      transform: scale(0.96) !important;
    }
    .hotspot-area.hover-portal::after {
      content: '';
      position: absolute;
      inset: -6px;
      border: 2px solid rgba(56, 189, 248, 0.7);
      border-radius: inherit;
      opacity: 0;
      pointer-events: none;
      transition: opacity 0.2s ease;
    }
    .hotspot-area.hover-portal:hover::after {
      opacity: 1;
      animation: portal-ripple 1.5s cubic-bezier(0, 0, 0.2, 1) infinite;
    }

    .hotspot-area.hover-pin {
      background-color: rgba(14, 165, 233, 0.12) !important;
      border: 2px solid rgba(14, 165, 233, 0.7) !important;
      transition: all 0.2s ease-out !important;
    }
    .hotspot-area.hover-pin:hover {
      background-color: rgba(14, 165, 233, 0.20) !important;
      border-color: rgba(56, 189, 248, 0.95) !important;
      transform: scale(1.08) !important;
      box-shadow: 0 0 16px rgba(14, 165, 233, 0.6) !important;
    }
    .hotspot-area.hover-pin:active {
      transform: scale(0.95) !important;
    }

    .hotspot-area.hover-contour {
      background-color: rgba(252, 211, 77, 0.08) !important;
      border: 2px dashed rgba(252, 211, 77, 0.6) !important;
      transition: all 0.15s ease-out !important;
    }
    .hotspot-area.hover-contour:hover {
      background-color: rgba(252, 211, 77, 0.15) !important;
      border-color: rgba(251, 191, 36, 1) !important;
      box-shadow: 0 0 14px rgba(252, 211, 77, 0.4) !important;
      transform: scale(1.02) !important;
    }
    .hotspot-area.hover-contour:active {
      transform: scale(0.97) !important;
      background-color: rgba(252, 211, 77, 0.25) !important;
    }

    @keyframes flashGlowPulse {
      0% { box-shadow: 0 0 0 0 rgba(56, 189, 248, 0.6); transform: scale(1); }
      50% { box-shadow: 0 0 12px 3px rgba(56, 189, 248, 0.5); transform: scale(1.02); }
      100% { box-shadow: 0 0 0 0 rgba(56, 189, 248, 0); transform: scale(1); }
    }
    @keyframes borderShimmer {
      0%, 100% { border-color: rgba(56, 189, 248, 0.35); box-shadow: 0 0 4px rgba(56, 189, 248, 0.15); }
      50% { border-color: rgba(56, 189, 248, 0.95); box-shadow: 0 0 14px rgba(56, 189, 248, 0.6); }
    }
    @keyframes gentleFloat {
      0%, 100% { transform: translateY(0px); }
      50% { transform: translateY(-4px); }
    }
    @keyframes subtleBreathing {
      0%, 100% { transform: scale(1); box-shadow: 0 0 0px rgba(56, 189, 248, 0); }
      50% { transform: scale(1.03); box-shadow: 0 0 10px rgba(56, 189, 248, 0.45); }
    }
    @keyframes targetRipple {
      0% { box-shadow: 0 0 0 0 rgba(56, 189, 248, 0.6); }
      70% { box-shadow: 0 0 0 10px rgba(56, 189, 248, 0); }
      100% { box-shadow: 0 0 0 0 rgba(56, 189, 248, 0); }
    }

    .anim-shimmer-border { animation: borderShimmer 2.8s ease-in-out infinite !important; }
    .anim-gentle-float { animation: gentleFloat 3s ease-in-out infinite !important; }
    .anim-subtle-breathing { animation: subtleBreathing 3.5s ease-in-out infinite !important; }
    .anim-target-ripple { animation: targetRipple 2.2s cubic-bezier(0, 0, 0.2, 1) infinite !important; overflow: visible !important; }

    .hotspot-area.flash-glow {
      animation: flashGlowPulse 0.8s ease-in-out 1 !important;
      border-color: rgba(56, 189, 248, 0.9) !important;
    }
    .hotspot-area.hover-stealth {
      background-color: transparent !important;
      border: 2px solid transparent !important;
      transition: all 0.15s ease-out !important;
    }
    .hotspot-area.hover-stealth:hover {
      background-color: rgba(56, 189, 248, 0.15) !important;
      border-color: rgba(56, 189, 248, 0.8) !important;
      box-shadow: 0 0 16px rgba(56, 189, 248, 0.5) !important;
      transform: scale(1.02) !important;
    }
    .hotspot-area.hover-stealth:active {
      transform: scale(0.95) !important;
      background-color: rgba(56, 189, 248, 0.35) !important;
    }

    .hotspot-area.secret-hotspot {
      background: transparent !important;
      border: 2px solid transparent !important;
      transition: all 0.15s ease-out !important;
      cursor: pointer !important;
      overflow: hidden !important;
    }
    .hotspot-area.secret-hotspot:hover {
      background-color: rgba(56, 189, 248, 0.25) !important;
      border-color: rgba(56, 189, 248, 0.9) !important;
      box-shadow: 0 0 16px rgba(56, 189, 248, 0.7) !important;
      transform: scale(1.02) !important;
    }
    .hotspot-area.secret-hotspot:active {
      transform: scale(0.95) !important;
      background-color: rgba(56, 189, 248, 0.5) !important;
      border-color: rgba(125, 211, 252, 1) !important;
    }

    .hotspot-area.btn-action {
      background: linear-gradient(135deg, #0284c7, #4f46e5) !important;
      border: 1px solid rgba(186, 230, 253, 0.4) !important;
      color: #ffffff !important;
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.2) !important;
      transition: all 0.2s ease-out !important;
      cursor: pointer !important;
      overflow: hidden !important;
      outline: none !important;
    }
    .hotspot-area.btn-action:hover {
      transform: translateY(-2px) !important;
      box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.3) !important;
      filter: brightness(110%) !important;
      outline: none !important;
    }
    .hotspot-area.btn-action:active {
      transform: translateY(0) scale(0.95) !important;
      box-shadow: inset 0 2px 4px rgba(0,0,0,0.3) !important;
    }

    .hotspot-icon-badge {
      background: rgba(15, 23, 42, 0.75);
      border: 1px solid rgba(56, 189, 248, 0.5);
      border-radius: 50%;
      padding: 4px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #7dd3fc;
      font-size: 14px;
      z-index: 2;
      backdrop-filter: blur(4px);
    }

    .hotspot-tooltip {
      position: absolute;
      bottom: 100%;
      left: 50%;
      transform: translateX(-50%);
      margin-bottom: 8px;
      background: rgba(15, 23, 42, 0.95);
      border: 1px solid rgba(56, 189, 248, 0.6);
      color: #7dd3fc;
      padding: 4px 10px;
      border-radius: 8px;
      font-size: 11px;
      font-weight: 800;
      white-space: nowrap;
      pointer-events: none;
      opacity: 0;
      transition: opacity 0.2s;
      box-shadow: 0 10px 20px -5px rgba(0,0,0,0.8);
      z-index: 30;
    }
    .hotspot-area:hover .hotspot-tooltip {
      opacity: 1;
    }

    .pulse-ring {
      position: absolute;
      inset: 0;
      border-radius: inherit;
      background-color: rgba(56, 189, 248, 0.4);
      animation: pulsePing 1.5s cubic-bezier(0, 0, 0.2, 1) infinite;
      pointer-events: none;
    }
    .pulse-ring.amber { background-color: rgba(245, 158, 11, 0.45); }
    .pulse-ring.emerald { background-color: rgba(16, 185, 129, 0.45); }
    .pulse-ring.purple { background-color: rgba(168, 85, 247, 0.45); }
    .pulse-ring.rose { background-color: rgba(244, 63, 94, 0.45); }

    @keyframes pulsePing {
      75%, 100% { transform: scale(1.35); opacity: 0; }
    }

    /* Modal Overlay */
    .modal-overlay {
      position: absolute;
      inset: 0;
      background-color: rgba(15, 23, 42, 0.88);
      backdrop-filter: blur(8px);
      z-index: 100;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 24px;
      animation: fadeIn 0.2s ease-out;
    }
    @keyframes fadeIn {
      from { opacity: 0; transform: scale(0.96); }
      to { opacity: 1; transform: scale(1); }
    }
    .modal-card {
      background-color: #0f172a;
      border: 1px solid rgba(99, 102, 241, 0.5);
      border-radius: 20px;
      padding: 28px;
      max-width: 520px;
      width: 100%;
      box-shadow: 0 25px 50px -12px rgba(0,0,0,0.9);
      position: relative;
      text-align: left;
    }
    .modal-close {
      position: absolute;
      top: 16px;
      right: 16px;
      background: #1e293b;
      color: #94a3b8;
      border: 1px solid #334155;
      width: 34px;
      height: 34px;
      border-radius: 10px;
      font-weight: bold;
      cursor: pointer;
      transition: all 0.2s;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .modal-close:hover {
      background: #334155;
      color: #fff;
    }

    /* Memory Match 3D */
    .memory-container {
      position: absolute;
      background: linear-gradient(180deg, rgba(15, 23, 42, 0.95), rgba(30, 27, 75, 0.95));
      border: 2px solid rgba(99, 102, 241, 0.4);
      border-radius: 24px;
      padding: 18px;
      display: flex;
      flex-direction: column;
      box-shadow: 0 25px 50px -12px rgba(0,0,0,0.85);
      backdrop-filter: blur(12px);
    }
    .memory-grid {
      display: grid;
      grid-template-cols: repeat(4, 1fr);
      gap: 10px;
      flex: 1;
      align-items: center;
      margin-top: 10px;
      width: 100%;
    }
    .memory-card-wrapper {
      perspective: 1000px;
      width: 100%;
      height: 78px;
    }
    .memory-card-inner {
      position: relative;
      width: 100%;
      height: 100%;
      text-align: center;
      transition: transform 0.5s cubic-bezier(0.4, 0, 0.2, 1);
      transform-style: preserve-3d;
      cursor: pointer;
      border-radius: 14px;
    }
    .memory-card-inner.is-flipped {
      transform: rotateY(180deg);
    }
    .memory-card-face {
      position: absolute;
      width: 100%;
      height: 100%;
      -webkit-backface-visibility: hidden;
      backface-visibility: hidden;
      border-radius: 14px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 6px;
      box-shadow: 0 4px 6px -1px rgba(0,0,0,0.4);
      font-weight: 800;
      font-size: 13px;
    }
    .memory-card-back {
      background: linear-gradient(135deg, #1e1b4b, #0f172a);
      border: 2px solid rgba(99, 102, 241, 0.4);
      color: #818cf8;
    }
    .memory-card-back:hover {
      border-color: #818cf8;
      color: #fbbf24;
      transform: scale(1.02);
    }
    .memory-card-front {
      background: linear-gradient(135deg, #0f172a, #1e1b4b);
      border: 2px solid #818cf8;
      color: #fff;
      transform: rotateY(180deg);
    }
    .memory-card-inner.matched .memory-card-front {
      background: linear-gradient(135deg, #064e3b, #022c22);
      border-color: #34d399;
      color: #a7f3d0;
      opacity: 0.92;
    }
    .memory-card-inner.wrong .memory-card-front {
      background: linear-gradient(135deg, #881337, #4c0519);
      border-color: #f43f5e;
      color: #fecdd3;
    }

    /* Scoreboard */
    .scoreboard-container {
      position: absolute;
      background: linear-gradient(180deg, #0f172a 0%, #1e1b4b 50%, #090d16 100%);
      border: 2px solid rgba(99, 102, 241, 0.4);
      border-radius: 24px;
      padding: 32px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: space-between;
      text-align: center;
      box-shadow: 0 25px 50px -12px rgba(0,0,0,0.85);
    }

    /* Drop Zone */
    .dropzone-area {
      position: absolute;
      border: 2px dashed rgba(255,255,255,0.35);
      border-radius: 16px;
      background-color: rgba(15, 23, 42, 0.4);
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: flex-start;
      text-align: center;
      color: #94a3b8;
      font-size: 14px;
      font-weight: 700;
      transition: all 0.25s ease;
      backdrop-filter: blur(4px);
      box-sizing: border-box;
      overflow: hidden;
      user-select: none;
    }
    .dropzone-area.correct {
      border-color: #22c55e !important;
      background-color: rgba(34, 197, 94, 0.2) !important;
      color: #4ade80 !important;
      box-shadow: 0 0 25px rgba(34, 197, 94, 0.4);
    }
    .dropzone-area.target-active {
      border: 2px dashed #38bdf8 !important;
      background-color: rgba(56, 189, 248, 0.25) !important;
      box-shadow: 0 0 30px rgba(56, 189, 248, 0.8);
      animation: pulse 1.5s infinite;
    }

    /* Draggable */
    .draggable-item {
      position: absolute;
      cursor: grab;
      padding: 8px 12px;
      background: linear-gradient(135deg, #4f46e5, #3730a3);
      border: 2px solid rgba(255,255,255,0.3);
      border-radius: 14px;
      color: #fff;
      font-weight: 800;
      font-size: 14px;
      box-shadow: 0 10px 20px -3px rgba(0,0,0,0.6);
      z-index: 20;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: transform 0.1s, box-shadow 0.2s, background-color 0.2s;
      touch-action: none;
      user-select: none;
      box-sizing: border-box;
    }
    .draggable-item:active, .draggable-item.held {
      cursor: grabbing;
      transform: scale(1.05);
      z-index: 60 !important;
      border-color: #38bdf8 !important;
      box-shadow: 0 0 35px rgba(56,189,248,0.9) !important;
    }
    .draggable-item.correct {
      background: #059669 !important;
      border-color: #34d399 !important;
      color: #ffffff !important;
      box-shadow: 0 0 20px rgba(52,211,153,0.6) !important;
      z-index: 30;
    }
    .draggable-item.incorrect {
      background: #dc2626 !important;
      border-color: #fca5a5 !important;
      color: #ffffff !important;
      box-shadow: 0 0 20px rgba(239,68,68,0.6) !important;
      z-index: 30;
    }

    /* Shake Animation */
    @keyframes shake {
      0%, 100% { transform: translate(0, 0); }
      20%, 60% { transform: translate(-8px, 0); }
      40%, 80% { transform: translate(8px, 0); }
    }
    .shake { animation: shake 0.4s ease-in-out !important; }

    /* DND Manual Controls Bar */
    #dnd-controls-bar {
      position: absolute;
      bottom: 16px;
      left: 50%;
      transform: translateX(-50%);
      z-index: 80;
      display: flex;
      align-items: center;
      gap: 10px;
      background: rgba(15, 23, 42, 0.95);
      padding: 8px 16px;
      border-radius: 20px;
      border: 1px solid rgba(255, 255, 255, 0.15);
      box-shadow: 0 20px 40px rgba(0, 0, 0, 0.6);
      backdrop-filter: blur(8px);
      pointer-events: auto;
    }
    .dnd-bar-btn {
      padding: 8px 16px;
      border-radius: 12px;
      font-weight: 800;
      font-size: 12px;
      border: 1px solid transparent;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 6px;
      transition: all 0.2s ease;
      color: #fff;
    }
    .dnd-bar-btn-primary {
      background: linear-gradient(135deg, #4f46e5, #7c3aed);
      border-color: rgba(165, 180, 252, 0.4);
      box-shadow: 0 4px 15px rgba(79, 70, 229, 0.5);
    }
    .dnd-bar-btn-primary:hover {
      transform: scale(1.04);
      background: linear-gradient(135deg, #6366f1, #8b5cf6);
    }
    .dnd-bar-btn-retry {
      background: linear-gradient(135deg, #d97706, #ea580c);
      border-color: rgba(253, 186, 116, 0.4);
      box-shadow: 0 4px 15px rgba(217, 119, 6, 0.5);
    }
    .dnd-bar-btn-retry:hover {
      transform: scale(1.04);
    }
    .dnd-bar-btn-secondary {
      background: #1e293b;
      border-color: #334155;
      color: #cbd5e1;
    }
    .dnd-bar-btn-secondary:hover {
      background: #334155;
      color: #fff;
    }

    /* Quiz Overlay & Themes */
    .quiz-overlay {
      position: relative;
      width: 100%;
      height: 100%;
      box-sizing: border-box;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      padding: 16px;
      border-radius: 20px;
      color: #fff;
      overflow: hidden;
      z-index: 20;
    }
    .quiz-theme-modernDark {
      background: #0f172a;
      border: 2px solid rgba(129, 140, 248, 0.4);
      color: #f8fafc;
      box-shadow: 0 20px 30px rgba(0,0,0,0.6);
    }
    .quiz-theme-neonDark {
      background: #090d16;
      border: 2px solid #22d3ee;
      color: #ecfeff;
      box-shadow: 0 0 25px rgba(34, 211, 238, 0.3);
    }
    .quiz-theme-softPastel {
      background: #fff1f2;
      border: 2px solid #f43f5e;
      color: #1e293b;
      box-shadow: 0 20px 30px rgba(244, 63, 94, 0.15);
    }
    .quiz-theme-retroArcade {
      background: #090d16;
      border: 2px solid #fbbf24;
      color: #fef3c7;
      font-family: monospace, sans-serif;
    }
    .quiz-theme-playful {
      background: linear-gradient(135deg, #2e1065, #701a75);
      border: 2px solid #f472b6;
      color: #fdf2f8;
    }
    .quiz-theme-emeraldMint {
      background: #022c22;
      border: 2px solid #34d399;
      color: #ecfdf5;
    }
    .quiz-theme-classic {
      background: #1e293b;
      border: 2px solid #475569;
      color: #f8fafc;
    }

    .quiz-question {
      font-size: 16px;
      font-weight: 800;
      margin-bottom: 12px;
      line-height: 1.4;
      word-break: normal;
      overflow-wrap: break-word;
      white-space: pre-line;
      color: #f8fafc;
    }
    .quiz-theme-softPastel .quiz-question {
      color: #0f172a !important;
    }

    .quiz-options {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px;
      width: 100%;
      flex: 1;
      min-height: 0;
      overflow-y: auto;
      box-sizing: border-box;
    }
    .quiz-options.single-col {
      grid-template-columns: 1fr;
    }

    .quiz-opt-btn {
      padding: 10px 14px;
      background-color: rgba(30, 41, 59, 0.95);
      border: 1px solid rgba(255, 255, 255, 0.2);
      border-radius: 12px;
      color: #fff;
      font-size: 13px;
      font-weight: 700;
      cursor: pointer;
      text-align: left;
      transition: all 0.2s;
      box-shadow: 0 4px 6px -1px rgba(0,0,0,0.3);
      word-break: normal;
      overflow-wrap: break-word;
      line-height: 1.3;
      display: flex;
      align-items: center;
      gap: 10px;
      width: 100%;
      box-sizing: border-box;
      user-select: none;
    }
    .quiz-theme-softPastel .quiz-opt-btn {
      background-color: #ffffff;
      border-color: #fecdd3;
      color: #0f172a;
    }
    .quiz-opt-btn:hover:not(:disabled) {
      transform: translateY(-2px);
      border-color: #818cf8;
      background-color: rgba(51, 65, 85, 0.95);
    }
    .quiz-opt-btn:disabled {
      cursor: default;
    }
    .quiz-opt-btn.correct {
      background-color: #059669 !important;
      border-color: #34d399 !important;
      color: #ffffff !important;
      box-shadow: 0 0 15px rgba(52, 211, 153, 0.5) !important;
    }
    .quiz-opt-btn.incorrect {
      background-color: #dc2626 !important;
      border-color: #fca5a5 !important;
      color: #ffffff !important;
      box-shadow: 0 0 15px rgba(239, 68, 68, 0.5) !important;
    }
    .quiz-opt-btn.dimmed {
      opacity: 0.4;
    }

    .quiz-badge-letter {
      width: 24px;
      height: 24px;
      border-radius: 8px;
      background: #4f46e5;
      color: #fff;
      font-weight: 900;
      font-size: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      border: 1px solid rgba(255, 255, 255, 0.3);
    }

    /* Combo VFX Pop */
    @keyframes floatUpPop {
      0% { opacity: 0; transform: translate(-50%, 10px) scale(0.8); }
      20% { opacity: 1; transform: translate(-50%, -5px) scale(1.1); }
      80% { opacity: 1; transform: translate(-50%, -12px) scale(1); }
      100% { opacity: 0; transform: translate(-50%, -25px) scale(0.9); }
    }
    .vfx-combo-pop {
      position: absolute;
      top: 10px;
      left: 50%;
      transform: translateX(-50%);
      animation: floatUpPop 1.4s forwards;
      z-index: 100;
      pointer-events: none;
      font-weight: 900;
      font-size: 13px;
      padding: 6px 16px;
      border-radius: 30px;
      background: linear-gradient(135deg, #f59e0b, #ef4444);
      color: #0f172a;
      box-shadow: 0 0 20px rgba(245, 158, 11, 0.8);
      white-space: nowrap;
    }

    @keyframes quizSlideIn {
      from { opacity: 0; transform: scale(0.98); }
      to { opacity: 1; transform: scale(1); }
    }
    .quiz-body-anim {
      animation: quizSlideIn 0.2s cubic-bezier(0.16, 1, 0.3, 1);
      overflow-x: hidden;
    }

    /* Player Navigation Controls Bar */
    #player-bar {
      position: fixed;
      bottom: 10px;
      left: 50%;
      transform: translateX(-50%);
      background: rgba(15, 23, 42, 0.92);
      backdrop-filter: blur(12px);
      border: 1px solid rgba(255,255,255,0.15);
      border-radius: 30px;
      padding: 8px 20px;
      display: flex;
      gap: 12px;
      align-items: center;
      z-index: 100;
      box-shadow: 0 10px 25px -5px rgba(0,0,0,0.7);
    }
    .nav-btn {
      background: #334155;
      border: none;
      color: #fff;
      padding: 8px 16px;
      border-radius: 20px;
      cursor: pointer;
      font-weight: 700;
      font-size: 13px;
      transition: all 0.2s;
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .nav-btn:hover {
      background: #475569;
      transform: translateY(-1px);
    }
    .nav-icon-btn {
      background: #1e293b;
      border: 1px solid #334155;
      color: #cbd5e1;
      width: 36px;
      height: 36px;
      border-radius: 50%;
      cursor: pointer;
      font-size: 14px;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.2s;
    }
    .nav-icon-btn:hover {
      background: #334155;
      color: #fff;
    }

    @media (max-width: 640px) {
      .quiz-options { grid-template-columns: 1fr; }
      #player-bar { padding: 6px 14px; gap: 8px; width: 95%; justify-content: space-between; }
      .nav-btn { padding: 6px 12px; font-size: 11px; }
      #slide-indicator { font-size: 11px !important; }
      .hidden-xs { display: none !important; }
    }
  `;
}
