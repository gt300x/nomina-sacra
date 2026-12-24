#!/usr/bin/env python3
"""Find passages of known works in the papyri. Prints control tests; writes .corpus/matches.json."""
import sys, re, json, math, pickle
from pathlib import Path
from collections import Counter, defaultdict

P = Path(__file__).resolve().parent.parent
D = pickle.load(open(P / '.corpus/tokens.pkl', 'rb')); R = pickle.load(open(P / '.corpus/refs.pkl', 'rb'))
FLAG = re.compile(r'\bbib(el|le|lical|lisch)|gospel|evangel|psalm|testament,|new testament|old testament|\bnt\b|\bat\b.*zitat|zitat|quotation|citation|vaterunser|lord.s prayer|septuag|johannes evang|paulus apost|isaia|matth', re.I)
A, B = 60, 45

def run(docs, refs, max_df=10):
    """Return best aligned chain per (doc, work)."""
    freq, n = Counter(), 0
    for d in D:
        for t in d['toks']:
            if t[0]: freq[t[0]] += 1; n += 1
    for _, _, w in R:
        for t in w: freq[t[0]] += 1; n += 1
    bits = lambda w: math.log2(n / freq[w])
    df = Counter()
    for d in D:
        t = d['toks']
        df.update({(t[i][0], t[i+1][0], t[i+2][0]) for i in range(len(t) - 2) if t[i][0] and t[i+1][0] and t[i+2][0]})
    idx = defaultdict(list)
    for r, (_, _, w) in enumerate(refs):
        for i in range(len(w) - 2):
            k = (w[i][0], w[i+1][0], w[i+2][0])
            if 0 < df[k]: idx[k].append((r, i))
    out = []
    for d in docs:
        t, runs = d['toks'], defaultdict(set)
        for i in range(len(t) - 2):
            if not (t[i][0] and t[i+1][0] and t[i+2][0]): continue
            k = (t[i][0], t[i+1][0], t[i+2][0])
            hit = idx.get(k)
            if hit and df[k] <= max_df and len(hit) <= 40:
                for r, j in hit: runs[r].add((i, j))
        best = None
        for r, seeds in runs.items():
            w, segs, seen = refs[r][2], [], set()
            for i, j in sorted(seeds):
                if (i, j) in seen: continue
                a, b = i, j
                while a > 0 and b > 0 and t[a-1][0] and t[a-1][0] == w[b-1][0]: a -= 1; b -= 1
                x, y = i, j
                while x < len(t) and y < len(w) and t[x][0] and t[x][0] == w[y][0]: seen.add((x, y)); x += 1; y += 1
                segs.append((a, b, x - a))
            segs = sorted(set(segs))
            for s in range(len(segs)):
                ch = [segs[s]]
                for g in segs[s+1:]:
                    la, lb, ln = ch[-1]
                    if g[0] >= la + ln and g[1] >= lb + ln and g[0] - la - ln <= 25 and abs((g[0] - g[1]) - (la - lb)) <= 8: ch.append(g)
                longest, total = max(g[2] for g in ch), sum(g[2] for g in ch)
                if longest < 5 and not (longest == 4 and total >= 8): continue
                pos = [x for a, _, l in ch for x in range(a, a + l)]
                full = sum(bits(t[x][0]) for x in pos)
                kept = sum(bits(t[x][0]) * t[x][2] for x in pos)  # half-restored words count half
                if best is None or (kept, full) > best[:2]: best = (kept, full, r, ch, pos)
        if best: out.append((d, best))
    return out

def summary(d, b, refs):
    kept, full, r, ch, pos = b
    col, work, w = refs[r]
    lo, hi = min(pos), max(pos); s = set(pos)
    show = lambda x: d['toks'][x][1].replace('\x03', '[…]').replace('\x04', '.')
    ctx = range(max(0, lo - 8), min(len(d['toks']), hi + 9))
    a, z = ch[0][1], ch[-1][1] + ch[-1][2]
    mine = {y for _, y0, l in ch for y in range(y0, y0 + l)}
    return dict(tm=d['tm'], hgv=d['hgv'], ref=d['ref'], hybrid=d['hybrid'], kind='literary' if d['lit'] else 'documentary',
                title=d['title'], terms=d['terms'], place=d['place'], lo=d['lo'], hi=d['hi'],
                score=round(kept, 1), full=round(full, 1), restored=round(1 - sum(d['toks'][x][2] for x in pos) / len(pos), 2),
                words=len(pos), collection=col, work=work, passage=w[a][2] + ('' if w[a][2] == w[z-1][2] else ' to ' + w[z-1][2]),
                papyrus=[[show(x), x in s] for x in ctx], source=[[w[y][1], y in mine] for y in range(max(0, a - 3), min(len(w), z + 3))],
                flagged=bool(FLAG.search(' '.join([d['title'], *d['terms']]))))

