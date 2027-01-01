export type ExperienceMode = "residences" | "floorplan" | "arrival" | "fullplan";
export type LightingMode = "day" | "golden" | "night";
export type Availability = "Available" | "Reserved" | "Sold";
export type FloorPlateType = "crown" | "typical" | "refuge" | "firetank" | "garden";

export interface FloorUnit {
  id: string;        // e.g. "2701"
  type: string;      // e.g. "4 BHK"
  wing: string;      // e.g. "West Wing"
  carpetSqft: number;
  carpetLabel: string;
  bedrooms: number;
  /** Schematic slot on FloorPlateSvg */
  slot: "nw" | "ne" | "sw" | "se" | "garden-w" | "garden-e";
  /** Real official unit layout extracted from the PDF docket */
  unitPlanImage: string;
}

export interface FloorInfo {
  floor: number;
  tier: "crown" | "sky" | "typical" | "garden";
  label: string;
  subtitle: string;
  cardTitle: string;
  cardSubtitle: string;
  plateType: FloorPlateType;
  /** Our own clean watermark-free photorealistic roof-off cutaway per floor type */
  cutawayImage: string;
  /** Real official Tower E floor plate extracted from the PDF docket (toggleable PDF mode) */
  plateImage: string;
  status: Availability;
  units: FloorUnit[];
  specialBay?: { slot: "sw" | "nw"; label: string };
}

export interface TourStop {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  dimensions: string;
  metricDims: string;
  floorSpec: string;
  highlights: string[];
  narration: string;
  durationSec: number;
  image: string;
  walkthroughVideo?: string;
  /** Pin on the photorealistic 4 BHK cutaway */
  pin: [number, number];
  /** Radar marker on mini floorplan */
  radarPos: [number, number];
  radarHeadingDeg: number;
  motion: {
    startScale: number;
    endScale: number;
    startX: number;
    endX: number;
    startY: number;
    endY: number;
    exitX: number;
    exitY: number;
  };
}

export interface ArrivalSpot {
  id: string;
  num: string;
  title: string;
  subtitle: string;
  pin: [number, number];
  focus: { scale: number; x: string; y: string };
  thumb: string;
}

export const BRAND = {
  title: "THE COLOSSEUM",
  subtitle: "TOWER E · 27 FLOORS · 105 ACRES",
  credit: "Krisala × Hiranandani · North Hinjawadi",
  partners: "Krisala × Hiranandani Communities",
  location: "North Hinjawadi, Darumbre, Pune 410506",
  phone: "+91 74 1941 4141",
  website: "www.krisalahiranandani.com",
};

export const MEDIA = {
  heroOverview: "/media/hero-overview.jpg",
  cutaway4bhk: "/media/cutaway-4bhk.jpg",
  arrivalGateway: "/media/arrival-gateway.jpg",
  mediaSize: { width: 1344, height: 756 },
};

export interface PlateHotspot {
  x: number;
  y: number;
  w: number;
  h: number;
}

const TYPICAL_CUTAWAY_HOTSPOTS: Partial<Record<FloorUnit["slot"], PlateHotspot>> = {
  nw: { x: 0.085, y: 0.270, w: 0.297, h: 0.228 },
  ne: { x: 0.618, y: 0.270, w: 0.297, h: 0.228 },
  sw: { x: 0.130, y: 0.502, w: 0.330, h: 0.288 },
  se: { x: 0.540, y: 0.502, w: 0.330, h: 0.288 },
};

/** Pixel-calibrated unit bounding boxes on our OWN 4 watermark-free roof-off cutaway renders */
export const FLOOR_CUTAWAY_HOTSPOTS: Record<
  FloorPlateType,
  Partial<Record<FloorUnit["slot"], PlateHotspot>>
