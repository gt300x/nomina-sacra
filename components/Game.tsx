"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { saveAnswer, type Saved } from "@/app/actions";
import { browserId, record, useCasebook, type Verdict } from "@/lib/casebook";
import type { Case, Side } from "@/lib/cases";

type Props = { c: Case; next: { id: string; question: string } | null; book: boolean };

export function Game({ c, next, book }: Props) {
  const [calls, setCalls] = useState<Side[]>([]);
  const [read, setRead] = useState(false); // has the visitor seen our view of the last clue?
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [saved, setSaved] = useState<Saved | null>(null);
  const before = useCasebook()[c.id];
  const focus = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  const names: Record<Side, string> = { yes: c.yes, no: c.no, neither: "Doesn’t help" };
  const said: Record<Verdict, string> = { yes: c.yes, no: c.no, unsure: "Can’t tell" };
  const at = read ? calls.length - 1 : calls.length;
  const clue = c.clues[at];
  const tilt = calls.reduce((n, s) => n + (s === "yes" ? 1 : s === "no" ? -1 : 0), 0);

  useEffect(() => { if (moved.current) focus.current?.focus(); }, [at, read, verdict]);

  const sort = (s: Side) => { moved.current = true; setCalls([...calls, s]); setRead(true); };
  const decide = async (v: Verdict) => {
    moved.current = true; setVerdict(v); record(c.id, v);
    try { setSaved(await saveAnswer({ task: `case:${c.id}`, answer: v, browser: browserId() })); } catch { setSaved("down"); }
  };
  const again = () => { moved.current = true; setCalls([]); setRead(false); setVerdict(null); setSaved(null); };

  if (verdict) return (
    <div className={`reveal ${c.answer ? "solved" : "open"}`}>
      <p className="kicker">You said: {said[verdict]}</p>
      <h2 ref={focus} tabIndex={-1}>{!c.answer ? "Nobody has settled this one" : verdict === "unsure" ? `The answer: ${names[c.answer].toLowerCase()}` : verdict === c.answer ? "You got it" : "The evidence went the other way"}</h2>
      <p>{c.ending}</p>
      {!c.answer && <p>{saved === "saved" || saved === "repeat" ? "Your verdict is saved. It helps us choose what to check next, but it can’t prove anything by itself." : saved === null ? "Saving your verdict…" : "We couldn’t save your verdict this time, but it’s in your case book on this device."}</p>}
      <p className="actions">
        {book && <Link className="button" href={`/help#${c.id}`}>Help us check a book</Link>}
        {next && <Link className="button" href={`/cases/${next.id}`}>Next case</Link>}
        <Link href={`/leads/${c.lead}`}>See all the evidence</Link>
        <button type="button" className="plain" onClick={again}>Try again</button>
      </p>
    </div>
  );

  return (
    <div className="game">
      {before && calls.length === 0 && <p className="fine">Last time you said: {said[before]}.</p>}
      {clue ? (
        <div className="clue">
          <p className="kicker">Clue {at + 1} of {c.clues.length}</p>
          <h2 ref={focus} tabIndex={-1}>{clue.text}</h2>
          {read ? (
            <div className="answer">
              <p><strong>{calls[at] === clue.side ? "We filed it there too." : `We filed it under “${names[clue.side]}”.`}</strong> {clue.why}</p>
              <button type="button" onClick={() => { moved.current = true; setRead(false); }}>{at + 1 < c.clues.length ? "Next clue" : "Give your verdict"}</button>
            </div>
          ) : (
            <div role="group" aria-label="Which way does this clue point?"><p>Which way does it point?</p>
              <div className="choices">{(["yes", "no", "neither"] as Side[]).map((s) => <button type="button" key={s} onClick={() => sort(s)}>{names[s]}</button>)}</div></div>
          )}
        </div>
      ) : (
        <div className="clue final">
          <p className="kicker">That’s all the evidence</p>
          <h2 ref={focus} tabIndex={-1}>What’s your verdict?</h2>
          <div className="choices">{(["yes", "no", "unsure"] as Verdict[]).map((v) => <button type="button" key={v} onClick={() => decide(v)}>{said[v]}</button>)}</div>
        </div>
      )}
      {calls.length > 0 && (
        <div className="scale">
          <svg viewBox="0 0 300 74" role="img" aria-label={`Your clues: ${calls.filter((s) => s === "yes").length} for ${c.yes}, ${calls.filter((s) => s === "no").length} for ${c.no}`}>
            <path d="M150 26 L168 72 H132 Z" className="post" />
            <g style={{ transform: `rotate(${Math.max(-3, Math.min(3, -tilt)) * 4}deg)`, transformOrigin: "150px 26px" }} className="beam">
              <rect x="20" y="22" width="260" height="8" rx="4" />
              {calls.map((s, i) => { const k = calls.slice(0, i).filter((x) => x === s).length; return s !== "neither" && <circle key={i} r="9" cy="12" cx={s === "yes" ? 32 + k * 21 : 268 - k * 21} className={s} />; })}
            </g>
          </svg>
          <div className="piles">
            {(["yes", "no"] as Side[]).map((s) => (
              <div key={s}><h3>{names[s]}</h3><ul>{c.clues.map((k, i) => calls[i] === s && <li key={i}>{k.text}</li>)}</ul></div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
