#!/usr/bin/env bash
# Build this reel without make.sh (make.sh re-runs the English aligner, which can't read the Hindi voice).
#   bash build.sh            picture + sound      AUDIO_ONLY=1 bash build.sh    remix sound only
#   bash build.sh voice      new Hindi TTS take first (tools/tts_hi.py)
set -euo pipefail
cd "$(dirname "$0")"
ROOT="$(cd .. && pwd)"; PY="$ROOT/kit/.venv/Scripts/python.exe"; ENGINE="$ROOT/.claude/skills/stick-figure/engine"
export NODE_PATH="$ROOT/kit/node_modules"; WORKERS="${WORKERS:-6}"; NAME="$(basename "$PWD")"
[ "${1:-}" = voice ] && "$PY" tools/tts_hi.py
"$PY" audio.py
if [ "${AUDIO_ONLY:-0}" != "1" ] || [ ! -f silent.mp4 ]; then
  rm -rf seg; mkdir -p seg; N=$(grep -c "SHOTS.push" web/shots.js); pids=()
  for ((w = 0; w < WORKERS; w++)); do ids=""; for ((i = w; i < N; i += WORKERS)); do ids="${ids:+$ids,}$i"; done
    [ -n "$ids" ] && { node "$ENGINE/tools/render.js" segments "$ids" > "seg/log$w.txt" 2>&1 & pids+=($!); }; done
  for p in "${pids[@]}"; do wait "$p"; done
  [ "$(ls seg/shot_??.mp4 | wc -l)" -eq "$N" ] || { echo "a shot failed, see seg/log*.txt"; exit 1; }
  for f in seg/shot_??.mp4; do echo "file '$(basename "$f")'"; done > seg/list.txt
  ffmpeg -v error -y -f concat -safe 0 -i seg/list.txt -c copy silent.mp4
fi
ffmpeg -v error -y -i silent.mp4 -i audio/mix.wav -map 0:v -map 1:a -c:v copy \
  -af "alimiter=limit=0.8:attack=2:release=60,loudnorm=I=-14:TP=-1.5:LRA=9" -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart "$NAME.part.mp4"
mv "$NAME.part.mp4" "$NAME.mp4"; echo "done: $PWD/$NAME.mp4"
