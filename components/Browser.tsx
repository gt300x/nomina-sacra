"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import type { Row } from "@/lib/data";
import { CATEGORY_LABELS, STATUS_LABELS } from "@/lib/labels";

const norm = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export function Browser({ rows, cases }: { rows: Row[]; cases: { id: string; question: string; object: string }[] }) {
  const params = useSearchParams();
  const [q, setQ] = useState(params.get("q") ?? "");
  const [cat, setCat] = useState(params.get("kind") ?? "");
  const [show, setShow] = useState(params.get("show") ?? "");
  const [limit, setLimit] = useState(60);
  const found = useMemo(() => {
    const words = norm(q).split(/\s+/).filter(Boolean);
    return rows.filter((r) => (!cat || r.cat === cat) && (!show || r.status === show) &&
      words.every((w) => norm(`${r.title} ${r.ref} ${r.place} ${r.id} ${r.date}`).includes(w)));
  }, [rows, q, cat, show]);
  const hits = useMemo(() => {
    const words = norm(q).split(/\s+/).filter(Boolean);
    return words.length ? cases.filter((c) => words.every((w) => norm(`${c.question} ${c.object}`).includes(w))) : [];
  }, [cases, q]);
  return (
    <>
      <div className="filters">
        <label>Search<input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Place, title or reference" /></label>
        <label>Kind<select value={cat} onChange={(e) => setCat(e.target.value)}>
          <option value="">All kinds</option>
          {Object.entries(CATEGORY_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
        <label>Translation<select value={show} onChange={(e) => setShow(e.target.value)}>
          <option value="">Any</option>
          {Object.entries(STATUS_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
      </div>
      {hits.length > 0 && <div className="hits"><h2>Cases</h2><ul>{hits.map((c) => <li key={c.id}><Link href={`/cases/${c.id}`}>{c.question}</Link> <small>{c.object}</small></li>)}</ul></div>}
      <p className="count" aria-live="polite">{found.length} {found.length === 1 ? "text" : "texts"}, oldest first</p>
      {found.length === 0 && <p>Nothing matches. Try a shorter search or clear a filter.</p>}
      <ul className="rows">
        {found.slice(0, limit).map((r) => (
          <li key={r.id}><Link href={`/texts/${r.id}`} prefetch={false}>
            <span className="when">{r.date}</span>
            <span className="what"><strong>{r.title}</strong><small>{r.ref}</small></span>
            <span className={`status ${r.status}`}>{STATUS_LABELS[r.status]}</span>
          </Link></li>
        ))}
      </ul>
      {found.length > limit && <button onClick={() => setLimit(limit + 100)}>Show more</button>}
    </>
  );
}
