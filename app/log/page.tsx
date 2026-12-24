import type { Metadata } from "next";
import Link from "next/link";
import log from "@/data/log.json";

export const metadata: Metadata = { title: "Log" };
const fmt = (d: string) => new Date(d + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
export default function Page() {
  return (
    <div className="prose">
      <h1>Log</h1>
      <p className="intro">What we have tried, found and thrown out, newest first.</p>
      {log.map((e) => (
        <article className="entry" key={e.title}><time dateTime={e.date}>{fmt(e.date)}</time><h2>{e.title}</h2><p>{e.body}</p><Link href={e.link}>{e.linkLabel}</Link></article>
      ))}
      <h2>Elsewhere in the field</h2>
      <article className="entry"><time dateTime="2026-06">June 2026</time><h3>A sealed Herculaneum scroll read end to end</h3>
        <p>The Vesuvius Challenge announced that PHerc. 1667, closed since the eruption of 79 CE, had been read in full without being opened.</p><a href="https://scrollprize.org/firstscroll">Vesuvius Challenge</a></article>
      <article className="entry"><time dateTime="2023">2023</time><h3>Early sayings of Jesus from Oxyrhynchus</h3>
        <p>P.Oxy. 5575 combines sayings known from Matthew, Luke and Thomas. Its editors proposed a 2nd-century date, which other scholars have questioned.</p><a href="https://portal.sds.ox.ac.uk/articles/online_resource/P_Oxy_LXXXVII_5575_Sayings_of_Jesus/23610168">Oxford edition record</a></article>
    </div>
  );
}
