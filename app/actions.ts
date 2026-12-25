"use server";
import { neon } from "@neondatabase/serverless";
import { validAnswer } from "@/lib/cases";

export type Saved = "saved" | "repeat" | "refused" | "busy" | "down";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const PER_BROWSER = 40, PER_SITE = 600; // answers an hour

/** Saves one answer. The browser id is random, and no name, email or IP address is kept. */
export async function saveAnswer(input: { task: string; answer: string; note?: string; browser: string; website?: string }): Promise<Saved> {
  const { task, answer, note = "", browser, website = "" } = input ?? {};
  if ([task, answer, note, browser, website].some((v) => typeof v !== "string")) return "refused";
  if (website || note.length > 1000 || !UUID.test(browser) || !validAnswer(task, answer)) return "refused";
  if (!process.env.DATABASE_URL) return "down";
  try {
    const sql = neon(process.env.DATABASE_URL);
    const [n] = await sql`select count(*) filter (where browser = ${browser})::int as mine, count(*)::int as everyone from answers where created_at > now() - interval '1 hour'`;
    if (n.mine >= PER_BROWSER || n.everyone >= PER_SITE) return "busy";
    const rows = await sql`insert into answers (task, answer, note, browser) values (${task}, ${answer}, ${note.trim()}, ${browser}) on conflict (task, browser) do nothing returning id`;
    return rows.length ? "saved" : "repeat";
  } catch (e) {
    console.error("saveAnswer failed", e instanceof Error ? e.message : e);
    return "down";
  }
}
