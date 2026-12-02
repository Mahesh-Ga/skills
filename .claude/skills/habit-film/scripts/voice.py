"""
Make the voice-over for the Reel/Short (ElevenLabs text-to-speech).

  py ../.claude/skills/habit-film/scripts/voice.py <slug>          # make the missing lines
  py ../.claude/skills/habit-film/scripts/voice.py <slug> --redo   # make every line again

Reads storyboard.json -> short.voice.lines [{at, who, text, volume?}], writes
public/films/<slug>/voice/v01.mp3 ... and marks each line "generated": true in storyboard.json.
Provider: ElevenLabs (default, ELEVENLABS_API_KEY) or Gemini TTS from Google AI Studio (GEMINI_API_KEY; set
short.voice.provider = "gemini" or pass --gemini; optional short.voice.model / .style / per-line style).
Keys live in a .env file (studio/ or above) - never in the storyboard. No key -> nothing is made, nothing breaks.
Run from inside studio/. The Reel plays the lines that are generated.
"""
import json
import sys
import urllib.request
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
import base64  # noqa: E402
import os  # noqa: E402
import subprocess  # noqa: E402
import wave  # noqa: E402
from audio import find_key  # noqa: E402


def find_env(name):
    if os.environ.get(name):
        return os.environ[name].strip()
    d = Path.cwd()
    for folder in [d, *d.parents]:
        env = folder / ".env"
        if env.exists():
            for line in env.read_text(encoding="utf-8", errors="ignore").splitlines():
                if line.strip().startswith(name + "="):
                    return line.split("=", 1)[1].strip().strip('"').strip("'")
    return None


GEMINI_MODEL = "gemini-3.8-flash-tts"
GEMINI_VOICES = {"narrator": "Fola", "dad": "Charon", "kid": "Puck", "woman": "Kore"}  # Gemini prebuilt voice names


def make_gemini(key, voice_name, text, style, model, out):
    """Gemini TTS (Google AI Studio key): returns raw 16-bit PCM, wrapped as WAV, converted to mp3 with ffmpeg."""
    prompt = f"{style}: {text}" if style else text
    body = {"contents": [{"role": "user", "parts": [{"text": prompt}]}],
            "generationConfig": {"temperature": 1, "responseModalities": ["AUDIO"],
                                 "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": voice_name}}}}}
    req = urllib.request.Request(
        f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent",
        data=json.dumps(body).encode(), method="POST",
        headers={"x-goog-api-key": key, "Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=180) as r:
        data = json.loads(r.read())
    inline = None
    for part in data["candidates"][0]["content"]["parts"]:
        inline = part.get("inlineData") or part.get("inline_data") or inline
    if not inline:
        raise RuntimeError("no audio in the response")
    pcm = base64.b64decode(inline["data"])
    rate = 24000
    for p in inline.get("mimeType", inline.get("mime_type", "")).split(";"):
        if p.strip().startswith("rate="):
            rate = int(p.split("=")[1])
    wav = out.with_suffix(".tmp.wav")
    with wave.open(str(wav), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(rate); w.writeframes(pcm)
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(wav), "-b:a", "128k", str(out)], check=True)
    wav.unlink()

# ElevenLabs premade voices (change in short.voice.voices if your account differs)
DEFAULT_VOICES = {
    "narrator": "pNInz6obpgDQGcFmaJgB",  # Adam - calm, deep
    "dad": "ErXwobaYiN019PkySvjV",       # Antoni - warm adult male
    "kid": "AZnzlk1XvdvUeBnXmlld",       # Domi - light, young
    "woman": "21m00Tcm4TlvDq8ikWAM",     # Rachel
}


def main():
    if len(sys.argv) < 2:
        print(__doc__)
        return
    slug, redo = sys.argv[1], "--redo" in sys.argv
    sbp = Path(f"src/films/{slug}/storyboard.json")
    sb = json.loads(sbp.read_text(encoding="utf-8"))
    voice = (sb.get("short") or {}).get("voice")
    if not voice or not voice.get("lines"):
        print("No short.voice.lines in storyboard.json - add them first (see references/shorts.md).")
        return
    provider = voice.get("provider", "elevenlabs")
    if "--gemini" in sys.argv:
        provider = "gemini"
    gem = provider == "gemini"
    key = find_env("GEMINI_API_KEY") if gem else find_key()
    if not key:
        print(f"No {'GEMINI_API_KEY' if gem else 'ELEVENLABS_API_KEY'} in .env - cannot make the voice-over.")
        return
    voices = {**(GEMINI_VOICES if gem else DEFAULT_VOICES), **voice.get("voices", {})}
    out_dir = Path(f"public/films/{slug}/voice")
    out_dir.mkdir(parents=True, exist_ok=True)
    made = 0
    for i, ln in enumerate(voice["lines"], 1):
        out = out_dir / f"v{i:02d}.mp3"
        if ln.get("generated") and out.exists() and not redo:
            continue
        vid = voices.get(ln.get("who", "narrator"), voices["narrator"])
        if gem:
            try:
                make_gemini(key, vid, ln["text"], ln.get("style", voice.get("style", "")), voice.get("model", GEMINI_MODEL), out)
                ln["generated"] = True
                made += 1
                print(f"made {out.name}: [{ln.get('who')}/{vid}] {ln['text']}")
            except Exception as e:
                ln["generated"] = False
                print(f"FAILED line {i} ({e})")
            continue
        body = {"text": ln["text"], "model_id": "eleven_multilingual_v2",
                "voice_settings": {"stability": 0.55, "similarity_boost": 0.75, "style": 0.2}}
        req = urllib.request.Request(
            f"https://api.elevenlabs.io/v1/text-to-speech/{vid}?output_format=mp3_44100_128",
            data=json.dumps(body).encode(), method="POST",
            headers={"xi-api-key": key, "Content-Type": "application/json"})
        try:
            with urllib.request.urlopen(req, timeout=120) as r:
                out.write_bytes(r.read())
            ln["generated"] = True
            made += 1
            print(f"made {out.name}: [{ln.get('who')}] {ln['text']}")
        except Exception as e:  # keep going; the Reel simply skips this line
            ln["generated"] = False
            print(f"FAILED line {i} ({e})")
    sbp.write_text(json.dumps(sb, indent=1, ensure_ascii=False), encoding="utf-8")
    print(f"voice-over: {made} line(s) made. Render the Reel again to hear them.")


if __name__ == "__main__":
    main()