# Maccabees, Esdras and Esther are written in the official Greek of the papyri themselves, so they match by genre.
OFFICIAL = re.compile('Machab|Esdras|Esther')
VAGUE = re.compile(r'^(TM \d+|keiner?|[A-ZΑ-Ω][\w.]*\.? ?.{0,30}\d+.{0,12})?$')
nwords = lambda docs: sum(1 for d in docs for t in d['toks'] if t[0])

if __name__ == '__main__':
    bible = [r for r in R if r[0] in ('New Testament', 'Septuagint')]
    core = [r for r in R if r[0] in ('New Testament', 'Septuagint', 'Apostolic Fathers') and not OFFICIAL.search(r[1])]
    prose = [r for r in R if r[0] == 'Josephus']; early = [r for r in R if r[0] == 'Early Christian and Jewish']
    size = lambda refs: sum(len(r[2]) for r in refs)
    # Everyday documents from the Christian centuries against scripture and the Apostolic Fathers.
    late = [d for d in D if not d['lit'] and d['lo'] and d['hi'] and d['lo'] > 0 and 250 <= d['hi'] <= 800]
    bc = [d for d in D if not d['lit'] and d['hi'] is not None and d['hi'] < 0]
    tagged = [d for d in D if d['lit'] and any(x.lower().strip() == 'bible' for x in d['terms']) and not re.search('apocryph', ' '.join(d['terms']), re.I)]
    known = [d for d in tagged if nwords([d]) >= 20]
    K = run(known, bible, 10**9)
    full, kept = sum(b[1] >= B for _, b in K), sum(b[0] >= B for _, b in K)
    print(f'known Bible papyri with 20+ words: {len(known)}; recovered {full} (counting restored words), {kept} (preserved words only)')
    # Three rough controls: documents too early to quote the New Testament or to be Christian letters, and prose nobody was quoting.
    early_ce = [d for d in D if not d['lit'] and d['lo'] and d['hi'] and d['lo'] > 0 and d['hi'] < 250]
    hits, cb, ce, cp = run(late, core), run(bc, core), run(early_ce, core), run(late, prose)
    n = lambda h, th: sum(b[0] >= th for _, b in h)
    control = {str(th): dict(found=n(hits, th), bc=n(cb, th), early=n(ce, th), josephus=n(cp, th)) for th in (B, A)}
    control['words'] = dict(late=nwords(late), bc=nwords(bc), early=nwords(early_ce), scripture=size(core), josephus=size(prose))
    print(control)
    # Literary scraps against everything; the Bible wins ties because later writers quote it.
    ids_ = {id(d) for d in tagged}
    lit = [d for d in D if d['lit'] and id(d) not in ids_ and not any('classical' in x.lower() for x in d['terms'])]
    first = {id(d): (d, b, core) for d, b in run(lit, core) if b[0] >= B}
    for d, b in run(lit, early):
        if b[0] >= B and (id(d) not in first or b[0] > 1.5 * first[id(d)][1][0]): first[id(d)] = (d, b, early)
    out = [summary(d, b, core) for d, b in hits if b[0] >= B] + [summary(*x) for x in first.values()]
    for m in out: m['tier'] = 'A' if m['score'] >= A else 'B'; m['vague'] = bool(VAGUE.match(m['title']))
    out.sort(key=lambda m: -m['score'])
    json.dump(dict(control=control, recall=dict(known=len(known), recovered=full, preservedOnly=kept), documents=len(late), matches=out),
              open(P / '.corpus/matches.json', 'w'), ensure_ascii=False)
    for kind in ('documentary', 'literary'):
        print('-----', kind)
        for m in out:
            if m['kind'] == kind and (kind == 'documentary' or m['vague']):
                print(m['tm'], m['ref'][:30], m['lo'], m['hi'], m['tier'], m['score'], 'rest', m['restored'], '|', m['passage'][:50], '|', ' '.join(x for x, h in m['papyrus'] if h)[:95], '|', m['title'][:30], '; '.join(m['terms'])[:70], 'FLAG' if m['flagged'] else '')
