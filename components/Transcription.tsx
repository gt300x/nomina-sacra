import type { Lang } from "@/lib/data";

// Shows the original with the words that matched the search picked out in red.
const fold = (s: string) =>
  s.normalize("NFD").replace(/[\u0300-\u036f\[\](){}<>⟦⟧.\-\s,·;:‵′]/g, "").toLowerCase().replace(/[ςϲ]/g, "σ");
const SACRED = /^(χριστ(οσ|ου|ω|ον|ε)|χρ(ι|η|ει)στιαν.*|ιησου[σντ]?.{0,2}|ישוע|ישו)$/;

export function Transcription({ text, lang = "grc" }: { text: string; lang?: Lang }) {
  const parts = text.split(/(\s+)/);
  const hit = new Set<number>();
  parts.forEach((p, i) => {
    if (SACRED.test(fold(p))) hit.add(i);
    else if (p.endsWith("-") && parts[i + 2] && SACRED.test(fold(p + parts[i + 2]))) { hit.add(i); hit.add(i + 2); }
  });
  return (
    <div className={`script ${lang}`} lang={lang} dir={lang === "he" || lang === "arc" ? "rtl" : undefined}>
      {parts.map((p, i) => (hit.has(i) ? <mark key={i}>{p}</mark> : p))}
    </div>
  );
}
