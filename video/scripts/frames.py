# Mirrors src/timeline.ts: prints sample frames (end of each line) per scene.
import json, math, sys
lang = sys.argv[1] if len(sys.argv) > 1 else 'fr'
t = json.load(open('src/timing.json'))[lang]
ids = [s['id'] for s in json.load(open('src/script.json'))['scenes']]
W = {'client': 2, 'notify': 1, 'confirm': 2, 'agenda': 1, 'manage': 1, 'payoff': 3}
base = [8 + sum(math.ceil(c['seconds'] * 30) for c in s) + 7 * (len(s) - 1) + 12 for s in t]
slack = max(0, 1800 - sum(base)); ws = sum(W.values())
f = 0
for i, s in enumerate(t):
    at = f + 8; marks = []
    for c in s:
        d = math.ceil(c['seconds'] * 30); marks.append(at + d - 4); at += d + 7
    dur = base[i] + (slack * W.get(ids[i], 0)) // ws
    print(ids[i], f, dur, ' '.join(map(str, marks)))
    f += dur
print('total', f)
