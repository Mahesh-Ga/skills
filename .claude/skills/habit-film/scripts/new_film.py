"""
Creates a new, empty film and registers it, so it shows up as a composition.

Usage (from the studio folder):  py ../.claude/skills/habit-film/scripts/new_film.py <slug> "<TITLE>" "<habit in one line>" [--3d]
Example: py ../.claude/skills/habit-film/scripts/new_film.py the-last-bite "LAST BITE" "Eating dinner in front of the phone every night"
"""
import json
import re
import sys
from pathlib import Path


def camel(slug):
    return "".join(p.capitalize() for p in slug.split("-")) + "Film"


def main():
    if len(sys.argv) < 4:
        print(__doc__)
        sys.exit(1)
    slug, title, habit = sys.argv[1], sys.argv[2], sys.argv[3]
    mode = "3d" if "--3d" in sys.argv else "2d"
    if not re.fullmatch(r"[a-z0-9]+(-[a-z0-9]+)*", slug):
        sys.exit("slug must be lowercase words joined by dashes, e.g. the-last-bite")
    d = Path(f"src/films/{slug}")
    if d.exists():
        sys.exit(f"{d} already exists — pick another slug or keep working in it")
    d.mkdir(parents=True)
    for sub in ("sfx", "music"):
        Path(f"public/films/{slug}/{sub}").mkdir(parents=True, exist_ok=True)

    (d / "storyboard.json").write_text(json.dumps({
        "slug": slug, "title": title, "habit": habit, "mode": mode, "fps": 30, "music": [], "ambience": [], "shots": [
            {"id": "s01", "beat": 1, "kind": "card", "seconds": 4, "what": "Opening line card (replace)."},
            {"id": "s99", "beat": 7, "kind": "card", "seconds": 4, "what": "End title card (replace)."},
        ]}, indent=2), encoding="utf-8")
    (d / "audio.json").write_text('{ "sfx": [], "music": [] }\n', encoding="utf-8")
    common = (
        'import React from "react";\n'
        'import { Easing, interpolate, spring, useCurrentFrame } from "remotion";\n'
        'import { OpeningLine, ConceptCard, Line, InnerFight, Interstitial, QuoteCard, EndCard, TimeLabel, ClockOverlay, PhoneScreen, NotificationCards, Calendar, Thermometer } from "../../lib/Text";\n'
        'import { INK, NIGHT, LOW, DUSK, WARM, BRIGHT, SUNSET, STORY } from "../../lib/palette";\n'
        'import { Sfx, Footsteps, Typing, Writing } from "../../lib/Sound";\n')
    if mode == "2d":
        imports = common + (
            'import { Puppet } from "../../lib/Puppet";\n'
            'import { Scene, Backdrop, Layer, LightPool, Lamp, ScreenGlow, Bokeh, ParallaxStrip, Rain, Snow, Steam, MusicNotes, Window, Box, PovHands } from "../../lib/Stage";\n')
        example = "../later/shots.tsx"
    else:
        imports = common + (
            'import { Puppet3D } from "../../lib3d/Puppet3D";\n'
            'import { Scene3D, Room, Ground, Block, Lamp3D, Window3D, ScreenGlow3D, Glow, Weather3D } from "../../lib3d/World";\n')
        example = "../one-more/shots.tsx"
    (d / "shots.tsx").write_text(
        imports + "\n"
        f'// {mode.upper()} film. One exported component per shot id in storyboard.json.\n'
        f'// Copy patterns from {example}.\n'
        '// SOUND: every walk = <Footsteps>, every typing = <Typing>, every writing = <Writing>,\n'
        '// every object/door/phone/gesture = <Sfx>. Next to the <Scene>, inside <>...</>. See references/sound.md.\n\n'
        'export const s01 = () => <OpeningLine text="Replace with the opening line." />;\n'
        f'export const s99 = () => <EndCard title="{title}" tagline="Replace with the takeaway." />;\n',
        encoding="utf-8")
    comp = camel(slug)
    (d / "index.tsx").write_text(
        'import React from "react";\n'
        'import { Film, Storyboard } from "../../lib/Film";\n'
        'import storyboard from "./storyboard.json";\n'
        'import audio from "./audio.json";\n'
        'import * as shots from "./shots";\n\n'
        'export const sb = storyboard as Storyboard;\n'
        f'export const {comp}: React.FC<{{ muted?: boolean }}> = ({{ muted }}) => <Film storyboard={{sb}} shots={{shots as Record<string, React.FC>}} audio={{audio}} muted={{muted}} />;\n',
        encoding="utf-8")

    reg = Path("src/films/registry.ts")
    text = reg.read_text(encoding="utf-8")
    var = re.sub(r"[^a-zA-Z0-9]", "", slug.title().replace("-", "")) + "Sb"
    var = var[0].lower() + var[1:]
    imp = f'import {{ {comp}, sb as {var} }} from "./{slug}";\n'
    text = text.replace('import { Storyboard } from "../lib/Film";\n', 'import { Storyboard } from "../lib/Film";\n' + imp, 1)
    text = text.replace("];", f"  {{ component: {comp}, storyboard: {var} }},\n];", 1)
    reg.write_text(text, encoding="utf-8")
    print(f"Created src/films/{slug}/ (storyboard.json, shots.tsx, index.tsx, audio.json)")
    print(f"Registered composition id: {slug}  (mode: {mode})")


if __name__ == "__main__":
    main()
