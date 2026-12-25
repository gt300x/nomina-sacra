import type { Metadata } from "next";
import Link from "next/link";
import { CaseWall, Progress, type Tile } from "@/components/CaseWall";
import { cases } from "@/lib/cases";
import { leads } from "@/lib/leads";

export const metadata: Metadata = { title: "Cases", description: "Look at the evidence and decide: a quotation or a coincidence, one person or two?" };
const tile = (c: (typeof cases)[number]): Tile => ({ id: c.id, question: c.question, object: c.object, answer: c.answer, names: { yes: c.yes, no: c.no } });

export default function Page() {
  return (
    <>
      <h1>Cases</h1>
      <p className="lede">Look at an object, weigh the clues and give your verdict. You don’t need Greek.</p>
      <Progress ids={cases.map((c) => c.id)} />
      <section><h2>Unsolved</h2><p className="intro">Nobody we’ve found has settled these. Your verdict helps us choose what to check next.</p>
        <CaseWall tiles={cases.filter((c) => !c.answer).map(tile)} /></section>
      <section><h2>Train your eye</h2><p className="intro">These have an answer. Start here if you’re new.</p>
        <CaseWall tiles={cases.filter((c) => c.answer).map(tile)} /></section>
      <p className="more"><Link href="/leads">All {leads.length} leads, with every check we made</Link></p>
    </>
  );
}
