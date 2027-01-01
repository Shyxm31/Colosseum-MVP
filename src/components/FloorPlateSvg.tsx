"use client";

import type { FloorInfo, FloorUnit } from "@/data/colosseum";

interface FloorPlateSvgProps {
  floor: FloorInfo;
  selectedUnitId?: string;
  onSelectUnit?: (unit: FloorUnit) => void;
  size?: "compact" | "large";
}

/** Crisp architectural floor-plate schematic matching Tower E's real floor types */
export function FloorPlateSvg({
  floor,
  selectedUnitId,
  onSelectUnit,
  size = "compact",
}: FloorPlateSvgProps) {
  const isLarge = size === "large";
  const interactive = Boolean(onSelectUnit);

  const slotRects: Record<string, { x: number; y: number; w: number; h: number }> = {
    nw: { x: 10, y: 12, w: 92, h: 52 },
    ne: { x: 138, y: 12, w: 92, h: 52 },
    sw: { x: 10, y: 76, w: 92, h: 52 },
    se: { x: 138, y: 76, w: 92, h: 52 },
    "garden-w": { x: 10, y: 18, w: 96, h: 104 },
    "garden-e": { x: 134, y: 18, w: 96, h: 104 },
  };

  const renderSlot = (u: FloorUnit) => {
    const r = slotRects[u.slot];
    const active = selectedUnitId === u.id;
    return (
      <g
        key={u.id}
        role={interactive ? "button" : undefined}
        tabIndex={interactive ? 0 : undefined}
        onClick={() => onSelectUnit?.(u)}
        onKeyDown={(e) => {
          if (interactive && (e.key === "Enter" || e.key === " ")) {
            e.preventDefault();
            onSelectUnit?.(u);
          }
        }}
        className={interactive ? "cursor-pointer outline-none" : undefined}
      >
        <rect
          x={r.x}
          y={r.y}
          width={r.w}
          height={r.h}
          rx={isLarge ? 5 : 4}
          fill={active ? "#f0cf8e" : "#dfd6c7"}
          fillOpacity={active ? 1 : 0.92}
          stroke={active ? "#ffffff" : "rgba(255,255,255,0.2)"}
          strokeWidth={active ? 1.8 : 0.8}
          className={interactive ? "transition-all duration-200 hover:fill-[#f0cf8e]" : undefined}
        />
        {u.slot.startsWith("garden") && (
          <rect
            x={r.x + 6}
            y={r.y + 6}
            width={r.w - 12}
            height={16}
            rx={2}
            fill="rgba(78, 128, 88, 0.35)"
          />
        )}
        <text
          x={r.x + r.w / 2}
          y={r.y + r.h / 2 - (isLarge ? 4 : 3)}
          textAnchor="middle"
          fill="#171b22"
          fontSize={isLarge ? 11 : 10}
          fontWeight={700}
          letterSpacing="0.04em"
        >
          {u.id}
        </text>
        <text
          x={r.x + r.w / 2}
          y={r.y + r.h / 2 + (isLarge ? 9 : 8)}
          textAnchor="middle"
          fill="#3f3a31"
          fontSize={isLarge ? 7.5 : 6.8}
          fontWeight={600}
        >
          {u.type}
        </text>
        {isLarge && (
          <text
            x={r.x + r.w / 2}
            y={r.y + r.h / 2 + 20}
            textAnchor="middle"
            fill="#5f584d"
            fontSize={6.5}
          >
            {u.carpetLabel}
          </text>
        )}
      </g>
    );
  };

  return (
    <svg
      viewBox="0 0 240 140"
      className="h-full w-full"
      aria-label={`Tower E Floor ${floor.floor} schematic`}
    >
      {/* Subtle architectural grid */}
      <rect x="0" y="0" width="240" height="140" fill="#171b22" rx="8" />
      <path
        d="M0 35 H240 M0 70 H240 M0 105 H240 M60 0 V140 M120 0 V140 M180 0 V140"
        stroke="rgba(255,255,255,0.04)"
        strokeWidth="0.6"
      />

      {/* Central lift / stair core */}
      <rect x="108" y="20" width="24" height="100" rx="3" fill="#2c323c" stroke="rgba(255,255,255,0.12)" strokeWidth="0.8" />
      <rect x="112" y="34" width="16" height="12" rx="1.5" fill="rgba(255,255,255,0.08)" />
      <rect x="112" y="54" width="16" height="12" rx="1.5" fill="rgba(255,255,255,0.08)" />
      <rect x="112" y="74" width="16" height="12" rx="1.5" fill="rgba(255,255,255,0.08)" />
      <text x="120" y="106" textAnchor="middle" fill="rgba(255,255,255,0.42)" fontSize="5.2" fontWeight="600">
        CORE
      </text>

      {/* Special bay (Fire tank / Refuge deck) */}
      {floor.specialBay && (() => {
        const r = slotRects[floor.specialBay.slot];
        if (floor.units.some((u) => u.slot === floor.specialBay!.slot)) return null;
        return (
          <g>
            <rect
              x={r.x}
              y={r.y}
              width={r.w}
              height={r.h}
              rx={4}
              fill="rgba(255,255,255,0.03)"
              stroke="rgba(240, 207, 142, 0.45)"
              strokeDasharray="4 3"
              strokeWidth="1"
            />
            <text
              x={r.x + r.w / 2}
              y={r.y + r.h / 2 + 2}
              textAnchor="middle"
              fill="rgba(240, 207, 142, 0.85)"
              fontSize="7.5"
              fontWeight="700"
              letterSpacing="0.12em"
            >
              {floor.specialBay.label}
            </text>
          </g>
        );
      })()}

      {/* Apartment blocks */}
      {floor.units.map(renderSlot)}

      {/* Refuge badge on refuge floors */}
      {floor.plateType === "refuge" && (
        <g>
          <rect x="98" y="4" width="44" height="11" rx="5.5" fill="rgba(240,207,142,0.18)" stroke="rgba(240,207,142,0.5)" strokeWidth="0.6" />
          <text x="120" y="11.5" textAnchor="middle" fill="#f0cf8e" fontSize="5.4" fontWeight="700" letterSpacing="0.08em">
            REFUGE
          </text>
        </g>
      )}
    </svg>
  );
}
