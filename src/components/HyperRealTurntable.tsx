"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { FLOORS, LIGHTING_FILTERS, type LightingMode } from "@/data/colosseum";

export interface PerspectiveEdge {
  x: number;
  yTop: number;
  yBot: number;
}

export interface OrbitFrame {
  deg: number;
  label: string;
  short: string;
  image: string;
  /** Optional future drop-in orbit clip */
  videoToNext?: string;
  /** Pixel-calibrated 3-edge perspective silhouette (left face → corner ridge → right face) */
  perspective: {
    left: PerspectiveEdge;
    mid: PerspectiveEdge;
    right: PerspectiveEdge;
    isAngled: boolean;
  };
}

const FLAT_90_180_270 = {
  left: { x: 0.422, yTop: 0.150, yBot: 0.790 },
  mid: { x: 0.500, yTop: 0.150, yBot: 0.790 },
  right: { x: 0.578, yTop: 0.150, yBot: 0.790 },
  isAngled: false,
};

const ANGLED_45_135_225_315 = {
  left: { x: 0.410, yTop: 0.205, yBot: 0.785 },
  mid: { x: 0.470, yTop: 0.145, yBot: 0.815 },
  right: { x: 0.592, yTop: 0.195, yBot: 0.790 },
  isAngled: true,
};

export const ORBIT_FRAMES: OrbitFrame[] = [
  {
    deg: 0,
    label: "Front · 0°",
    short: "0°",
    image: "/media/orbit-000.jpg",
    perspective: {
      left: { x: 0.386, yTop: 0.215, yBot: 0.742 },
      mid: { x: 0.564, yTop: 0.140, yBot: 0.785 },
      right: { x: 0.618, yTop: 0.202, yBot: 0.762 },
      isAngled: true,
    },
  },
  { deg: 45, label: "SE · 45°", short: "45°", image: "/media/orbit-045.jpg", perspective: ANGLED_45_135_225_315 },
  { deg: 90, label: "East · 90°", short: "90°", image: "/media/orbit-090.jpg", perspective: FLAT_90_180_270 },
  { deg: 135, label: "NE · 135°", short: "135°", image: "/media/orbit-135.jpg", perspective: ANGLED_45_135_225_315 },
  { deg: 180, label: "Rear · 180°", short: "180°", image: "/media/orbit-180.jpg", perspective: FLAT_90_180_270 },
  { deg: 225, label: "NW · 225°", short: "225°", image: "/media/orbit-225.jpg", perspective: ANGLED_45_135_225_315 },
  { deg: 270, label: "West · 270°", short: "270°", image: "/media/orbit-270.jpg", perspective: FLAT_90_180_270 },
  { deg: 315, label: "SW · 315°", short: "315°", image: "/media/orbit-315.jpg", perspective: ANGLED_45_135_225_315 },
];

const CARDINALS = [
  { deg: 0, label: "Front · 0°" },
  { deg: 90, label: "East · 90°" },
  { deg: 180, label: "Rear · 180°" },
  { deg: 270, label: "West · 270°" },
];

const STEP_DEG = 360 / ORBIT_FRAMES.length; // 45°

interface HyperRealTurntableProps {
  lighting: LightingMode;
  hoveredFloor: number | null;
  selectedFloor: number | null;
  resetSignal: number;
  onHoverFloor: (floor: number | null) => void;
  onClickFloor: (floor: number) => void;
  onAzimuthChange?: (deg: number) => void;
}

/**
 * Silky 8-angle (45° step) hyper-real building turntable with inertial drag,
 * gentle continuous auto-spin, soft cross-dissolve parallax, and exact
 * interactive 27-floor hover stack locked to Tower E.
 */
