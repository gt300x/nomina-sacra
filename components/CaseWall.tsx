"use client";
import Link from "next/link";
import { useCasebook } from "@/lib/casebook";

export type Tile = { id: string; question: string; object: string; answer: "yes" | "no" | null; names: { yes: string; no: string } };
export function CaseWall({ tiles }: { tiles: Tile[] }) {
  const book = useCasebook();
  return (
    <ul className="wall">
      {tiles.map((t) => { const v = book[t.id]; return (
        <li key={t.id}><Link href={`/cases/${t.id}`} className={t.answer ? "practice" : "unsolved"}>
          <strong>{t.question}</strong>
          <span>{t.object}{v && <em>You said: {v === "unsure" ? "Can’t tell" : t.names[v]}{t.answer && v !== "unsure" && (v === t.answer ? " ✓" : " ✗")}</em>}</span>
        </Link></li>
      ); })}
    </ul>
  );
}
export function Progress({ ids }: { ids: string[] }) {
  const book = useCasebook(), n = ids.filter((i) => book[i]).length;
  return n > 0 ? <p className="progress"><strong>{n} of {ids.length}</strong> cases in your case book. It’s kept in this browser.</p> : null;
}
