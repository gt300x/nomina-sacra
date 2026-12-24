#!/usr/bin/env python3
"""Merge search matches with the specialists' reviews (data/reviews) into data/leads.json."""
import json, re, pickle, unicodedata
from pathlib import Path
P = Path(__file__).resolve().parent.parent; V = P / 'data/reviews'
load = lambda f: json.load(open(V / f)) if (V / f).exists() else None
M = json.load(open(P / '.corpus/matches.json')); G = {g['id']: g for g in load('people-groups.json')}
H = load('headlines.json'); by = lambda rows: {r['tm']: r for r in rows or []}
ling, hist, lit = by(load('linguist.json')), by(load('historian.json')), by((load('literature-1.json') or []) + (load('literature-2.json') or []))
pap, skep = load('papyrologist.json'), load('skeptic.json'); sk = by(skep['leads']) if skep else {}
STATUS = {'worth asking a papyrologist': 'ask', 'already known': 'known', 'rejected': 'rejected', 'unchecked': 'unchecked'}
yr = lambda n: f'{-n} BCE' if n < 0 else f'{n} CE'
def when(lo, hi):
    if lo is None and hi is None: return 'Undated'
    lo, hi = lo if lo is not None else hi, hi if hi is not None else lo
    return yr(lo) if lo == hi else f'{lo}–{hi} CE' if lo > 0 else f'{yr(lo)} – {yr(hi)}'
PLACES = {'Oxyrhynchos': 'Oxyrhynchus', 'Oxyrhynchites': 'Oxyrhynchus area', 'Theben': 'Thebes', 'unbekannt': 'Findspot unknown', '': 'Findspot unknown', 'Arsinoites': 'Fayum',
          'Ta Memnoneia': 'Thebes', 'Primis': 'Qasr Ibrim', 'Herakleopolites bzw. Kynopolites': 'Middle Egypt', 'Soknopaiu Neso': 'Soknopaiou Nesos', 'Aueris': 'Fayum'}
def place(s):
    s = re.sub(r'^(Fundort|Found): ?', '', re.split(r'[(,;]', s)[0]).strip()
    return PLACES.get(s, s)
def checks(rows):
    out = []
    for c in rows or []:
        u = c.get('url') or ''
        ok = bool(re.fullmatch(r'https?://[^\s;]+', u)) and 'archive.org/download' not in u
        out.append(dict(source=c['source'], url=u if ok else None, result=re.sub(r'\S*/Users/\S+', 'local copy', c['result'])))
    return out
clean = lambda w: re.sub('[⸀⸂⸃⸁]', '', w)
leads = []
NOW = {m['tm']: m['score'] for m in M['matches']}
for m in load('lead-matches.json'):
    h = H['texts'].get(m['tm'])
    if not h: continue
    l, x, i, s = lit[m['tm']], ling[m['tm']], hist[m['tm']], sk.get(m['tm'])
    ed = 'Swete’s Septuagint, CC BY-SA 4.0' if m['collection'] == 'Septuagint' else 'the SBL Greek New Testament, CC BY 4.0'
    match = dict(passage=h.get('passage') or m['passage'], edition=ed, papyrus=m['papyrus'], source=[[clean(w), k] for w, k in m['source']], score=NOW.get(m['tm']), restored=m['restored'])
    if 'match' in h: match = {**match, **h['match'], 'score': None}
    leads.append(dict(id=m['tm'], kind='scripture', status=h.get('status') or STATUS[l['status']], title=h['title'], summary=h['summary'], reason=h['reason'],
        date=h.get('date') or when(m['lo'], m['hi']), place=place(m['place']), tm=m['tm'], ref=m['ref'],
        url=f"https://papyri.info/{'dclp/' + m['tm'] if m['kind'] == 'literary' else 'hgv/' + m['hgv'][0]}", match=match, docs=[],
        translation=x['translation'], doubts=x['doubts'], context=i['context'].replace('Horus from', 'Horos from'), knownFrom=l['knownFrom'],
        **{'for': h.get('for', []), 'against': h.get('against', []) + ([s['caseAgainst']] if s and s['survives'] != 'yes' and h.get('useSkeptic', True) else [])},
        checks=checks(l['checks'] + h.get('checks', [])), notOpened=[x for x in l.get('notOpened', []) if 'deliberately' not in x and not (m['tm'] == '33599' and x.startswith('P.Oxy. LVI'))]))
for n in pap['nominations']:
    g, h = G[n['group']], H['people'][n['group']]
    leads.append(dict(id=n['group'].lower(), kind='person', status=STATUS[n['status']], title=h['title'], summary=h['summary'], reason=h['reason'],
        date=when(min(d['lo'] for d in g['docs']), max(d['hi'] for d in g['docs'])), place=place(g['places'][0]), tm=None, ref=' and '.join(dict.fromkeys(d['ref'] for d in g['docs'] if d['ref']))[:90], url=None, match=None,
        docs=[dict(tm=d['tm'], ref=d['ref'], date=when(d['lo'], d['hi']), place=place(d['place']), text=d['context']) for d in g['docs']],
        translation=None, doubts=None, context=None, knownFrom=None, **{'for': n['for'], 'against': n['against']}, checks=checks(n['checks']), notOpened=[]))
grades = pap['grades'] + (skep['grades'] if skep else [])
held = sum(g['grade'] in ('same', 'probable') for g in grades)
order = H['order']; leads.sort(key=lambda l: (order.index(l['id']) if l['id'] in order else 99, l['kind'] != 'scripture', -(l['match'] or {}).get('score', 0) if l['match'] and l['match']['score'] else 0))
json.dump(dict(control=M['control'], recall=M['recall'], documents=M['documents'],
               people=dict(pairs=len(grades), held=held, passed=held >= .8 * len(grades)), leads=leads), open(P / 'data/leads.json', 'w'), ensure_ascii=False, indent=1)
from collections import Counter
print(len(leads), Counter(l['status'] for l in leads), 'pairs held', held, 'of', len(grades), 'fewest checks', min((len(l['checks']), l['id']) for l in leads))
