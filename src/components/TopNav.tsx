"use client";

import { motion } from "framer-motion";
import { Compass, Grid3X3 } from "lucide-react";
import { BRAND, type ExperienceMode, type LightingMode } from "@/data/colosseum";

interface TopNavProps {
  mode: ExperienceMode;
  lighting: LightingMode;
  azimuthDeg?: number;
  onChangeMode: (mode: ExperienceMode) => void;
  onChangeLighting: (light: LightingMode) => void;
  onResetOrientation: () => void;
  onBookViewing: () => void;
}

const COMPASS_DEG: Record<ExperienceMode, number> = {
  residences: -38,
  floorplan: 0,
  arrival: 180,
  fullplan: 24,
};

const LIGHTS: Array<{ id: LightingMode; label: string; color: string }> = [
  { id: "day", label: "day lighting", color: "#d8e6f5" },
  { id: "golden", label: "golden lighting", color: "#f4be75" },
  { id: "night", label: "night lighting", color: "#687aa8" },
];

export function TopNav({
  mode,
  lighting,
  azimuthDeg,
  onChangeMode,
  onChangeLighting,
  onResetOrientation,
  onBookViewing,
}: TopNavProps) {
  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-30 px-3 pt-3 md:px-7 md:pt-6">
      <div className="flex flex-wrap items-center justify-between gap-2 md:items-start md:gap-3">
        {/* Top-left brand + circular compass button directly below */}
        <div className="pointer-events-auto flex flex-col items-start gap-2.5">
          <button
            type="button"
            onClick={() => onChangeMode("residences")}
            className="group text-left"
          >
            <h1 className="font-serif text-[17px] font-medium leading-tight tracking-[0.15em] text-ivory transition-colors group-hover:text-champagne-light md:text-[22px] md:tracking-[0.18em]">
              {BRAND.title}
            </h1>
            <p className="text-[8.5px] font-medium tracking-[0.18em] text-ivory/65 md:text-[10px] md:tracking-[0.22em]">
              {BRAND.subtitle}
            </p>
          </button>

          <button
            type="button"
            onClick={onResetOrientation}
            aria-label="Compass reset view"
            title="Reset camera orientation"
            className="glass-pill hidden h-8 w-8 items-center justify-center rounded-full text-ivory/85 transition hover:border-champagne/60 hover:text-ivory lg:flex"
          >
            <Compass
              className="h-4 w-4 transition-transform duration-150 ease-out"
              style={{ transform: `rotate(${mode === "residences" && typeof azimuthDeg === "number" ? -azimuthDeg : COMPASS_DEG[mode]}deg)` }}
            />
          </button>
        </div>

        {/* Center pill navigation */}
        <nav
          aria-label="Experience mode"
          className="glass-pill pointer-events-auto order-3 flex w-full items-center justify-between gap-0.5 overflow-x-auto rounded-full p-1 md:order-2 md:w-auto md:justify-center md:gap-1"
        >
          {(
            [
              { id: "residences", label: "Residences" },
              { id: "floorplan", label: "Floor plan" },
              { id: "arrival", label: "Arrival" },
              { id: "fullplan", label: "Full plan", gold: true },
            ] as const
          ).map((tab) => {
            const active = mode === tab.id;
            const isGold = "gold" in tab && tab.gold;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onChangeMode(tab.id)}
                className={`relative flex flex-1 items-center justify-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1.5 text-[10.5px] font-medium tracking-[0.02em] transition-colors md:flex-none md:gap-1.5 md:px-4 md:text-[11px] md:tracking-[0.04em] ${
                  active
                    ? "text-[#11151d]"
                    : isGold
                    ? "text-[#f0cf8e] hover:text-[#ffe3a8]"
                    : "text-ivory/82 hover:text-ivory"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="experience-pill"
                    transition={{ type: "spring", stiffness: 420, damping: 36 }}
                    className="absolute inset-0 rounded-full bg-white shadow-sm"
                  />
                )}
                <span className="relative z-10 flex items-center gap-1">
                  {isGold && <Grid3X3 className="h-3 w-3 md:h-3.5 md:w-3.5" />}
                  {tab.label}
                </span>
              </button>
            );
          })}
        </nav>

        {/* Right: Lighting selector dots + optional Book a viewing */}
        <div className="pointer-events-auto order-2 flex items-center gap-1.5 md:order-3 md:gap-2.5">
          <div
            role="group"
            aria-label="Lighting"
            className="glass-pill flex items-center gap-1.5 rounded-full px-2 py-1.5 md:gap-2 md:px-3 md:py-2"
          >
            {LIGHTS.map((l) => {
              const active = lighting === l.id;
              return (
                <button
                  key={l.id}
                  type="button"
                  aria-label={l.label}
                  title={l.label}
                  onClick={() => onChangeLighting(l.id)}
                  style={{ backgroundColor: l.color }}
                  className={`h-2.5 w-2.5 rounded-full transition-transform ${
                    active ? "scale-125 ring-2 ring-white/75 ring-offset-1 ring-offset-obsidian" : "opacity-65 hover:opacity-100"
                  }`}
                />
              );
            })}
          </div>

          <button
            type="button"
            onClick={onBookViewing}
            className="whitespace-nowrap rounded-full bg-white px-3 py-1.5 text-[10.5px] font-semibold tracking-[0.02em] text-[#11151d] shadow-lg transition hover:bg-champagne-light active:scale-[0.98] md:px-5 md:py-2 md:text-[11px]"
          >
            Book a viewing
          </button>
        </div>
      </div>
    </header>
  );
}
