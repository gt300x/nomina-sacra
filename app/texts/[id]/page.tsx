import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Transcription } from "@/components/Transcription";
import { byId, CATEGORIES, texts } from "@/lib/data";

const report = (title: string, ref: string, id: string) =>
  `https://github.com/gt300x/nomina-sacra/issues/new?${new URLSearchParams({ title: `Correction: ${ref}`, body: `Text: ${title}\nReference: ${ref}\nTrismegistos number: ${id}\n\nWhat should change, and how do you know?\n` })}`;

type Props = { params: Promise<{ id: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => texts.map((t) => ({ id: t.id }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const t = byId.get((await params).id);
  return { title: t?.title, description: t && `${t.ref}, ${t.date}, ${t.place}.` };
}

const LANG: Record<string, string> = { en: "English", de: "German", fr: "French", it: "Italian", es: "Spanish" };
const CONF = {
  high: "Short, legible and formulaic, so the sense is secure.",
  medium: "The main sense is clear, but some words are damaged or debatable.",
  low: "Badly broken. Treat this as a list of surviving words.",
};

export default async function Page({ params }: Props) {
  const t = byId.get((await params).id);
  if (!t) notFound();
  return (
    <article className="text">
      <p className="crumb"><Link href="/texts">Texts</Link></p>
      <h1>{t.title}</h1>
      <p className="facts">{t.date}. {t.place}. {t.ref}.</p>
      <div className="pair">
        <section>
          <h2>{t.coptic ? "Coptic" : "Greek"} transcription</h2>
          <Transcription text={t.text} coptic={t.coptic} />
          <p className="fine">[ ] lost and restored, ( ) abbreviation filled out, dots are illegible letters. <Link href="/guide#reading">More on the marks</Link></p>
        </section>
        <section>
          {t.openEnglish ? (
            <><h2>English translation</h2><div className="english">{t.openEnglish}</div><p className="fine">From papyri.info.</p></>
          ) : t.draft ? (
            <><h2>Draft translation</h2><div className="english">{t.draft.english}</div>
              <p>{t.draft.note}</p>
              <p className="fine">AI draft, not yet checked by a specialist. {CONF[t.draft.confidence]}</p></>
          ) : t.openLangs.length ? (
            <><h2>Translation</h2><p>papyri.info has a {t.openLangs.map((l) => LANG[l] ?? l).join(" and ")} translation, but none in English. <a href={t.source}>Read it there</a>.</p></>
          ) : (
            <><h2>Needs a translation</h2>
              <p>There is no translation of this text on papyri.info, and no draft here yet. The printed edition may have one, so check that first.</p>
              {t.formula && <p>The sacred name appears here with the words “in the name of”, usually a legal opening formula. The rest of the document is likely about something else.</p>}
              <p><Link href="/guide#help">How to help translate</Link></p></>
          )}
        </section>
      </div>
      <dl>
        <div><dt>Kind</dt><dd>{CATEGORIES[t.cat]}</dd></div>
        {t.catalogue && <div><dt>Catalogue title</dt><dd>{t.catalogue}</dd></div>}
        {t.terms.length > 0 && <div><dt>Catalogue subjects</dt><dd>{t.terms.join("; ")}</dd></div>}
        <div><dt>Source</dt><dd><a href={t.source}>Full record on papyri.info</a></dd></div>
        <div><dt>Trismegistos number</dt><dd><a href={`https://www.trismegistos.org/text/${t.id}`}>{t.id}</a></dd></div>
        <div><dt>Spotted a mistake?</dt><dd><a href={report(t.title, t.ref, t.id)}>Report it on GitHub</a></dd></div>
      </dl>
    </article>
  );
}
