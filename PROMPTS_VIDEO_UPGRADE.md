# The Colosseum — Hyper-Real Video Upgrade Prompt Pack

Use these **exact start-frame → end-frame prompts** in **Higgsfield**, **Kling 3.0**, **Google Veo**, or **Gemini Omni** to replace the smooth CSS turntable/walkthrough transitions with genuine film-grade AI video clips. Drop the resulting MP4s into `public/media/video/` and reference them in `src/data/colosseum.ts` (zero UI code changes required).

Encode each clip with our included helper script before committing:
```bash
~/.gemini/config/skills/interactive-video-scrub/scripts/encode_web_transition.sh \
  input.mp4 public/media/video orbit-000-090 scrub-mp4 1280
```

---

## 1. Exterior 360° Building Orbit (4 Frame-Locked Clips)

Use `Start Frame` + `End Frame` mode (`5s`, `16:9`, camera speed: slow constant):

| Clip Name | Start Frame | End Frame |
|---|---|---|
| `orbit-000-090.mp4` | `public/media/orbit-000.jpg` | `public/media/orbit-090.jpg` |
| `orbit-090-180.mp4` | `public/media/orbit-090.jpg` | `public/media/orbit-180.jpg` |
| `orbit-180-270.mp4` | `public/media/orbit-180.jpg` | `public/media/orbit-270.jpg` |
| `orbit-270-000.mp4` | `public/media/orbit-270.jpg` | `public/media/orbit-000.jpg` |

**Shared Prompt (all 4 orbit clips):**
> Smooth constant-speed architectural drone orbit moving 90 degrees clockwise around the central 27-story neoclassical beige-limestone residential tower at golden hour. Keep the building geometry, exact balcony rhythm, circular 16-column glowing rotunda crown, colonnaded podium, and misty Sahyadri sunset horizon locked and rigidly consistent. Natural slow parallax on foreground trees and distant companion towers. Zero flicker, zero morphing, no camera shake, no text, ARRI Alexa 35mm architectural cinematography.

**Negative Prompt:**
> warping, bending floors, extra towers, flashing windows, camera shake, sudden zoom, text, logos, watermark, low resolution.

---

## 2. Continuous Apartment Tour Vlog (5 Doorway Push-Through Clips)

Use `Start Frame` + `End Frame` mode (`4s–5s`, `16:9`, stabilized gimbal):

1. **`tx-01-foyer-to-living.mp4`** (`tour-01-foyer.jpg` → `tour-02-living.jpg`)
   > Smooth stabilized first-person gimbal walkthrough gliding forward at 1.5m eye height down the ivory marble foyer passage, passing the fluted walnut console and backlit marble puja niche, seamlessly emerging into the sunlit living salon overlooking misty golden-hour hills. Soft natural lighting, no warping.

2. **`tx-02-living-to-balcony.mp4`** (`tour-02-living.jpg` → `tour-03-balcony.jpg`)
   > Smooth first-person gimbal camera gliding forward through the living salon past the travertine coffee table, straight through the open dark-bronze sliding glass doors out onto the covered 14'9" sunset balcony overlooking lush green Sahyadri hills at golden hour.

3. **`tx-03-balcony-to-dining.mp4`** (`tour-03-balcony.jpg` → `tour-04-dining-kitchen.jpg`)
   > Smooth stabilized camera pulling gently back inside from the covered sunset balcony through the warmly lit living room, curving smoothly toward the 6-seat walnut dining table and honed granite modular kitchen. Consistent ivory Marbonite marble flooring and recessed amber cove ceiling.

4. **`tx-04-dining-to-master.mp4`** (`tour-04-dining-kitchen.jpg` → `tour-05-master.jpg`)
   > Smooth first-person architectural walkthrough panning cleanly past the walnut dining bay along the polished marble corridor, gliding gently through the timber bedroom doorway into the serene golden-hour master suite with fluted walnut headboard and private side balcony.

5. **`tx-05-master-to-ensuite.mp4`** (`tour-05-master.jpg` → `tour-06-ensuite.jpg`)
   > Smooth stabilized gimbal camera curving gently right from the master bedroom through the warm timber doorway into the backlit smoked-glass walk-in dresser, revealing the marble master ensuite with halo mirror, Grohe brassware, and frameless glass rain shower.

---

## 3. Hero Transitions (Optional — ALTA SELVA Style)

- **`tx-hero-to-cutaway.mp4`** (`orbit-000.jpg` → `cutaway-4bhk.jpg`)
  > Smooth continuous aerial drone push-in zooming up toward the top residential floor of the central neoclassical tower as the roof lifts cleanly away into an illuminated isometric dollhouse floorplan cutaway. Warm golden-hour dusk lighting throughout.

- **`tx-cutaway-to-arrival.mp4`** (`cutaway-4bhk.jpg` → `arrival-gateway.jpg`)
  > Sweeping cinematic aerial descent gliding smoothly off the tower edge down along the illuminated limestone balconies toward the grand colonnaded arrival gateway portico and reflective twilight water pools.
