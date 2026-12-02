# Habit Film — skill for OpenCode

Make wordless animated short films about bad habits: pure-black characters, dim lamp-lit
rooms, coloured on-screen lines instead of voices, real-feeling sound (footsteps, typing,
a marker on a board, doors, background ambience) and soft piano music. Two looks:
**layered 2D** (fast) or **full 3D** (cinematic camera angles), plus an optional 9:16 Short.
The AI writes the story, builds every shot in code, checks its own work, adds sound,
and renders the video.

Type one line, for example:

```
/habit-film A dad who always says "in a minute" when his son asks him to play
/habit-film In 3D: a teenager who says yes to every plan and never rests. Make a Short too.
```

## What you need (all free)

| Tool | What it does | Windows install |
|------|--------------|-----------------|
| Node.js | Renders the video | `winget install OpenJS.NodeJS.LTS` |
| Python | Runs the helper scripts | `winget install Python.Python.3.12` |
| FFmpeg | Handles sound and video files | `winget install Gyan.FFmpeg` |
| OpenCode | The app the AI works in | `npm install -g opencode-ai` |

After installing, **close the terminal and open a new one**, then run:

```
py -m pip install pillow
```

(Mac: `brew install node python ffmpeg`, then `python3 -m pip install pillow`.)

If `npm` says "running scripts is disabled", run this once:
`Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`

## Install the skill

1. Make a folder for your films, for example `habit-films`.
2. Inside it, make a folder `.claude`, inside that `skills`, and unzip this skill there, so you have:
   `habit-films/.claude/skills/habit-film/SKILL.md`
3. Make the folder `habit-films/.opencode/commands/` and copy
   `.claude/skills/habit-film/opencode/commands/habit-film.md` into it.

Or in PowerShell, from inside `habit-films` (after unzipping as in step 2):

```
mkdir .opencode/commands
copy .claude/skills/habit-film/opencode/commands/habit-film.md .opencode/commands/
```

## Sound

Every film gets sound automatically from the skill's built-in sound library: footsteps on every step,
keyboard typing, marker and pen writing, doors, cups, phones, and a background bed (room, night, street,
rain, birds) under every scene. The library sounds are made by the skill itself, so they're safe to use on
monetised channels. To swap one for a better recording, save it in `studio/public/sfx/` with the same name.

**Optional — extra special sounds with ElevenLabs** (a dog bark, a crowd, a "mhm"): make an ElevenLabs
account, create an API key, and save it in a file called `.env` inside `habit-films`, on one line:

```
ELEVENLABS_API_KEY=your-key
```

The free ElevenLabs plan is for personal use and asks you to credit them.
For a monetised channel, use a paid plan.

## Music

You bring the music (soft piano/strings). The AI will tell you the exact file names
and the folder to drop them in. Use music you're allowed to monetise
(your own, the YouTube Audio Library, or a paid library).

## Make a film

1. Open the `habit-films` folder, right-click an empty space, choose **Open in Terminal**, type `opencode`.
2. Type `/models` and pick your model. (With the free model, press Ctrl+T until reasoning is **high**.)
3. Type `/habit-film` and your idea, press Enter, and let it run.
4. The finished video is in `habit-films/studio/out/<film-name>/<film-name>-final.mp4`.

Tips:
- Start a **new session** for every film.
- 3D films take longer to render than 2D. If a 3D render says "Error creating WebGL context",
  tell the AI to use `--gl=swangle`.
- Give notes in plain words: "in s14 the text covers his face", "make the montage faster".
- Search YouTube for your idea before posting. If someone already made it, give it a twist.

## What's inside

```
SKILL.md              the instructions the AI follows
references/           story + script rules, text system, characters, look/light/camera, 3D mode, sound, Shorts, YouTube safety
scripts/              new_film, check_storyboard, contact_sheet, audio, sound_check, finish, make_sfx_library
studio/public/sfx/    the built-in sound library (57 sounds, LIBRARY.txt lists them)
studio/               the animation kit (Remotion): 2D and 3D puppet rigs, lamps, text system, phone UI, calendar...
studio/src/films/later/     a short 2D example film
studio/src/films/one-more/  a short 3D example film
opencode/commands/    the /habit-film command
```

Remotion is free for individuals and companies of up to 3 people. Fonts (Libre Baskerville, Patrick Hand, Inter)
are under the SIL Open Font License.
