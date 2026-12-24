#!/usr/bin/env python3
"""Tokenise the papyri and the reference texts once, into .corpus/tokens.pkl and .corpus/refs.pkl."""
import sys, re, json, pickle
from pathlib import Path
from multiprocessing import Pool
import xml.etree.ElementTree as ET
sys.path.insert(0, str(Path(__file__).resolve().parent / 'lib'))
from epidoc import T, ids, meta, tokens, merge, hgv_file, render

C = Path(__file__).resolve().parent.parent / '.corpus'
IDP = C / 'idp'

def doc(path):
    root = ET.parse(path).getroot()
    ed = [d for d in root.iter(T + 'div') if d.get('type') == 'edition']
    toks = [t for d in ed for t in tokens(d) + [(None, '', 0)]]
    if sum(t[0] is not None for t in toks) < 4: return None
    i, lit = ids(root), '/DCLP/' in path
    m = {}
    if lit: m = meta(root)
    else:
        for v in i['HGV']:
            p = hgv_file(IDP, v)
            if p and p.exists(): m = meta(ET.parse(p).getroot()); break
    refs = [' '.join(''.join(t.itertext()).split()) for t in root.findall(f'.//{T}body/{T}head/{T}ref/{T}title')]
    works = [t.get('ref', '') for t in root.iter(T + 'title') if 'tlg' in (t.get('ref') or '')] if lit else []
    return dict(tm=(i['TM'] or [''])[0], hgv=i['HGV'], lit=lit, hybrid=(i['ddb-hybrid'] or i['dclp-hybrid'] or [''])[0],
                ref=refs[0] if refs else '', title=m.get('title', ''), terms=m.get('terms', []), place=m.get('place', ''),
                lo=m.get('lo'), hi=m.get('hi'), works=works, toks=toks)

def words(s): return [(merge(w), w) for w in s.split() if merge(w)]

def tei(path, label):
    out = []
    def walk(e, loc):
        t = e.tag.replace(T, '') if isinstance(e.tag, str) else ''
        if t in ('note', 'head', 'bibl', 'speaker'): return
        if t == 'div' and e.get('type') == 'textpart': loc = loc + [e.get('n', '')]
        def put(s): out.extend((*w, f"{label} {'.'.join(loc)}".strip()) for w in words(s or ''))
        put(e.text)
        for c in e: walk(c, loc); put(c.tail)
    walk(ET.parse(path).getroot().find(f'.//{T}body'), [])
    return out

def refs():
    R = []  # (collection, work, [(merged, raw, location)])
    for f in sorted((C / 'sblgnt/data/sblgnt/text').glob('*.txt')):
        w = []
        for l in f.read_text(encoding='utf8').splitlines()[1:]:
            if '\t' in l: loc, s = l.split('\t', 1); w += [(*x, loc) for x in words(s)]
        R.append(('New Testament', f.stem, w))
    for f in sorted((C / 'swete/data').glob('*.txt')):
        book, w = f.stem.split('.', 1)[1].replace('_', ' '), []
        for l in f.read_text(encoding='utf8').splitlines():
            loc, _, s = l.partition(' ')
            p = loc.split('.')
            w += [(*x, f"{book} {':'.join(p[-2:])}") for x in words(s)]
        R.append(('Septuagint', book, w))
    for f in sorted((C / 'fathers/texts').glob('*.txt')):
        name, w = f.stem.split('-', 1)[1].replace('_', ' ').replace('-', ', ').title(), []
        for l in f.read_text(encoding='utf8').splitlines():
            loc, _, s = l.partition(' '); w += [(*x, f'{name} {loc}') for x in words(s)]
        R.append(('Apostolic Fathers', name, w))
    names = dict(tlg0018='Philo', tlg0317='Acts of John', tlg0645='Justin', tlg1463='1 Enoch', tlg2018='Eusebius',
                 tlg2038='Acts of Thomas', tlg2042='Origen', tlg2948='Acts of Philip', tlg2949='Acts of Barnabas', tlg0526='Josephus')
    best = {}
    for f in [*(C / 'first1k/data').rglob('*grc*.xml'), *(C / 'josephus/data').rglob('*grc*.xml')]:
        best['.'.join(f.name.split('.')[:2])] = max(best.get('.'.join(f.name.split('.')[:2]), f), f)
    for k, f in sorted(best.items()):
        g = k.split('.')[0]
        t = re.search(r'<title[^>]*>([^<]+)', f.read_text(encoding='utf8')[:6000])
        label = names[g] if g in ('tlg0317', 'tlg1463', 'tlg2038', 'tlg2948', 'tlg2949') else f"{names[g]}, {' '.join(t.group(1).split()) if t else k}"
        R.append(('Josephus' if g == 'tlg0526' else 'Early Christian and Jewish', label, tei(f, label)))
    return R

if __name__ == '__main__':
    fs = [str(p) for d in ('DDbDP', 'DCLP') for p in (IDP / d).rglob('*.xml')]
    with Pool() as pool: D = [d for d in pool.imap_unordered(doc, fs, 200) if d]
    D.sort(key=lambda d: (d['tm'], d['hybrid']))
    R = refs()
    pickle.dump(D, open(C / 'tokens.pkl', 'wb'), 5); pickle.dump(R, open(C / 'refs.pkl', 'wb'), 5)
    print('papyri', len(D), 'words', sum(len(d['toks']) for d in D))
    agg = {}
    for c, w, t in R: agg.setdefault(c, [0, 0]); agg[c][0] += 1; agg[c][1] += len(t)
    print(agg)
