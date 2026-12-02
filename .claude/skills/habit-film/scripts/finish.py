"""
Final step: sets the finished film to YouTube loudness (-14 LUFS, peaks under -1.5 dB)
and writes out/<slug>/<slug>-final.mp4. The picture is copied, not re-encoded.

Usage (from the studio folder):
  py ../.claude/skills/habit-film/scripts/finish.py <slug>           # film:  out/<slug>/raw.mp4 → <slug>-final.mp4
  py ../.claude/skills/habit-film/scripts/finish.py <slug> --short   # short: out/<slug>/short-raw.mp4 → <slug>-short-final.mp4
"""
import json
import subprocess
import sys
from pathlib import Path


def has_audio(p):
    r = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "a", "-show_entries",
                        "stream=index", "-of", "json", str(p)], capture_output=True, text=True)
    return bool(json.loads(r.stdout or "{}").get("streams"))


def main():
    if len(sys.argv) < 2:
        print(__doc__)
        sys.exit(1)
    slug = sys.argv[1]
    short = "--short" in sys.argv
    raw = Path(f"out/{slug}/{'short-raw' if short else 'raw'}.mp4")
    final = Path(f"out/{slug}/{slug}{'-short' if short else ''}-final.mp4")
    if not raw.exists():
        sys.exit(f"Missing {raw}. Render the film first.")
    if not has_audio(raw):
        print("WARNING: the film has no sound. Copying it as-is.")
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(raw), "-c", "copy", str(final)], check=True)
    else:
        # two passes: measure, then apply ONE fixed gain (linear) so quiet and loud scenes keep their balance
        target = "I=-14:TP=-1.5:LRA=11"
        m = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(raw), "-af", f"loudnorm={target}:print_format=json", "-f", "null", "-"],
                           capture_output=True, text=True).stderr
        js = json.loads(m[m.rindex("{"):m.rindex("}") + 1])
        gain = -14.0 - float(js["input_i"])  # one fixed gain for the whole film
        af = f"volume={gain:.2f}dB,alimiter=limit={10 ** (-1.5 / 20):.4f}:attack=5:release=60:level=false"
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(raw), "-c:v", "copy", "-af", af,
                        "-c:a", "aac", "-b:a", "192k", "-ar", "48000", str(final)], check=True)
        print(f"gain {gain:+.1f} dB (one level for the whole film), peaks limited to -1.5 dB")
    dur = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of",
                          "default=nw=1:nk=1", str(final)], capture_output=True, text=True).stdout.strip()
    print(f"Finished: {final}  ({float(dur):.1f}s)")


if __name__ == "__main__":
    main()
