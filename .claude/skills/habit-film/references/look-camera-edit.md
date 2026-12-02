# Look, light, camera and editing

## Two production modes (pick one per film, set `"mode"` in storyboard.json)

| | Layered 2D (`"2d"`) | Full 3D (`"3d"`) |
|-|---------------------|------------------|
| Scenes | Flat side-on rooms built from layered shapes (`<Scene>`, SVG) | Real 3D rooms, streets, gyms, rooftops seen at angles (`<Scene3D>`, Three.js) |
| Camera | Mostly side-on and still; push-ins, pans, drift | Three-quarter views, over-the-shoulder, POV, tracking shots |
| Depth | Faked with `<Layer blur>` on far/near layers | Real perspective + fog + soft frame edges (`focus`) |
| Characters | `<Puppet>` flat black with rim | `<Puppet3D>` simple 3D bodies, still pure black |
| Speed | Fast to render | Slower to render; more cinematic |

Default to **2D** unless the user asks for 3D or the story needs real camera angles (cars, rooftops, crowds).
Phone screens, calendars and all text cards work the same in both modes. See `mode-3d.md` for 3D.

## Lighting (both modes)

Every scene is lit low and soft, with one or two warm sources doing the storytelling.
- **Dim base light.** Rooms sit at mid-grey even in daytime. Nothing is fully bright except title cards and payoff landscapes.
- **Practical lights carry the mood.** Street lamps, ceiling lamps, desk lamps, windows: each throws a soft round glow
  and a pool of light on the floor. 2D: `<Lamp kind="ceiling|floor|street|desk">`. 3D: `<Lamp3D>`. A night run can be lit by one street lamp.
- **Screens light faces.** Phones and laptops cast a white-blue glow up onto the character at night (`<ScreenGlow>` / `<ScreenGlow3D>`).
- **Rim light on characters** (`rim={mood.rim}`). In anger/calm scenes the rim becomes a coloured `glow`.
- **Soft contact shadows only.** Automatic under puppets. No hard shadows.
- **Night is blue-grey, day is warm grey.** Payoff scenes switch to golden or green daylight, or a sunset.

## Colour grade

- Moods in `palette.ts`: `night` (blue-grey) · `low` (warm grey day) · `dusk` (turning point) · `warm` (golden payoff indoors) ·
  `bright` (colour returns: green hill, blue sky) · `sunset` (warm pink payoff).
- Typical arc: night/low for beats 2–3 → dusk for 4–5 → warm/bright/sunset for 6.
- **Near-greyscale world.** Colour only on what the story needs you to notice: the blue shoes, the red X's, the orange timer ring,
  the red hoodie, red notification badges, a red pen circle on the calendar. One or two story colours per film.
- **Heavy vignette, very light grain, slight desaturation** — added automatically by `<Scene>`, `<Scene3D>` and every card.
- **Shallow focus**: blur far backgrounds and near foreground objects in close shots (2D `<Layer blur={4–10}>`, 3D `focus` 1–3).
- **Bokeh and bloom**: out-of-focus lamps become soft circles (`<Bokeh>` / `<Glow>`); bright bulbs bloom (built into lamps).

## Effects — always a feeling or time passing, never decoration

Emotion glow (`glow`), temper thermometer, floating notification cards, rain (`<Rain>` / `<Weather3D kind="rain">`) with lamp flares,
snow, steam from food (`<Steam>`), floating music notes when someone wears headphones (`<MusicNotes>`),
a grid-glass door window (`<Window grid>`) for a parent watching a child, phone screens as story devices.

## Camera and cutting — like live-action drama

- **Shot mix per scene**: a WIDE establishing shot → a MEDIUM or CLOSE shot on the face → an INSERT of the key object
  (phone, calendar, note, shoebox, hand on a notebook). Mark inserts as `"kind": "insert"`.
- **Story shots 3–6 s. Montage shots ~1 s** (0.5–1.2). Inserts 2–4 s.
- **Hard cuts** by default. A **fade to black comes before every text card** (automatic). Extra `fadeOut` only for big time jumps.
- **Repeated framing shows the loop**: the same shot (bedroom at night, the alarm at 5:30) comes back with small changes.
  Build it once as a component with props (see `Loop` in the 2D example, `BedroomShot` in the 3D example).
- **POV shots**: two black hands hold a phone or box at the bottom of the frame (2D `<PovHands holding={…}>`).
- **Camera moves are rare and slow**: a gentle push-in on an emotional beat, a pan following a car or runner,
  a slow drift on wide shots. 2D `camera={{ type: "push" | "pan" | "drift" }}`; 3D `cam={{ from, to, look, lookTo }}`.
- **Motion is smooth**: every frame changes, no held or stepped frames, no motion blur. Moves take 0.5–1 s with easing.
- 16:9, 1920×1080, 30 fps. Compositions centred or on thirds (x ≈ 640 / 1280).

## Running and driving (2D)

3–4 `<ParallaxStrip>` layers: far hills (speed 1–2), buildings/trees (4–6, `blur` 2), near posts (12–18).
The character stays near the centre and runs in place (`walk={2.2}`); the world moves.
