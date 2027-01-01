"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { TopNav } from "@/components/TopNav";
import { FloorSidebar } from "@/components/FloorSidebar";
import { ResidencesHero } from "@/components/ResidencesHero";
import { FloorPlanView } from "@/components/FloorPlanView";
import { ArrivalView } from "@/components/ArrivalView";
import { FullPlanView } from "@/components/FullPlanView";
import { BookingModal } from "@/components/BookingModal";
import {
  FLOORS,
  type ExperienceMode,
  type FloorInfo,
  type FloorUnit,
  type LightingMode,
} from "@/data/colosseum";

export default function HomePage() {
  const [mode, setMode] = useState<ExperienceMode>("residences");
  const [lighting, setLighting] = useState<LightingMode>("golden");
  const [hoveredFloor, setHoveredFloor] = useState<number | null>(null);
  const [selectedFloor, setSelectedFloor] = useState<number | null>(null);
  const [activeFloorNum, setActiveFloorNum] = useState<number>(27);
  const [selectedUnit, setSelectedUnit] = useState<FloorUnit | null>(null);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [resetSignal, setResetSignal] = useState(0);
  const [azimuthDeg, setAzimuthDeg] = useState(35);

  const activeFloor: FloorInfo =
    FLOORS.find((f) => f.floor === activeFloorNum) ?? FLOORS[0];

  const openFloorPlan = (floorNum: number) => {
    setActiveFloorNum(floorNum);
    setSelectedFloor(floorNum);
    setSelectedUnit(null);
    setMode("floorplan");
  };

  const openFloorAndUnit = (floorNum: number, unit: FloorUnit) => {
    setActiveFloorNum(floorNum);
    setSelectedFloor(floorNum);
    setSelectedUnit(unit);
    setMode("floorplan");
  };

  const resetOrientation = () => {
    setSelectedFloor(null);
    setHoveredFloor(null);
    setSelectedUnit(null);
    setResetSignal((n) => n + 1);
    setMode("residences");
  };

  // Show right-side Choose a floor sidebar in Residences & Floor plan (hidden in Arrival & Full plan)
  const showSidebar = mode === "residences" || mode === "floorplan";

  return (
    <main className="relative h-[100dvh] w-screen overflow-hidden bg-obsidian">
      <TopNav
        mode={mode}
        lighting={lighting}
        azimuthDeg={azimuthDeg}
        onChangeMode={(next) => {
          setMode(next);
          if (next !== "floorplan") setSelectedUnit(null);
        }}
        onChangeLighting={setLighting}
        onResetOrientation={resetOrientation}
        onBookViewing={() => setBookingOpen(true)}
      />

      <AnimatePresence mode="wait">
        {mode === "residences" && (
          <motion.section
            key="residences"
            initial={{ opacity: 0.92 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="h-full w-full"
          >
            <ResidencesHero
              lighting={lighting}
              selectedFloor={selectedFloor}
              hoveredFloor={hoveredFloor}
              resetSignal={resetSignal}
              onHoverFloor={setHoveredFloor}
              onSelectFloor={(f) => setSelectedFloor(f)}
              onOpenFloorPlan={openFloorPlan}
              onAzimuthChange={setAzimuthDeg}
            />
          </motion.section>
        )}

        {mode === "floorplan" && (
          <motion.section
            key="floorplan"
            initial={{ opacity: 0.92 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="h-full w-full"
          >
            <FloorPlanView
              floor={activeFloor}
              lighting={lighting}
              selectedUnit={selectedUnit}
              onSelectUnit={setSelectedUnit}
              onBackToTower={() => {
                setSelectedUnit(null);
                setMode("residences");
              }}
              onOpenFullPlan={() => setMode("fullplan")}
            />
          </motion.section>
        )}

        {mode === "arrival" && (
          <motion.section
            key="arrival"
            initial={{ opacity: 0.92 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="h-full w-full"
          >
            <ArrivalView
              lighting={lighting}
              onBookViewing={() => setBookingOpen(true)}
            />
          </motion.section>
        )}

        {mode === "fullplan" && (
          <motion.section
            key="fullplan"
            initial={{ opacity: 0.92 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="h-full w-full"
          >
            <FullPlanView
              activeFloor={activeFloorNum}
              onSelectFloorAndUnit={openFloorAndUnit}
              onBackToFloor={(f) => openFloorPlan(f)}
            />
          </motion.section>
        )}
      </AnimatePresence>

      {/* Right-side Tower E floor accordion (hidden in Arrival, Full plan, and active unit vlog tour) */}
      {showSidebar && !selectedUnit && (
        <FloorSidebar
          selectedFloor={mode === "floorplan" ? activeFloorNum : selectedFloor}
          hoveredFloor={hoveredFloor}
          onHoverFloor={setHoveredFloor}
          onSelectFloor={(f) => {
            if (mode === "floorplan") {
              openFloorPlan(f);
            } else {
              setSelectedFloor(f);
            }
          }}
          onOpenFloorPlan={openFloorPlan}
        />
      )}

      <BookingModal
        isOpen={bookingOpen}
        defaultFloor={activeFloorNum}
        onClose={() => setBookingOpen(false)}
      />
    </main>
  );
}
