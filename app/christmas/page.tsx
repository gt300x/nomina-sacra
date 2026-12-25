import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Transcription } from "@/components/Transcription";
import { byId } from "@/lib/data";

export const metadata: Metadata = {
  title: "Christmas on papyrus",
  description: "Four Greek hymns about the birth of Jesus, sung in Egypt between about 500 and 800.",
};

const MORE: [string, string][] = [
  ["65395", "“In Bethlehem, shepherds were out in the fields.”"],
  ["65216", "“… magi saw a star and brought gifts, frankincense …”"],
  ["64670", "“The angels dance on earth.”"],
];

export default function Page() {
  const pot = byId.get("61459")!;
  return (
    <>
      <section className="hero pot">
        <div>
          <h1>Christmas on papyrus</h1>
          <p className="lede">About 1,400 years ago, someone near Thebes in Egypt wrote a Christmas hymn on a piece of broken pot. All of it survives.</p>
          <div className="english">{pot.draft!.english}</div>
          <p className="fine">AI draft translation, not yet checked by a specialist. <Link href="/texts/61459">See it beside the Greek</Link></p>
        </div>
        <figure>
          <a href="https://www.metmuseum.org/art/collection/search/473397">
            <Image src="/met-14.1.198.jpg" width={1050} height={1400} priority sizes="(max-width:820px) 100vw, 520px"
              alt="A pointed piece of reddish pottery, broken and rejoined, with nineteen lines of Greek in black ink. A cross opens the first line and another closes the last." />
          </a>
          <figcaption className="fine">Pottery with ink, about 580–640. The Metropolitan Museum of Art, 14.1.198, Rogers Fund, 1914. Public domain.</figcaption>
        </figure>
      </section>

      <section>
        <h2>Read the first line yourself</h2>
        <p>After the cross, the pot says <span lang="grc">ΘΕΟΔΟΚΟC ΜΑΡΙΑ</span>, “Theodokos Maria”. The usual spelling is Theotokos, “Mother of God”. The scribe wrote a D where the word has a T, so they were probably spelling it the way it sounded.</p>
      </section>

      <section>
        <h2>Three more hymns</h2>
        {MORE.map(([id, quote]) => { const t = byId.get(id)!; return (
          <article className="hymn" key={id}>
            <h3><Link href={`/texts/${id}`}>{t.draft!.title}</Link></h3>
            <p className="facts">{quote}</p>
            <div className="pair">
              <Transcription text={t.text} />
              <div><div className="english">{t.draft!.english}</div><p className="fine">AI draft, not yet checked by a specialist.</p></div>
            </div>
            <p>{t.draft!.note} {id === "65395" && <a href="https://berlpap.smb.museum/hymne-aus-der-weihnachtsliturgie/?lang=en">See the museum’s photo and translation</a>}</p>
            <p className="fine">{t.ref}. {t.date}. {t.place}.</p>
          </article>
        ); })}
      </section>

      <section>
        <h2>What these hymns can tell us</h2>
        <p>They show how people in Egypt celebrated the birth of Jesus about five to eight centuries after it happened. They retell Matthew and Luke, so they are not independent evidence about the birth itself.</p>
        <p>None of them is a new find. Scholars published all four long ago, and at least one already has an English translation.</p>
      </section>
    </>
  );
}
