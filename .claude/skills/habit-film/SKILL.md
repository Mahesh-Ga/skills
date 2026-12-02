---
name: habit-film
description: Make a wordless animated short film (3–5.5 min) about a bad habit in the dim, cinematic pure-black-puppet style — layered 2D or full 3D, coloured on-screen lines, soft lamp lighting — built shot by shot in code with Remotion, plus an optional 9:16 Short. Use when the user asks for a habit film, an animated short film in this style, or runs /habit-film.
---

# Habit Film

You make one finished, original animated short film from one idea. Follow the steps in order.
Don't skip the checks — they are what make the film good.

**The style:** no narrator, no voice acting — every word is on screen, 2–6 words at a time, and its colour shows
who is speaking. Pure black characters (big round head, white oval eyes, thin limbs, a thin rim light) told apart by
hair and 1–3 coloured clothes. Nearly grey worlds, lit low and soft by lamps, windows and screens; colour is spent
only on things the story needs, and returns at the payoff. Heavy vignette, shallow focus, smooth slow motion.
Cut like live-action drama: wide → close on the face → insert of the key object.
**Sound is never optional:** a quiet background bed under every scene, a sound for everything that moves or
touches something (every footstep, key press, marker stroke, cup, door), and soft piano music.

**Two modes:** layered 2D (flat side-on rooms, fast) or full 3D (real angles, slower). Default to 2D.

## Read these when the step says so

- `references/story.md` — the 7 beats and the script rules (step 2)
- `references/originality-and-youtube.md` — what never to copy, safety (step 2)
- `references/text.md` — every kind of on-screen text and its component (step 5)
- `references/characters.md` — the puppet rig, hair, props, feelings, poses (step 5)
- `references/look-camera-edit.md` — lighting, colour, effects, camera, cutting (step 5)
- `references/mode-3d.md` — only for 3D films (step 5)
- `references/sound.md` — ambience, foley (footsteps, typing, writing…), music (steps 3, 5 and 7)
- `references/shorts.md` — only if a Short is wanted (step 9)

Working examples (copy patterns, never stories): `studio/src/films/later/` (2D) and `studio/src/films/one-more/` (3D).

## Paths and commands

- The skill lives in `.claude/skills/habit-film/`. The film studio is `./studio/` in the user's folder.
- Run every command **from inside `studio/`**.
- `SCRIPTS` below means `py ../.claude/skills/habit-film/scripts` on Windows, `python3 ../.claude/skills/habit-film/scripts` on Mac/Linux.
- `<slug>` = short lowercase-dash name for the film, e.g. `the-last-bite`.
- **3D films**: add `--gl=angle` to every `npx remotion render` / `still` command (use `--gl=swangle` if WebGL errors).

## Step 0 — Set up (only if `studio/` doesn't exist yet)