> = {
  crown: TYPICAL_CUTAWAY_HOTSPOTS,
  typical: TYPICAL_CUTAWAY_HOTSPOTS,
  refuge: {
    nw: { x: 0.068, y: 0.275, w: 0.197, h: 0.223 },
    ne: { x: 0.625, y: 0.275, w: 0.307, h: 0.223 },
    sw: { x: 0.105, y: 0.505, w: 0.335, h: 0.285 },
    se: { x: 0.560, y: 0.505, w: 0.335, h: 0.285 },
  },
  firetank: {
    nw: { x: 0.035, y: 0.215, w: 0.347, h: 0.267 },
    ne: { x: 0.618, y: 0.215, w: 0.347, h: 0.267 },
    se: { x: 0.540, y: 0.465, w: 0.330, h: 0.410 },
  },
  garden: {
    "garden-w": { x: 0.025, y: 0.270, w: 0.470, h: 0.550 },
    "garden-e": { x: 0.505, y: 0.270, w: 0.470, h: 0.550 },
  },
};

const TYPICAL_HOTSPOTS: Partial<Record<FloorUnit["slot"], PlateHotspot>> = {
  nw: { x: 0.180, y: 0.230, w: 0.202, h: 0.280 },
  ne: { x: 0.606, y: 0.230, w: 0.210, h: 0.280 },
  sw: { x: 0.326, y: 0.504, w: 0.171, h: 0.232 },
  se: { x: 0.499, y: 0.504, w: 0.172, h: 0.232 },
};

/** Pixel-calibrated unit bounding boxes on each dynamic Tower E floor plate */
export const FLOOR_PLATE_HOTSPOTS: Record<
  FloorPlateType,
  Partial<Record<FloorUnit["slot"], PlateHotspot>>
> = {
  crown: TYPICAL_HOTSPOTS,
  typical: TYPICAL_HOTSPOTS,
  refuge: {
    nw: { x: 0.180, y: 0.230, w: 0.155, h: 0.280 },
    ne: { x: 0.606, y: 0.230, w: 0.210, h: 0.280 },
    sw: { x: 0.326, y: 0.504, w: 0.171, h: 0.232 },
    se: { x: 0.499, y: 0.504, w: 0.172, h: 0.232 },
  },
  firetank: {
    nw: { x: 0.180, y: 0.230, w: 0.202, h: 0.280 },
    ne: { x: 0.606, y: 0.230, w: 0.210, h: 0.280 },
    se: { x: 0.499, y: 0.504, w: 0.172, h: 0.232 },
  },
  garden: {
    "garden-w": { x: 0.170, y: 0.205, w: 0.245, h: 0.290 },
    "garden-e": { x: 0.572, y: 0.205, w: 0.256, h: 0.290 },
  },
};

/** Only the CENTER Tower E is interactive; left & right towers are visual context only */
export const TOWER_E_BOUNDS = {
  xMin: 0.415,
  xMax: 0.585,
  yTop: 0.205,     // Floor 27 top (just below circular rotunda crown)
  yBottom: 0.735,  // Floor 1 bottom (above podium deck)
};

export const LIGHTING_FILTERS: Record<LightingMode, string> = {
  day: "brightness(1.18) saturate(0.92) contrast(0.98) hue-rotate(4deg)",
  golden: "brightness(1.0) saturate(1.02) contrast(1.02)",
  night: "brightness(0.58) saturate(1.12) contrast(1.14) hue-rotate(-10deg)",
};

const FLOOR_STATUS_MAP: Record<number, Availability> = {
  27: "Available",
  26: "Reserved",
  25: "Available",
  24: "Sold",
  23: "Available",
  22: "Available",
  21: "Reserved",
  20: "Available",
  19: "Sold",
  18: "Available",
  17: "Available",
  16: "Available",
  15: "Reserved",
  14: "Available",
  13: "Available",
  12: "Sold",
  11: "Available",
  10: "Available",
  9: "Reserved",
  8: "Available",
  7: "Available",
  6: "Sold",
  5: "Available",
  4: "Reserved",
  3: "Available",
  2: "Available",
  1: "Available",
};

const REFUGE_FLOORS = new Set([3, 8, 13, 18, 23]);
const FIRE_TANK_FLOORS = new Set([16, 17]);

