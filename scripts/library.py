#!/usr/bin/env python3
"""Turn every open Greek work (Perseus, First1KGreek) plus the Bible texts into word numbers: .corpus/library.pkl."""
import sys, re, pickle
from array import array
from functools import lru_cache
from pathlib import Path
from multiprocessing import Pool
import xml.etree.ElementTree as ET
sys.path.insert(0, str(Path(__file__).resolve().parent / 'lib'))
from epidoc import T, merge as slow_merge
merge = lru_cache(400_000)(slow_merge)
C = Path(__file__).resolve().parent.parent / '.corpus'
SKIP = {'note', 'head', 'bibl', 'speaker', 'label', 'teiHeader', 'app', 'rdg', 'figDesc'}

def cts(path, tag):
    try: r = ET.parse(path).getroot()
    except (ET.ParseError, FileNotFoundError): return ''
    for e in r.iter():
        if isinstance(e.tag, str) and e.tag.endswith('}' + tag) and e.text: return ' '.join(e.text.split())
    return ''

def work(path):
    path = Path(path); out, locs = [], []
    try: body = ET.parse(path).getroot().find(f'.//{T}body')
    except ET.ParseError: return None
    if body is None: return None
    def walk(e, loc):
        t = e.tag.replace(T, '') if isinstance(e.tag, str) else ''
        if t in SKIP and t != 'app': return
        if t == 'app':
            for c in e:
                if c.tag == T + 'lem': walk(c, loc)
            return
        if t in ('div', 'l', 'lb', 'milestone') and e.get('n') and e.get('type') != 'edition':
            if t == 'div': loc = loc + [e.get('n')]
            elif t == 'l': loc = loc[:1] + [e.get('n')]
        put(e.text, loc)
        for c in e: walk(c, loc); put(c.tail, loc)
    def put(s, loc):
        for w in (s or '').split():
            m = merge(w)
            if m: out.append(m); locs.append('.'.join(loc))
    walk(body, [])
    g, wk = path.name.split('.')[:2]
    return dict(id=f'{g}.{wk}', author=cts(path.parent.parent / '__cts__.xml', 'groupname') or g,
                title=cts(path.parent / '__cts__.xml', 'title') or wk, file=str(path.relative_to(C)), words=out, locs=locs)

if __name__ == '__main__':
    best = {}
    for root in ('first1kall', 'perseus'):  # Perseus wins when both have a work
        mine = {}
        for f in sorted((C / root / 'data').rglob('*grc*.xml')): mine['.'.join(f.name.split('.')[:2])] = f
        best.update(mine)
    with Pool() as pool: W = [w for w in pool.imap_unordered(work, map(str, best.values()), 8) if w and len(w['words']) > 20]
    R = pickle.load(open(C / 'refs.pkl', 'rb'))
    for col, name, ws in R:
        if col in ('New Testament', 'Septuagint', 'Apostolic Fathers'):
            W.append(dict(id=f'{col}: {name}', author=col, title=name, file='', words=[w[0] for w in ws], locs=[w[2] for w in ws]))
    W.sort(key=lambda w: w['id'])
    vocab = {}
    for w in W:
        w['ids'] = array('i', (vocab.setdefault(x, len(vocab)) for x in w.pop('words')))
        seen = {}; w['locn'] = array('i', (seen.setdefault(x, len(seen)) for x in w.pop('locs'))); w['locs'] = list(seen)
    pickle.dump(dict(vocab=vocab, works=W), open(C / 'library.pkl', 'wb'), protocol=5)
    print(len(W), 'works', sum(len(w['ids']) for w in W), 'words', len(vocab), 'forms')
