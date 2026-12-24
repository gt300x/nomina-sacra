#!/usr/bin/env python3
"""Same person in several documents: rare name + father + a third clue (alias or grandfather), within 40 years."""
import sys, re, json, pickle, unicodedata
from pathlib import Path
from collections import defaultdict, Counter
sys.path.insert(0, str(Path(__file__).resolve().parent / 'lib'))
from epidoc import merge
P = Path(__file__).resolve().parent.parent
D = pickle.load(open(P / '.corpus/tokens.pkl', 'rb'))
OFFICE = re.compile('^(Αὐρήλι|Φλάουι|Φλαύι|Φλάυι|Καῖσαρ|Καίσαρ|Σεβαστ|Αὐτοκρ|Κλαύδι|Τιβέρι|Τραιαν|Ἀδριαν|Ἀντων|Οὐεσπασ|Δομιτιαν|Σεουήρ|Νέρων|Τίτ|Οὐαλέρ|Διοκλητ|Μαξιμιαν|Κωνσταντ|Θεο[ῦςὺ])')
def stem(raw):
    w = merge(raw)
    return re.sub(r'(ιοσ|ιU|ιο|ιον|εοσ|οσ|U|ον|ο|ισ|ι|ασ|α|ατοσ|ατι|ιτοσ|ιδοσ|ιν|αν|εσ|ε|σ|τοσ|ντοσ)$', '', w) or w
name = lambda t: t[0] and t[2] >= .5 and len(t[0]) > 2 and t[1].lstrip('(<[')[:1].isupper() and not OFFICE.match(t[1].lstrip('(<['))
ART = {'ο', 'τU', 'το', 'τον', 'ι', 'τισ', 'τι', 'τιν'}
keys = defaultdict(dict)
for n, d in enumerate(D):
    if d['lit'] or d['lo'] is None or d['hi'] is None or d['hi'] > 800 or d['hi'] - d['lo'] > 100: continue
    t = d['toks']
    for i in range(len(t) - 3):
        if not name(t[i]): continue
        # X (also called) Y, son of Z
        if t[i+1][0] in ART and t[i+2][0] == 'κε' and name(t[i+3]) and i + 4 < len(t):
            j = i + 4 + (t[i+4][0] == 'τU')
            if j < len(t) and name(t[j]): keys[('alias', stem(t[i][1]), stem(t[i+3][1]), stem(t[j][1]))].setdefault(n, i)
        # X, son of Y, son of Z
        elif name(t[i+1]) and t[i+2][0] == 'τU' and name(t[i+3]):
            keys[('grandfather', stem(t[i][1]), stem(t[i+1][1]), stem(t[i+3][1]))].setdefault(n, i)
out = []
for k, docs in keys.items():
    if any(len(x) < 3 for x in k[1:]) or len({D[n]['tm'] for n in docs}) < 2: continue
    ds = sorted(docs, key=lambda n: (D[n]['lo'] + D[n]['hi']) / 2)
    mid = [(D[n]['lo'] + D[n]['hi']) / 2 for n in ds]
    if mid[-1] - mid[0] > 40: continue
    arch = [t for n in ds for t in D[n]['terms'] if 'archiv' in t.lower()]
    show = lambda n: ' '.join(x[1] for x in D[n]['toks'][max(0, docs[n]-3):docs[n]+8]).replace('\x03', '[…]').replace('\x04', '.')
    out.append(dict(clue=k[0], key=list(k[1:]), series=len({D[n]['hybrid'].rsplit(';', 1)[0] for n in ds}), places=sorted({D[n]['place'] for n in ds}), archive=bool(arch),
                    docs=[dict(tm=D[n]['tm'], ref=D[n]['ref'], lo=D[n]['lo'], hi=D[n]['hi'], place=D[n]['place'], title=D[n]['title'], context=show(n)) for n in ds]))
out.sort(key=lambda g: (g['clue'] != 'alias', -g['series'], -len(g['docs'])))
json.dump(out, open(P / '.corpus/people.json', 'w'), ensure_ascii=False)
cross = [g for g in out if g['series'] > 1]
print('groups', len(out), Counter(g['clue'] for g in out), 'across different publications', len(cross), Counter(g['clue'] for g in cross))
PAP = {'23269','18281','20005','23272','18282','18047','79066','23274'}
print('Papias group recovered:', max(len(PAP & {d['tm'] for d in g['docs']}) for g in out), 'of 8')
