import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { byId } from "@/lib/data";
import { caseByLead } from "@/lib/cases";
import { leadById, leads, LEAD_STATUS } from "@/lib/leads";

type Props = { params: Promise<{ id: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => leads.map((l) => ({ id: l.id }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const l = leadById.get((await params).id);
  return { title: l?.title, description: l?.summary };
}
const report = (title: string, ref: string) =>
  `https://github.com/gt300x/nomina-sacra/issues/new?${new URLSearchParams({ title: `Lead: ${ref}`, body: `Lead: ${title}\nReference: ${ref}\n\nWhat do you know about it? A citation helps most.\n` })}`;

const Words = ({ words }: { words: [string, boolean][] }) => (
  <div className="script grc" lang="grc">{words.map(([w, hit], i) => <span key={i}>{hit ? <mark>{w}</mark> : w} </span>)}</div>
);
const List = ({ title, items }: { title: string; items: string[] }) =>
  items.length > 0 && <section><h2>{title}</h2><ul>{items.map((x) => <li key={x}>{x}</li>)}</ul></section>;

export default async function Page({ params }: Props) {
  const l = leadById.get((await params).id);
  if (!l) notFound();
  const s = LEAD_STATUS[l.status];
  return (
    <article className="text">
      <p className="crumb"><Link href="/leads">All leads</Link></p>
      <h1>{l.title}</h1>
      <p className="facts">{l.date}. {l.place}. {l.ref}.</p>
      <p className={`verdict ${l.status}`}><strong>{s.heading}.</strong> {l.reason}</p>
      {caseByLead.has(l.id) && <p><Link href={`/cases/${caseByLead.get(l.id)!.id}`}>Weigh the clues yourself</Link></p>}
      {l.knownFrom && <p className="fine">{l.status === "ask" ? "Partly noted in" : "Already noted in"}: {l.knownFrom}</p>}
      {l.context && <p>{l.context}</p>}

      {l.match && (
        <div className="pair">
          <section><h2>The papyrus</h2><Words words={l.match.papyrus} />
            {l.translation && <div className="english">{l.translation}</div>}
            {l.translation && <p className="fine">AI draft translation, not checked by a specialist. {l.doubts}</p>}</section>
          <section><h2>{l.match.passage}</h2><Words words={l.match.source} />
            <p className="fine">Shared words are in red. Text from {l.match.edition}.</p></section>
        </div>
      )}
      {l.docs.length > 0 && (
        <section className="docs"><h2>The documents</h2>
          {l.docs.map((d) => (
            <div key={d.tm + d.ref}><h3>{d.date}, {d.place}</h3><div className="script grc" lang="grc">{d.text}</div>
              <p className="fine"><a href={`https://www.trismegistos.org/text/${d.tm}`}>{d.ref || `Trismegistos ${d.tm}`}</a></p></div>
          ))}</section>
      )}
      <div className="pair"><List title="For" items={l.for} /><List title="Against" items={l.against} /></div>
      {l.checks.length > 0 && (
        <section className="checks"><h2>Where we looked</h2>
          <ul>{l.checks.map((c, i) => <li key={i}>{c.url ? <a href={c.url}>{c.source}</a> : c.source}: {c.result}</li>)}</ul>
          {l.notOpened.length > 0 && <p>We could not open: {l.notOpened.join("; ")}.</p>}
        </section>
      )}
      <dl>
        {l.match?.score && <div><dt>Match score</dt><dd>{Math.round(l.match.score)} (<Link href="/leads#method">what this means</Link>)</dd></div>}
        {l.match && <div><dt>Restored by editors</dt><dd>{Math.round(l.match.restored * 100)}% of the matching letters</dd></div>}
        {l.tm && byId.has(l.tm) && <div><dt>Full text</dt><dd><Link href={`/texts/${l.tm}`}>Read it here</Link></dd></div>}
        {l.url && <div><dt>Source</dt><dd><a href={l.url}>Full record on papyri.info</a></dd></div>}
        {l.tm && <div><dt>Trismegistos number</dt><dd><a href={`https://www.trismegistos.org/text/${l.tm}`}>{l.tm}</a></dd></div>}
        <div><dt>Know something about this?</dt><dd><a href={report(l.title, l.ref)}>Tell us on GitHub</a></dd></div>
      </dl>
    </article>
  );
}
