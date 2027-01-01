"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, FileText, Play } from "lucide-react";
import { FLOORS, STATUS_COLORS, type FloorInfo, type FloorUnit } from "@/data/colosseum";

interface FullPlanViewProps {
  activeFloor: number;
  onSelectFloorAndUnit: (floor: number, unit: FloorUnit) => void;
  onBackToFloor: (floor: number) => void;
}

const PLATE_PRESETS: Array<{ label: string; sampleFloor: number; meta: string }> = [
  { label: "Typical Floor (2–15, 19–22, 24–27)", sampleFloor: 27, meta: "2 × 4 BHK · 2 × 3 BHK L T3" },
  { label: "Refuge Floors (3, 8, 13, 18, 23)", sampleFloor: 18, meta: "Refuge Deck + 4 Residences" },
  { label: "Fire Tank Floors (16, 17)", sampleFloor: 17, meta: "3 Residences + SW Fire Tank" },
  { label: "Garden Floor (1)", sampleFloor: 1, meta: "2 × 4 BHK Garden (1,928 sq ft)" },
];

export function FullPlanView({
  activeFloor,
  onSelectFloorAndUnit,
  onBackToFloor,
}: FullPlanViewProps) {
  const [sampleFloorNum, setSampleFloorNum] = useState<number>(activeFloor);
  const floor: FloorInfo = FLOORS.find((f) => f.floor === sampleFloorNum) ?? FLOORS[0];
  const [activeUnitId, setActiveUnitId] = useState<string>(floor.units[0]?.id);
  const activeUnit: FloorUnit = floor.units.find((u) => u.id === activeUnitId) ?? floor.units[0];

  const pickPreset = (n: number) => {
    setSampleFloorNum(n);
    const nextFloor = FLOORS.find((f) => f.floor === n) ?? FLOORS[0];
    setActiveUnitId(nextFloor.units[0]?.id);
  };

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden bg-[#0e1116] px-3 pb-6 pt-[124px] md:px-8 md:pt-28">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(240,207,142,0.08),transparent_60%)]" />

      <div className="subtle-scroll relative z-10 mx-auto flex h-full w-full max-w-7xl flex-col gap-4 overflow-y-auto">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <button
              type="button"
              onClick={() => onBackToFloor(activeFloor)}
              className="mb-2 inline-flex items-center gap-1.5 text-[11px] font-medium text-ivory/65 transition hover:text-ivory"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Floor {activeFloor} Cutaway
            </button>
            <h2 className="font-serif text-3xl font-medium text-ivory md:text-4xl">
              Tower E · Official PDF Floor Plans
            </h2>
            <p className="mt-0.5 text-xs text-ivory/60">
              Exact architectural plates and unit layouts from your Internal Training Docket PDF — click any residence to walk through it.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {PLATE_PRESETS.map((p) => {
              const active = floor.floor === p.sampleFloor;
              return (
                <button
                  key={p.sampleFloor}
                  type="button"
                  onClick={() => pickPreset(p.sampleFloor)}
                  className={`rounded-full border px-3 py-1.5 text-[10.5px] font-medium transition ${
                    active
                      ? "border-[#f0cf8e] bg-[#f0cf8e]/15 text-[#f0cf8e]"
                      : "border-white/12 bg-white/[0.03] text-ivory/70 hover:border-white/30 hover:text-ivory"
                  }`}
                >
                  {p.label.split("(")[0].trim()}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid flex-1 gap-4 lg:grid-cols-[1.35fr_1fr]">
          {/* Left: ACTUAL official Tower E PDF floor plate */}
          <motion.div
            key={floor.floor}
            initial={{ opacity: 0.75, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="glass-panel flex flex-col rounded-2xl p-4"
          >
            <div className="mb-2.5 flex items-center justify-between">
              <div>
                <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#f0cf8e]">
                  <FileText className="h-3 w-3" />
                  {floor.cardTitle}
                </div>
                <div className="text-xs text-ivory/60">{floor.cardSubtitle}</div>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 text-[10px] font-medium">
                <span className={`h-1.5 w-1.5 rounded-full ${STATUS_COLORS[floor.status].dot}`} />
                <span className={STATUS_COLORS[floor.status].text}>{floor.status}</span>
              </span>
            </div>

            <div className="flex flex-1 items-center justify-center overflow-hidden rounded-xl bg-white p-2">
              <img
                src={floor.plateImage}
                alt={`Official Tower E Floor ${floor.floor} PDF plate`}
                className="max-h-[280px] w-full object-contain lg:max-h-[500px]"
              />
            </div>
          </motion.div>

          {/* Right: ACTUAL official PDF unit plan + unit list */}
          <div className="flex flex-col gap-4">
            <div className="glass-panel flex flex-col rounded-2xl p-4">
              <div className="mb-2 flex items-center justify-between">
                <div>
                  <div className="text-[9.5px] font-semibold uppercase tracking-[0.2em] text-[#f0cf8e]">
                    Official Unit Layout
                  </div>
                  <div className="font-serif text-xl text-ivory">
                    Flat {activeUnit.id} · {activeUnit.type} ({activeUnit.carpetLabel})
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectFloorAndUnit(floor.floor, activeUnit)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#11151d] transition hover:bg-champagne-light"
                >
                  <Play className="h-3 w-3 fill-current" />
                  Tour
                </button>
              </div>
              <div className="flex h-64 items-center justify-center overflow-hidden rounded-xl bg-white p-2">
                <img
                  src={activeUnit.unitPlanImage}
                  alt={`Official PDF layout for ${activeUnit.type}`}
                  className="h-full w-full object-contain"
                />
              </div>
            </div>

            <div className="glass-panel flex-1 rounded-2xl p-4">
              <div className="mb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-ivory/60">
                Residences on Floor {floor.floor}
              </div>
              <div className="space-y-1.5">
                {floor.units.map((u) => {
                  const selected = u.id === activeUnit.id;
                  return (
                    <button
                      key={u.id}
                      type="button"
                      onMouseEnter={() => setActiveUnitId(u.id)}
                      onClick={() => onSelectFloorAndUnit(floor.floor, u)}
                      className={`group flex w-full items-center justify-between rounded-xl border px-3 py-2.5 text-left transition ${
                        selected
                          ? "border-[#f0cf8e]/60 bg-white/[0.08]"
                          : "border-white/10 bg-white/[0.03] hover:border-white/25"
                      }`}
                    >
                      <div>
                        <div className="text-xs font-semibold text-ivory">
                          Flat {u.id} · {u.type}
                        </div>
                        <div className="text-[10.5px] text-ivory/55">
                          {u.wing} · {u.carpetLabel} RERA Carpet
                        </div>
                      </div>
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#f0cf8e]">
                        Walk
                        <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
