"""Shared EpiDoc helpers: folding, rendering, ids, metadata."""
import re, unicodedata
from collections import defaultdict
import xml.etree.ElementTree as ET

T = '{http://www.tei-c.org/ns/1.0}'
XL = '{http://www.w3.org/XML/1998/namespace}lang'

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

def hgv_file(root, v):
    n = re.match(r'\d+', v)
    return root / 'HGV_meta_EpiDoc' / f'HGV{(int(n.group()) - 1) // 1000 + 1}' / f'{v}.xml' if n else None

# Matching works on tokens that remember what survives on the papyrus.
# \ue000..\ue001 wrap text an editor restored; \x03 is a lost gap, \x04 an unread letter.
def merge(w):
    """Fold spelling that sounded alike in Roman Egypt."""
    w = re.sub(r'[^\w]', '', fold(w))
    w = w.replace('ου', 'U')
    for a, b in (('ει', 'ι'), ('οι', 'ι'), ('αι', 'ε'), ('η', 'ι'), ('υ', 'ι'), ('ω', 'ο')): w = w.replace(a, b)
    return re.sub(r'(.)\1', r'\1', w)

def flagged(el):
    """Plain text with restoration and gap markers."""
    out = []
    def kids(e, r):
        if e.text: put(e.text, r)
        for c in e:
            walk(c, r)
            if c.tail: put(c.tail, r)
    def put(s, r):
        s = re.sub(r'\s+', ' ', s)
        out.append(''.join('\ue000' + c if r and not c.isspace() else c for c in s))
    def walk(e, r):
        t = e.tag.replace(T, '') if isinstance(e.tag, str) else ''
        if t == 'lb': out.append('\x01' if e.get('break') == 'no' else ' ')
        elif t in ('choice', 'app', 'subst'):
            for name in {'choice': ('reg', 'corr'), 'app': ('lem',), 'subst': ('add',)}[t]:
                p = e.find(T + name)
                if p is not None: break
            else: p = e[0] if len(e) and t != 'subst' else None
            if p is not None: kids(p, r)
        elif t == 'supplied': kids(e, True)
        elif t == 'gap':
            q = e.get('quantity') or ''
            if e.get('reason') == 'illegible' and e.get('unit') == 'character' and q.isdigit() and int(q) < 12: out.append('\x04' * int(q))
            else: out.append('\x03')
        elif t in ('note', 'figure', 'head', 'desc', 'certainty', 'figDesc', 'del', 'surplus'): pass
        elif t in ('div', 'ab', 'lg', 'p'): out.append(' '); kids(e, r); out.append(' ')
        else: kids(e, r)
    kids(el, False)
    return re.sub(r'\s*\x01\s*', '', ''.join(out))

def tokens(el):
    """[(merged, raw, preserved share)], with merged=None where the text is broken."""
    toks = []
    for w in flagged(el).split():
        clean = w.replace('\ue000', '')
        letters = sum(c.isalpha() for c in clean)
        if '\x03' in w or '\x04' in w: toks.append((None, clean, 0)); continue
        if not letters: continue
        lost = len(re.findall('\ue000\\w', w))
        toks.append((merge(clean), clean, 1 - lost / letters))
    return toks
