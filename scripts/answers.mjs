// pnpm answers [days]: tallies visitors' answers and prints recent notes. "pnpm answers setup" creates the table.
import { neon } from "@neondatabase/serverless";
const sql = neon(process.env.DATABASE_URL);
if (process.argv[2] === "setup") {
  await sql`create table if not exists answers (id bigint generated always as identity primary key, task text not null, answer text not null,
    note text not null default '' check (length(note) <= 1000), browser uuid not null, created_at timestamptz not null default now(), unique (task, browser))`;
  await sql`create index if not exists answers_created on answers (created_at)`;
  console.log("answers table ready");
} else {
  const days = Number(process.argv[2]) || 30;
  console.table(await sql`select task, answer, count(*)::int as people from answers group by 1, 2 order by 1, 3 desc`);
  const plain = (s) => s.replace(/[\u0000-\u001f\u007f-\u009f]/g, " "); // notes come from strangers: no control codes in the terminal
  for (const r of await sql`select * from answers where note <> '' and created_at > now() - make_interval(days => ${days}) order by created_at desc`)
    console.log(`\n${r.created_at.toISOString().slice(0, 16)}  ${r.task}  ${r.answer}\n  ${plain(r.note)}`);
}
