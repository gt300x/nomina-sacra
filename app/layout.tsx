import type { Metadata } from "next";
import { Gentium_Book_Plus, Noto_Sans_Coptic, Noto_Serif_Hebrew, Schibsted_Grotesk } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const serif = Gentium_Book_Plus({ weight: ["400", "700"], subsets: ["latin", "greek", "greek-ext"], variable: "--serif" });
const sans = Schibsted_Grotesk({ subsets: ["latin", "latin-ext"], variable: "--sans" });
const coptic = Noto_Sans_Coptic({ weight: "400", subsets: ["coptic"], variable: "--coptic", preload: false });
const hebrew = Noto_Serif_Hebrew({ weight: "400", subsets: ["hebrew"], variable: "--hebrew", preload: false });

export const metadata: Metadata = {
  title: { default: "Unread: help solve the mysteries in ancient texts", template: "%s | Unread" },
  robots: { index: false, follow: false },
  description: "Ancient papyri and inscriptions that name Jesus, Christ or Christians, with the original text and draft translations.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable} ${coptic.variable} ${hebrew.variable}`}>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <header className="top">
          <Link href="/" className="brand">Unread <span>Help solve the mysteries in ancient texts</span></Link>
          <nav><Link href="/texts">Explore</Link><Link href="/cases">Cases</Link><Link href="/help">Help out</Link><Link href="/log">Log</Link></nav>
        </header>
        <main id="main">{children}</main>
        <footer>
          <p>Papyri from <a href="https://papyri.info">papyri.info</a> (Duke Databank, HGV, DCLP and APIS), <a href="https://creativecommons.org/licenses/by/3.0/">CC BY 3.0</a>, reformatted for reading. Inscriptions from <a href="https://doi.org/10.26300/pz1d-st89">Inscriptions of Israel/Palestine</a>, <a href="https://creativecommons.org/licenses/by-nc/4.0/">CC BY-NC 4.0</a>. <Link href="/sources">All sources and versions</Link>. <Link href="/guide">How to read these texts</Link>.</p>
          <p>Draft translations are AI-written and have not been checked by a specialist. Corrections are welcome on <a href="https://github.com/gt300x/nomina-sacra/issues/new/choose">GitHub</a>.</p>
        </footer>
      </body>
    </html>
  );
}
