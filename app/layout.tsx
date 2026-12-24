import type { Metadata } from "next";
import { Alegreya_Sans, Gentium_Book_Plus, Noto_Sans_Coptic, Noto_Serif_Hebrew } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const serif = Gentium_Book_Plus({ weight: ["400", "700"], subsets: ["latin", "greek", "greek-ext"], variable: "--serif" });
const sans = Alegreya_Sans({ weight: ["400", "500", "700"], subsets: ["latin", "greek-ext"], variable: "--sans" });
const coptic = Noto_Sans_Coptic({ weight: "400", subsets: ["coptic"], variable: "--coptic", preload: false });
const hebrew = Noto_Serif_Hebrew({ weight: "400", subsets: ["hebrew"], variable: "--hebrew", preload: false });

export const metadata: Metadata = {
  title: { default: "Nomina Sacra", template: "%s | Nomina Sacra" },
  robots: { index: false, follow: false },
  description: "Ancient papyri and inscriptions that name Jesus, Christ or Christians, with the original text and draft translations.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable} ${coptic.variable} ${hebrew.variable}`}>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <header className="top">
          <Link href="/" className="brand">Nomina Sacra <span lang="grc" aria-hidden="true">Ι͞Σ Χ͞Σ</span></Link>
          <nav><Link href="/texts">Texts</Link><Link href="/leads">Leads</Link><Link href="/log">Log</Link><Link href="/guide">Guide</Link></nav>
        </header>
        <main id="main">{children}</main>
        <footer>
          <p>Papyri from <a href="https://papyri.info">papyri.info</a> (Duke Databank, HGV, DCLP and APIS), <a href="https://creativecommons.org/licenses/by/3.0/">CC BY 3.0</a>, reformatted for reading. Inscriptions from <a href="https://doi.org/10.26300/pz1d-st89">Inscriptions of Israel/Palestine</a>, <a href="https://creativecommons.org/licenses/by-nc/4.0/">CC BY-NC 4.0</a>. <Link href="/sources">All sources and versions</Link></p>
          <p>Draft translations are AI-written and have not been checked by a specialist. Corrections are welcome on <a href="https://github.com/gt300x/nomina-sacra/issues/new/choose">GitHub</a>.</p>
        </footer>
      </body>
    </html>
  );
}
