# Characters: one rig for everyone

Every character is the same rig: `<Puppet>` in 2D (`studio/src/lib/Puppet.tsx`) or
`<Puppet3D>` in 3D (`studio/src/lib3d/Puppet3D.tsx`). Both take the same props, hair,
emotions and pose angles.

- **Pure black** — the darkest thing in every frame. Big round head, simple body, thin arms and legs, round hands and feet.
- **Eyes**: white ovals with a curved lid line on top. Lid shape alone shows mood.
- **Mouths** only at big moments, as a small white line (`mouth`). At most 1–2 shots per film.
- **Rim light**: a thin bright edge so the black separates from dark backgrounds. Pass the mood's rim:
  `rim={NIGHT.rim}` (white-blue) / `rim={WARM.rim}` etc. Use the same mood as the Scene.
- **Contact shadow**: soft dark blob under the feet (automatic). No hard cast shadows.
- **Idle life never stops**: breathing, blinks and weight shifts are automatic. Give every character a different `seed`.

## Identity = size + hair + 1–3 coloured clothes/props

- Size: 2D `scale` (adult 1.3, woman 1.2, teen 1.1; in 3D adults are 1). Children: `kid` (bigger head, shorter body).
- `hair`: `none | short | ponytail | bun | curls | long | pigtails` (+ `hairColor`, default black)
- `props`: `hoodie` (colours the body and arms), `shirt`, `vest`, `cap`, `beanie`, `hardhat` (+`label`),
  `headphones`, `glasses`, `goggles`, `bow`, `scarf`, `tie`, `lanyard`, `backpack`,
  `shoes` (colour + white `soles` by default)
- `blush`: small pink marks (shy, happy, embarrassed).

Prop colours are the only saturated colour on a character. Muted tones from `palette.ts` or near them.
Each main character gets a different colour. Define the cast ONCE at the top of `shots.tsx`:

```tsx
const DAD = { seed: "dad", scale: 1.3, hair: "short" as const, props: [{ type: "hoodie" as const, color: "#6B2A2E" }] };
const SON = { seed: "son", scale: 1.15, kid: true, hair: "curls" as const, props: [{ type: "goggles" as const, color: "#8FB8D8" }] };
<Puppet x={700} y={FLOOR} emotion="tired" rim={NIGHT.rim} {...DAD} />        // 2D
<Puppet3D at={[0.5, -2]} turn={30} emotion="tired" rim={NIGHT.rim} {...DAD} /> // 3D (drop `scale`)
```

To invent a character: describe them in words, then map to size + hair + 1–3 props.
If a prop doesn't exist, add it to the rig as a few simple flat shapes (copy `cap` or `bow`).

## Feelings

| emotion | eyes | body |
|---------|------|------|
| `neutral` | round | upright |
| `happy` | closed upward curves | upright |
| `sad` | lids droop to the outside | slumps automatically |
| `angry` | lids slant down to the nose | add `lean` forward |
| `surprised` | big | — |
| `tired` | half closed | slumps automatically |
| `focused` | narrowed | — |

- `pose.slump` 0–1: slumped = defeated (beats 2–3), upright = recovered (beat 6). The body tells the story.
- `glow`: emotion aura that pulses gently. Red `STORY.bad` = anger, blue `STORY.calm` = calm.
- `<Thermometer>` beside him = temper rising (2D).
- `<NotificationCards>` above his head = overwhelm (red counts rising).

## Poses and motion

- Angles in degrees. 0 = limb hangs straight down. Arm `+` swings forward. `elbow` `+` bends the forearm further forward/up.
- 2D rest pose: back arm -22, front arm +22. **Never put an arm flat against the body** in 2D (black on black vanishes).
- Point / reach: `armR: 80–100`. Wave or raise a hand: `armR: 150–170`. Hold a cup to the mouth: `armR: 30, elbowR: 110`.
  Hands on a laptop/table: `armR: 50, elbowR: 40` (both arms).
- `walk={1}` walk, `walk={2.2}` run. Move the position with `interpolate` at the same time
  (2D: ~6 px/frame walking at scale 1.3; 3D: ~0.025 m/frame walking).
- `sit`: 2D `sit` (place at `y = FLOOR`, seat top ~95px above the floor at scale 1.3); 3D `sit={0.45}` (seat height in metres).
- `facing` (2D): 1 looks right, -1 left. `turn` (3D): degrees around the vertical axis (0 = toward +z / the default camera).
- Moves take 0.5–1 s with ease-in/ease-out: `interpolate(f, [a, b], [from, to], { easing: Easing.inOut(Easing.cubic), extrapolateLeft: "clamp", extrapolateRight: "clamp" })`.

## Staging

- 2D floor line around `y = 840–860`. Feet on the floor line. 3D floor is `y = 0`.
- Characters big enough to read the eyes. Keep faces away from frame edges, lines of text and props.
- Two people talking face each other. Crowds (gyms, rooftops): repeat background puppets, smaller, idle, with `rim={false}` and a little blur (2D `<Layer blur>`).
