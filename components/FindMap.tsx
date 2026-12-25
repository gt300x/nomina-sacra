"use client";
import Link from "next/link";
import { useState } from "react";

type P = [number, number];
const xy = ([lat, lon]: P) => [(lon - 28.3) * 80, (33.2 - lat) * 91];
const pts = (l: P[]) => l.map((p) => xy(p).map(Math.round).join(",")).join(" ");
const COAST: P[] = [[30.9,28.3],[30.95,29.2],[31.2,29.9],[31.45,30.4],[31.55,31.1],[31.5,31.8],[31.27,32.3],[31.05,33.1],[31.15,33.8],[31.5,34.45],[32.05,34.75],[32.8,34.95],[33.2,35.15]];
const NILE: P[] = [[23.5,32.9],[24.09,32.9],[24.98,32.87],[25.29,32.55],[25.7,32.64],[26.16,32.72],[26.05,32.24],[26.56,31.69],[27.18,31.18],[28.1,30.76],[29.07,31.1],[30.04,31.23]];
const RED: P[] = [[29.95,32.55],[28.9,32.65],[27.9,33.55],[27.25,33.82],[26.1,34.28],[24.9,34.95],[23.9,35.48],[23.5,35.5],[23.5,36],[26.8,36],[28,35.2],[29.5,35],[28.6,34.6],[27.73,34.25],[28.3,33.5],[29.2,32.95]];
const SITES: { name: string; at: P; left?: boolean; when: string; head: string; body: string; href: string; link: string }[] = [
  { name: "Edfu", at: [24.98, 32.87], when: "96 CE", head: "Jesus pays his poll tax", body: "His other name was Sambathion and his father was Papias. He has nothing to do with Jesus of Nazareth. It was a common Jewish name.", href: "/texts/23269", link: "Read his receipt" },
  { name: "Thebes", at: [25.72, 32.6], left: true, when: "about 610 CE", head: "A bishop makes his will", body: "He wants it to hold “before every office and authority and power”. Was he thinking of Paul, or of his lawyer?", href: "/cases/will", link: "Take the case" },
  { name: "Oxyrhynchus", at: [28.53, 30.65], when: "301–400 CE", head: "Barys asks a favour", body: "He wants a poor man named Horos let off public service, and his words sound a lot like Paul.", href: "/cases/barys", link: "Take the case" },
  { name: "Fayum", at: [29.31, 30.84], when: "301–400 CE", head: "A son writes to his mother", body: "He is glad she got home safely, and everyone with him says hello.", href: "/cases/mother", link: "Take the case" },
  { name: "Valley of Elah", at: [31.69, 34.96], left: true, when: "70–135 CE", head: "Miriam, daughter of Yeshua", body: "Her burial box says her father was the son of Caiaphas, from a family of priests. A Caiaphas is the high priest in the gospels.", href: "/texts/jeru0300", link: "Read her burial box" },
];

export function FindMap() {
  const [i, setI] = useState(0), s = SITES[i];
  return (
    <div className="findmap">
      <div className="map">
        <svg viewBox="0 0 616 883" aria-hidden="true">
          <polygon points={`0,0 ${pts(COAST)} 616,0`} className="sea" /><polygon points={pts(RED)} className="sea" />
          {[NILE, [[30.04,31.23],[30.7,30.8],[31.42,30.42]] as P[], [[30.04,31.23],[30.8,31.3],[31.45,31.81]] as P[]].map((l, k) => <polyline key={k} points={pts(l)} className="nile" />)}
        </svg>
        {SITES.map((p, k) => { const [x, y] = xy(p.at), l = (100 * x) / 616; return (
          <button type="button" key={p.name} aria-pressed={k === i} onClick={() => setI(k)} className={p.left ? "pin left" : "pin"}
            style={{ top: `calc(${(100 * y) / 883}% - 22px)`, ...(p.left ? { right: `calc(${100 - l}% - 22px)` } : { left: `calc(${l}% - 22px)` }) }}>
            <i /><span>{p.name}</span></button>
        ); })}
      </div>
      <div className="found">
        <h2>Where they were found</h2>
        <p className="intro">Pick a place on the map to meet someone from there.</p>
        <div className="card" aria-live="polite"><p className="kicker">{s.name}, {s.when}</p><h3>{s.head}</h3><p>{s.body}</p><Link href={s.href}>{s.link}</Link></div>
      </div>
    </div>
  );
}
