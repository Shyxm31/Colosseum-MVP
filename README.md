# The Colosseum — Interactive Tower E MVP

Interactive Next.js 15 / React 19 client MVP for **The Colosseum** (Tower E, 27 floors, 105-acre township in Darumbre, North Hinjawadi, Pune — Krisala × Hiranandani Communities).

## Features
- **360° Building Explorer (`Residences`)**
  - **Photo mode:** 8-angle (`0°–315°`) hyper-real building turntable with inertial drag, auto-spin, and perspective-wrapped 27-floor selection ribbons locked to Tower E.
  - **3D mode:** Real-time Three.js 27-floor procedural model with Refuge decks, Fire Tank bay, Garden level, Day/Golden/Night lighting, and bloom post-processing.
  - Responsive desktop sidebar + slide-up mobile floor picker (`390×844` verified).
- **Dynamic Per-Floor Roof-Off Cutaways (`Floor plan`)**
  - Dynamically loads distinct watermark-free cutaways per floor type: **Typical/Crown**, **Refuge** (floors `3, 8, 13, 18, 23`), **Fire Tank** (floors `16, 17`), and **Garden** (floor `1`).
  - Toggle between photorealistic **Cutaway** and official **PDF** docket plates.
  - Click any residence directly to jump straight into the walkthrough.
- **Real Video Walkthrough (`Vlog | 360° | PDF`)**
  - 5-clip watermark-cropped walkthrough sequence (`Foyer → Living → Kitchen → Master Suite → Balcony → Guest Bedroom`) with preloading, 5-segment progress scrubber, speed (`1× / 1.5× / 2×`), mute/unmute toggle, and keyboard shortcuts (`Space`, `←`, `→`, `1–5`).
  - Companion `360°` room drag-viewer and official `PDF` unit layout viewer.
- **Arrival & Official Docket (`Arrival` / `Full plan`)**
  - Interactive arrival pins with slide-over connectivity, specs, and 50+ amenities docket.
  - Optional booking modal (zero form gating before exploring apartments).

## Getting Started

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

### Production Build

```bash
npm run build
npm start
```

> **Note:** See [PROMPTS_VIDEO_UPGRADE.md](./PROMPTS_VIDEO_UPGRADE.md) for keyframe prompts if replacing the 8-angle orbit with 4 frame-locked drone orbit clips (`180` frames / every `2°`).
