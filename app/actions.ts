"use server";
import { neon } from "@neondatabase/serverless";
import { headers } from "next/headers";
import { validAnswer } from "@/lib/cases";

export type Saved = "saved" | "repeat" | "refused" | "busy" | "down";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const PER_BROWSER = 40, PER_ADDRESS = 120, PER_SITE = 3000; // answers an hour
const HOUR = 3_600_000;

// The browser id is chosen by the client, so the real limit is by network address.
// Addresses stay in this server's memory for up to an hour and are never written down. Each server counts separately.
const seen = new Map<string, { n: number; until: number }>();
function tooMany(address: string) {
  const now = Date.now();
  if (seen.size > 5000) for (const [k, v] of seen) if (v.until < now) seen.delete(k);
  const v = seen.get(address);
  if (!v || v.until < now) { seen.set(address, { n: 1, until: now + HOUR }); return false; }
  return ++v.n > PER_ADDRESS;
}

/** Saves one answer. The browser id is random, and no name, email or IP address is kept. */
export async function saveAnswer(input: { task: string; answer: string; note?: string; browser: string; website?: string }): Promise<Saved> {
  const { task, answer, note = "", browser, website = "" } = input ?? {};
  if ([task, answer, note, browser, website].some((v) => typeof v !== "string")) return "refused";
  if (website || note.length > 1000 || !UUID.test(browser) || !validAnswer(task, answer)) return "refused";
  if (tooMany((await headers()).get("x-real-ip") ?? "local")) return "busy";
  if (!process.env.DATABASE_URL) return "down";
  try {
    const sql = neon(process.env.DATABASE_URL);
    // Limits and insert run as one statement. The site-wide cap is only a backstop.
    const [r] = await sql`with recent as (
        select count(*) filter (where browser = ${browser}) as mine, count(*) as everyone from answers where created_at > now() - interval '1 hour'
      ), added as (
        insert into answers (task, answer, note, browser) select ${task}, ${answer}, ${note.trim()}, ${browser}::uuid from recent
        where mine < ${PER_BROWSER} and everyone < ${PER_SITE} on conflict (task, browser) do nothing returning id
      ) select (select count(*) from added)::int as added, (mine >= ${PER_BROWSER} or everyone >= ${PER_SITE}) as busy from recent`;
    return r.added ? "saved" : r.busy ? "busy" : "repeat";
  } catch (e) {
    console.error("saveAnswer failed", e instanceof Error ? e.message : e);
    return "down";
  }
}
