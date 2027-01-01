"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Box, Layers, Sparkles, X } from "lucide-react";
import {
  BRAND,
  FLOOR_TIERS,
  FLOORS,
  STATUS_COLORS,
  type FloorInfo,
  type LightingMode,
} from "@/data/colosseum";
import { ThreeTower360 } from "./ThreeTower360";
import { HyperRealTurntable } from "./HyperRealTurntable";

interface ResidencesHeroProps {
  lighting: LightingMode;
  selectedFloor: number | null;
  hoveredFloor: number | null;
  resetSignal: number;
  onHoverFloor: (floor: number | null) => void;
  onSelectFloor: (floor: number) => void;
  onOpenFloorPlan: (floor: number) => void;
  onAzimuthChange: (deg: number) => void;
}

export function ResidencesHero({
  lighting,
  selectedFloor,
  hoveredFloor,
  resetSignal,
  onHoverFloor,
  onSelectFloor,
  onOpenFloorPlan,
  onAzimuthChange,
}: ResidencesHeroProps) {
  // Default to the museum-grade Hyper-Real 360° Turntable; toggle to exact 27-floor Three.js 3D anytime
  const [heroMode, setHeroMode] = useState<"hyper" | "3d">("hyper");
  const [mobileFloorsOpen, setMobileFloorsOpen] = useState(false);

  const previewFloorNum = hoveredFloor ?? selectedFloor;
  const previewFloor: FloorInfo | undefined = useMemo(
    () => FLOORS.find((f) => f.floor === previewFloorNum),
    [previewFloorNum]
  );

  return (
    <div className="relative h-full w-full overflow-hidden bg-obsidian">
      {heroMode === "hyper" ? (
        <HyperRealTurntable
          lighting={lighting}
          hoveredFloor={hoveredFloor}
          selectedFloor={selectedFloor}
          resetSignal={resetSignal}
          onHoverFloor={onHoverFloor}
          onClickFloor={(f) => {
            onSelectFloor(f);
            onOpenFloorPlan(f);
          }}
          onAzimuthChange={onAzimuthChange}
        />
      ) : (
        <ThreeTower360
          lighting={lighting}
          hoveredFloor={hoveredFloor}
          selectedFloor={selectedFloor}
          resetSignal={resetSignal}
          onHoverFloor={onHoverFloor}
          onClickFloor={(f) => {
            onSelectFloor(f);
            onOpenFloorPlan(f);
          }}
          onAzimuthChange={onAzimuthChange}
        />
      )}

      {/* Subtle top/bottom vignettes */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-obsidian/65 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-obsidian/70 to-transparent" />

      {/* Bottom-left: quiet Photo | 3D switch (lifts cleanly above orbit bar on mobile!) */}
      <div className="pointer-events-auto fixed bottom-[62px] left-3 z-30 flex flex-col items-start gap-2.5 sm:bottom-5 sm:left-5 md:bottom-7 md:left-7">
        {previewFloor && (
          <motion.button
            key={`card-${previewFloor.floor}`}
            type="button"
            onClick={() => onOpenFloorPlan(previewFloor.floor)}
            initial={{ opacity: 0.75, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.14 }}
            className="glass-panel group hidden w-60 overflow-hidden rounded-2xl p-2 text-left transition hover:border-champagne/60 lg:block"
          >
            <div className="relative h-32 w-full overflow-hidden rounded-xl bg-[#0c0e12]">
              <img
                src={previewFloor.cutawayImage}
                alt={`Floor ${previewFloor.floor} roof-off cutaway`}
                className="h-full w-full object-cover"
              />
            </div>
            <div className="px-1.5 pb-1 pt-2">
              <div className="text-[12px] font-semibold text-ivory">
                {previewFloor.cardTitle}
              </div>
              <div className="mt-0.5 text-[10px] text-ivory/60">
                {previewFloor.cardSubtitle}
              </div>
              <div className="mt-1.5 flex items-center gap-1.5 text-[9.5px] font-medium text-[#f0cf8e]">
                <span className={`h-1.5 w-1.5 rounded-full ${STATUS_COLORS[previewFloor.status].dot}`} />
                {previewFloor.units.length} apartments · Open plan
              </div>
            </div>
          </motion.button>
        )}

        <div className="glass-pill inline-flex items-center gap-0.5 rounded-full p-1">
          <button
            type="button"
            onClick={() => setHeroMode("hyper")}
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-semibold tracking-wide transition sm:px-3 ${
              heroMode === "hyper" ? "bg-white text-[#11151d]" : "text-ivory/70 hover:text-ivory"
            }`}
          >
            <Sparkles className="h-2.5 w-2.5" />
            Photo
          </button>
          <button
            type="button"
            onClick={() => setHeroMode("3d")}
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-semibold tracking-wide transition sm:px-3 ${
              heroMode === "3d" ? "bg-white text-[#11151d]" : "text-ivory/70 hover:text-ivory"
            }`}
          >
            <Box className="h-2.5 w-2.5" />
            3D
          </button>
        </div>
      </div>

      {/* Mobile/Tablet Floors picker button (desktop already has persistent right sidebar) */}
      <button
        type="button"
        onClick={() => setMobileFloorsOpen(true)}
        className="glass-pill pointer-events-auto fixed bottom-[62px] right-3 z-30 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[10.5px] font-semibold text-ivory sm:bottom-5 sm:right-5 lg:hidden"
      >
        <Layers className="h-3 w-3 text-[#f0cf8e]" />
        {selectedFloor ? `Floor ${selectedFloor}` : "Floors"}
      </button>

      {/* Slide-up Mobile Floor Picker Sheet */}
      <AnimatePresence>
        {mobileFloorsOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setMobileFloorsOpen(false)}
            className="fixed inset-0 z-50 flex items-end bg-obsidian/60 backdrop-blur-sm lg:hidden"
          >
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="glass-panel max-h-[75dvh] w-full overflow-y-auto rounded-t-3xl border-t border-white/15 p-4 text-ivory"
            >
              <div className="mb-3 flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#f0cf8e]">
                  Choose a floor (Tower E)
                </span>
                <button
                  type="button"
                  onClick={() => setMobileFloorsOpen(false)}
                  aria-label="Close floor picker"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/5 text-ivory/80"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="space-y-4 pb-4">
                {FLOOR_TIERS.map((tier) => (
                  <div key={tier.id}>
                    <div className="mb-1.5 flex items-center justify-between text-[10.5px] font-medium text-ivory/60">
                      <span>{tier.title}</span>
                      <span>{tier.range}</span>
                    </div>
                    <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-4">
                      {FLOORS.filter((f) => f.tier === tier.id).map((f) => {
                        const active = selectedFloor === f.floor;
                        return (
                          <button
                            key={f.floor}
                            type="button"
                            onClick={() => {
                              onSelectFloor(f.floor);
                              setMobileFloorsOpen(false);
                              onOpenFloorPlan(f.floor);
                            }}
                            className={`flex flex-col items-start rounded-xl border px-2.5 py-2 text-left transition ${
                              active
                                ? "border-white bg-white text-[#11151d]"
                                : "border-white/10 bg-white/[0.04] text-ivory hover:border-white/30"
                            }`}
                          >
                            <span className="flex w-full items-center justify-between text-[11px] font-semibold">
                              F{f.floor}
                              <span className={`h-1.5 w-1.5 rounded-full ${STATUS_COLORS[f.status].dot}`} />
                            </span>
                            <span className={`truncate text-[9px] ${active ? "text-[#11151d]/65" : "text-ivory/50"}`}>
                              {f.units.length} flats
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom-right credit */}
      <div className="pointer-events-none fixed bottom-7 right-7 z-20 hidden text-[10.5px] tracking-[0.06em] text-ivory/60 lg:block">
        {BRAND.credit}
      </div>
    </div>
  );
}
