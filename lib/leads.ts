import raw from "@/data/leads.json";

export type LeadStatus = "ask" | "known" | "rejected" | "unchecked";
export type Check = { source: string; url: string | null; result: string };
export type Doc = { tm: string; ref: string; date: string; place: string; text: string };
export type Lead = {
  id: string; kind: "scripture" | "person"; status: LeadStatus; title: string; summary: string; reason: string;
  date: string; place: string; tm: string | null; ref: string; url: string | null;
  match: { passage: string; edition: string; papyrus: [string, boolean][]; source: [string, boolean][]; score: number | null; restored: number } | null;
  docs: Doc[]; translation: string | null; doubts: string | null; context: string | null; knownFrom: string | null;
  for: string[]; against: string[]; checks: Check[]; notOpened: string[];
};
type Control = { found: number; bc: number; early: number; josephus: number };
export type LeadData = {
  control: Record<"60" | "45", Control> & { words: { late: number; bc: number; early: number; scripture: number; josephus: number } }; recall: { known: number; recovered: number; preservedOnly: number }; documents: number;
  people: { pairs: number; held: number; passed: boolean }; leads: Lead[];
};

export const data = raw as unknown as LeadData;
export const leads = data.leads;
export const leadById = new Map(leads.map((l) => [l.id, l]));
export const LEAD_STATUS: Record<LeadStatus, { label: string; heading: string; note: string }> = {
  ask: { label: "Worth asking", heading: "Worth asking a papyrologist", note: "We found no earlier mention in the sources we could open. That does not prove there is none." },
  unchecked: { label: "Unchecked", heading: "Not settled", note: "Our checks failed or disagreed." },
  known: { label: "Already known", heading: "Already known", note: "Real, but scholars got there first." },
  rejected: { label: "Rejected", heading: "Rejected", note: "Coincidence, stock wording or a flaw in our search. Kept here so nobody has to repeat the work." },
};
export const ORDER: LeadStatus[] = ["ask", "unchecked", "known", "rejected"];
