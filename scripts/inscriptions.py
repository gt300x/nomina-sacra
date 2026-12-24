#!/usr/bin/env python3
"""Inscriptions of Israel/Palestine naming Jesus, Christ or Christians. CC BY-NC 4.0: kept in its own file."""
import sys, re, json, subprocess
from pathlib import Path
import xml.etree.ElementTree as ET
sys.path.insert(0, str(Path(__file__).resolve().parent / 'lib'))
from epidoc import T, XL, CHRIST, JESUS, XIAN, fold, render

P = Path(__file__).resolve().parent.parent; SRC = P / '.corpus/iip'
HEB = re.compile(r'(?<!\w)(ישוע|ישו)(?!\w)')
LAT = re.compile(r'\b(christ(us|i|o|um|e)|iesus?|iesum|christian\w*)\b', re.I)
OBJECT = [('ossuary', 'Ossuary'), ('lid', 'Ossuary lid'), ('ostrak', 'Ostrakon'), ('amulet', 'Amulet'), ('mosaic', 'Mosaic'), ('fresco', 'Wall painting'),
          ('graffit', 'Graffito'), ('lintel', 'Lintel'), ('tomb', 'Tombstone'), ('funerary', 'Tombstone'), ('plaster', 'Painted plaster'), ('column', 'Column'),
          ('diptin', 'Painted text'), ('slab', 'Stone slab'), ('stone', 'Stone inscription')]
flat = lambda e: ' '.join(''.join(e.itertext()).split()) if e is not None else ''
out, n = [], 0
for f in sorted((SRC / 'epidoc-files').glob('*.xml')):
    if f.stem == 'aaTestFile': continue
    try: root = ET.parse(f).getroot()
    except ET.ParseError: continue
    div = lambda sub: next((d for d in root.iter(T + 'div') if d.get('type') == 'edition' and d.get('subtype') == sub), None)
    ed = div('transcription')
    if ed is None or not flat(ed): continue
    n += 1
    plain, g = render(ed, False), None
    g = fold(plain)
    kinds = [k for k, hit in (('jesus', JESUS.search(g) or HEB.search(re.sub('[\u0591-\u05c7]', '', plain))), ('christ', CHRIST.search(g)), ('christian', XIAN.search(g)), ('latin', LAT.search(plain))) if hit]
    if not kinds: continue
    tr = next((d for d in root.iter(T + 'div') if d.get('type') == 'translation'), None)
    d = root.find(f'.//{T}origin/{T}date'); yr = lambda k: int(d.get(k)) if d is not None and re.fullmatch(r'-?\d+', d.get(k) or '') else None
    item = root.find(f'.//{T}msItem'); lang = root.find(f'.//{T}textLang')
    place = root.find(f'.//{T}origin/{T}placeName'); s = place.find(T + 'settlement') if place is not None else None
    out.append(dict(id=f.stem, kinds=kinds, title=flat(item), object=next((v for k, v in OBJECT if k in flat(item).lower()), 'Inscription'), religion=(item.get('ana') or '') if item is not None else '', lo=yr('notBefore'), hi=yr('notAfter'),
                    place=' '.join((s.text or '').split()) if s is not None else '', region=flat(place.find(T + 'region')) if place is not None else '',
                    lang=lang.get('mainLang') if lang is not None else '', text=render(ed, True), translation=flat(tr)))
# The database holds some objects twice, once per printed catalogue. Keep the first and name the other.
seen, unique = {}, []
for t in out:
    k = (t['text'], t['place'])
    twin = seen.get(k) if len(t['text'].split()) > 1 else None
    if twin: twin['also'].append(t['id']); continue
    t['also'] = []; seen[k] = t; unique.append(t)
out = unique
out.sort(key=lambda t: (t['lo'] if t['lo'] is not None else 9999, t['id']))
commit = subprocess.run(['git', '-C', str(SRC), 'log', '-1', '--format=%h %cs'], capture_output=True, text=True).stdout.split()
json.dump(dict(commit=commit[0], date=commit[1], searched=n, license='CC BY-NC 4.0', texts=out), open(P / 'data/inscriptions.json', 'w'), ensure_ascii=False)
print('searched', n, 'kept', len(out), 'duplicates', [(t['id'], t['also']) for t in out if t['also']])
