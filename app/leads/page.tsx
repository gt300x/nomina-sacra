import type { Metadata } from "next";
import Link from "next/link";
import { data, leads, LEAD_STATUS, ORDER } from "@/lib/leads";

export const metadata: Metadata = { title: "Leads" };

export default function Page() {
  const top = data.control["60"], low = data.control["45"], r = data.recall, w = data.control.words;
  return (
    <>
      <p className="crumb"><Link href="/cases">Cases</Link></p>
      <h1>All leads</h1>
      <p className="intro">A lead is something our search turned up that might be new. None of these is a discovery until a specialist confirms it, and most will turn out to be known or nothing.</p>
      {ORDER.map((s) => {
        const list = leads.filter((l) => l.status === s);
        return list.length > 0 && (
          <section className="leadgroup" key={s} id={s}>
            <h2>{LEAD_STATUS[s].heading} <span className="n">{list.length}</span></h2>
            <p className="intro">{LEAD_STATUS[s].note}</p>
            <ul className="rows leads">
              {list.map((l) => (
                <li key={l.id}><Link href={`/leads/${l.id}`} prefetch={false}>
                  <span className="when">{l.date}</span>
                  <span className="what"><strong>{l.title}</strong><small>{l.summary}</small></span>
                </Link></li>
              ))}
            </ul>
          </section>
        );
      })}
      <section className="prose" id="method">
        <h2>How we look, and how often we’re wrong</h2>
        <p>The first search compares {data.documents.toLocaleString("en")} everyday papyri with the Greek Bible and the earliest church writers, looking for runs of shared words. Rare words score higher, and letters an editor restored don’t count.</p>
        <p>Given {r.known} papyri already catalogued as Bible texts, it recognised {r.recovered}, or {r.preservedOnly} using only the letters that survive. Those are copied pages. It will miss many short or loosely worded quotations.</p>
        <p>It is also easily fooled by stock phrases. To see how easily, we ran it where real quotations of the New Testament are unlikely or impossible:</p>
        <div className="scroll" tabIndex={0} role="region" aria-label="Test results, scrolls sideways"><table><thead><tr><th scope="col">Search</th><th scope="col">Words searched</th><th scope="col">Score 45+</th><th scope="col">Score 60+</th></tr></thead><tbody>
          <tr><th scope="row">Papyri of the Christian centuries</th><td>{m(w.late)}</td><td>{low.found}</td><td>{top.found}</td></tr>
          <tr><th scope="row">Papyri from before Christ</th><td>{m(w.bc)}</td><td>{low.bc}</td><td>{top.bc}</td></tr>
          <tr><th scope="row">Papyri from 1 to 249 CE</th><td>{m(w.early)}</td><td>{low.early}</td><td>{top.early}</td></tr>
          <tr><th scope="row">Christian centuries against Josephus instead</th><td>{m(w.late)}</td><td>{low.josephus}</td><td>{top.josephus}</td></tr>
        </tbody></table></div>
        <p>These are rough checks on small numbers. They show that a score alone proves nothing, so every lead here was read and judged on its wording. A match shows shared words. It does not prove the writer had read that book.</p>
        <p>The second search looks for one person in several papyri, by name, father’s name and a third clue. AI reviewers graded {data.people.pairs} random pairs, and {data.people.held} held up. We had set 80 in 100 as the bar for publishing the full list{data.people.passed ? ", and it passed." : ", so we are not publishing it."}</p>
        <p>The reviewers are AI models playing the parts of papyrologist, linguist, historian, librarian and skeptic. They make mistakes too.</p>
      </section>
    </>
  );
}

const m = (n: number) => `${(n / 1e6).toFixed(1)} million`;