export function HyperRealTurntable({
  lighting,
  hoveredFloor,
  selectedFloor,
  resetSignal,
  onHoverFloor,
  onClickFloor,
  onAzimuthChange,
}: HyperRealTurntableProps) {
  const [angle, setAngle] = useState(0);
  const [autoSpin, setAutoSpin] = useState(false);
  const draggingRef = useRef(false);
  const startPosRef = useRef({ x: 0, y: 0 });
  const lastXRef = useRef(0);
  const velRef = useRef(0);
  const movedRef = useRef(false);
  const targetAngleRef = useRef<number | null>(null);
  const autoSpinRef = useRef(false);
  const rafRef = useRef(0);
  const lastTickRef = useRef<number | null>(null);

  autoSpinRef.current = autoSpin;

  // Preload all 8 frames immediately for zero-hitch rotation
  useEffect(() => {
    ORBIT_FRAMES.forEach((f) => {
      const img = new window.Image();
      img.src = f.image;
    });
  }, []);

  useEffect(() => {
    if (resetSignal === 0) return;
    setAutoSpin(false);
    targetAngleRef.current = 0;
    velRef.current = 0;
  }, [resetSignal]);

  // Smooth 60fps inertia + gentle auto-spin loop
  useEffect(() => {
    const tick = (now: number) => {
      const dt = lastTickRef.current ? Math.min(40, now - lastTickRef.current) : 16.67;
      lastTickRef.current = now;

      if (!draggingRef.current) {
        if (targetAngleRef.current !== null) {
          setAngle((cur) => {
            const diff = ((targetAngleRef.current! - cur + 540) % 360) - 180;
            if (Math.abs(diff) < 0.2) {
              const done = ((targetAngleRef.current! % 360) + 360) % 360;
              targetAngleRef.current = null;
              return done;
            }
            return ((cur + diff * 0.12) % 360 + 360) % 360;
          });
        } else if (autoSpinRef.current) {
          setAngle((cur) => ((cur + dt * 0.018) % 360 + 360) % 360);
        } else if (Math.abs(velRef.current) > 0.025) {
          velRef.current *= Math.pow(0.935, dt / 16.67);
          setAngle((cur) => ((cur + velRef.current) % 360 + 360) % 360);
        }
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  useEffect(() => {
    onAzimuthChange?.(Math.round(angle));
  }, [angle, onAzimuthChange]);

  const onDown = (e: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    movedRef.current = false;
    setAutoSpin(false);
    targetAngleRef.current = null;
    velRef.current = 0;
    startPosRef.current = { x: e.clientX, y: e.clientY };
    lastXRef.current = e.clientX;
  };

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    const dx = e.clientX - lastXRef.current;
    lastXRef.current = e.clientX;
    if (Math.hypot(e.clientX - startPosRef.current.x, e.clientY - startPosRef.current.y) > 5) {
      movedRef.current = true;
    }
    const deltaDeg = -dx * 0.24;
    velRef.current = deltaDeg * 0.8;
    setAngle((cur) => ((cur + deltaDeg) % 360 + 360) % 360);
  };

  const onUp = () => {
    draggingRef.current = false;
  };

  // Adjacent 45° frame pair + smoothstep crossfade
  const segFloat = angle / STEP_DEG;
  const idxA = Math.floor(segFloat) % ORBIT_FRAMES.length;
  const idxB = (idxA + 1) % ORBIT_FRAMES.length;
  const rawT = segFloat - Math.floor(segFloat);
  const t = rawT * rawT * (3 - 2 * rawT);

  const frameA = ORBIT_FRAMES[idxA];
  const frameB = ORBIT_FRAMES[idxB];
  const nearestIdx = Math.round(segFloat) % ORBIT_FRAMES.length;
  const activeFrame = ORBIT_FRAMES[nearestIdx];

  const zoomStyle = useMemo(() => {
    if (!selectedFloor) return { transform: "scale(1) translate3d(0%, 0%, 0)" };
    const ratio = (27 - selectedFloor) / 26;
    const p = activeFrame.perspective;
    const yNorm = p.mid.yTop + ratio * (p.mid.yBot - p.mid.yTop);
    const shiftY = Math.max(-14, Math.min(14, (0.5 - yNorm) * 26));
    return { transform: `scale(1.22) translate3d(0%, ${shiftY.toFixed(2)}%, 0)` };
  }, [selectedFloor, activeFrame.perspective]);

  // Perspective-wrapped 6-point floor ribbons bending accurately around the real 3D building corner
  const bands = useMemo(() => {
    const p = activeFrame.perspective;
    const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
    return FLOORS.map((f) => {
      const idx = 27 - f.floor;
      const tTop = idx / 27;
      const tBot = (idx + 1) / 27;
      const lx = p.left.x * 1344;
      const mx = p.mid.x * 1344;
      const rx = p.right.x * 1344;
      const lyT = lerp(p.left.yTop, p.left.yBot, tTop) * 756;
      const myT = lerp(p.mid.yTop, p.mid.yBot, tTop) * 756;
      const ryT = lerp(p.right.yTop, p.right.yBot, tTop) * 756;
      const ryB = lerp(p.right.yTop, p.right.yBot, tBot) * 756;
      const myB = lerp(p.mid.yTop, p.mid.yBot, tBot) * 756;
      const lyB = lerp(p.left.yTop, p.left.yBot, tBot) * 756;
      return {
        floor: f,
        points: `${lx.toFixed(1)},${lyT.toFixed(1)} ${mx.toFixed(1)},${myT.toFixed(1)} ${rx.toFixed(1)},${ryT.toFixed(1)} ${rx.toFixed(1)},${ryB.toFixed(1)} ${mx.toFixed(1)},${myB.toFixed(1)} ${lx.toFixed(1)},${lyB.toFixed(1)}`,
        crease: p.isAngled ? { x: mx, y1: myT, y2: myB } : null,
      };
    });
  }, [activeFrame.perspective]);

  const activeFloorNum = hoveredFloor ?? selectedFloor;
  const displayDeg = Math.round(angle) % 360;

  return (
    <div
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerLeave={onUp}
      onPointerCancel={onUp}
      className="relative h-full w-full cursor-grab overflow-hidden bg-obsidian active:cursor-grabbing touch-none select-none"
      aria-label="8-angle hyper-real 360 degree building turntable — drag horizontally to rotate"
    >
      <div
        style={zoomStyle}
        className="relative h-full w-full transition-transform duration-700 ease-out will-change-transform"
      >
        {/* Frame A */}
        <img
          src={frameA.image}
          alt={`The Colosseum Tower E — ${frameA.label}`}
          draggable={false}
          style={{
            filter: LIGHTING_FILTERS[lighting],
            opacity: 1,
            transform: `scale(${(1 + Math.sin(rawT * Math.PI) * 0.016).toFixed(4)}) translate3d(${(-rawT * 1.15).toFixed(3)}%, 0, 0)`,
          }}
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center transition-[filter] duration-700"
        />

        {/* Frame B smoothly blending over Frame A */}
        <img
          src={frameB.image}
          alt={`The Colosseum Tower E — ${frameB.label}`}
          draggable={false}
          style={{
            filter: LIGHTING_FILTERS[lighting],
            opacity: t,
            transform: `scale(${(1 + Math.sin(rawT * Math.PI) * 0.016).toFixed(4)}) translate3d(${((1 - rawT) * 1.15).toFixed(3)}%, 0, 0)`,
          }}
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center transition-[filter] duration-700"
        />

        {lighting === "night" && (
          <div className="pointer-events-none absolute inset-0 bg-[#081126]/38 mix-blend-multiply transition-opacity duration-700" />
        )}
        {lighting === "day" && (
          <div className="pointer-events-none absolute inset-0 bg-[#d8ebff]/12 mix-blend-screen transition-opacity duration-700" />
        )}

        {/* Perspective-wrapped 27-floor selection ribbons hugging both visible faces of Tower E */}
        <svg
          viewBox="0 0 1344 756"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 h-full w-full"
          aria-label="Tower E 27 interactive floor bands"
        >
          {bands.map((b) => {
            const isActive = activeFloorNum === b.floor.floor;
            return (
              <g
                key={b.floor.floor}
                role="button"
                tabIndex={0}
                aria-label={`${b.floor.label} — ${b.floor.subtitle}`}
                className="cursor-pointer outline-none"
                onMouseEnter={() => onHoverFloor(b.floor.floor)}
                onMouseLeave={() => onHoverFloor(null)}
                onClick={(e) => {
                  if (movedRef.current) {
                    e.preventDefault();
                    return;
                  }
                  onClickFloor(b.floor.floor);
                }}
              >
                <polygon
                  points={b.points}
                  vectorEffect="non-scaling-stroke"
                  fill={isActive ? "rgba(240, 207, 142, 0.28)" : "rgba(255,255,255,0.001)"}
                  stroke={isActive ? "rgba(255, 245, 224, 0.96)" : "transparent"}
                  strokeWidth={isActive ? 1.8 : 0}
                  strokeLinejoin="round"
                  className="transition-colors duration-100"
                />
                {isActive && b.crease && (
                  <line
                    x1={b.crease.x}
                    y1={b.crease.y1}
                    x2={b.crease.x}
                    y2={b.crease.y2}
                    stroke="rgba(255, 245, 224, 0.65)"
                    strokeWidth={1.2}
                    vectorEffect="non-scaling-stroke"
                    className="pointer-events-none"
                  />
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {/* Bottom-center silky 8-angle control bar */}
      <div
        onPointerDown={(e) => e.stopPropagation()}
        className="glass-pill pointer-events-auto fixed bottom-4 left-1/2 z-30 flex max-w-[calc(100vw-24px)] -translate-x-1/2 items-center gap-0.5 rounded-full p-1 sm:gap-1 md:bottom-7"
      >
        <button
          type="button"
          aria-label="Rotate 45 degrees left"
          onClick={() => {
            setAutoSpin(false);
            targetAngleRef.current = ((nearestIdx - 1 + ORBIT_FRAMES.length) % ORBIT_FRAMES.length) * STEP_DEG;
          }}
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-ivory/80 transition hover:bg-white/10 hover:text-ivory"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
        </button>

        {CARDINALS.map((c) => {
          const dist = Math.abs(((displayDeg - c.deg + 540) % 360) - 180);
          const active = dist <= 22;
          return (
            <button
              key={c.deg}
              type="button"
              onClick={() => {
                setAutoSpin(false);
                targetAngleRef.current = c.deg;
              }}
              className={`whitespace-nowrap rounded-full px-2 py-1 text-[10px] font-semibold tracking-wide transition sm:px-2.5 ${
                active ? "bg-white text-[#11151d]" : "text-ivory/70 hover:text-ivory"
              }`}
            >
              <span className="sm:hidden">{c.deg}°</span>
              <span className="hidden sm:inline">{c.label}</span>
            </button>
          );
        })}

        <span className="hidden min-w-[38px] text-center text-[10px] font-semibold tabular-nums text-[#f0cf8e] sm:inline-block">
          {displayDeg}°
        </span>

        <button
          type="button"
          aria-label="Rotate 45 degrees right"
          onClick={() => {
            setAutoSpin(false);
            targetAngleRef.current = ((nearestIdx + 1) % ORBIT_FRAMES.length) * STEP_DEG;
          }}
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-ivory/80 transition hover:bg-white/10 hover:text-ivory"
        >
          <ChevronRight className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          onClick={() => {
            targetAngleRef.current = null;
            setAutoSpin((s) => !s);
          }}
          aria-label={autoSpin ? "Pause 360 degree auto-spin" : "Start smooth 360 degree auto-spin"}
          className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-1 text-[10px] font-semibold transition sm:px-2.5 ${
            autoSpin
              ? "border-[#f0cf8e] bg-[#f0cf8e] text-[#11151d]"
              : "border-white/15 bg-white/5 text-ivory/85 hover:border-champagne/60"
          }`}
        >
          {autoSpin ? <Pause className="h-2.5 w-2.5 fill-current" /> : <Play className="h-2.5 w-2.5 fill-current" />}
          Spin
        </button>
      </div>
    </div>
  );
}