function buildUnits(f: number): FloorUnit[] {
  if (f === 1) {
    return [
      { id: "101", type: "4 BHK Garden", wing: "West Lawn Wing", carpetSqft: 1928, carpetLabel: "1,928 sq ft", bedrooms: 4, slot: "garden-w", unitPlanImage: "/media/plans/unit-4bhk-garden.jpg" },
      { id: "102", type: "4 BHK Garden", wing: "East Lawn Wing", carpetSqft: 1928, carpetLabel: "1,928 sq ft", bedrooms: 4, slot: "garden-e", unitPlanImage: "/media/plans/unit-4bhk-garden.jpg" },
    ];
  }
  const prefix = String(f);
  if (FIRE_TANK_FLOORS.has(f)) {
    return [
      { id: `${prefix}01`, type: "4 BHK", wing: "North-West Wing", carpetSqft: 1603, carpetLabel: "1,603 sq ft", bedrooms: 4, slot: "nw", unitPlanImage: "/media/plans/unit-4bhk.jpg" },
      { id: `${prefix}02`, type: "4 BHK", wing: "North-East Wing", carpetSqft: 1603, carpetLabel: "1,603 sq ft", bedrooms: 4, slot: "ne", unitPlanImage: "/media/plans/unit-4bhk.jpg" },
      { id: `${prefix}04`, type: "3 BHK L T3", wing: "South-East Wing", carpetSqft: 1331, carpetLabel: "1,331 sq ft", bedrooms: 3, slot: "se", unitPlanImage: "/media/plans/unit-3bhk-t3.jpg" },
    ];
  }
  if (REFUGE_FLOORS.has(f)) {
    return [
      { id: `${prefix}01`, type: "3 BHK L T4", wing: "North-West Wing", carpetSqft: 1394, carpetLabel: "1,394 sq ft", bedrooms: 3, slot: "nw", unitPlanImage: "/media/plans/unit-3bhk-t4.jpg" },
      { id: `${prefix}02`, type: "4 BHK", wing: "North-East Wing", carpetSqft: 1603, carpetLabel: "1,603 sq ft", bedrooms: 4, slot: "ne", unitPlanImage: "/media/plans/unit-4bhk.jpg" },
      { id: `${prefix}03`, type: "3 BHK L T3", wing: "South-West Wing", carpetSqft: 1331, carpetLabel: "1,331 sq ft", bedrooms: 3, slot: "sw", unitPlanImage: "/media/plans/unit-3bhk-t3.jpg" },
      { id: `${prefix}04`, type: "3 BHK L T3", wing: "South-East Wing", carpetSqft: 1331, carpetLabel: "1,331 sq ft", bedrooms: 3, slot: "se", unitPlanImage: "/media/plans/unit-3bhk-t3.jpg" },
    ];
  }
  return [
    { id: `${prefix}01`, type: "4 BHK", wing: "West Wing", carpetSqft: 1603, carpetLabel: "1,603 sq ft", bedrooms: 4, slot: "nw", unitPlanImage: "/media/plans/unit-4bhk.jpg" },
    { id: `${prefix}02`, type: "4 BHK", wing: "North-East Wing", carpetSqft: 1603, carpetLabel: "1,603 sq ft", bedrooms: 4, slot: "ne", unitPlanImage: "/media/plans/unit-4bhk.jpg" },
    { id: `${prefix}03`, type: "3 BHK L T3", wing: "South-West Wing", carpetSqft: 1331, carpetLabel: "1,331 sq ft", bedrooms: 3, slot: "sw", unitPlanImage: "/media/plans/unit-3bhk-t3.jpg" },
    { id: `${prefix}04`, type: "3 BHK L T3", wing: "South-East Wing", carpetSqft: 1331, carpetLabel: "1,331 sq ft", bedrooms: 3, slot: "se", unitPlanImage: "/media/plans/unit-3bhk-t3.jpg" },
  ];
}

