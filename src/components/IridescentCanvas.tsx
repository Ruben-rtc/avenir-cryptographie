import React, { useEffect, useRef } from 'react';

interface IridescentCanvasProps {
  slideIndex: number;
}

/**
 * Live 60fps frosted-grain iridescent ambient stage inspired by the user's moodboard:
 * Deep obsidian dark canvas + glowing diffused periwinkle blue, lavender violet,
 * and warm sunset peach-apricot sculptural clouds that refract authentically behind
 * every LiquidGlass surface.
 */
export const IridescentCanvas: React.FC<IridescentCanvasProps> = ({ slideIndex }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    // Distinct spatial choreography per slide so each slide feels alive & bespoke
    const orbs = [
      { bx: 0.72, by: 0.45, r: 0.36, color: [92, 160, 255], speed: 0.32, phase: 0.2 },   // Icy Cobalt
      { bx: 0.62, by: 0.64, r: 0.32, color: [192, 138, 255], speed: 0.27, phase: 1.7 },  // Soft Lavender
      { bx: 0.78, by: 0.68, r: 0.28, color: [255, 174, 132], speed: 0.24, phase: 3.1 },  // Warm Sunset Peach
      { bx: 0.22, by: 0.24, r: 0.26, color: [72, 134, 245], speed: 0.19, phase: 4.5 },   // Deep Azure
      { bx: 0.30, by: 0.78, r: 0.24, color: [255, 150, 140], speed: 0.22, phase: 2.3 },  // Soft Coral Mist
    ];

    const startTime = performance.now();

    const render = (now: number) => {
      const t = (now - startTime) * 0.001;
      const shift = slideIndex * 0.85;

      // Abyssal dark teal-black base (#050A10)
      ctx.fillStyle = '#050A10';
      ctx.fillRect(0, 0, width, height);

      // Additive luminous frosted petals / clouds
      ctx.globalCompositeOperation = 'screen';

      for (let i = 0; i < orbs.length; i++) {
        const o = orbs[i];
        const angle = t * o.speed + o.phase + shift * (i % 2 === 0 ? 0.55 : -0.45);
        const cx = width * (o.bx + Math.cos(angle) * 0.12);
        const cy = height * (o.by + Math.sin(angle * 0.85) * 0.11);
        const rad = Math.max(width, height) * o.r;

        const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad);
        const [r, g, b] = o.color;
        grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0.42)`);
        grad.addColorStop(0.38, `rgba(${r}, ${g}, ${b}, 0.18)`);
        grad.addColorStop(0.72, `rgba(${r}, ${g}, ${b}, 0.04)`);
        grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(cx, cy, rad, 0, Math.PI * 2);
        ctx.fill();
      }

      // Subtle holographic caustic ribbons behind cards (makes Liquid Glass refraction pop!)
      ctx.globalCompositeOperation = 'lighter';
      for (let k = 0; k < 2; k++) {
        ctx.beginPath();
        const yBase = height * (0.35 + k * 0.32);
        ctx.moveTo(0, yBase);
        for (let x = 0; x <= width; x += 40) {
          const wave =
            Math.sin(x * 0.004 + t * 0.6 + shift + k * 2) * 48 +
            Math.cos(x * 0.007 - t * 0.4 + k) * 24;
          ctx.lineTo(x, yBase + wave);
        }
        ctx.strokeStyle = k === 0 ? 'rgba(130, 185, 255, 0.07)' : 'rgba(255, 178, 145, 0.06)';
        ctx.lineWidth = 44;
        ctx.lineCap = 'round';
        ctx.stroke();
      }

      ctx.globalCompositeOperation = 'source-over';
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [slideIndex]);

  return (
    <>
      <canvas ref={canvasRef} className="ambient-canvas" aria-hidden="true" />
      <div className="ambient-grain" aria-hidden="true" />
    </>
  );
};
