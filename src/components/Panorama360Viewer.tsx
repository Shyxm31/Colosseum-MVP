"use client";

import { useEffect, useRef, useState } from "react";
import { Compass } from "lucide-react";

interface Panorama360ViewerProps {
  src: string;
  label: string;
  /** True 2:1 equirectangular panoramas wrap full 360°; wide architectural stills pan smoothly across a curved arc */
  isEquirectangular?: boolean;
  filterCss?: string;
}

/** Smooth drag/touch panoramic room viewer with inertia + live compass-arc readout */
export function Panorama360Viewer({
  src,
  label,
  isEquirectangular = false,
  filterCss,
}: Panorama360ViewerProps) {
  const [yaw, setYaw] = useState(0); // -1..1 (wide-arc) or wrapping degrees
  const [pitch, setPitch] = useState(0); // -1..1 subtle vertical tilt
  const draggingRef = useRef(false);
  const lastRef = useRef({ x: 0, y: 0, t: 0 });
  const velRef = useRef({ vx: 0, vy: 0 });
  const rafRef = useRef<number>(0);

  useEffect(() => {
    setYaw(0);
    setPitch(0);
    velRef.current = { vx: 0, vy: 0 };
  }, [src]);

  useEffect(() => {
    const tick = () => {
      if (!draggingRef.current && (Math.abs(velRef.current.vx) > 0.0005 || Math.abs(velRef.current.vy) > 0.0005)) {
        velRef.current.vx *= 0.92;
        velRef.current.vy *= 0.9;
        setYaw((y) => {
          const n = y + velRef.current.vx;
          return isEquirectangular ? ((n + 1) % 2) - 1 : Math.max(-1, Math.min(1, n));
        });
        setPitch((p) => Math.max(-1, Math.min(1, p + velRef.current.vy)));
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [isEquirectangular]);

  const onDown = (e: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    lastRef.current = { x: e.clientX, y: e.clientY, t: performance.now() };
    velRef.current = { vx: 0, vy: 0 };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    const dx = e.clientX - lastRef.current.x;
    const dy = e.clientY - lastRef.current.y;
    lastRef.current = { x: e.clientX, y: e.clientY, t: performance.now() };
    const stepX = -dx / 380;
    const stepY = -dy / 420;
    velRef.current = { vx: stepX * 0.8, vy: stepY * 0.5 };
    setYaw((y) => {
      const n = y + stepX;
      return isEquirectangular ? ((n + 1) % 2) - 1 : Math.max(-1, Math.min(1, n));
    });
    setPitch((p) => Math.max(-1, Math.min(1, p + stepY)));
  };

  const onUp = (e: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };

  const totalDeg = isEquirectangular ? 360 : 180;
  const angleDeg = Math.round(((yaw + 1) / 2) * totalDeg);

  return (
    <div
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
      role="application"
      aria-label={`${label} interactive panoramic view — drag to look around`}
      className="relative h-full w-full cursor-grab overflow-hidden bg-obsidian active:cursor-grabbing touch-none select-none"
    >
      {/* Ultra-smooth panoramic wide-plate projection with subtle curved parallax */}
      <div
        className="absolute inset-[-12%] will-change-transform"
        style={{
          transform: `scale(1.32) translate3d(${(-yaw * 13).toFixed(3)}%, ${(-pitch * 4.5).toFixed(3)}%, 0)`,
          transition: draggingRef.current ? "none" : "transform 60ms linear",
        }}
      >
        <img
          src={src}
          alt={label}
          draggable={false}
          style={{ filter: filterCss }}
          className="h-full w-full object-cover object-center transition-[filter] duration-700"
        />
      </div>

      {/* Top-right compass-arc readout */}
      <div className="glass-panel pointer-events-none fixed left-4 top-24 z-30 flex items-center gap-3 rounded-full px-3.5 py-2 md:left-7 md:top-24">
        <div className="relative h-8 w-8">
          <svg viewBox="0 0 40 40" className="h-full w-full">
            <circle cx="20" cy="20" r="18" fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.22)" strokeWidth="1" />
            <g style={{ transform: `rotate(${angleDeg - totalDeg / 2}deg)`, transformOrigin: "20px 20px" }}>
              <path d="M20 20 L10 4 A18 18 0 0 1 30 4 Z" fill="rgba(240,207,142,0.55)" />
            </g>
            <circle cx="20" cy="20" r="2.2" fill="#f0cf8e" />
          </svg>
        </div>
        <div>
          <div className="text-[11px] font-semibold tracking-wider text-ivory">
            {angleDeg}° <span className="text-ivory/50">of {totalDeg}°</span>
          </div>
          <div className="flex items-center gap-1 text-[9px] uppercase tracking-[0.16em] text-[#f0cf8e]">
            <Compass className="h-2.5 w-2.5" />
            Drag to look around
          </div>
        </div>
      </div>
    </div>
  );
}
