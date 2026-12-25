#!/usr/bin/env python3
"""Extract papyri mentioning Jesus / Christ / Christians from the papyri.info corpus.

Usage: python3 -I scripts/extract.py .corpus/idp data/texts.json
"""
import sys, json, subprocess
from pathlib import Path
from collections import defaultdict, Counter
from multiprocessing import Pool
import xml.etree.ElementTree as ET

sys.path.insert(0, str(Path(__file__).resolve().parent / 'lib'))
from epidoc import T, XL, CHRIST, JESUS, XIAN, FORMULA, fold, render, ids, meta, scan_tr, hgv_file

ROOT = Path(sys.argv[1]).resolve()
# Nativity hymns that call Jesus only "Emmanuel" or "the Lord", so the name search misses them.
EXTRA = {'61459', '64670'}

def scan(path):
    try: root = ET.parse(path).getroot()
    except ET.ParseError: return ('bad', path)
    ed = [d for d in root.iter(T + 'div') if d.get('type') == 'edition']
    if not ed: return None
    plain = ' '.join(render(d, False) for d in ed)
    if len(plain) < 8: return None
    f = fold(plain)
    c, j, x = CHRIST.findall(f), JESUS.findall(f), XIAN.findall(f)
    if not (c or j or x) and not ('/DCLP/' in path and Path(path).stem in EXTRA): return ('text', None)
    i = ids(root)
    kind = 'literary' if '/DCLP/' in path else 'documentary'
    langs = sorted({d.get(XL) for d in ed if d.get(XL)})
    rec = dict(kind=kind, tm=(i['TM'] or [''])[0], hgv=i['HGV'],
               hybrid=(i['ddb-hybrid'] or i['dclp-hybrid'] or [''])[0],
               langs=langs, christ=len(c), jesus=len(j), christian=len(x),
               formula=bool(FORMULA.search(f)), plain=plain,
               text='\n'.join(render(d, True) for d in ed),
               refs=[' '.join(''.join(t.itertext()).split()) for t in root.findall(f'.//{T}body/{T}head/{T}ref/{T}title')],
               inlineTr=any(d.get('type') == 'translation' and ''.join(d.itertext()).strip() for d in root.iter(T + 'div')))
    if kind == 'literary': rec.update(meta(root))
    return ('hit', rec)

if __name__ == '__main__':
    files = [str(p) for d in ('DDbDP', 'DCLP') for p in (ROOT / d).rglob('*.xml')]
    trf = [str(p) for d in ('Translations', 'APIS') for p in (ROOT / d).rglob('*.xml')]
    with Pool() as pool:
        res = [r for r in pool.imap_unordered(scan, files, 200) if r]
        trs = [r for r in pool.imap_unordered(scan_tr, trf, 200) if r]
    hits = [r[1] for r in res if r[0] == 'hit']
    bad = [r[1] for r in res if r[0] == 'bad']
    tr = defaultdict(lambda: [set(), ''])
    for keys, langs, en in trs:
        for k in keys: tr[k][0] |= langs; tr[k][1] = tr[k][1] or en
    for h in hits:
        if h['kind'] == 'documentary':
            m = None
            for v in h['hgv']:
                p = hgv_file(ROOT, v)
                if p and p.exists(): m = meta(ET.parse(p).getroot()); break
            h.update(m or dict(title='', place='', terms=[], material='', inv='', lo=None, hi=None, dateLabel=''))
        L, en = set(), ''
        for k in [('hgv', v) for v in h['hgv']] + [('hyb', h['hybrid']), ('tm', h['tm'])]:
            if k[1] and k in tr: L |= tr[k][0]; en = en or tr[k][1]
        h['trLangs'] = sorted(L); h['en'] = en
    hits.sort(key=lambda h: (h['lo'] if h['lo'] is not None else 9999, h['tm']))
    n = sum(1 for r in res if r[0] in ('hit', 'text'))
    out = Path(sys.argv[2])
    old = {t['tm'] for t in json.loads(out.read_text())['texts']} if out.exists() else set()
    print('new since last run:', sorted({h['tm'] for h in hits} - old))
    head = subprocess.run(['git', '-C', str(ROOT), 'log', '-1', '--format=%h %cs'], capture_output=True, text=True).stdout.split()
    out.write_text(json.dumps(dict(commit=head[0], corpusDate=head[1], scanned=len(files), withText=n, texts=hits), ensure_ascii=False))
    print('files', len(files), 'with text', n, 'unparseable', len(bad), 'hits', len(hits))
    for kind in ('documentary', 'literary'):
        S = [h for h in hits if h['kind'] == kind]
        U = [h for h in S if not h['trLangs'] and not h['inlineTr']]
        print(kind, len(S), 'no translation', len(U), 'no translation & not formula', sum(not h['formula'] for h in U),
              'pre-400', sum((h['lo'] or 9999) < 400 for h in U))
    print('meta missing', sum(h['lo'] is None for h in hits))
