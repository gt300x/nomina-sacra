#!/usr/bin/env python3
"""Extract papyri mentioning Jesus / Christ / Christians from the papyri.info corpus.

Usage: python3 -I scripts/extract.py .corpus/idp data/texts.json
"""
import sys, re, json, subprocess, unicodedata
from pathlib import Path
from collections import defaultdict, Counter
from multiprocessing import Pool
import xml.etree.ElementTree as ET

T = '{http://www.tei-c.org/ns/1.0}'
XL = '{http://www.w3.org/XML/1998/namespace}lang'
ROOT = Path(sys.argv[1]).resolve()

def fold(s):
    s = unicodedata.normalize('NFD', s)
    s = ''.join(c for c in s if not unicodedata.combining(c))
    return s.lower().replace('ς', 'σ').replace('ϲ', 'σ')

# Whole-word patterns on folded text. Names such as Christodoros do not match.
CHRIST = re.compile(r'(?<!…)\bχριστ(?:οσ|ου|ω|ον|ε)\b')
JESUS = re.compile(r'(?<!…)\bιησου(?:σ|ν)?\b')
XIAN = re.compile(r'\bχρ(?:ι|η|ει)στιαν(?:οσ|ου|ω|ον|οι|ων|οισ|ουσ|η|ησ|ην|αι|ικ\w*)\b')
FORMULA = re.compile(r'\bεν ονοματι\b')

def render(el, mark):
    """mark=True: Leiden-style display text. mark=False: plain text for searching."""
    out = []
    def kids(e):
        if e.text: out.append(re.sub(r'\s+', ' ', e.text))
        for c in e:
            walk(c)
            if c.tail: out.append(re.sub(r'\s+', ' ', c.tail))
    def wrap(e, a, b):
        if mark: out.append(a)
        kids(e)
        if mark: out.append(b)
    def walk(e):
        t = e.tag.replace(T, '') if isinstance(e.tag, str) else ''
        if t == 'lb':
            nb = e.get('break') == 'no'
            out.append(('\x01' if nb else '\x02'))
        elif t == 'choice':
            pick = e.find(T + 'reg')
            if pick is None: pick = e.find(T + 'corr')
            if pick is None and len(e): pick = e[0]
            if pick is not None: kids(pick)
        elif t == 'app':
            pick = e.find(T + 'lem')
            if pick is None and len(e): pick = e[0]
            if pick is not None: kids(pick)
        elif t == 'subst':
            a = e.find(T + 'add')
            if a is not None: kids(a)
        elif t == 'supplied':
            if e.get('reason') == 'omitted': wrap(e, '<', '>')
            else: wrap(e, '[', ']')
        elif t == 'ex': wrap(e, '(', ')')
        elif t == 'surplus': wrap(e, '{', '}')
        elif t == 'del':
            if mark: wrap(e, '⟦', '⟧')
        elif t == 'gap':
            if mark:
                lost = e.get('reason') == 'lost'
                if e.get('unit') == 'line': out.append(' — — — ')
                else:
                    q = e.get('quantity') or ''
                    n = min(int(q), 12) if q.isdigit() else 3
                    out.append('[' + '.' * n + ']' if lost else '.' * n)
            else: out.append('\x03')
        elif t in ('note', 'figure', 'head', 'desc', 'certainty', 'figDesc'): pass
        elif t in ('div', 'ab', 'lg'):
            out.append('\x02'); kids(e)
        else: kids(e)
    kids(el)
    s = ''.join(out)
    if mark:
        s = re.sub(r' *\x01 *', '-\n', s); s = re.sub(r'\s*\x02\s*', '\n', s)
        s = s.replace('][', '')
        s = re.sub(r'[ \t]+', ' ', s)
        return '\n'.join(l.strip() for l in s.split('\n') if l.strip(' -'))
    s = re.sub(r'\s*\x01\s*', '', s)
    return re.sub(r'[\s\x02]+', ' ', s).replace('\x03', '…').strip()

def ids(root):
    d = defaultdict(list)
    for i in root.iter(T + 'idno'):
        if i.text: d[i.get('type')] += i.text.split()
    return d

def scan(path):
    try: root = ET.parse(path).getroot()
    except ET.ParseError: return ('bad', path)
    ed = [d for d in root.iter(T + 'div') if d.get('type') == 'edition']
    if not ed: return None
    plain = ' '.join(render(d, False) for d in ed)
    if len(plain) < 8: return None
    f = fold(plain)
    c, j, x = CHRIST.findall(f), JESUS.findall(f), XIAN.findall(f)
    if not (c or j or x): return ('text', None)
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

def meta(root):
    g = lambda p: (' '.join(''.join(e.itertext()).split()) if (e := root.find(p)) is not None else '')
    m = dict(title=g(f'.//{T}titleStmt/{T}title'), place=g(f'.//{T}origPlace'),
             terms=[' '.join((t.text or '').split()) for t in root.iter(T + 'term') if t.text],
             material=g(f'.//{T}material'), inv=g(f".//{T}msIdentifier//{T}idno"))
    lo, hi, lab = [], [], []
    for o in root.iter(T + 'origDate'):
        a = o.get('when') or o.get('notBefore'); b = o.get('when') or o.get('notAfter')
        yr = lambda v: int(re.match(r'-?\d+', v).group())
        if a: lo.append(yr(a))
        if b: hi.append(yr(b))
        if (t := ' '.join(''.join(o.itertext()).split())): lab.append(t)
    m.update(lo=min(lo) if lo else None, hi=max(hi) if hi else None, dateLabel='; '.join(lab))
    return m

def scan_tr(path):
    """Return ids + translation languages + English text."""
    try: root = ET.parse(path).getroot()
    except ET.ParseError: return None
    langs, en = set(), ''
    for d in root.iter(T + 'div'):
        if d.get('type') != 'translation': continue
        s = ' '.join(''.join(d.itertext()).split())
        if len(s) < 15: continue
        l = d.get(XL) or 'en'; langs.add(l)
        if l == 'en': en = en or s
    if not langs: return None
    i = ids(root)
    keys = {('hgv', v) for v in i['HGV']} | {('hyb', v) for v in i['ddb-hybrid']} | {('tm', v) for v in i['TM']}
    return keys, langs, en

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
                n = re.match(r'\d+', v)
                p = ROOT / 'HGV_meta_EpiDoc' / f'HGV{(int(n.group()) - 1) // 1000 + 1}' / f'{v}.xml' if n else None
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
