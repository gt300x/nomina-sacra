import type { Metadata } from "next";
import { stats } from "@/lib/data";

export const metadata: Metadata = { title: "Guide" };
export default function Page() {
  return (
    <div className="prose">
      <h1>Guide</h1>
      <h2>The sacred names</h2>
      <p>Early Christian scribes shortened a few holy words and drew a line above them. Scholars call these <em>nomina sacra</em>, “sacred names”. An overlined <span lang="grc">ΙΣ</span> or <span lang="grc">ΙΗΣ</span> is Jesus, and <span lang="grc">ΧΣ</span> is Christ. The final letter changes with grammar, so you will also meet <span lang="grc">ΙΥ</span>, <span lang="grc">ΧΥ</span> and <span lang="grc">ΧΩ</span>. In our transcriptions the missing letters are filled out in round brackets: <span lang="grc">Χ(ριστ)ῷ</span>.</p>
      <h2>The name Jesus</h2>
      <p>Greek <span lang="grc">Ἰησοῦς</span> stands for the Hebrew name Yeshua, a form of Joshua. Many Jewish men had it, so finding the name is not the same as finding Jesus of Nazareth.</p>
      <h2 id="reading">Reading a transcription</h2>
      <table><tbody>
        <tr><th scope="row">[abc]</th><td>Lost to damage and restored by an editor</td></tr>
        <tr><th scope="row">[...]</th><td>Lost, not restored</td></tr>
        <tr><th scope="row">...</th><td>Traces of ink that can’t be read</td></tr>
        <tr><th scope="row">(abc)</th><td>Abbreviated by the scribe, filled out by the editor</td></tr>
        <tr><th scope="row">&lt;abc&gt;</th><td>Left out by the scribe</td></tr>
        <tr><th scope="row">{"{abc}"}</th><td>Written by mistake</td></tr>
        <tr><th scope="row">⟦abc⟧</th><td>Crossed out by the scribe</td></tr>
        <tr><th scope="row">— — —</th><td>Missing lines</td></tr>
      </tbody></table>
      <p>Where an editor corrected the spelling, we show the correction. The papyri.info record shows both.</p>
      <h2 id="method">How the search works</h2>
      <p>We searched {stats.papyri.toLocaleString("en")} transcribed papyri and {stats.inscriptions.toLocaleString("en")} inscriptions from Israel/Palestine for the words for Jesus, Christ and Christian in Greek and, for the inscriptions, Hebrew, Aramaic and Latin, including restored and abbreviated ones. That found {stats.found}. For each, we checked whether its source also has a translation; {stats.open} do.</p>
      <p>The search has limits:</p>
      <ul>
        <li>It covers published, transcribed texts only. Unpublished papyri are not in the data.</li>
        <li>Coptic texts appear only when they use the Greek spelling, so many are missing.</li>
        <li>Some matches rest on letters an editor restored.</li>
        <li>Many texts marked as needing a translation do have one in a printed volume.</li>
        <li>The groups were assigned by simple rules, so some texts are in the wrong one.</li>
      </ul>
      <h2 id="drafts">About the drafts</h2>
      <p>The {stats.drafts} drafts were written by an AI model, Claude, from the Greek shown on each page. They were not compared with printed translations or checked against photographs of the papyri. Use them to decide what to read, and don’t cite them.</p>
      <h2 id="help">How to help</h2>
      <ol>
        <li>Pick a text marked “Needs a translation” and open its papyri.info record.</li>
        <li>Look up the printed edition to see whether a translation already exists.</li>
        <li>If you read Greek or Coptic, submit yours through the <a href="https://papyri.info/editor/">Papyrological Editor</a>. Its editors review each submission, and accepted work reaches everyone who uses the data.</li>
      </ol>
    </div>
  );
}
