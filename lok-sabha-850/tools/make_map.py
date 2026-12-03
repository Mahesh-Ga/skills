# Turn DataMeet's states.geojson (CC BY 4.0) into a small, simplified web/india.js for the cartoon map.
#   python -I tools/make_map.py   (run from the reel folder)
import json, math, numpy as np

NORTH = {'Uttar Pradesh', 'Bihar', 'Madhya Pradesh', 'Rajasthan', 'Jharkhand', 'Chhattisgarh', 'Haryana', 'Uttarakhand', 'NCT of Delhi'}
SOUTH = {'Tamil Nadu', 'Kerala', 'Karnataka', 'Andhra Pradesh', 'Telangana', 'Puducherry'}
K = math.cos(math.radians(22))           # equirectangular, true at the middle of India
LON0, LAT1 = 68.0, 37.2                  # top-left corner
S = 1000 / (37.2 - 6.5)                  # 1000 units tall


def proj(p):
    return [(p[0] - LON0) * K * S, (LAT1 - p[1]) * S]


def dp(pts, eps):
    """Douglas-Peucker on an (n,2) array, iterative."""
    n = len(pts)
    if n < 4: return pts
    keep = np.zeros(n, bool); keep[0] = keep[-1] = True
    stack = [(0, n - 1)]
    while stack:
        a, b = stack.pop()
        if b <= a + 1: continue
        A, B = pts[a], pts[b]; seg = pts[a + 1:b]
        d = B - A; L = np.hypot(*d)
        dist = np.abs(np.cross(d, seg - A)) / L if L > 1e-9 else np.hypot(*(seg - A).T)
        i = int(np.argmax(dist))
        if dist[i] > eps:
            m = a + 1 + i; keep[m] = True; stack += [(a, m), (m, b)]
    return pts[keep]


def area(r):
    x, y = r[:, 0], r[:, 1]
    return abs(np.dot(x, np.roll(y, 1)) - np.dot(y, np.roll(x, 1))) / 2


d = json.load(open('data/states.geojson', encoding='utf-8'))
out = []
for f in d['features']:
    name = f['properties']['ST_NM']; g = f['geometry']
    polys = g['coordinates'] if g['type'] == 'MultiPolygon' else [g['coordinates']]
    rings = []
    for poly in polys:
        r = np.array([proj(p) for p in poly[0]])
        a = area(r)
        if a < 6: continue                                   # drop specks (tiny islands, enclaves)
        s = dp(r, 1.6)
        if len(s) >= 4: rings.append((a, s))
    if not rings: continue
    rings.sort(key=lambda x: -x[0])
    A = sum(a for a, _ in rings)
    big = rings[0][1]; c = big.mean(0)
    out.append({'n': name, 'g': 'north' if name in NORTH else 'south' if name in SOUTH else 'other',
                'c': [round(c[0], 1), round(c[1], 1)], 'a': round(A),
                'p': [[round(v, 1) for v in s.flatten()] for _, s in rings]})
allp = np.concatenate([np.array(p).reshape(-1, 2) for s in out for p in s['p']])
bbox = [round(v, 1) for v in (*allp.min(0), *allp.max(0))]
open('web/india.js', 'w', encoding='utf-8').write(
    '// India states, simplified from DataMeet India maps (CC BY 4.0) https://github.com/datameet/maps\n'
    'const INDIA=' + json.dumps({'bbox': bbox, 'states': out}, separators=(',', ':')) + ';\n')
print(len(out), 'states', 'bbox', bbox, 'points', len(allp))
