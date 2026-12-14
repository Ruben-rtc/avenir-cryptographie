import React, { useEffect, useId, useMemo, useRef, useState } from 'react';

interface LiquidGlassProps {
  children: React.ReactNode;
  className?: string;
  radius?: number;
  displacement?: number;
  blur?: number;
  glow?: 'blue' | 'violet' | 'peach' | 'iridescent' | 'none';
  interactive?: boolean;
  style?: React.CSSProperties;
  onClick?: () => void;
}

/**
 * Generates a convex-lens rounded-rectangle SDF displacement map on an offscreen Canvas.
 * Red channel = horizontal refraction vector, Green channel = vertical refraction vector.
 * Inspired by Apple Liquid Glass optical shaders (deepika-builds/liquid-glass & nikdelvin/liquid-glass).
 */
function buildDisplacementMap(width: number, height: number, radius: number): string {
  const w = Math.max(64, Math.min(360, Math.round(width / 2)));
  const h = Math.max(48, Math.min(260, Math.round(height / 2)));
  const r = Math.min(radius / 2, Math.min(w, h) * 0.48);

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const img = ctx.createImageData(w, h);
  const data = img.data;
  const bezel = Math.max(10, Math.min(w, h) * 0.22);

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      // Signed distance to inner rounded box
      const px = x - w * 0.5;
      const py = y - h * 0.5;
      const bx = w * 0.5 - r;
      const by = h * 0.5 - r;

      const qx = Math.abs(px) - bx;
      const qy = Math.abs(py) - by;
      const outLen = Math.hypot(Math.max(qx, 0), Math.max(qy, 0));
      const inDist = Math.min(Math.max(qx, qy), 0);
      const sdf = outLen + inDist - r; // negative inside, 0 at border

      // Distance inward from border (0 at edge -> bezel inward)
      const edgeDist = Math.max(0, -sdf);
      let dx = 0;
      let dy = 0;

      if (edgeDist < bezel) {
        // Convex curved rim profile: strongest bending near the glass bevel
        const t = 1 - edgeDist / bezel;
        const mag = Math.pow(t, 2.2);

        // Approximate outward normal of rounded rect
        let nx = 0;
        let ny = 0;
        if (qx > 0 && qy > 0) {
          const len = Math.hypot(qx, qy) || 1;
          nx = (px >= 0 ? 1 : -1) * (qx / len);
          ny = (py >= 0 ? 1 : -1) * (qy / len);
        } else if (qx > qy) {
          nx = px >= 0 ? 1 : -1;
        } else {
          ny = py >= 0 ? 1 : -1;
        }

        dx = -nx * mag;
        dy = -ny * mag;
      }

      const idx = (y * w + x) * 4;
      data[idx] = Math.round(128 + dx * 120);     // R -> X
      data[idx + 1] = Math.round(128 + dy * 120); // G -> Y
      data[idx + 2] = 128;                        // B
      data[idx + 3] = 255;                        // A
    }
  }

  ctx.putImageData(img, 0, 0);
  return canvas.toDataURL('image/png');
}

export const LiquidGlass: React.FC<LiquidGlassProps> = ({
  children,
  className = '',
  radius = 28,
  displacement = 22,
  blur = 14,
  glow = 'iridescent',
  interactive = true,
  style,
  onClick,
}) => {
  const uid = useId().replace(/:/g, '');
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 320, h: 160 });
  const [mouse, setMouse] = useState({ x: 50, y: 20 });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 10 && rect.height > 10) {
        setSize((prev) =>
          Math.abs(prev.w - rect.width) > 12 || Math.abs(prev.h - rect.height) > 12
            ? { w: rect.width, h: rect.height }
            : prev
        );
      }
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const dispUrl = useMemo(() => {
    if (typeof document === 'undefined') return '';
    return buildDisplacementMap(size.w, size.h, radius);
  }, [size.w, size.h, radius]);

  const filterId = `lg-refract-${uid}`;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!interactive || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setMouse({ x, y });
  };

  return (
    <div
      ref={ref}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      className={`lg-surface lg-glow-${glow} ${interactive ? 'lg-interactive' : ''} ${className}`}
      style={
        {
          borderRadius: `${radius}px`,
          '--lg-mx': `${mouse.x}%`,
          '--lg-my': `${mouse.y}%`,
          '--lg-blur': `${blur}px`,
          '--lg-filter': `url(#${filterId})`,
          ...style,
        } as React.CSSProperties
      }
    >
      {/* Hidden SVG Optical Refraction Filter */}
      {dispUrl && (
        <svg className="lg-svg-defs" aria-hidden="true">
          <defs>
            <filter id={filterId} x="-5%" y="-5%" width="110%" height="110%" colorInterpolationFilters="sRGB">
              <feImage href={dispUrl} result="dispMap" preserveAspectRatio="none" />
              <feDisplacementMap
                in="SourceGraphic"
                in2="dispMap"
                scale={displacement}
                xChannelSelector="R"
                yChannelSelector="G"
                result="displaced"
              />
              <feColorMatrix
                in="displaced"
                type="saturate"
                values="1.35"
              />
            </filter>
          </defs>
        </svg>
      )}

      {/* Optical backdrop refraction layer */}
      <div className="lg-backdrop" style={{ borderRadius: `${radius}px` }} />

      {/* Specular curved glass bevel & iridescent caustics */}
      <div className="lg-rim" style={{ borderRadius: `${radius}px` }} />
      <div className="lg-caustic" style={{ borderRadius: `${radius}px` }} />

      {/* Crisp foreground content */}
      <div className="lg-content">{children}</div>
    </div>
  );
};
