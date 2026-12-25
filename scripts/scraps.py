#!/usr/bin/env python3
"""Match literary papyri against the whole Greek library.
First hides the author of papyri scholars have identified and tries to guess it; then searches the unlabelled ones.
Needs numpy. Writes .corpus/scraps.json."""
import sys, re, json, pickle, math
from pathlib import Path
from collections import Counter, defaultdict
from multiprocessing import get_context
import xml.etree.ElementTree as ET
import numpy as np
C = Path(__file__).resolve().parent.parent / '.corpus'

def load():
    global L, V, TXT, START, N, UNI, CODES, ORDER, NV
    L = pickle.load(open(C / 'library.pkl', 'rb')); V = L['vocab']; NV = len(V) + 1
    TXT = np.concatenate([np.append(np.frombuffer(w['ids'], dtype=np.int32), -1) for w in L['works']]).astype(np.int64)
    START = np.cumsum([0] + [len(w['ids']) + 1 for w in L['works']]); N = len(TXT)
    UNI = np.bincount(TXT[TXT >= 0], minlength=NV)
    c = np.where((TXT[:-1] >= 0) & (TXT[1:] >= 0), TXT[:-1] * NV + TXT[1:], -1)
    ORDER = np.argsort(c, kind='stable'); CODES = c[ORDER]

def pair(a, b):
    k = a * NV + b
    return np.searchsorted(CODES, k), np.searchsorted(CODES, k, side='right')

