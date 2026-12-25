import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Browser } from "@/components/Browser";
import { Surprise } from "@/components/Surprise";
import { Timeline } from "@/components/Timeline";
import { cases } from "@/lib/cases";
import { rows, stats } from "@/lib/data";

const RECEIPTS: [string, string, string][] = [
  ["23269", "96", "Poll tax"], ["18281", "98", "Dike, bath, guard"], ["20005", "99", "Poll tax"], ["23272", "101", "Dike, bath"],
  ["18282", "103", "Jewish tax"], ["18047", "104", "Poll tax"], ["79066", "108", "Poll tax"], ["23274", "110", "Jewish tax"],
];
export const metadata: Metadata = { title: "Explore" };
export default function Page() {
  return (
    <>
      <h1>Explore</h1>
      <p className="lede">We searched {stats.scanned.toLocaleString("en")} ancient texts for Jesus, Christ and Christians. These {stats.found} matched.</p>
      <Surprise ids={rows.filter((r) => r.status !== "none").map((r) => r.id)} />
      <Suspense fallback={<p>Loading the list…</p>}><Browser rows={rows} cases={cases.map((c) => ({ id: c.id, question: c.question, object: c.object }))} /></Suspense>
      <p className="fine">“Needs a translation” means papyri.info has none on file. A printed edition may still include one.</p>
      <section>
        <h2>Eight receipts from one life</h2>
        <p className="intro">A man called Jesus paid these taxes in Edfu. His other name was Sambathion and his father was Papias. Two of the receipts are for the tax Rome put on Jews after destroying the Temple. Scholars have long had all eight in the standard collection of Jewish papyri, the CPJ.</p>
        <ol className="receipts">{RECEIPTS.map(([id, year, tax]) => <li key={id}><Link href={`/texts/${id}`}><b>{year}</b><span>{tax}</span></Link></li>)}</ol>
      </section>
      <section>
        <h2>Everything found so far</h2>
        <p className="intro">Each dot is one text, placed near the middle of its date range. The pile of contracts around 600 is mostly legal boilerplate: scribes had begun opening documents “in the name of our Lord Jesus Christ”.</p>
        <Timeline rows={rows} />
      </section>
    </>
  );
}
