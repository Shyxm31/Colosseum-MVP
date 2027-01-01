"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Compass,
  FileText,
  Film,
  Pause,
  Play,
  RotateCcw,
  Ruler,
  Volume2,
  VolumeX,
} from "lucide-react";
import {
  FLOOR_CUTAWAY_HOTSPOTS,
  FLOOR_PLATE_HOTSPOTS,
  LIGHTING_FILTERS,
  MEDIA,
  TOUR_STOPS,
  type FloorInfo,
  type FloorUnit,
  type LightingMode,
} from "@/data/colosseum";
import { Panorama360Viewer } from "./Panorama360Viewer";

interface FloorPlanViewProps {
  floor: FloorInfo;
  lighting: LightingMode;
  selectedUnit: FloorUnit | null;
  onSelectUnit: (unit: FloorUnit | null) => void;
  onBackToTower: () => void;
  onOpenFullPlan: () => void;
}

type TourViewMode = "vlog" | "pano" | "pdf";

function playSoftChime() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(528, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(396, ctx.currentTime + 0.3);
    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.03, ctx.currentTime + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.5);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.55);
  } catch {
    // ignore autoplay restriction
  }
}

export function FloorPlanView({
  floor,
  lighting,
  selectedUnit,
  onSelectUnit,
  onBackToTower,
}: FloorPlanViewProps) {
  const [inRoomView, setInRoomView] = useState(false);
  const [hoveredUnitId, setHoveredUnitId] = useState<string | null>(floor.units[0]?.id ?? null);
  const [hoveredPin, setHoveredPin] = useState<number>(1);
  const [showFloorPdf, setShowFloorPdf] = useState(false);
  const [showFlatPdf, setShowFlatPdf] = useState(false);

  const [tourMode, setTourMode] = useState<TourViewMode>("vlog");
  const [stopIndex, setStopIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [isPlaying, setIsPlaying] = useState(true);
  const [speed, setSpeed] = useState<1 | 1.5 | 2>(1);
  const [progress, setProgress] = useState(0);
  const [soundOn, setSoundOn] = useState(false);

  const stageBoxRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [boxSize, setBoxSize] = useState({ w: 1080, h: 600 });
  const [plateMediaSize, setPlateMediaSize] = useState({ width: 1344, height: 756 });
  const [flatMediaSize, setFlatMediaSize] = useState(MEDIA.mediaSize);
  const lastRef = useRef<number | null>(null);
  const reducedRef = useRef(false);

  const level: "floor" | "flat" | "room" = !selectedUnit
    ? "floor"
    : inRoomView
    ? "room"
    : "flat";

  const stop = TOUR_STOPS[stopIndex];
  const activeHoverUnit = floor.units.find((u) => u.id === hoveredUnitId) ?? floor.units[0];

  useEffect(() => {
    if (!selectedUnit) {
      setInRoomView(false);
      setShowFlatPdf(false);
      setHoveredUnitId(floor.units[0]?.id ?? null);
    }
  }, [selectedUnit, floor.units]);

  useEffect(() => {
    setHoveredUnitId(floor.units[0]?.id ?? null);
  }, [floor.floor, floor.units]);

  useEffect(() => {
    reducedRef.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedRef.current) setIsPlaying(false);
  }, []);

  useEffect(() => {
    const el = stageBoxRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      setBoxSize({ w: entry.contentRect.width, h: entry.contentRect.height });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [level, showFlatPdf]);

  useEffect(() => {
    [MEDIA.cutaway4bhk, ...TOUR_STOPS.map((s) => s.image)].forEach((u) => {
      const img = new window.Image();
      img.src = u;
    });
  }, []);

  const activeMediaSize = level === "floor" ? plateMediaSize : flatMediaSize;

  const contain = useMemo(() => {
    const scale = Math.min(boxSize.w / activeMediaSize.width, boxSize.h / activeMediaSize.height);
    const renderW = activeMediaSize.width * scale;
    const renderH = activeMediaSize.height * scale;
    return {
      renderW,
      renderH,
      offsetX: (boxSize.w - renderW) / 2,
      offsetY: (boxSize.h - renderH) / 2,
    };
  }, [boxSize, activeMediaSize]);

  const toScreen = (nx: number, ny: number) => ({
    x: contain.offsetX + nx * contain.renderW,
    y: contain.offsetY + ny * contain.renderH,
  });

  // Direct jump to Apartment Viewing Phase when user selects any flat
  const openApartmentTour = useCallback(
    (unit: FloorUnit) => {
      onSelectUnit(unit);
      setTourMode("vlog");
      setInRoomView(true);
      setDirection(1);
      setStopIndex(0);
      setProgress(0);
      lastRef.current = null;
      setIsPlaying(!reducedRef.current);
      setShowFlatPdf(false);
      if (soundOn) playSoftChime();
    },
    [onSelectUnit, soundOn]
  );

  const openRoomSection = useCallback(
    (roomIdx: number, targetMode: TourViewMode = "vlog") => {
      setTourMode(targetMode);
      setInRoomView(true);
      setDirection(1);
      setStopIndex(roomIdx);
      setProgress(0);
      lastRef.current = null;
      setIsPlaying(targetMode === "vlog" && !reducedRef.current);
      if (soundOn) playSoftChime();
    },
    [soundOn]
  );

  const goStop = useCallback(
    (next: number, dir?: 1 | -1) => {
      const wrapped = (next + TOUR_STOPS.length) % TOUR_STOPS.length;
      setDirection(dir ?? (wrapped >= stopIndex ? 1 : -1));
      setStopIndex(wrapped);
      setProgress(0);
      lastRef.current = null;
      if (soundOn) playSoftChime();
    },
    [stopIndex, soundOn]
  );

  const replay = () => {
    setTourMode("vlog");
    setStopIndex(0);
    setProgress(0);
    lastRef.current = null;
    if (videoRef.current) {
      videoRef.current.currentTime = 0;
      videoRef.current.play().catch(() => {});
    }
    setIsPlaying(true);
  };

  // Keep real <video> element synchronized with play/pause, speed, and mute state
  useEffect(() => {
    const v = videoRef.current;
    if (!v || level !== "room" || tourMode !== "vlog" || !stop.walkthroughVideo) return;
    v.playbackRate = speed;
    v.muted = !soundOn;
    if (isPlaying) {
      v.play().catch(() => {});
    } else {
      v.pause();
    }
  }, [level, tourMode, stop.walkthroughVideo, stopIndex, isPlaying, speed, soundOn]);

  useEffect(() => {
    if (level !== "room" || tourMode !== "vlog" || !isPlaying || stop.walkthroughVideo) return;
    let raf = 0;
    const durMs = (stop.durationSec * 1000) / speed;
    const tick = (now: number) => {
      if (lastRef.current == null) lastRef.current = now;
      const dt = now - lastRef.current;
      lastRef.current = now;
      setProgress((prev) => {
        const n = prev + dt / durMs;
        if (n >= 1) {
          setDirection(1);
          setStopIndex((cur) => (cur + 1) % TOUR_STOPS.length);
          if (soundOn) playSoftChime();
          return 0;
        }
        return n;
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [level, tourMode, isPlaying, speed, stop.durationSec, stop.walkthroughVideo, soundOn]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return;
      if (e.key === "Escape") {
        if (level === "room") onSelectUnit(null);
        else if (level === "flat") onSelectUnit(null);
      }
      if (level !== "room") return;
      if (e.key === "ArrowRight") goStop(stopIndex + 1, 1);
      else if (e.key === "ArrowLeft") goStop(stopIndex - 1, -1);
      else if (e.key === " " && tourMode === "vlog") {
        e.preventDefault();
        lastRef.current = null;
        setIsPlaying((p) => !p);
      } else if (e.key >= "1" && e.key <= String(TOUR_STOPS.length)) {
        goStop(Number(e.key) - 1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [level, tourMode, stopIndex, goStop, onSelectUnit]);

  const cameraStyle = useMemo(() => {
    if (reducedRef.current) return { transform: "scale(1)" };
    const t = progress * progress * (3 - 2 * progress);
    const { startScale, endScale, startX, endX, startY, endY } = stop.motion;
    const scale = startScale + (endScale - startScale) * t;
    const swayY = Math.sin(progress * Math.PI * 2.5) * 0.3;
    const x = startX + (endX - startX) * t;
    const y = startY + (endY - startY) * t + swayY;
    return {
      transform: `scale(${scale.toFixed(4)}) translate3d(${x.toFixed(3)}%, ${y.toFixed(3)}%, 0)`,
    };
  }, [progress, stop.motion]);

  const activeHotspotMap = showFloorPdf ? FLOOR_PLATE_HOTSPOTS : FLOOR_CUTAWAY_HOTSPOTS;
  const hotspots = activeHotspotMap[floor.plateType] ?? activeHotspotMap.typical;
  const activeFloorImage = showFloorPdf ? floor.plateImage : floor.cutawayImage;

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#0c0e12]">
      {/* ===== LEVEL 1: DYNAMIC PER-FLOOR CUTAWAY (own watermark-free renders!) or PDF plate toggle ===== */}
      {level === "floor" && (
        <div className="flex h-full w-full items-center justify-center px-3 pb-[92px] pt-[118px] md:px-5 lg:pb-[104px] lg:pl-8 lg:pr-[316px] lg:pt-20">
          <div
            ref={stageBoxRef}
            className={`relative flex h-full w-full items-center justify-center overflow-hidden rounded-2xl shadow-2xl transition-colors ${
              showFloorPdf ? "bg-white" : "bg-[#0c0e12]"
            }`}
          >
            <motion.img
              key={`floor-img-${floor.plateType}-${showFloorPdf ? "pdf" : "cut"}`}
              src={activeFloorImage}
              alt={`Tower E Floor ${floor.floor} ${showFloorPdf ? "official PDF floor plate" : "roof-off architectural cutaway"}`}
              style={showFloorPdf ? undefined : { filter: LIGHTING_FILTERS[lighting] }}
              initial={{ opacity: 0.4, scale: 0.985 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3 }}
              onLoad={(e) => {
                const img = e.currentTarget;
                if (img.naturalWidth && img.naturalHeight) {
                  setPlateMediaSize({ width: img.naturalWidth, height: img.naturalHeight });
                }
              }}
              className="pointer-events-none h-full w-full select-none object-contain object-center"
            />

            {/* Interactive rectangular zone highlights mapped directly to each flat on THIS floor type */}
            {floor.units.map((u) => {
              const hs = hotspots[u.slot];
              if (!hs) return null;
              const active = activeHoverUnit?.id === u.id;
              return (
                <button
                  key={u.id}
                  type="button"
                  onMouseEnter={() => setHoveredUnitId(u.id)}
                  onFocus={() => setHoveredUnitId(u.id)}
                  onClick={() => openApartmentTour(u)}
                  aria-label={`Tour Flat ${u.id} ${u.type}`}
                  style={{
                    left: contain.offsetX + hs.x * contain.renderW,
                    top: contain.offsetY + hs.y * contain.renderH,
                    width: hs.w * contain.renderW,
                    height: hs.h * contain.renderH,
                  }}
                  className={`group absolute z-20 flex items-center justify-center rounded-xl border-2 transition-all duration-150 outline-none ${
                    showFloorPdf
                      ? active
                        ? "border-[#b88635] bg-[#d4b483]/25 shadow-lg"
                        : "border-[#b88635]/40 bg-[#d4b483]/5 hover:border-[#b88635] hover:bg-[#d4b483]/20"
                      : active
                      ? "border-[#fff2d2] bg-[#f0cf8e]/22 shadow-[0_0_24px_rgba(240,207,142,0.35)]"
                      : "border-[#fff2d2]/45 bg-transparent hover:border-[#fff2d2] hover:bg-[#f0cf8e]/16"
                  }`}
                >
                  <span
                    className={`whitespace-nowrap rounded-full px-1.5 py-0.5 text-[8.5px] font-semibold shadow-md transition sm:px-3 sm:py-1 sm:text-[10.5px] ${
                      active
                        ? "bg-white text-[#11151d]"
                        : "bg-[#11151d]/85 text-[#f0cf8e] backdrop-blur-md group-hover:bg-white group-hover:text-[#11151d]"
                    }`}
                  >
                    <span className="sm:hidden">{u.id}</span>
                    <span className="hidden sm:inline">{u.id} · {u.type}</span>
                  </span>
                </button>
              );
            })}

            {/* Subtle architectural bay badges on Refuge / Fire Tank cutaways */}
            {!showFloorPdf && floor.plateType === "refuge" && (
              <div
                style={{
                  left: contain.offsetX + 0.335 * contain.renderW,
                  top: contain.offsetY + 0.365 * contain.renderH,
                }}
                className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/25 bg-[#11151d]/75 px-2.5 py-0.5 text-[9.5px] font-semibold uppercase tracking-[0.14em] text-[#7ee0a8] backdrop-blur-sm"
              >
                Refuge
              </div>
            )}
            {!showFloorPdf && floor.plateType === "firetank" && (
              <div
                style={{
                  left: contain.offsetX + 0.315 * contain.renderW,
                  top: contain.offsetY + 0.675 * contain.renderH,
                }}
                className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/25 bg-[#11151d]/75 px-2.5 py-0.5 text-[9.5px] font-semibold uppercase tracking-[0.14em] text-ivory/75 backdrop-blur-sm"
              >
                Fire Tank
              </div>
            )}
          </div>
        </div>
      )}

      {/* ===== LEVEL 2: OPTIONAL FLAT CUTAWAY (accessible from inside room view) ===== */}
      {level === "flat" && selectedUnit && (
        showFlatPdf ? (
          <div className="flex h-full w-full items-center justify-center px-5 pb-[112px] pt-24 lg:px-8">
            <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-2xl bg-white p-3 shadow-2xl">
              <img
                src={selectedUnit.unitPlanImage}
                alt={`Official PDF layout for Flat ${selectedUnit.id}`}
                className="max-h-full max-w-full object-contain"
              />
            </div>
          </div>
        ) : (
          <div className="flex h-full w-full items-center justify-center px-5 pb-[112px] pt-24 lg:px-8">
            <div
              ref={stageBoxRef}
              className="relative h-full w-full overflow-hidden rounded-2xl bg-[#12151a] shadow-2xl"
            >
              <motion.img
                key={`flat-${selectedUnit.id}`}
                src={MEDIA.cutaway4bhk}
                alt={`Flat ${selectedUnit.id} cutaway`}
                style={{ filter: LIGHTING_FILTERS[lighting] }}
                initial={{ opacity: 0.6 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.3 }}
                onLoad={(e) => {
                  const img = e.currentTarget;
                  if (img.naturalWidth && img.naturalHeight) {
                    setFlatMediaSize({ width: img.naturalWidth, height: img.naturalHeight });
                  }
                }}
                className="pointer-events-none h-full w-full select-none object-contain object-center"
              />
              {TOUR_STOPS.map((s, idx) => {
                const pt = toScreen(s.pin[0], s.pin[1]);
                const active = hoveredPin === idx;
                return (
                  <button
                    key={s.id}
                    type="button"
                    style={{ left: pt.x, top: pt.y }}
                    onMouseEnter={() => setHoveredPin(idx)}
                    onClick={() => openRoomSection(idx, "vlog")}
                    aria-label={`View ${s.code} ${s.title}`}
                    className={`absolute z-20 flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border text-[10.5px] font-semibold shadow-lg transition ${
                      active
                        ? "scale-110 border-white bg-white text-[#11151d]"
                        : "border-white/80 bg-obsidian/75 text-ivory hover:bg-champagne hover:text-obsidian"
                    }`}
                  >
                    {s.code}
                  </button>
                );
              })}
            </div>
          </div>
        )
      )}

      {/* ===== LEVEL 3: APARTMENT VIEWING (Tour Vlog / 360° Room / PDF Layout) ===== */}
      {level === "room" && selectedUnit && (
        tourMode === "pdf" ? (
          <div className="flex h-full w-full items-center justify-center bg-[#0e1116] px-5 pb-[164px] pt-24 lg:px-8">
            <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-2xl bg-white p-3 shadow-2xl">
              <img
                src={selectedUnit.unitPlanImage}
                alt={`Official PDF layout for Flat ${selectedUnit.id}`}
                className="max-h-full max-w-full object-contain"
              />
            </div>
          </div>
        ) : tourMode === "pano" ? (
          <Panorama360Viewer
            src={stop.image}
            label={`${stop.code} ${stop.title}`}
            filterCss={LIGHTING_FILTERS[lighting]}
          />
        ) : (
          <>
            <AnimatePresence mode="sync" custom={direction}>
              <motion.div
                key={stop.id}
                custom={direction}
                initial={{ opacity: 0.25 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className="absolute inset-0 overflow-hidden bg-obsidian"
              >
                {stop.walkthroughVideo ? (
                  <video
                    ref={videoRef}
                    src={stop.walkthroughVideo}
                    poster={stop.image}
                    muted={!soundOn}
                    playsInline
                    autoPlay={isPlaying}
                    preload="auto"
                    style={{ filter: LIGHTING_FILTERS[lighting] }}
                    onTimeUpdate={(e) => {
                      const v = e.currentTarget;
                      if (v.duration > 0) setProgress(v.currentTime / v.duration);
                    }}
                    onEnded={() => {
                      setDirection(1);
                      setProgress(0);
                      setStopIndex((cur) => (cur + 1) % TOUR_STOPS.length);
                    }}
                    className="h-full w-full select-none object-cover object-center transition-[filter] duration-700"
                  />
                ) : (
                  <img
                    src={stop.image}
                    alt={`${stop.title} — realistic room view`}
                    style={{ ...cameraStyle, filter: LIGHTING_FILTERS[lighting] }}
                    className="h-full w-full select-none object-cover object-center will-change-transform transition-[filter] duration-700"
                  />
                )}
              </motion.div>
            </AnimatePresence>

            {/* Silently preload the next clip so room-to-room transitions are instant */}
            {TOUR_STOPS[(stopIndex + 1) % TOUR_STOPS.length]?.walkthroughVideo && (
              <video
                key={`preload-${(stopIndex + 1) % TOUR_STOPS.length}`}
                src={TOUR_STOPS[(stopIndex + 1) % TOUR_STOPS.length].walkthroughVideo}
                muted
                preload="auto"
                className="pointer-events-none hidden"
                aria-hidden="true"
              />
            )}
          </>
        )
      )}

      {level === "room" && tourMode !== "pdf" && (
        <>
          <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-obsidian/55 to-transparent" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-60 bg-gradient-to-t from-obsidian/88 via-obsidian/35 to-transparent" />
        </>
      )}

      {/* ===== CLEAN MINIMAL BOTTOM BAR ===== */}
      <div className="pointer-events-auto fixed inset-x-3 bottom-3 z-30 flex flex-wrap items-end justify-between gap-2 md:inset-x-8 md:bottom-6 md:gap-3">
        {level === "floor" && (
          <div className="glass-panel flex max-w-full flex-nowrap items-center gap-1.5 overflow-x-auto rounded-full px-2.5 py-1.5 sm:gap-2 sm:px-3 sm:py-2">
            <button
              type="button"
              onClick={onBackToTower}
              className="inline-flex shrink-0 items-center gap-1 rounded-full border border-white/15 px-2.5 py-1 text-[10.5px] font-medium text-ivory transition hover:border-champagne/60 sm:gap-1.5 sm:px-3 sm:text-[11px]"
            >
              <ArrowLeft className="h-3 w-3" />
              Tower E
            </button>
            <span className="shrink-0 whitespace-nowrap px-1 text-[10.5px] font-medium text-[#f0cf8e] sm:text-[11px]">
              F{floor.floor} · {floor.plateType === "firetank" ? "Fire Tank" : floor.plateType === "refuge" ? "Refuge" : floor.plateType === "garden" ? "Garden" : "Typical"}
            </span>
            <span className="hidden h-3.5 w-px shrink-0 bg-white/15 sm:inline-block" />
            {floor.units.map((u) => (
              <button
                key={u.id}
                type="button"
                onMouseEnter={() => setHoveredUnitId(u.id)}
                onClick={() => openApartmentTour(u)}
                className={`shrink-0 whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-semibold transition sm:px-3 sm:text-[10.5px] ${
                  activeHoverUnit?.id === u.id
                    ? "bg-white text-[#11151d]"
                    : "bg-white/[0.06] text-ivory/85 hover:bg-white/15"
                }`}
              >
                {u.id} · {u.type}
              </button>
            ))}
            <span className="hidden h-3.5 w-px shrink-0 bg-white/15 sm:inline-block" />
            <button
              type="button"
              onClick={() => setShowFloorPdf((v) => !v)}
              className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-semibold transition ${
                showFloorPdf ? "bg-white text-[#11151d]" : "text-[#f0cf8e] hover:bg-white/10"
              }`}
            >
              <FileText className="h-3 w-3" />
              {showFloorPdf ? "Cutaway" : "PDF"}
            </button>
          </div>
        )}

        {level === "flat" && selectedUnit && (
          <div className="glass-panel flex flex-wrap items-center gap-2 rounded-full px-3 py-2">
            <button
              type="button"
              onClick={() => onSelectUnit(null)}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1 text-[11px] font-medium text-ivory"
            >
              <ArrowLeft className="h-3 w-3" />
              Floor {floor.floor}
            </button>
            <button
              type="button"
              onClick={() => setShowFlatPdf((v) => !v)}
              className={`rounded-full px-3 py-1 text-[10.5px] font-medium ${
                showFlatPdf ? "bg-white text-[#11151d]" : "text-[#f0cf8e]"
              }`}
            >
              {showFlatPdf ? "Cutaway" : "PDF"}
            </button>
            <button
              type="button"
              onClick={() => openRoomSection(0, "vlog")}
              className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-[10.5px] font-semibold text-[#11151d]"
            >
              <Play className="h-3 w-3 fill-current" />
              Tour Flat {selectedUnit.id}
            </button>
          </div>
        )}

        {level === "room" && selectedUnit && (
          <div className="flex w-full flex-col items-start gap-2 md:max-w-[600px]">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => onSelectUnit(null)}
                className="glass-pill inline-flex items-center gap-1 rounded-full px-3 py-1 text-[10.5px] font-medium text-ivory hover:border-champagne/60"
              >
                <ArrowLeft className="h-3 w-3" />
                Floor {floor.floor}
              </button>
              <button
                type="button"
                onClick={() => setInRoomView(false)}
                className="glass-pill rounded-full px-3 py-1 text-[10.5px] text-ivory/75 hover:text-ivory"
              >
                Cutaway
              </button>
              <div className="glass-pill inline-flex items-center gap-0.5 rounded-full p-0.5">
                <button
                  type="button"
                  onClick={() => {
                    setTourMode("vlog");
                    setIsPlaying(true);
                  }}
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                    tourMode === "vlog" ? "bg-white text-[#11151d]" : "text-ivory/70"
                  }`}
                >
                  <Film className="h-3 w-3" />
                  Vlog
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTourMode("pano");
                    setIsPlaying(false);
                  }}
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                    tourMode === "pano" ? "bg-white text-[#11151d]" : "text-ivory/70"
                  }`}
                >
                  <Compass className="h-3 w-3" />
                  360°
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTourMode("pdf");
                    setIsPlaying(false);
                  }}
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                    tourMode === "pdf" ? "bg-white text-[#11151d]" : "text-[#f0cf8e]"
                  }`}
                >
                  <FileText className="h-3 w-3" />
                  PDF
                </button>
              </div>
              {tourMode === "vlog" && (
                <button
                  type="button"
                  onClick={() => setSoundOn((s) => !s)}
                  aria-label="Toggle walkthrough audio"
                  className="glass-pill rounded-full p-1.5 text-ivory/80"
                >
                  {soundOn ? <Volume2 className="h-3 w-3 text-champagne" /> : <VolumeX className="h-3 w-3" />}
                </button>
              )}
            </div>

            <div className="glass-panel w-full rounded-2xl px-3.5 py-2.5">
              <div className="mb-2 flex items-center justify-between gap-2 text-[11px]">
                <span className="font-semibold text-ivory">
                  Flat {selectedUnit.id} · {stop.code} {stop.title}
                </span>
                <span className="inline-flex items-center gap-1 text-[10px] text-[#f0cf8e]">
                  <Ruler className="h-2.5 w-2.5" />
                  {stop.dimensions}
                </span>
              </div>

              {tourMode !== "pdf" && (
                <div
                  className="mb-2 grid gap-1"
                  style={{ gridTemplateColumns: `repeat(${TOUR_STOPS.length}, minmax(0, 1fr))` }}
                >
                  {TOUR_STOPS.map((s, i) => {
                    const pct = tourMode === "pano" ? (i === stopIndex ? 100 : 0) : i < stopIndex ? 100 : i === stopIndex ? progress * 100 : 0;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        aria-label={`Jump to ${s.code} ${s.title}`}
                        onClick={() => goStop(i)}
                        className="h-1 w-full overflow-hidden rounded-full bg-white/15"
                      >
                        <div className="h-full rounded-full bg-[#f0cf8e]" style={{ width: `${pct}%` }} />
                      </button>
                    );
                  })}
                </div>
              )}

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (tourMode !== "vlog") {
                      setTourMode("vlog");
                      setIsPlaying(true);
                    } else {
                      lastRef.current = null;
                      setIsPlaying((p) => !p);
                    }
                  }}
                  className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-[#11151d]"
                >
                  {tourMode === "vlog" && isPlaying ? <Pause className="h-3 w-3 fill-current" /> : <Play className="h-3 w-3 fill-current" />}
                </button>
                <button
                  type="button"
                  onClick={replay}
                  className="flex h-6 w-6 items-center justify-center rounded-full border border-white/15 text-ivory/75"
                >
                  <RotateCcw className="h-3 w-3" />
                </button>
                <div className="flex-1 truncate text-[10px] text-ivory/60">
                  {selectedUnit.type} · {selectedUnit.carpetLabel}
                </div>
                {tourMode === "vlog" && (
                  <button
                    type="button"
                    onClick={() => setSpeed((s) => (s === 1 ? 1.5 : s === 1.5 ? 2 : 1))}
                    className="rounded-full border border-white/15 px-2 py-0.5 text-[9.5px] font-semibold text-ivory/80"
                  >
                    {speed}×
                  </button>
                )}
                <button type="button" onClick={() => goStop(stopIndex - 1, -1)} className="flex h-6 w-6 items-center justify-center rounded-full border border-white/15 text-ivory/80">
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
                <button type="button" onClick={() => goStop(stopIndex + 1, 1)} className="flex h-6 w-6 items-center justify-center rounded-full border border-white/15 text-ivory/80">
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
