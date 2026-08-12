import React, { useEffect, useRef } from "react";

export type ParticleThemeType =
  | "retro"
  | "neon"
  | "fire"
  | "pastel"
  | "playful"
  | "emerald"
  | "indigo"
  | "classic";

interface MiniParticleCanvasProps {
  themeType: ParticleThemeType;
  isHovered: boolean;
  className?: string;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  decay: number;
  rotation: number;
  vRot: number;
  shape: "square" | "circle" | "spark" | "petal" | "diamond";
}

export const MiniParticleCanvas: React.FC<MiniParticleCanvasProps> = ({
  themeType,
  isHovered,
  className = "",
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const particlesRef = useRef<Particle[]>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = (canvas.width = canvas.offsetWidth || 200);
    let height = (canvas.height = canvas.offsetHeight || 100);

    const getPalette = (type: ParticleThemeType) => {
      switch (type) {
        case "retro":
          return ["#fbbf24", "#f59e0b", "#fef08a", "#ef4444", "#38bdf8"];
        case "neon":
          return ["#06b6d4", "#ec4899", "#a855f7", "#38bdf8", "#f43f5e"];
        case "fire":
          return ["#f97316", "#ef4444", "#facc15", "#dc2626", "#fb923c"];
        case "pastel":
          return ["#f43f5e", "#fda4af", "#c084fc", "#f472b6", "#a855f7"];
        case "playful":
          return ["#ec4899", "#38bdf8", "#facc15", "#a855f7", "#10b981", "#ff70a6"];
        case "emerald":
          return ["#10b981", "#14b8a6", "#34d399", "#6ee7b7", "#a7f3d0"];
        case "indigo":
          return ["#6366f1", "#818cf8", "#3b82f6", "#a855f7", "#c084fc"];
        case "classic":
        default:
          return ["#94a3b8", "#38bdf8", "#cbd5e1", "#e2e8f0"];
      }
    };

    const getShapes = (type: ParticleThemeType): Particle["shape"][] => {
      switch (type) {
        case "retro":
          return ["square"];
        case "neon":
          return ["spark", "circle"];
        case "fire":
          return ["spark", "circle"];
        case "pastel":
          return ["petal", "circle"];
        case "playful":
          return ["square", "circle", "diamond"];
        case "emerald":
          return ["diamond", "petal"];
        case "indigo":
          return ["circle", "spark"];
        case "classic":
        default:
          return ["circle"];
      }
    };

    const palette = getPalette(themeType);
    const shapes = getShapes(themeType);

    const createParticle = (isInitial = false): Particle => {
      const color = palette[Math.floor(Math.random() * palette.length)];
      const shape = shapes[Math.floor(Math.random() * shapes.length)];

      let x = width / 2;
      let y = height / 2;

      if (themeType === "fire") {
        x = width * 0.2 + Math.random() * (width * 0.6);
        y = height * 0.8 + Math.random() * (height * 0.2);
      } else if (themeType === "pastel" || themeType === "emerald") {
        x = Math.random() * width;
        y = height + 10;
      } else {
        x = width / 2 + (Math.random() - 0.5) * 40;
        y = height / 2 + (Math.random() - 0.5) * 20;
      }

      let speedMult = themeType === "retro" || themeType === "fire" ? 2.5 : 1.8;
      let angle = Math.random() * Math.PI * 2;
      if (themeType === "fire") {
        angle = -Math.PI / 2 + (Math.random() - 0.5) * 0.8;
      } else if (themeType === "pastel" || themeType === "emerald") {
        angle = -Math.PI / 2 + (Math.random() - 0.5) * 0.5;
      }

      const speed = (0.8 + Math.random() * 2.2) * speedMult;

      return {
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: themeType === "retro" ? 3 + Math.floor(Math.random() * 4) : 2 + Math.random() * 5,
        color,
        alpha: isInitial ? Math.random() : 1,
        decay: 0.015 + Math.random() * 0.025,
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.1,
        shape,
      };
    };

    // Initialize particles array
    if (isHovered) {
      particlesRef.current = Array.from({ length: 32 }, () => createParticle(true));
    }

    let scanlineOffset = 0;

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      if (isHovered && particlesRef.current.length < 32 && Math.random() < 0.4) {
        particlesRef.current.push(createParticle(false));
      }

      // Draw Theme Canvas Background Overlay for Hover Effect
      if (isHovered) {
        if (themeType === "retro") {
          // Retro CRT scanline effect
          ctx.fillStyle = "rgba(0, 0, 0, 0.2)";
          ctx.fillRect(0, 0, width, height);

          ctx.fillStyle = "rgba(251, 191, 36, 0.12)";
          scanlineOffset = (scanlineOffset + 1.5) % height;
          ctx.fillRect(0, scanlineOffset, width, 2);
        } else if (themeType === "neon") {
          ctx.fillStyle = "rgba(6, 182, 212, 0.08)";
          ctx.fillRect(0, 0, width, height);
        } else if (themeType === "fire") {
          ctx.fillStyle = "rgba(249, 115, 22, 0.12)";
          ctx.fillRect(0, 0, width, height);
        } else if (themeType === "pastel") {
          ctx.fillStyle = "rgba(244, 63, 94, 0.08)";
          ctx.fillRect(0, 0, width, height);
        }
      }

      // Update & Draw Particles
      particlesRef.current.forEach((p, idx) => {
        p.alpha -= p.decay;
        p.x += p.vx;
        p.y += p.vy;
        p.rotation += p.vRot;

        if (themeType === "fire") {
          p.vx += (Math.random() - 0.5) * 0.2;
          p.vy -= 0.05; // buoyancy
        } else if (themeType === "playful") {
          p.vy += 0.04; // gravity
        } else if (themeType === "emerald") {
          p.vx += Math.cos(p.y * 0.05) * 0.2;
        }

        if (p.alpha <= 0) {
          if (isHovered) {
            particlesRef.current[idx] = createParticle(false);
          }
          return;
        }

        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.fillStyle = p.color;
        ctx.strokeStyle = p.color;

        if (themeType === "neon" || themeType === "fire" || themeType === "indigo") {
          ctx.shadowColor = p.color;
          ctx.shadowBlur = 8;
        }

        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);

        if (p.shape === "square" || themeType === "retro") {
          const pxSize = Math.round(p.size);
          ctx.fillRect(-pxSize / 2, -pxSize / 2, pxSize, pxSize);
        } else if (p.shape === "spark") {
          ctx.beginPath();
          ctx.moveTo(-p.size * 1.5, 0);
          ctx.lineTo(p.size * 1.5, 0);
          ctx.moveTo(0, -p.size * 1.5);
          ctx.lineTo(0, p.size * 1.5);
          ctx.lineWidth = 1.5;
          ctx.stroke();
        } else if (p.shape === "diamond") {
          ctx.beginPath();
          ctx.moveTo(0, -p.size);
          ctx.lineTo(p.size, 0);
          ctx.moveTo(0, p.size);
          ctx.lineTo(-p.size, 0);
          ctx.closePath();
          ctx.fill();
        } else if (p.shape === "petal") {
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size * 1.2, p.size * 0.7, 0, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      });

      // Filter out dead particles when not hovered
      if (!isHovered) {
        particlesRef.current = particlesRef.current.filter((p) => p.alpha > 0);
      }

      if (isHovered || particlesRef.current.length > 0) {
        animFrameRef.current = requestAnimationFrame(render);
      }
    };

    if (isHovered || particlesRef.current.length > 0) {
      animFrameRef.current = requestAnimationFrame(render);
    }

    return () => {
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
      }
    };
  }, [isHovered, themeType]);

  return (
    <canvas
      ref={canvasRef}
      className={`pointer-events-none absolute inset-0 w-full h-full rounded-xl transition-opacity duration-300 ${
        isHovered ? "opacity-100" : "opacity-0"
      } ${className}`}
    />
  );
};
