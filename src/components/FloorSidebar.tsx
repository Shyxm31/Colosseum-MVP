"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { FLOOR_TIERS, FLOORS, STATUS_COLORS, type FloorInfo } from "@/data/colosseum";

interface FloorSidebarProps {
  selectedFloor: number | null;
  hoveredFloor: number | null;
  onHoverFloor: (floor: number | null) => void;
  onSelectFloor: (floor: number) => void;
  onOpenFloorPlan: (floor: number) => void;
}

export function FloorSidebar({
  selectedFloor,
  hoveredFloor,
  onHoverFloor,
  onSelectFloor,
  onOpenFloorPlan,
}: FloorSidebarProps) {
  // All tiers collapsed on initial load, matching reference site
  const [openTier, setOpenTier] = useState<string | null>(null);
  const [showLowerTypical, setShowLowerTypical] = useState(false);

  const toggleTier = (id: string) => {
    setOpenTier((cur) => (cur === id ? null : id));
  };

  const renderRow = (f: FloorInfo) => {
    const isSelected = selectedFloor === f.floor;
    const isHovered = hoveredFloor === f.floor;
    return (
      <button
        key={f.floor}
        type="button"
        onMouseEnter={() => onHoverFloor(f.floor)}
        onMouseLeave={() => onHoverFloor(null)}
        onClick={() => {
          if (isSelected) {
            onOpenFloorPlan(f.floor);
          } else {
            onSelectFloor(f.floor);
          }
        }}
        className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left transition ${
          isSelected
            ? "bg-white text-[#11151d]"
            : isHovered
            ? "bg-white/10 text-ivory"
            : "text-ivory/82 hover:bg-white/[0.06]"
        }`}
      >
        <div className="min-w-0">
          <div className="text-[11.5px] font-semibold leading-tight">{f.label}</div>
          <div className={`truncate text-[9.5px] ${isSelected ? "text-[#11151d]/65" : "text-ivory/50"}`}>
            {f.subtitle}
          </div>
        </div>
        <span
          title={f.status}
          className={`h-2 w-2 shrink-0 rounded-full ${STATUS_COLORS[f.status].dot}`}
        />
      </button>
    );
  };

  return (
    <aside
      aria-label="Choose a floor"
      className="glass-panel pointer-events-auto fixed right-7 top-24 z-30 hidden max-h-[calc(100dvh-140px)] w-[268px] flex-col rounded-2xl p-3.5 lg:flex"
    >
      <div className="mb-2.5 px-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-ivory/60">
        Choose a floor
      </div>

      <div className="subtle-scroll space-y-1.5 overflow-y-auto pr-0.5">
        {FLOOR_TIERS.map((tier) => {
          const isOpen = openTier === tier.id;
          const tierFloors = FLOORS.filter((f) => f.tier === tier.id);
          const visibleFloors =
            tier.id === "typical" && !showLowerTypical
              ? tierFloors.filter((f) => f.floor >= 13)
              : tierFloors;

          return (
            <div
              key={tier.id}
              className="overflow-hidden rounded-xl border border-white/[0.08] bg-white/[0.02]"
            >
              <button
                type="button"
                onClick={() => toggleTier(tier.id)}
                aria-expanded={isOpen}
                className={`flex w-full items-center justify-between px-3 py-2.5 text-left transition ${
                  isOpen
                    ? "bg-white text-[#11151d]"
                    : "text-ivory hover:bg-white/[0.06]"
                }`}
              >
                <span className="text-[12px] font-semibold">{tier.title}</span>
                <span className="flex items-center gap-1.5">
                  <span className={`text-[10.5px] font-medium ${isOpen ? "text-[#11151d]/65" : "text-ivory/55"}`}>
                    {tier.range}
                  </span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform ${isOpen ? "rotate-180 text-[#11151d]" : "text-ivory/50"}`}
                  />
                </span>
              </button>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden"
                  >
                    <div className="space-y-0.5 p-1.5">
                      {visibleFloors.map(renderRow)}

                      {tier.id === "typical" && !showLowerTypical && (
                        <button
                          type="button"
                          onClick={() => setShowLowerTypical(true)}
                          className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-[10.5px] text-champagne transition hover:bg-white/[0.06]"
                        >
                          <span className="font-medium">Floors 12–2</span>
                          <span className="text-ivory/45">11 more floors</span>
                        </button>
                      )}
                      {tier.id === "typical" && showLowerTypical && (
                        <button
                          type="button"
                          onClick={() => setShowLowerTypical(false)}
                          className="w-full rounded-lg px-2.5 py-1.5 text-center text-[9.5px] text-ivory/45 hover:text-ivory/75"
                        >
                          Show fewer floors
                        </button>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </aside>
  );
}
