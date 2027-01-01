"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Info, X } from "lucide-react";
import {
  ARRIVAL_SPOTS,
  BRAND,
  DOCKET,
  LIGHTING_FILTERS,
  MEDIA,
  type LightingMode,
} from "@/data/colosseum";

interface ArrivalViewProps {
  lighting: LightingMode;
  onBookViewing: () => void;
}

export function ArrivalView({ lighting, onBookViewing }: ArrivalViewProps) {
  const [activeSpotId, setActiveSpotId] = useState(ARRIVAL_SPOTS[0].id);
  const [docketOpen, setDocketOpen] = useState(false);

  const activeSpot = ARRIVAL_SPOTS.find((s) => s.id === activeSpotId) ?? ARRIVAL_SPOTS[0];

  return (
    <div className="relative h-full w-full overflow-hidden bg-obsidian">
      {/* Camera stage smoothly panning between Arrival spots */}
      <motion.div
        animate={activeSpot.focus}
        transition={{ duration: 1.0, ease: [0.22, 1, 0.36, 1] }}
        className="relative h-full w-full will-change-transform"
      >
        <img
          src={MEDIA.arrivalGateway}
          alt="The Colosseum grand arrival gateway"
          style={{ filter: LIGHTING_FILTERS[lighting] }}
          className="h-full w-full select-none object-cover object-center transition-[filter] duration-700"
        />

        {/* Numbered white hotspot pins 1, 2, 3 */}
        {ARRIVAL_SPOTS.map((spot) => {
          const active = spot.id === activeSpotId;
          return (
            <button
              key={spot.id}
              type="button"
              onClick={() => setActiveSpotId(spot.id)}
              style={{ left: `${spot.pin[0] * 100}%`, top: `${spot.pin[1] * 100}%` }}
              aria-label={`${spot.num} ${spot.title}`}
              className="group absolute z-20 flex -translate-x-1/2 -translate-y-1/2 items-center gap-2 outline-none"
            >
              <span
                className={`flex h-7 w-7 items-center justify-center rounded-full border text-[11px] font-bold shadow-lg transition ${
                  active
                    ? "scale-110 border-white bg-white text-[#11151d]"
                    : "border-white/80 bg-obsidian/70 text-white backdrop-blur-md group-hover:scale-110 group-hover:bg-white group-hover:text-[#11151d]"
                }`}
              >
                {spot.num}
              </span>
              <span
                className={`rounded-full border border-white/15 bg-obsidian/70 px-2.5 py-0.5 text-[10px] font-medium text-ivory backdrop-blur-md transition ${
                  active ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                }`}
              >
                {spot.title}
              </span>
            </button>
          );
        })}
      </motion.div>

      <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-obsidian/65 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-60 bg-gradient-to-t from-obsidian/88 via-obsidian/35 to-transparent" />

      {/* Bottom-left title + 3 thumbnail cards (docket pill inline on mobile to prevent overlap!) */}
      <div className="pointer-events-auto fixed bottom-4 left-3 right-3 z-20 md:bottom-7 md:left-7 md:right-auto">
        <div className="flex items-end justify-between gap-2">
          <div>
            <p className="text-[9.5px] font-semibold uppercase tracking-[0.22em] text-[#f0cf8e] md:text-[10px]">
              ARRIVAL
            </p>
            <h2 className="mt-0.5 font-serif text-2xl font-medium text-ivory md:text-4xl">
              Arrival <span className="italic text-champagne-light">The Colosseum</span>
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setDocketOpen(true)}
            className="glass-pill inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-[10px] font-medium text-ivory transition hover:border-champagne/60 lg:hidden"
          >
            <Info className="h-3 w-3 text-[#f0cf8e]" />
            Docket
          </button>
        </div>

        <div className="mt-2.5 flex gap-2 overflow-x-auto pb-1 md:mt-3 md:gap-2.5">
          {ARRIVAL_SPOTS.map((spot) => {
            const active = spot.id === activeSpotId;
            return (
              <button
                key={spot.id}
                type="button"
                onClick={() => setActiveSpotId(spot.id)}
                className={`glass-panel group w-36 shrink-0 overflow-hidden rounded-xl p-1 text-left transition sm:w-44 sm:p-1.5 ${
                  active ? "border-white/75 ring-1 ring-white/40" : "hover:border-white/30"
                }`}
              >
                <div className="h-16 w-full overflow-hidden rounded-lg sm:h-20">
                  <img
                    src={spot.thumb}
                    alt={spot.title}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="px-1 pt-1">
                  <div className="truncate text-[10.5px] font-semibold text-ivory sm:text-[11px]">{spot.title}</div>
                  <div className="truncate text-[9px] text-ivory/55 sm:text-[9.5px]">{spot.subtitle}</div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Bottom-right: Township docket & specs trigger (desktop only — inline above thumbnails on mobile) */}
      <div className="pointer-events-auto fixed bottom-7 right-7 z-20 hidden flex-col items-end gap-2 lg:flex">
        <button
          type="button"
          onClick={() => setDocketOpen(true)}
          className="glass-pill inline-flex items-center gap-2 rounded-full px-4 py-2 text-[11px] font-medium text-ivory transition hover:border-champagne/60"
        >
          <Info className="h-3.5 w-3.5 text-[#f0cf8e]" />
          Township docket & specs
        </button>
        <div className="text-[10.5px] tracking-[0.06em] text-ivory/55">
          {BRAND.credit}
        </div>
      </div>

      {/* Slide-over Official Project Docket Drawer */}
      <AnimatePresence>
        {docketOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex justify-end bg-obsidian/55 backdrop-blur-sm"
            onClick={() => setDocketOpen(false)}
          >
            <motion.aside
              role="dialog"
              aria-modal="true"
              aria-label="Official Project Docket"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="glass-panel subtle-scroll flex h-full w-full max-w-md flex-col overflow-y-auto border-l border-white/15 p-6 text-ivory"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#f0cf8e]">
                    CODENAME COLOSSEUM
                  </div>
                  <h3 className="mt-1 font-serif text-3xl font-medium">
                    Official Project Docket
                  </h3>
                  <p className="mt-0.5 text-xs text-ivory/60">{BRAND.location}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setDocketOpen(false)}
                  aria-label="Close docket"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/5 text-ivory/75 hover:bg-white/15 hover:text-ivory"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Section 1: Seamless Connectivity */}
              <div className="mt-6">
                <h4 className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#f0cf8e]">
                  Seamless Connectivity
                </h4>
                <div className="mt-2.5 grid grid-cols-2 gap-2">
                  {DOCKET.connectivity.map((c) => (
                    <div key={c.label} className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                      <div className="font-serif text-xl font-medium text-ivory">{c.time}</div>
                      <div className="text-[10.5px] text-ivory/60">{c.label}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Section 2: Tower E Specifications */}
              <div className="mt-6">
                <h4 className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#f0cf8e]">
                  Tower E Specifications
                </h4>
                <ul className="mt-2.5 space-y-2 text-xs text-ivory/80">
                  {DOCKET.specs.map((spec) => (
                    <li key={spec} className="flex items-start gap-2 rounded-lg border border-white/[0.06] bg-white/[0.02] px-3 py-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#f0cf8e]" />
                      <span>{spec}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Section 3: 50+ Resort & Township Amenities */}
              <div className="mt-6">
                <h4 className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#f0cf8e]">
                  50+ Resort & Township Amenities
                </h4>
                <div className="mt-3 space-y-4">
                  {Object.entries(DOCKET.amenities).map(([group, items]) => (
                    <div key={group}>
                      <div className="mb-1.5 text-[11px] font-semibold text-ivory/85">{group}</div>
                      <div className="flex flex-wrap gap-1.5">
                        {items.map((item) => (
                          <span
                            key={item}
                            className="rounded-full border border-white/12 bg-white/[0.04] px-2.5 py-1 text-[10px] text-ivory/75"
                          >
                            {item}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-7 border-t border-white/10 pt-5">
                <button
                  type="button"
                  onClick={() => {
                    setDocketOpen(false);
                    onBookViewing();
                  }}
                  className="w-full rounded-full bg-white py-2.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#11151d] transition hover:bg-champagne-light"
                >
                  Book a Private Viewing
                </button>
                <div className="mt-3 text-center text-[10.5px] text-ivory/50">
                  {BRAND.phone} · {BRAND.website}
                </div>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
