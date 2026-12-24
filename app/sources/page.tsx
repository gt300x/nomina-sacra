import type { Metadata } from "next";
import sources from "@/data/sources.json";

export const metadata: Metadata = { title: "Sources" };
const day = (d: string) => new Date(d + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

export default function Page() {
  return (
    <div className="prose">
      <h1>Sources</h1>
      <p className="intro">Everything here is built from openly licensed collections. The version is the exact copy we used, so anyone can repeat the search.</p>
      {sources.map((s) => (
        <article className="entry" key={s.id}>
          <h2><a href={s.url}>{s.name}</a></h2>
          <p>{s.what}. {s.use}.</p>
          <p className="fine">{s.credit}. <a href={s.licenseUrl}>{s.license}</a>. Version {s.version}, {day(s.date)}.</p>
        </article>
      ))}
    </div>
  );
}
