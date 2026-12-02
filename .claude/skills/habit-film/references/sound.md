# Sound — required, never silent

There is no narrator and no voice acting, so **the sound carries the film**. Every scene has three layers:

1. **Ambience** — a quiet background bed under every scene (room tone, night crickets, street, rain, wind, birds).
   Without it the film sounds dead between effects.
2. **Foley** — a sound for **everything that moves or touches something**: every footstep, every key press,
   every marker stroke, a cup set down, a door, a phone buzz, clothes when someone sits or turns.
   If you can see it happen, you must hear it.
3. **Music** — soft piano with cello/strings: a sad, slow cue, then a warmer one from the turning point.

A shot with only ambience and something visibly happening is a bug. `sound_check.py` catches it.

## 1. Ambience (storyboard.json → "ambience")

```json
"ambience": [
  { "name": "amb-night", "startSec": 4,  "endSec": 62,  "volume": 1.6 },
  { "name": "amb-room",  "startSec": 66, "endSec": 180, "volume": 1.8 },
  { "name": "amb-birds", "startSec": 180, "endSec": 230, "volume": 1.3 }
]
```
- One bed per location/time of day; change it when the scene changes. Beds fade in and out by themselves.
- Leave text cards (opening line, interstitial, end card) without a bed — music only.
- Built-in beds: `amb-room` (indoor), `amb-night` (crickets), `amb-city` (street, traffic), `amb-rain`, `amb-wind`,
  `amb-birds` (morning / payoff outdoors), `amb-gym` (big hollow room). Volumes 1.2–2 (they are mixed quiet on purpose).

## 2. Foley — put it in the shot, on the same frames as the motion

In `shots.tsx`, next to (never inside) the `<Scene>` / `<Scene3D>`, wrapped in `<>…</>`:

```tsx
import { Sfx, Footsteps, Typing, Writing } from "../../lib/Sound";

export const s14: React.FC = () => {
  const f = useCurrentFrame();
  const x = interpolate(f, [0, 60], [300, 900], { extrapolateRight: "clamp" });
  return (
    <>
      <Footsteps from={0} to={59} walk={1} surface="floor" />   {/* same `walk` as the Puppet → lands on every footfall */}
      <Typing from={70} to={140} />                              {/* while the hands move on the keys */}
      <Writing from={30} to={90} tool="marker" />               {/* marker on a whiteboard; tool="pen" | "pencil" on paper */}
      <Sfx name="cup-down" at={150} volume={0.6} />              {/* one sound at one frame */}
      <Sfx name="water-tap" at={10} loopFor={90} />              {/* a looping sound for 90 frames */}
      <Scene mood="night">…<Puppet x={x} y={FLOOR} walk={f < 60 ? 1 : 0} … />…</Scene>
    </>
  );
};
```

Rules:
- **Walking or running = Footsteps, always.** Same `from`/`to` frames as the walk and the same `walk` number (1 walk, 2.2 run).
  `surface`: `floor` indoors, `street` outside on pavement, `grass` on grass/dirt. Two walkers = two `<Footsteps>` with different `seed`s.
- **Hands on a keyboard = Typing.** Animate the hands at the same time (small arm movement), and add `mouse-click`s for clicks.
- **Writing = Writing** (`marker` for a board, `pen`/`pencil` for paper). Calendar marks: one marker sound on each mark's frame
  (see `s12` in the 2D example).
- **Sitting, standing, turning, hugging** = `cloth`. **Phones** = `ping`, `vibrate`, `alarm`. **Doors** = `knock`, `door-open`, `door-close`.
- Montage shots: one sharp sound each (a clink, a beep, a tick) — it gives the loop its rhythm.
- Tension = `heartbeat` (quiet, 0.3). Time jumps = `whoosh` (quiet). Use them rarely.
- Volumes: footsteps 0.4–0.6 (running 0.8), keys 0.45, objects 0.5–0.8, phones 0.6–0.8.
- A sound that isn't tied to motion can go in the storyboard instead: `"sfx": [{ "at": 1.2, "name": "sigh", "volume": 0.6 }]`
  (`at` = seconds into the shot). Also write `"foley": ["…"]` on each shot listing what its code plays, so the plan shows the sound.

## The built-in library (`studio/public/sfx/`, full list in `LIBRARY.txt`)

| Group | Names |
|-------|-------|
| Footsteps | `step-floor-1…4`, `step-street-1…4`, `step-grass-1…4` (use `<Footsteps>`) |
| Computer | `key-1…6`, `key-space` (use `<Typing>`), `mouse-click`, `laptop-close` |
| Writing | `marker-squeak-1…3`, `marker-tap` (use `<Writing tool="marker">`), `pen-write`, `pencil-write`, `page-flip` |
| Home | `knock`, `door-open`, `door-close`, `plate-1…3`, `cup-down`, `water-tap` (loop), `switch`, `cloth` |
| Phone & time | `ping`, `vibrate`, `alarm` (loop), `beeps`, `clock-tick` (loop) |
| Body (wordless) | `sigh`, `gasp`, `pant` (loop, running) |
| Feeling & time | `heartbeat` (loop), `whoosh` |
| Outside | `shop-bell`, `car-horn` |
| Ambience (loops) | `amb-room`, `amb-night`, `amb-city`, `amb-rain`, `amb-wind`, `amb-birds`, `amb-gym` |

Every library sound is made in code by `scripts/make_sfx_library.py`, so it is free to use on monetised channels.
To upgrade a sound with a real recording (your own, or a sound effect from the YouTube Audio Library), save it as
`studio/public/sfx/<same-name>.mp3` — every film uses it automatically.

## Sounds the library doesn't have (ElevenLabs, optional)

For something special (a dog bark, a basketball bounce, a "mhm", a crowd cheer), add it to the shot's storyboard `sfx`
with a new name and a `prompt`, then run `audio.py` — it makes it with ElevenLabs if there's a key in `.env`:

```json
"sfx": [{ "at": 0.5, "name": "ball-bounce", "prompt": "a basketball bouncing twice on a gym floor", "seconds": 1.2 }]
```
Wordless voices only: never prompt for words or sentences. No key → that one sound is skipped; everything else still plays.
The free ElevenLabs plan is for personal use; for a monetised channel use a paid plan.

## Music (the creator supplies it)

```json
"music": [
  { "name": "sad",  "startSec": 0,   "endSec": 140, "volume": 0.5 },
  { "name": "warm", "startSec": 139, "endSec": 245, "volume": 0.55 }
]
```
Files go in `studio/public/films/<slug>/music/sad.mp3` and `warm.mp3`. Music must be licensed for monetised YouTube
(the creator's own, the YouTube Audio Library, or a paid library). Never a famous song or another channel's soundtrack.
Without music the film still has ambience and foley — tell the creator which files to add.

## Check it (required)

After rendering WITH sound: `SCRIPTS/sound_check.py <slug> out/<slug>/raw.mp4`.
It prints every shot's level and number of sound events and FAILS any picture shot that is silent or has no
sound effect. Fix every FAIL (add the missing foley or ambience), render again, check again.
`finish.py` then sets the whole film to YouTube loudness (-14 LUFS).