1. Check the tools: `node -v`, `ffmpeg -version`, and `py --version` (Windows) or `python3 --version`.
   If one is missing, stop and tell the user exactly which one to install (see the skill's README).
2. From the user's folder (the one that contains `.claude`), copy the studio:
   `node -e "require('fs').cpSync('.claude/skills/habit-film/studio','studio',{recursive:true})"`
3. `cd studio`, then `npm install` (a few minutes the first time).
4. Make sure Pillow is installed: `py -m pip install pillow` (or `python3 -m pip install pillow`).

## Step 1 — The idea

Turn the user's idea into one line: *who* is stuck in *what* loop, and *what tiny fix* gets them out.
If it's vague, choose the strongest version and say which you chose. Choose 2D or 3D (2D unless asked or needed).
Originality: search YouTube for `<habit> animated short film`. Same habit AND same fix already made → change the fix or angle.
If you can't search, tell the user to check before posting.

## Step 2 — Write the story

Read `references/story.md` and `references/originality-and-youtube.md`. Write `out/<slug>/story.md` with
the opening line, the cast, the 7 beats, every on-screen line with its colour, the end card, and the YouTube title.
Read it back as a viewer and fix it now — it's cheap here, expensive later.

## Step 3 — Storyboard

1. `SCRIPTS/new_film.py <slug> "<TITLE>" "<habit in one line>"`
2. Fill `src/films/<slug>/storyboard.json`: set `"mode"`, then every shot with `id` (s01, s02 …), `beat` (1–7),
   `kind` (`card` / `story` / `montage` / `insert`), `seconds`, `what` (one plain sentence of what we see and which lines appear),
   optional `fadeOut`, the sound (`sfx` and/or `foley` — read `references/sound.md`), plus the `ambience` beds and the `music` cues.
   Order and timing come ONLY from this file. Every picture shot must name what we hear.
   Each scene: wide → close → insert. Story 3–6 s, montage ~1 s, inserts 2–4 s, cards 4–5 s. Typical film: 45–80 shots.
3. Run `SCRIPTS/check_storyboard.py <slug>`. Fix every ERROR and the WARNs unless you have a clear reason. Repeat until OK.

## Step 4 — (nothing to generate) Characters are code

No character images. Every character is the same rig with different size, hair and props, so they look identical in every shot.

## Step 5 — Animate every shot

Read `text.md`, `characters.md`, `look-camera-edit.md` (and `mode-3d.md` for 3D). Open the matching example's
`shots.tsx` and the files in `studio/src/lib/` (and `lib3d/` for 3D) to see what exists.

Write `src/films/<slug>/shots.tsx`: one exported component per shot id (`export const s07 = …`).
- Define the cast once at the top. Build each location ONCE as a component; build the loop shot ONCE with props
  (pile size, clock, excuse) so the montage repeats the exact framing.
- 2D picture shots use `<Scene mood camera overlay>`; 3D use `<Scene3D mood cam overlay>`.
  Cards, phones and calendars are their own components (`OpeningLine`, `Interstitial`, `EndCard`, `PhoneScreen`, `Calendar` …).
- All lines and labels go in the `overlay`. Pass the mood's `rim` to every puppet.
- Movement = `interpolate` / `spring` on `useCurrentFrame()` (frames are relative to the shot, 30 fps).
- **Sound goes in with the motion, in the same shot**: `<Footsteps>` for every walk/run (same frames, same `walk`),
  `<Typing>` while hands type, `<Writing>` while someone writes, `<Sfx>` for every object, door, phone and gesture.
  Put them next to the `<Scene>` inside `<>…</>`, never inside it. See `references/sound.md` and both examples.

Work beat by beat. After each beat run `npx tsc -p .` and fix all errors before going on.
A shot id with no component shows a red "MISSING SHOT" frame — there must be none at the end.

## Step 6 — Check your own shots (required)

1. Preview: `npx remotion render src/index.ts <slug> out/<slug>/preview.mp4 --scale=0.5 --muted` (+ `--gl=angle` for 3D)
2. `SCRIPTS/contact_sheet.py <slug> out/<slug>/preview.mp4`
3. **Open `out/<slug>/contact_sheet.jpg` and look at it.** Open single stills in `out/<slug>/stills/` for anything unclear. For each shot:
   - Can you tell what is happening with the sound off?
   - Are eyes readable? Is anything covering a face (text, props, another character, furniture)?
   - Feet on the floor? Anyone floating, cut off by the frame edge, or blocked by someone in front?
   - Are the characters the darkest thing in the frame, with a visible rim? Arms visible?
   - Is the scene dim and soft, with a lamp/window/screen doing the lighting? Right mood colour for the beat?
   - Is colour used only on the story objects? Do the loop and the payoff rhyme?
   - Is each line short, in the right colour, near its speaker? Any red "MISSING SHOT"?
   - Does every visible action (walking, typing, writing, a door, a cup, a phone) have its sound in the code?
4. Write the problems in `out/<slug>/review.md`, fix them all, re-render the preview, look again.
   At least one full fix round, up to three.

## Step 7 — Sound (required)

Read `references/sound.md` if you haven't.
1. `SCRIPTS/audio.py <slug>` — checks the plan's sounds against the built-in library, makes any extra prompted sounds
   with ElevenLabs (key in `.env`; no key → only those extras are skipped), and writes `audio.json`.
2. Render WITH sound (no `--muted`): `npx remotion render src/index.ts <slug> out/<slug>/raw.mp4 --scale=0.5` (+ `--gl=angle` for 3D)
3. `SCRIPTS/sound_check.py <slug> out/<slug>/raw.mp4` — fix every FAIL (add the missing footsteps, typing, object
   sounds or ambience), render again, check again until it says OK. Look at the WARNs too.
4. Music: if the files named in `storyboard.json` aren't in `public/films/<slug>/music/`, tell the user the exact file names
   to add (their own licensed piano/strings tracks), then run `SCRIPTS/audio.py <slug> --list`. Don't block the render on music.

## Step 8 — Final render

1. `npx remotion render src/index.ts <slug> out/<slug>/raw.mp4` (+ `--gl=angle` for 3D) — full size, with sound
2. `SCRIPTS/sound_check.py <slug> out/<slug>/raw.mp4` one last time — it must say OK.
3. `SCRIPTS/finish.py <slug>` → `out/<slug>/<slug>-final.mp4` at YouTube loudness.

## Step 9 — Short / Reel (only if asked, or offer it once)

Read `references/shorts.md`. One vertical 9:16 video (1080×1920) for YouTube Shorts and Instagram Reels, **max 59 s**,
built from several PARTS of the long film (hook → failure → advice → try → payoff), not one block.
1. Read the shot start times from `storyboard.json` (running total of `seconds`) and pick 4–7 segments.
2. Add `"short": { "hook": "...", "segments": [{ "startSec": 5, "endSec": 12 }, { ..., "zoom": 1.6, "focusX": 700 }] }`.
3. `SCRIPTS/check_storyboard.py <slug>`, then `npx remotion render src/index.ts <slug>-short out/<slug>/short-raw.mp4`
   (+ `--gl=angle` for 3D), look at 3–4 stills of it, then `SCRIPTS/finish.py <slug> --short`.
4. Optional voice-over for the Reel only (narrator + character voices, ElevenLabs): write `short.voice.lines`, get the user's
   OK on the script, run `SCRIPTS/voice.py <slug>` BEFORE the Reel render. See `references/shorts.md`.

## Step 10 — Hand over

Tell the user, in short simple English: where the video is and how long it is; the YouTube title, a 2–3 line
description and the end card; anything missing (music, effects); and what to check before posting
(originality search, quote source if used). Don't hand over a film that failed `sound_check.py`.

## Taking notes from the user

Change only what the note is about ("in s14 the text covers his face", "make the montage faster"), re-render the
preview, rebuild the contact sheet, look at the changed shots, then say what you changed.
Timing goes in `storyboard.json`; drawing goes in `shots.tsx`.

## Tips

- Start a fresh session for each new film — a whole film uses a lot of memory.
- If a render fails, read the first error line, fix the shot it names, run `npx tsc -p .`.
- Don't edit `src/lib/` or `src/lib3d/` unless you need a new prop or helper; keep old behaviour working.