export const FLOORS: FloorInfo[] = Array.from({ length: 27 }, (_, idx) => {
  const floor = 27 - idx;
  const tier: FloorInfo["tier"] =
    floor >= 24 ? "crown" : floor >= 19 ? "sky" : floor === 1 ? "garden" : "typical";
  const isGarden = floor === 1;
  const isRefuge = REFUGE_FLOORS.has(floor);
  const isFire = FIRE_TANK_FLOORS.has(floor);
  const isCrown = floor === 27;

  const units = buildUnits(floor);
  const plateType: FloorPlateType = isGarden
    ? "garden"
    : isFire
    ? "firetank"
    : isRefuge
    ? "refuge"
    : isCrown
    ? "crown"
    : "typical";

  return {
    floor,
    tier,
    label: `Floor ${floor}`,
    subtitle: isGarden
      ? "2 flats · 4 BHK Garden"
      : isCrown
      ? "4 flats · Crown level"
      : isFire
      ? "3 flats · Fire tank"
      : isRefuge
      ? "4 flats · Refuge deck"
      : "4 flats · 4 & 3 BHK",
    cardTitle: isGarden
      ? "Floor 1 · Garden residence"
      : isCrown
      ? "Floor 27 · Crown residence"
      : `Floor ${floor} · ${tier === "sky" ? "Sky" : tier === "crown" ? "Crown" : "Typical"} residence`,
    cardSubtitle: isGarden
      ? "2 × 4 BHK Garden (1,928 sq ft)"
      : isCrown
      ? "Twin rotunda · 4 apartments"
      : isFire
      ? "2 × 4 BHK · 1 × 3 BHK L T3"
      : isRefuge
      ? "Refuge deck · 4 & 3 BHK L"
      : "2 × 4 BHK · 2 × 3 BHK L T3",
    plateType,
    cutawayImage: isGarden
      ? "/media/floor-garden.jpg"
      : isFire
      ? "/media/floor-firetank.jpg"
      : isRefuge
      ? "/media/floor-refuge.jpg"
      : "/media/floor-typical.jpg",
    plateImage: isGarden
      ? "/media/plans/tower-e-floor-01-garden.jpg"
      : isFire
      ? "/media/plans/tower-e-firetank.jpg"
      : isRefuge
      ? "/media/plans/tower-e-refuge.jpg"
      : "/media/plans/tower-e-typical.jpg",
    status: FLOOR_STATUS_MAP[floor] ?? "Available",
    units,
    specialBay: isFire
      ? { slot: "sw", label: "FIRE TANK" }
      : isRefuge
      ? { slot: "nw", label: "REFUGE" }
      : undefined,
  };
});

export const FLOOR_TIERS = [
  { id: "crown" as const, title: "Crown residences", range: "24–27" },
  { id: "sky" as const, title: "Sky floors", range: "19–23" },
  { id: "typical" as const, title: "Typical floors", range: "2–18" },
  { id: "garden" as const, title: "Garden units", range: "1" },
];

