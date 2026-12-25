import Image from "next/image";
import Link from "next/link";
import { CaseWall, type Tile } from "@/components/CaseWall";
import { FindMap } from "@/components/FindMap";
import { Surprise } from "@/components/Surprise";
import { cases } from "@/lib/cases";
import { rows, stats } from "@/lib/data";
import { leads } from "@/lib/leads";
import log from "@/data/log.json";

const tile = (c: (typeof cases)[number]): Tile => ({ id: c.id, question: c.question, object: c.object, answer: c.answer, names: { yes: c.yes, no: c.no } });
export default function Home() {
  return (
    <>
      <section className="hero">
        <div>
          <h1>Someone wrote a Christmas hymn on a broken pot</h1>
          <p className="lede">It was found near Thebes in Egypt, and it’s about 1,400 years old. All nineteen lines survive, down to the spelling mistakes.</p>
          <p className="words">“Mary, Mother of God, the ever-virgin, has given birth today, for us, to Emmanuel, God and man.”</p>
          <p className="actions"><Link className="button" href="/christmas">Look closer</Link><Link href="/cases">Or solve a case</Link></p>
        </div>
        <figure><Image src="/pot.webp" width={810} height={1273} priority sizes="(max-width:820px) 90vw, 440px" alt="A pointed piece of reddish pottery with nineteen lines of Greek in black ink" />
          <figcaption className="fine">The Met, 14.1.198. Public domain.</figcaption></figure>
      </section>

      <section>
        <h2>Things nobody has settled</h2>
        <p className="intro">Look at the object, weigh the clues and give your verdict. You don’t need Greek.</p>
        <CaseWall tiles={cases.filter((c) => !c.answer).map(tile)} />
        <p className="more"><Link href="/cases/fever">New here? Start with an easy one</Link></p>
      </section>

      <section><FindMap /></section>

      <section>
        <h2>Look for your own</h2>
        <div className="finder">
          <form action="/texts" role="search"><label>Search {stats.found} texts and every case<input type="search" name="q" placeholder="Try: tax, letter, Edfu" /></label><button>Search</button></form>
          <Surprise ids={rows.filter((r) => r.status !== "none").map((r) => r.id)} />
        </div>
      </section>

      <section className="split">
        <div>
          <h2>What this can and can’t tell us</h2>
          <p>Nothing here is an eyewitness record of Jesus of Nazareth. The earliest gospel copy in the set dates to roughly 125–175.</p>
          <p>These texts show the world around him: how ordinary his name was, when officials began to write the word “Christian”, and how early believers wrote to each other.</p>
          <p>So far we have checked {leads.length} leads and confirmed no new discoveries. It only counts once a specialist agrees.</p>
        </div>
        <div>
          <h2>Latest from the log</h2>
          {log.slice(0, 2).map((e) => <article key={e.title}><h3>{e.title}</h3><p>{e.body}</p><Link href={e.link}>{e.linkLabel}</Link></article>)}
        </div>
      </section>
    </>
  );
}
