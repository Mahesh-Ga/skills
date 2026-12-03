# Hinglish placeholder voice: Kokoro's Hindi voice reads script_hi.json (Devanagari, one entry per line).
# The English word aligner can't read Hindi, so word times for the Roman captions (script.json) are estimated:
# each line's voiced stretches (pauses removed) are split between its words by syllable weight.
#   python tools/tts_hi.py [voice] [speed]      defaults: hm_omega 1.05
# Writes audio/vo.wav, audio/lines.json, audio/words_new.json, audio/words_ref.json, web/words.js, web/warp.js
import json, os, re, sys, shutil, tempfile, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro, EspeakConfig
import espeakng_loader

KIT = os.path.realpath(os.path.join(os.path.dirname(os.path.realpath(__file__)), '..', '..', 'kit'))
data = espeakng_loader.get_data_path()
if len(data) > 100:
    short = os.path.join(tempfile.gettempdir(), 'kokoro-espeak-ng-data')
    if not os.path.exists(os.path.join(short, 'phontab')):
        shutil.rmtree(short, ignore_errors=True); shutil.copytree(data, short)
    data = short
espeak = EspeakConfig(lib_path=espeakng_loader.get_library_path(), data_path=data)
voice = sys.argv[1] if len(sys.argv) > 1 else 'hm_omega'
speed = float(sys.argv[2]) if len(sys.argv) > 2 else 1.05
k = Kokoro(os.path.join(KIT, 'models/kokoro-v1.0.onnx'), os.path.join(KIT, 'models/voices-v1.0.bin'), espeak_config=espeak)

hi = json.load(open('script_hi.json', encoding='utf-8'))
ro = json.load(open('script.json', encoding='utf-8'))
assert len(hi) == len(ro), 'script.json and script_hi.json need the same number of lines'
WEIGHT = {'363': 6, '166': 6, '5': 2, '10': 1, 'mps': 3, 'mp': 2, 'ncp': 3, 'sp': 2, 'dmk': 3, 'crossvote': 3, 'crossvoting': 4, 'antidefection': 5}


def syl(w):
    key = re.sub(r'[^\w%]', '', w.lower())
    if key in WEIGHT: return WEIGHT[key]
    return max(1, len(re.findall(r'[aeiouy]+', key)))


def voiced(x, sr):
    """[(start, end)] of voiced stretches; gaps under 0.12 s are merged."""
    hop = int(.01 * sr); n = len(x) // hop
    rms = np.array([np.sqrt(np.mean(x[i * hop:(i + 1) * hop] ** 2)) for i in range(n)])
    on = rms > max(.012, rms.max() * .06)
    segs = []; i = 0
    while i < n:
        if on[i]:
            j = i
            while j < n and on[j]: j += 1
            segs.append([i * hop / sr, j * hop / sr]); i = j
        else: i += 1
    merged = [segs[0]]
    for s in segs[1:]:
        if s[0] - merged[-1][1] < .12: merged[-1][1] = s[1]
        else: merged.append(s)
    return merged


os.makedirs('audio', exist_ok=True)
GAP = .14
out, t, meta, words = [], 0., [], []
for i, (lh, lr) in enumerate(zip(hi, ro)):
    x, sr = k.create(lh, voice=voice, speed=speed, lang='hi')
    a = np.abs(x); idx = np.where(a > .01)[0]
    x = x[max(0, idx[0] - int(.02 * sr)): idx[-1] + int(.05 * sr)]
    segs = voiced(x, sr)
    tot = sum(e - s for s, e in segs)
    ws = lr.split(); wt = np.array([syl(w) for w in ws], float); cum = np.concatenate([[0], np.cumsum(wt)]) / wt.sum()

    def at(frac):  # voiced-time fraction -> line time
        v = frac * tot
        for s, e in segs:
            if v <= e - s + 1e-9: return s + v
            v -= e - s
        return segs[-1][1]
    for j, w in enumerate(ws):
        s, e = at(cum[j]), at(cum[j + 1])
        # a word never starts inside a pause: snap to the next voiced stretch
        if not any(a0 - 1e-6 <= s <= a1 for a0, a1 in segs):
            nxt = [a0 for a0, _ in segs if a0 > s]
            if nxt and nxt[0] < e: s = nxt[0]
        words.append({'w': w, 's': round(t + s, 3), 'e': round(t + min(e, s + 1.2), 3), 'line': i})
    meta.append({'i': i, 'text': lr, 'start': round(t, 3), 'dur': round(len(x) / sr, 3)})
    out.append(x)
    gap = GAP + (.14 if i == 0 or lr.rstrip().endswith(('?', '!')) else 0)
    out.append(np.zeros(int(gap * sr), dtype=x.dtype)); t += len(x) / sr + gap
vo = np.concatenate(out)
sf.write('audio/vo.wav', vo, sr)
json.dump(meta, open('audio/lines.json', 'w', encoding='utf-8'), indent=1, ensure_ascii=False)
json.dump(words, open('audio/words_new.json', 'w', encoding='utf-8'), indent=0, ensure_ascii=False)
shutil.copy('audio/words_new.json', 'audio/words_ref.json')
open('web/words.js', 'w', encoding='utf-8').write('const WORDS=' + json.dumps(words, ensure_ascii=False) + ';')
open('web/warp.js', 'w').write('window.WARP=null;')
print(f'{voice} total {len(vo) / sr:.2f}s')
for m in meta: print(f"{m['start']:6.2f} +{m['dur']:.2f}  {m['text']}")
