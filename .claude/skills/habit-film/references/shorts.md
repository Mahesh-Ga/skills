# Shorts

## The vertical cut: Shorts + Reels (built in)

One 9:16 video (1080×1920, 30 fps) that works on YouTube Shorts, Instagram Reels and TikTok.
**Maximum 59 s** (Shorts and Reels both cap near 60 s; the checker fails anything longer).
It is made of **parts of the long film joined together**, not one block. Add to `storyboard.json`:

```json
"short": {
  "hook": "He said \"in a minute.\" Every night.",
  "segments": [
    { "startSec": 5,   "endSec": 13 },
    { "startSec": 24,  "endSec": 31, "zoom": 1.4, "focusX": 700 },
    { "startSec": 53,  "endSec": 61, "zoom": 1.6, "focusX": 800 },
    { "startSec": 94,  "endSec": 100, "zoom": 1.8, "focusX": 1300 },
    { "startSec": 118, "endSec": 126 },
    { "startSec": 159, "endSec": 168 },
    { "startSec": 177, "endSec": 183 }
  ]
}
```
(The old `"startSec"/"endSec"` single piece still works.) This makes a second composition `<slug>-short`.
Segments play in order with a quick dip to black between them; sound and music follow the film.

**How to choose the parts (total 40–59 s, 4–7 segments)**
1. **Hook (3–8 s):** the loop at its clearest: the habit and the excuse line. Never the very start card.
2. **Loop:** one shot of the montage, or 2–3 s of it.
3. **The cost:** the failure shot where the other person gives up (the line that hurts).
4. **The advice:** the yellow line.
5. **The turn:** the moment he does the small fix.
6. **Payoff + end card:** the rhyme shot, the colour, the end card (last 4–6 s). Don't spoil the fix in the hook.
7. Cut each segment on a finished line or action, never mid-word. Start segments on a shot start, end on a shot end.

**Framing per segment (`zoom`, `focusX`, `focusY` in the 1920×1080 picture):**
- `zoom 1` (default): whole 16:9 frame in the middle, blurred copy above and below. Use for wide shots with two people.
- `zoom 1.4–1.8`: closer, crops the sides. Use for faces, a line of text, a two-person scene; set `focusX` on them.
- `zoom 3.2`: fills the whole height. Only for one character or one object in the middle (inserts, close-ups).
- Never crop away the speaker or the on-screen line: look at a still of every segment.

**Reels / Shorts safe zone:** the app covers the top ~250 px, the bottom ~340 px and the right edge.
The built-in hook sits at y≈300 and the title at the bottom is lifted 330 px, so keep it. The hook is one line,
under ~60 characters, and names the tension.

- Render: `npx remotion render src/index.ts <slug>-short out/<slug>/short-raw.mp4` (add `--gl=angle` for 3D films),
  then `finish.py <slug> --short`. Upload `<slug>-short-final.mp4` as-is to Reels and Shorts.
- Hand over: say the length, the segment list, and a caption + hashtags for Reels/Shorts. Link the full film.

### Voice-over for the Reel (optional, Reel only, ElevenLabs)

The long film stays wordless; the **Reel** can carry a calm narrator and short character voices, because a
vertical feed is watched with sound and people need a hook in the first second. Add under `short`:

```json
"voice": {
  "voices": { "dad": "<elevenlabs voice id>" },
  "lines": [
    { "at": 0.3,  "who": "narrator", "text": "Every night, he said the same two words." },
    { "at": 4.5,  "who": "dad",      "text": "In a minute." },
    { "at": 16.0, "who": "narrator", "text": "Until one day, his son stopped asking." },
    { "at": 41.0, "who": "dad",      "text": "Now." }
  ]
}
```
- `at` = seconds from the START OF THE REEL (not the film). `who` = `narrator`, `dad`, `kid`, `woman`, or any key you add to `voices`
  (ElevenLabs voice ids; built-in defaults exist). Optional `volume` (default 1).
- Write 4–8 lines, 3–14 words each, plain spoken English. Narrator lines = the hook, the cost, the turn, the closing line.
  Character lines = the same words that show on screen. Place each line over a quiet moment, not on top of another voice.
- Show the user the script and get approval BEFORE spending ElevenLabs credits.
- Run from `studio/`: `SCRIPTS/voice.py <slug>` (needs `ELEVENLABS_API_KEY` in `.env`; free plan = personal use only, monetised channels need a paid plan),
  then render the Reel. Check by ear that the voice sits over the music and effects; lower `volume` of the music/ambience in the storyboard if it doesn't.
- **Gemini voices instead (Google AI Studio):** put `GEMINI_API_KEY=...` in `.env`, set `"provider": "gemini"` inside `short.voice`
  (or run `voice.py <slug> --gemini`). Default model `gemini-3.8-flash-tts` (override with `short.voice.model`); voices: narrator=Fola,
  dad=Charon, kid=Puck, woman=Kore (override in `voices` with any Gemini prebuilt voice name). Optional `style` (whole Reel or per line),
  e.g. "Say softly and tiredly". Needs ffmpeg (already required). Never put a key in the storyboard or scripts.
- No key / failed line -> that line is skipped and the Reel still renders.

Only make a Short when the user asks for it, or offer it once at the end.

## Native 9:16 explainers (NOT built into this skill)

The study also found ~60 s vertical explainers with a calm male voiceover and bold captions, each explaining one
psychology effect through a tiny story with a number reveal. Those do better than the cut-downs, but they need
a narrator voice and **real, cited studies with correct numbers**. If the user asks for one, tell them it's a
different format, and only proceed if they want it — find the original study first and quote its numbers exactly.