def match(toks, common=400):
    """Best places in the library for one papyrus. Score is in bits, above what a library this size gives by luck."""
    t = [V.get(x[0], -1) if x[0] else -1 for x in toks]; keep = [x[2] for x in toks]
    J, I, B, info = [], [], [], {}
    for i in range(len(t) - 1):
        if t[i] < 0 or t[i+1] < 0: continue
        a, b = pair(t[i], t[i+1]); n = b - a
        info[i] = (math.log2(N / max(n, .5)), math.log2(max(UNI[t[i]], 1) / max(n, .5)))
        if 0 < n <= common:
            p = ORDER[a:b]; J.append(p); I.append(np.full(n, i)); B.append(np.full(n, info[i][0]))
    if not J: return []
    J, I, B = map(np.concatenate, (J, I, B)); o = np.argsort(J); J, I, B = J[o], I[o], B[o]
    span = 2 * len(t) + 40; end = np.searchsorted(J, J + span, side='right'); cs = np.concatenate([[0], np.cumsum(B)])
    rough = cs[end] - cs[:-1]
    out, used = [], []
    for s in np.argsort(-rough)[:60]:
        if any(abs(J[s] - u) < span // 2 for u in used): continue
        used.append(J[s])
        # exact runs in this window, then the best in-order chain of them
        runs = set(); stop = START[np.searchsorted(START, J[s], side='right')]  # stay inside one work
        for h in range(s, min(end[s], s + 400)):
            i, j = int(I[h]), int(J[h])
            if j >= stop: break
            while i > 0 and j > 0 and t[i-1] >= 0 and t[i-1] == TXT[j-1]: i -= 1; j -= 1
            a, b = i, j
            while i < len(t) and j < N and t[i] >= 0 and t[i] == TXT[j]: i += 1; j += 1
            runs.add((a, b, i - a))
        runs = sorted(runs); best = []
        for k, (a, b, l) in enumerate(runs):
            g = info[a][0] * min(keep[a], keep[a+1]) + sum(info[x][1] * keep[x+1] for x in range(a + 1, a + l - 1))
            pick = (g, [k])
            for q in range(k):
                qa, qb, ql = runs[q]
                if a >= qa + ql and b >= qb + ql and (b - qb) <= 3 * (a - qa) + 25:
                    v = best[q][0] + g - math.log2(span)
                    if v > pick[0]: pick = (v, best[q][1] + [k])
            best.append(pick)
        if best:
            v, ch = max(best); ch = [runs[k] for k in ch]
            w = int(np.searchsorted(START, ch[0][1], side='right') - 1)
            out.append((round(v - math.log2(N) - math.log2(len(t)), 1), w, ch))
    out.sort(key=lambda x: -x[0]); return out[:12]

T = '{http://www.tei-c.org/ns/1.0}'
def label(path):
    """Ancient author and work named by the catalogue, if any."""
    get = lambda e: None if e is None else [' '.join(''.join(e.itertext()).split()), e.get('ref') or '']
    return [[b.get('subtype'), get(b.find(T + 'author')), get(b.find(T + 'title'))]
            for b in ET.parse(path).getroot().iter(T + 'bibl') if b.get('subtype') in ('ancient', 'ancientQuote')]

def authors(lab):
    out = set()
    for _, a, t in lab:
        for x in (a, t):
            if x: out |= set(re.findall(r'tlg\d{4}', x[1]))
        if a and a[0].startswith('Testamentum'): out |= {'bible', 'tlg0527', 'tlg0031'}
    return out

def accuracy(rows):
    """How often the best match names the author the catalogue gives, by score."""
    have = {w['id'].split('.')[0] for w in L['works']} | {'bible'}; group = lambda h: 'bible' if ':' in h['id'] else h['id'].split('.')[0]
    test = [r for r in rows if authors(r['label']) & have]; out = []
    for lo, hi in ((80, 1e9), (50, 80), (35, 50), (20, 35), (10, 20), (-5, 10)):
        g = [r for r in test if r['hits'] and lo <= r['hits'][0]['score'] < hi]
        out.append(dict(least=lo, papyri=len(g), right=sum(group(r['hits'][0]) in authors(r['label']) for r in g),
                        unlabelled=sum(1 for r in rows if not r['label'] and r['hits'] and lo <= r['hits'][0]['score'] < hi)))
    return dict(tested=len(test), bands=out)

def job(d): return d['tm'], d['hybrid'], match(d['toks'])

def places(hit):
    s, w, ch = hit; W = L['works'][w]; a = ch[0][1] - START[w]; z = ch[-1][1] + ch[-1][2] - 1 - START[w]
    loc = lambda p: W['locs'][W['locn'][p]]
    return dict(score=s, id=W['id'], author=W['author'], title=W['title'], at=loc(a) + ('' if loc(a) == loc(z) else '–' + loc(z)),
                words=sum(r[2] for r in ch), longest=max(r[2] for r in ch), runs=[(int(x), int(y - START[w]), int(l)) for x, y, l in ch])

if __name__ == '__main__':
    load(); D = [d for d in pickle.load(open(C / 'tokens.pkl', 'rb')) if d['lit']]
    files = {f.stem: f for f in (C / 'idp/DCLP').rglob('*.xml')}; show = lambda d, r: ' … '.join(' '.join(x[1] for x in d['toks'][a:a+l]) for a, _, l in r['runs'])
    D = [d for d in D if sum(1 for x in d['toks'] if x[0]) >= 6]
    with get_context('fork').Pool(6) as pool: R = pool.map(job, D, 10)  # fork shares the library between workers
    out = []
    for d, (_, _, hits) in zip(D, R):
        h = [places(x) for x in hits if x[0] > -5]
        out.append(dict(tm=d['tm'], ref=d['ref'], title=d['title'], terms=d['terms'], place=d['place'], lo=d['lo'], hi=d['hi'],
                        words=sum(1 for x in d['toks'] if x[0]), label=label(files[d['tm']]) if d['tm'] in files else [], hits=h, text=[show(d, x) for x in h[:3]]))
    acc = accuracy(out)
    json.dump(dict(accuracy=acc, papyri=out), open(C / 'scraps.json', 'w'), ensure_ascii=False)
    print(len(out), 'papyri searched'); print(json.dumps(acc, indent=1))