export const TOUR_STOPS: TourStop[] = [
  {
    id: "foyer-living",
    code: "01",
    title: "Foyer → Living",
    subtitle: "Veneer entry gallery gliding straight into the sunset salon",
    dimensions: "Foyer 4'4\" × 5'0\" · Living 12'0\" × 16'10\"",
    metricDims: "1.31 × 1.52 m · 3.65 × 5.12 m",
    floorSpec: "800×1600 mm Marbonite vitrified",
    highlights: ["Veneer main door", "Puja niche", "Video door phone"],
    narration:
      "Step through the veneer entry gallery past the backlit marble puja alcove straight into the golden-hour living salon.",
    durationSec: 4.0,
    image: "/media/tour-01-foyer.jpg",
    walkthroughVideo: "/media/walkthrough/01-foyer-to-living.mp4",
    pin: [0.745, 0.575],
    radarPos: [0.745, 0.575],
    radarHeadingDeg: 270,
    motion: { startScale: 1.03, endScale: 1.13, startX: 0, endX: 0, startY: 0, endY: -1.5, exitX: -4, exitY: -1 },
  },
  {
    id: "living-kitchen",
    code: "02",
    title: "Living → Kitchen",
    subtitle: "Central hall flowing into the formal dining & granite kitchen",
    dimensions: "Dining 9'8\" × 10'4\" · Kitchen 8'6\" × 10'0\"",
    metricDims: "2.95 × 3.15 m · 2.60 × 3.05 m",
    floorSpec: "Marbonite 800×1600 mm · Granite top",
    highlights: ["UPVC sliding doors", "Island & 8-seat dining", "Dry yard 8'5\" × 3'0\""],
    narration:
      "Glide across the living salon into the open dining bay and honed granite kitchen with its dedicated ventilation balcony.",
    durationSec: 4.0,
    image: "/media/tour-02-living.jpg",
    walkthroughVideo: "/media/walkthrough/02-living-to-kitchen.mp4",
    pin: [0.545, 0.39],
    radarPos: [0.545, 0.39],
    radarHeadingDeg: 0,
    motion: { startScale: 1.04, endScale: 1.15, startX: -1.5, endX: 1.5, startY: 1, endY: -1.5, exitX: 0, exitY: -3.5 },
  },
  {
    id: "kitchen-master",
    code: "03",
    title: "Kitchen → Master Suite",
    subtitle: "Walnut gallery passage opening into the corner master suite",
    dimensions: "M. Bedroom 14'0\" × 11'0\" · Dresser 7'4\" × 5'6\"",
    metricDims: "4.27 × 3.35 m · 2.25 × 1.67 m",
    floorSpec: "PGVT 800×1600 mm warm ivory",
    highlights: ["Walk-in dresser", "Duravit / Kohler bath", "Grohe CP fittings"],
    narration:
      "Move quietly from the dining wing down the walnut passage into the private corner master sanctuary.",
    durationSec: 4.0,
    image: "/media/tour-04-dining-kitchen.jpg",
    walkthroughVideo: "/media/walkthrough/03-kitchen-to-master.mp4",
    pin: [0.53, 0.665],
    radarPos: [0.53, 0.665],
    radarHeadingDeg: 225,
    motion: { startScale: 1.05, endScale: 1.14, startX: 1.5, endX: -2, startY: -0.5, endY: 1, exitX: -4, exitY: 1 },
  },
  {
    id: "master-balcony",
    code: "04",
    title: "Master → Balcony",
    subtitle: "Full-height glass opening onto the Sahyadri sunset deck",
    dimensions: "Balcony 14'9\" × 5'0\" · M. Deck 3'0\" × 8'0\"",
    metricDims: "4.50 × 1.52 m · 0.90 × 2.45 m",
    floorSpec: "Anti-skid 600×1200 mm deck tiles",
    highlights: ["Sahyadri hill views", "Laminated glass rail", "Mosquito mesh"],
    narration:
      "Open out from the master suite directly onto the breezy covered terrace looking across 105 acres of township greens.",
    durationSec: 4.0,
    image: "/media/tour-05-master.jpg",
    walkthroughVideo: "/media/walkthrough/04-master-to-balcony.mp4",
    pin: [0.555, 0.215],
    radarPos: [0.555, 0.215],
    radarHeadingDeg: 180,
    motion: { startScale: 1.06, endScale: 1.12, startX: 2.5, endX: -2.5, startY: 0, endY: -0.5, exitX: 0, exitY: 3.5 },
  },
  {
    id: "kitchen-bedroom",
    code: "05",
    title: "Kitchen → Guest Bedroom",
    subtitle: "Second hallway suite with full glazing and attached ensuite",
    dimensions: "Guest Suite 11'0\" × 12'0\" · Bath 5'0\" × 8'0\"",
    metricDims: "3.35 × 3.65 m · 1.52 × 2.45 m",
    floorSpec: "PGVT 800×1600 mm · Cove lighting",
    highlights: ["Attached bath", "Full-height windows", "Hill views"],
    narration:
      "Walk past the dining gallery into the spacious guest bedroom suite with warm timber paneling and quiet dusk views.",
    durationSec: 4.0,
    image: "/media/tour-05-guest.jpg",
    walkthroughVideo: "/media/walkthrough/05-kitchen-to-bedroom.mp4",
    pin: [0.245, 0.735],
    radarPos: [0.245, 0.735],
    radarHeadingDeg: 135,
    motion: { startScale: 1.04, endScale: 1.13, startX: -1.5, endX: 1.5, startY: 0, endY: -1, exitX: 4, exitY: 0 },
  },
];

