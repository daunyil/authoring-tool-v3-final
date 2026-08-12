import { Project } from "../../types";
import { getStandaloneStyles } from "./styles";
import { getStandaloneRuntimeJs } from "./runtimeJs";

/**
 * Generates a fully self-contained standalone HTML file for media/interactive presentation projects.
 * Includes CSS styles, Web Audio SFX synthesis, drag & drop engine, quiz & team competition engine,
 * memory match 3D game, branching scenario engine, scoreboard, HUD indicators, and responsive stage scaling.
 */
export function generateStandaloneHtml(project: Project): string {
  const jsonProject = JSON.stringify(project)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/[\u2028\u2029]/g, '');

  const projectTitle = project.projectName || "Media Pembelajaran Interaktif";

  return `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <title>${escapeHtml(projectTitle)}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800;900&display=swap" rel="stylesheet" />
  <style>
${getStandaloneStyles()}
  </style>
</head>
<body>
  <!-- Stage Viewport Container -->
  <div id="stage-viewport">
    <div id="scenario-hud" style="display:none;"></div>
    <div id="stage-canvas"></div>
  </div>

  <!-- Player Bottom Navigation Control Bar -->
  <div id="player-bar">
    <button class="nav-btn" onclick="prevSlide()">⬅️ <span class="hidden-xs">Prev</span></button>
    <div id="slide-indicator" style="font-weight:800; font-size:12px; color:#94a3b8; padding:0 8px;">Slide 1 / 1</div>
    <div id="hotspot-progress-container"></div>
    <button class="nav-btn" onclick="nextSlide()"><span class="hidden-xs">Next</span> ➔</button>
    <div style="width:1px; height:20px; background:#334155; margin:0 2px;"></div>
    <button class="nav-icon-btn" onclick="showAnalyticsDashboard()" title="Analytics Dashboard">📊</button>
    <button class="nav-icon-btn" id="sfx-toggle-btn" onclick="toggleSfxMute()" title="Mute / Unmute SFX">🔊</button>
    <button class="nav-icon-btn" onclick="toggleFullScreen()" title="Fullscreen Mode">🖥️</button>
  </div>

  <!-- Embedded JSON Project Data -->
  <script id="project-data" type="application/json">${jsonProject}</script>

  <!-- Player Runtime Script -->
  <script>
${getStandaloneRuntimeJs()}
  </script>
</body>
</html>`;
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
