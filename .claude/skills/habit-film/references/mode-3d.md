# Full 3D mode

Use for films that need real camera angles: three-quarter rooms, over-the-shoulder, in-car two-shots,
rooftops, gyms with crowds. Built with Three.js inside Remotion (`studio/src/lib3d/`).
Working example: `studio/src/films/one-more/shots.tsx`. Set `"mode": "3d"` in storyboard.json.

The look: low-poly, soft-shaded, like a toy diorama. Dim base light, one or two warm practical lights,
pure black characters with a thin rim, fog for depth, soft frame edges, heavy vignette.

## Units and space

- 1 unit ≈ 1 metre. Floor is `y = 0`. An adult puppet is ~1.75 tall; a kid ~1.2.
- `<Room>` is a room corner: floor 12×9, back wall at `z = -4.5`, left wall at `x = -6`. Put furniture between z = -4.4 and z = 1.
- Puppets: `at={[x, z]}`, `turn` in degrees (0 faces +z, toward a camera placed in front; 90 faces +x).

## Building blocks (`lib3d/World.tsx`)

| Component | Use |
|-----------|-----|
| `<Scene3D mood cam overlay ambient fog focus>` | the frame for every 3D shot |
| `<Room mood>` / `<Ground color>` | room corner / open ground for streets, rooftops, hills |
| `<Block at size color rotY emissive>` | every piece of furniture, building, car: combine boxes |
| `<Lamp3D at kind color intensity>` | practical light: point light + bulb + bloom + floor pool |
| `<Window3D at glass glow>` | glowing window set into a wall |
| `<ScreenGlow3D at>` | phone/laptop light on a face |
| `<Glow at color size>` | bokeh, bloom, sun |
| `<ContactShadow at>` / `<LightPool3D at>` | soft blobs on the floor |
| `<Weather3D kind="rain" \| "snow">` | rain streaks or snow |
| `<directionalLight>` | daylight for outdoor payoff shots only |
| Text overlays | the same components as 2D (`Line`, `InnerFight`, `TimeLabel`, `ClockOverlay` …) via `overlay` |

Phone, calendar and card shots are the same 2D components — no 3D needed for them.

## Camera recipes (`cam`)

- Wide three-quarter room: `{ from: [3.2, 2.2, 2.4], look: [-0.2, 0.9, -2.6], fov: 38 }`
- Slow push-in: add `to` slightly closer than `from` (move 0.5–0.8 units over the shot).
- Close on a seated face: `{ from: [2.2, 1.5, 0.4], to: [1.9, 1.4, -0.1], look: [x, 0.9, z], fov: 34 }` with `focus={2}`.
- Over-the-shoulder: camera ~0.6 behind and 0.3 to the side of one character's head, looking at the other's face.
- Pan following a walker/car: `look` and `lookTo` follow the subject; `from`/`to` slide sideways.
- Keep the camera above `y = 1.2` for adults, ~0.9 for kid-eye shots.

## Lighting levels

- `ambient` 0.3–0.4 at night, 0.5–0.6 indoor day, 0.8–1 outdoor payoff (plus a `directionalLight`).
- One `Lamp3D` per room is usually enough; two at most. Lamp `intensity` 0.6–1.
- Payoff outdoors: `mood="bright"` or `"sunset"`, `fog={[18, 60]}`, big soft hills from `<mesh><sphereGeometry/>` with `flatShading`.

## Rendering 3D

3D needs WebGL. Add `--gl=angle` to every render/still command for 3D films:
`npx remotion render src/index.ts <slug> out/<slug>/preview.mp4 --scale=0.5 --muted --gl=angle`
If you see "Error creating WebGL context", use `--gl=swangle` instead (slower, always works).
3D renders take longer than 2D: preview at `--scale=0.5`, and only render the full size once at the end.

## Common 3D mistakes to check on the contact sheet

- A character's back or head blocking the other character (move them apart or move the camera).
- Text over a face. Characters cut off at the knees by the frame bottom in wide shots.
- Scenes too bright and flat (lower `ambient`, let the lamp do the work) or too dark to read eyes (raise `ambient` slightly).
