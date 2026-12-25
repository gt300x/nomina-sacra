import type { Metadata } from "next";
import Link from "next/link";
import { BookCheck } from "@/components/BookCheck";
import { books, caseById } from "@/lib/cases";

export const metadata: Metadata = { title: "Help out", description: "Two ways to help: give a verdict on an unsolved case, or check a book we couldn’t open." };
export default function Page() {
  const ids = [...new Set(books.map((b) => b.case))];
  return (
    <>
      <h1>Can you open one of these books?</h1>
      <p className="lede">Two of our best cases are stuck on books we couldn’t read. University libraries often have them, and you don’t need Greek.</p>
      <p>No library nearby? <Link href="/cases">Give your verdict on an unsolved case</Link> instead.</p>
      {ids.map((id) => (
        <section key={id} id={id}>
          <h2>{caseById.get(id)!.question}</h2>
          <p className="intro">If a book already mentions the link, someone got there first. If none does, we have more to show a papyrologist. <Link href={`/cases/${id}`}>See the case</Link></p>
          <div className="books">{books.filter((b) => b.case === id).map((b) => (
            <article key={b.id}><div className="cover"><h3>{b.title}</h3><p>{b.by}</p></div>
              <div className="card"><p><strong>{b.look}</strong></p><BookCheck id={b.id} /></div></article>
          ))}</div>
        </section>
      ))}
      <section className="prose"><h2>What we keep</h2>
        <p>We save your answer, your note, the time, and a random ID made by your browser so nobody counts twice. We don’t save your name, email or IP address, so please leave them out of the note. To stop spam, the server remembers your IP address in memory for about an hour. Notes aren’t shown on the site.</p>
        <p>Do you read Greek or Coptic? <Link href="/guide#help">You can help check translations</Link>.</p></section>
    </>
  );
}
