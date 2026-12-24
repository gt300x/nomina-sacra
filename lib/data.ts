import raw from "@/data/texts.json";
import draftsRaw from "@/data/drafts.json";
import iipRaw from "@/data/inscriptions.json";

export type Draft = { title: string; english: string; note: string; confidence: "high" | "medium" | "low" };
type Raw = {
  kind: string; tm: string; hgv: string[]; hybrid: string; langs: string[];
  christ: number; jesus: number; christian: number; formula: boolean;
  text: string; refs: string[]; inlineTr: boolean; title: string; place: string; terms: string[];
  material: string; lo: number | null; hi: number | null; dateLabel: string; trLangs: string[]; en: string;
};

import { CATEGORY_LABELS as CATEGORIES } from "@/lib/labels";
export { CATEGORIES };
export type Category = keyof typeof CATEGORIES;

export type Lang = "grc" | "cop" | "he" | "arc";
export type Text = {
  id: string; ref: string; title: string; catalogue: string; cat: Category; place: string; year: number;
  date: string; text: string; lang: Lang; formula: boolean; terms: string[]; source: string;
  openEnglish: string; openLangs: string[]; draft: Draft | null; origin: "papyri" | "iip"; also: string[];
};
export type Row = Pick<Text, "id" | "ref" | "title" | "cat" | "place" | "year" | "date"> & { status: "draft" | "open" | "none" };

const drafts = draftsRaw as Record<string, Draft>;

function category(t: Raw): Category {
  const s = [t.title, ...t.terms].join(" ").toLowerCase();
  if (t.kind === "literary") {
    if (/amulet|magic|incantation|exorcis|medic|oracle|curse/.test(s)) return "charm";
    if (/bible|gospel|testament|apocryph/.test(s)) return "scripture";
    return "prayer";
  }
  if (t.jesus && !t.christ && t.hi !== null && t.hi <= 300) return "name";
  if (t.christian && t.hi !== null && t.hi <= 312) return "notice";
  if (/brief|letter|lettre|lettera|epistol/.test(s)) return "letter";
  if (/inschrift|graffit|gebet|pray|theolog|hymn/.test(s)) return "prayer";
  return "legal";
}

const PLACES: Record<string, string> = {
  unbekannt: "Findspot unknown", Theben: "Thebes", "Arsinoiton Polis": "Arsinoe (Fayum)", Arsinoites: "Fayum",
  Oxyrhynchos: "Oxyrhynchus", Apollonopolis: "Edfu", Syene: "Aswan", Ägypten: "Egypt",
};
function place(s: string) {
  const p = s.replace(/^(Fundort|Found): ?/, "").replace(/;.*$/, "").split(/[(,]/)[0].replace("?", "").trim();
  return PLACES[p] ?? (p || "Findspot unknown");
}

const yr = (n: number) => (n < 0 ? `${-n} BCE` : `${n} CE`);
function dateText(t: Pick<Raw, "lo" | "hi">) {
  if (t.lo === null && t.hi === null) return "Undated";
  const lo = t.lo ?? t.hi!, hi = t.hi ?? lo;
  if (lo === hi) return yr(lo);
  return lo < 0 && hi < 0 ? `${-lo}–${-hi} BCE` : lo < 0 ? `${yr(lo)} – ${yr(hi)}` : `${lo}–${hi} CE`;
}

// "p.oxy;42;3035" → "P.Oxy. 42 3035"
function reference(t: Raw) {
  if (t.refs[0] && t.refs[0].length < 40) return t.refs[0].replace(/\s+/g, " ");
  const parts = t.hybrid.split(";").filter(Boolean);
  if (parts.length < 2 || parts[0] === "tm") return `Trismegistos ${t.tm}`;
  const s = parts[0].split(".").map((x) => x[0]?.toUpperCase() + x.slice(1)).join(".");
  return `${s}. ${parts.slice(1).join(" ")}`;
}

const GENERIC = /^(keine?r?|\(?ohne titel\)?|TM \d+|Letter|Brief)?$/i;
const FALLBACK: Record<Category, string> = {
  name: "Record naming a Jesus", notice: "Record mentioning Christians", scripture: "Scripture fragment",
  prayer: "Prayer or religious text", charm: "Charm or amulet", letter: "Letter", legal: "Contract or record", inscription: "Inscription",
};

const papyri: Text[] = (raw.texts as unknown as Raw[]).map((t) => {
  const cat = category(t);
  const catalogue = GENERIC.test(t.title) ? "" : t.title;
  const draft = drafts[t.tm] ?? null;
  const lo = t.lo ?? t.hi ?? 0;
  return {
    id: t.tm, ref: reference(t), cat, catalogue, draft,
    title: draft?.title ?? (t.kind === "literary" && catalogue ? catalogue : `${FALLBACK[cat]}, ${place(t.place) === "Findspot unknown" ? "findspot unknown" : place(t.place)}`),
    place: place(t.place), year: Math.round((lo + (t.hi ?? lo)) / 2), date: dateText(t),
    text: t.text, lang: t.langs.includes("cop") ? "cop" : "grc", formula: t.formula, terms: t.terms,
    source: t.kind === "literary" ? `https://papyri.info/dclp/${t.tm}` : `https://papyri.info/hgv/${t.hgv[0] ?? t.tm}`,
    openEnglish: t.en, openLangs: t.trLangs, origin: "papyri", also: [],
  };
});

const IIP = "https://library.brown.edu/iip/viewinscr/";
const TITLES: Record<string, string> = { jeru0300: "Miriam, daughter of Yeshua, son of Caiaphas" };
const inscriptions: Text[] = iipRaw.texts.map((t) => {
  const early = t.kinds.includes("jesus") && t.hi !== null && t.hi <= 135;
  const names = early ? "naming a Jesus" : t.kinds.includes("christian") ? "mentioning Christians" : "invoking Christ";
  const lo = t.lo ?? t.hi ?? 0;
  return {
    id: t.id, ref: `IIP ${t.id}`, cat: early ? "name" : "inscription", catalogue: t.title, draft: null,
    title: TITLES[t.id] ?? `${t.object} ${names}, ${t.place || "findspot unknown"}`, place: t.place || "Findspot unknown",
    year: Math.round((lo + (t.hi ?? lo)) / 2), date: dateText(t), text: t.text, lang: (["he", "arc"].includes(t.lang) ? t.lang : "grc") as Lang,
    formula: false, terms: [], source: IIP + t.id, openEnglish: t.translation, openLangs: ["en"], origin: "iip", also: t.also,
  };
});
export const texts: Text[] = [...papyri, ...inscriptions].sort((a, b) => a.year - b.year);

export const byId = new Map(texts.map((t) => [t.id, t]));
export const status = (t: Text): Row["status"] => (t.openLangs.length ? "open" : t.draft ? "draft" : "none");
export const rows: Row[] = texts.map((t) => ({
  id: t.id, ref: t.ref, title: t.title, cat: t.cat, place: t.place, year: t.year, date: t.date, status: status(t),
}));
export const stats = {
  scanned: raw.withText + iipRaw.searched, papyri: raw.withText, inscriptions: iipRaw.searched, found: texts.length, drafts: texts.filter((t) => t.draft).length,
  open: texts.filter((t) => t.openLangs.length).length, corpusDate: raw.corpusDate, commit: raw.commit,
};