export const ARRIVAL_SPOTS: ArrivalSpot[] = [
  {
    id: "entrance",
    num: "1",
    title: "Grand entrance",
    subtitle: "Colonnaded retail boulevard",
    pin: [0.42, 0.58],
    focus: { scale: 1.16, x: "6%", y: "-2%" },
    thumb: "/media/arrival-gateway.jpg",
  },
  {
    id: "podium",
    num: "2",
    title: "Podium deck",
    subtitle: "Elevated resort amenities",
    pin: [0.64, 0.34],
    focus: { scale: 1.24, x: "-10%", y: "9%" },
    thumb: "/media/hero-overview.jpg",
  },
  {
    id: "lawn",
    num: "3",
    title: "Reflecting lawn",
    subtitle: "105-acre township greens",
    pin: [0.80, 0.70],
    focus: { scale: 1.18, x: "-12%", y: "-6%" },
    thumb: "/media/tour-03-balcony.jpg",
  },
];

export const DOCKET = {
  connectivity: [
    { time: "20 min", label: "Mumbai–Pune Expressway" },
    { time: "35 min", label: "Pune Railway Station" },
    { time: "50 min", label: "Pune Airport" },
    { time: "70 min", label: "Navi Mumbai Airport" },
    { time: "100 min", label: "South Mumbai" },
  ],
  specs: [
    "Vitrified Tile Flooring (800 × 1600 mm) — Marbonite & PGVT",
    "Granite Kitchen Platform · SS Sink & Drain Board",
    "Duravit / Kohler Sanitary Ware · Grohe CP Fittings",
    "Glass Shower Partition in Master Bath",
    "Veneer Main Door with Video Door Phone",
    "UPVC Windows & Sliding Doors with Mosquito Mesh",
  ],
  amenities: {
    "Podium Level": [
      "Lap Pool & Pool Deck",
      "Jacuzzi & Water Deck",
      "Kids' Pool",
      "Sunset & Sunrise Decks",
      "Yoga Deck",
      "Pickleball Court",
      "Mini Golf & Skating Ring",
      "Botanical & Butterfly Gardens",
      "Reflexology Pathway",
      "Amphitheatre with Stage",
      "Pet Park & Cocoon Pods",
      "Multipurpose Lawns",
    ],
    "Indoor Clubhouse": [
      "Entrance Lobby",
      "Multipurpose Hall & Buffet",
      "Business Centre",
      "Guest Suites 1 & 2",
      "Mini Theatre",
      "Gymnasium",
      "Yoga & Zumba Studio",
      "Indoor Games Zone",
      "Library & Reading Lounge",
      "Spa & Salon",
      "Badminton & Squash Courts",
      "Crèche / Child Care",
    ],
    "Ground Level": [
      "Maze Garden",
      "Walking & Jogging Track",
      "Art Grove",
      "Saanjh Court",
      "Multi-Play Court",
      "Kids' Play Area",
      "Bonfire Court",
      "Garden Pavilion",
      "Senior Citizen Court",
      "Amphitheatre",
    ],
  },
};

export const STATUS_COLORS: Record<Availability, { dot: string; text: string }> = {
  Available: { dot: "bg-[#7ee0a8]", text: "text-[#7ee0a8]" },
  Reserved: { dot: "bg-[#f3c669]", text: "text-[#f3c669]" },
  Sold: { dot: "bg-[#f07a7a]", text: "text-[#f07a7a]" },
};
