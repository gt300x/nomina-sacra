import Link from "next/link";
import { Timeline } from "@/components/Timeline";
import { Transcription } from "@/components/Transcription";
import { byId, rows, stats } from "@/lib/data";
import { leadById } from "@/lib/leads";
import log from "@/data/log.json";

const RECEIPTS: [string, string, string][] = [
  ["23269", "96", "Poll tax"], ["18281", "98", "Dike, bath, guard"], ["20005", "99", "Poll tax"], ["23272", "101", "Dike, bath"],
  ["18282", "103", "Jewish tax"], ["18047", "104", "Poll tax"], ["79066", "108", "Poll tax"], ["23274", "110", "Jewish tax"],
];
const FEATURED = ["jeru0300", "20466", "97079", "16434", "32659", "32410"];

export default function Home() {
  const hero = byId.get("23269")!;
  return (
    <>
      <Link href="/christmas" className="banner"><strong>Christmas on papyrus</strong> <span>Read a hymn someone wrote on a broken pot about 1,400 years ago</span></Link>
      <section className="hero">
        <div>
          <h1>In February of 96, a man called Jesus paid his poll tax.</h1>
          <p className="lede">He lived in Edfu, in southern Egypt, and he is not Jesus of Nazareth. He is one of the real people who turn up when you search {stats.scanned.toLocaleString("en")} ancient texts for that name.</p>
          <p>This project collects papyri and inscriptions that name Jesus, Christ or Christians, and works through the ones with no open translation.</p>
          <p className="actions"><Link className="button" href="/texts">Browse {stats.found} texts</Link><Link href="/guide">How to read them</Link></p>
        </div>
        <Link href="/texts/23269" className="receipt">
          <Transcription text={hero.text} />
          <p className="eng">{hero.draft!.english}</p>
          <span className="cap">Tax receipt, 20 February 96. Draft translation.</span>
        </Link>
      </section>

      <section>
        <h2>Eight receipts from one life</h2>
        <p className="intro">His other name was Sambathion and his father was Papias. Two of the receipts are for the tax Rome put on Jews after destroying the Temple. Scholars have long had all eight in the standard collection of Jewish papyri, the CPJ.</p>
        <ol className="receipts">
          {RECEIPTS.map(([id, year, tax]) => <li key={id}><Link href={`/texts/${id}`}><b>{year}</b><span>{tax}</span></Link></li>)}
        </ol>
      </section>

      <section>
        <h2>Everything found so far</h2>
        <p className="intro">Each dot is one text, placed near the middle of its date range. The pile of contracts around 600 is mostly legal boilerplate: scribes had begun opening documents “in the name of our Lord Jesus Christ”.</p>
        <Timeline rows={rows} />
      </section>

      <section>
        <h2>Leads we’re checking</h2>
        <p className="intro">Two private letters from the 300s have lines close to Paul’s letter to Philemon. We found no earlier mention of this, but no papyrologist has checked it for us yet. They may show how early Christians used Paul. They are not evidence about Jesus himself.</p>
        <ul className="featured">
          {["33599", "77998"].map((id) => { const l = leadById.get(id)!; return (
            <li key={id}><Link href={`/leads/${id}`}><h3>{l.title}</h3><p>{l.summary}</p></Link></li>
          ); })}
        </ul>
        <p><Link href="/leads">All leads, including the ones that failed</Link></p>
      </section>

      <section>
        <h2>Start with these</h2>
        <ul className="featured">
          {FEATURED.map((id) => { const t = byId.get(id)!; return (
            <li key={id}><Link href={`/texts/${id}`}><h3>{t.title}</h3><p>{t.date}, {t.place}</p></Link></li>
          ); })}
        </ul>
      </section>

      <section className="split">
        <div>
          <h2>What this can and can’t tell us</h2>
          <p>Nothing here is an eyewitness record of Jesus of Nazareth. The earliest gospel copy in the set dates to roughly 125–175.</p>
          <p>What these texts do show is the world around him: how ordinary his name was, when officials began to write the word “Christian”, and how early believers wrote to each other.</p>
        </div>
        <div>
          <h2>Latest from the log</h2>
          {log.slice(0, 2).map((e) => <article key={e.title}><h3>{e.title}</h3><p>{e.body}</p><Link href={e.link}>{e.linkLabel}</Link></article>)}
        </div>
      </section>
    </>
  );
}
