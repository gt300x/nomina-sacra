import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Game } from "@/components/Game";
import { books, caseById, cases } from "@/lib/cases";
import { leadById } from "@/lib/leads";

type Props = { params: Promise<{ id: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => cases.map((c) => ({ id: c.id }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = caseById.get((await params).id);
  return { title: c?.question, description: c?.object };
}

export default async function Page({ params }: Props) {
  const c = caseById.get((await params).id);
  if (!c) notFound();
  const lead = leadById.get(c.lead)!, next = cases[cases.indexOf(c) + 1] ?? null;
  return (
    <article className="case">
      <p className="crumb"><Link href="/cases">Cases</Link></p>
      <h1>{c.question}</h1>
      <div className="bench">
        <div className="object">
          <div className="sheet">
            <p className="kicker">{c.object}</p>
            {c.text && <p className="words">{c.text}</p>}
            {c.table && (
              <table><thead><tr><td /><th scope="col">{c.table.heads[0]}</th><th scope="col">{c.table.heads[1]}</th></tr></thead>
                <tbody>{c.table.rows.map(([k, a, b]) => <tr key={k}><th scope="row">{k}</th><td>{a}</td><td>{b}</td></tr>)}</tbody></table>
            )}
            {lead.match && <details><summary>Show the Greek</summary><p className="words" lang="grc">{lead.match.papyrus.map(([w, hit], i) => <span key={i}>{hit ? <mark>{w}</mark> : w} </span>)}</p><p className="fine">Words shared with the other text are in red.</p></details>}
          </div>
          {c.compare && <div className="card"><p className="kicker">{c.compare.label}</p><p className="words">{c.compare.text}</p></div>}
          <p className="fine">{c.text ? "AI draft translations, not checked by a specialist." : "Details read from the Greek by AI, not checked by a specialist."} {lead.ref}.</p>
        </div>
        <Game key={c.id} c={c} next={next && { id: next.id, question: next.question }} book={books.some((b) => b.case === c.id)} />
      </div>
    </article>
  );
}
