import type { Metadata } from "next";
import { Alegreya_Sans, Gentium_Book_Plus, Noto_Sans_Coptic } from "next/font/google";
import Link from "next/link";
import { stats } from "@/lib/data";
import "./globals.css";

const serif = Gentium_Book_Plus({ weight: ["400", "700"], subsets: ["latin", "greek", "greek-ext"], variable: "--serif" });
const sans = Alegreya_Sans({ weight: ["400", "500", "700"], subsets: ["latin", "greek-ext"], variable: "--sans" });
const coptic = Noto_Sans_Coptic({ weight: "400", subsets: ["coptic"], variable: "--coptic", preload: false });

export const metadata: Metadata = {
  title: { default: "Nomina Sacra", template: "%s | Nomina Sacra" },
  robots: { index: false, follow: false },
  description: "Ancient papyri that name Jesus, Christ or Christians, with the original text and draft translations.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable} ${coptic.variable}`}>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <header className="top">
          <Link href="/" className="brand">Nomina Sacra <span lang="grc" aria-hidden="true">Ι͞Σ Χ͞Σ</span></Link>
          <nav><Link href="/texts">Texts</Link><Link href="/log">Log</Link><Link href="/guide">Guide</Link></nav>
        </header>
        <main id="main">{children}</main>
        <footer>
          <p>Texts and catalogue data from <a href="https://papyri.info">papyri.info</a> (Duke Databank, HGV, DCLP and APIS), licensed <a href="https://creativecommons.org/licenses/by/3.0/">CC BY 3.0</a>. We reformatted the transcriptions for reading. Data as of {new Date(stats.corpusDate + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })}.</p>
          <p>Draft translations are AI-written and have not been checked by a specialist. Corrections are welcome on <a href="https://github.com/gt300x/nomina-sacra/issues/new/choose">GitHub</a>.</p>
        </footer>
      </body>
    </html>
  );
}
