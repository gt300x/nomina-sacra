"use client";
import { useState } from "react";
import { saveAnswer } from "@/app/actions";
import { browserId } from "@/lib/casebook";

const OPTIONS = [["mentions", "It mentions it"], ["absent", "It doesn’t"], ["unsure", "I’m not sure"]] as const;
const MESSAGE = {
  saved: "Sent. Thank you. We’ll check it against the case and update the file if it changes anything.",
  repeat: "You’ve already sent an answer for this book from this browser.",
  refused: "That didn’t go through. Please choose an answer and keep the note under 1,000 characters.",
  busy: "We’ve had a lot of answers this hour. Please try again later.",
  down: "We couldn’t save that just now. Your text is still here, so please try again in a minute.",
};
export function BookCheck({ id }: { id: string }) {
  const [state, setState] = useState<keyof typeof MESSAGE | "sending" | null>(null);
  async function send(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget), get = (k: string) => String(f.get(k) ?? "");
    setState("sending");
    try { setState(await saveAnswer({ task: `book:${id}`, answer: get("answer"), note: get("note"), website: get("website"), browser: browserId() })); } catch { setState("down"); }
  }
  if (state === "saved" || state === "repeat") return <p role="status" className="sent">{MESSAGE[state]}</p>;
  return (
    <form className="check" onSubmit={send}>
      <fieldset><legend>What did you find?</legend>
        {OPTIONS.map(([v, l]) => <label key={v} className="radio"><input type="radio" name="answer" value={v} required />{l}</label>)}</fieldset>
      <label>What does it say?<textarea name="note" rows={3} maxLength={1000} placeholder="Copy the sentence, with the page number" /></label>
      <label className="trap" aria-hidden="true">Leave this empty<input name="website" tabIndex={-1} autoComplete="off" /></label>
      <button disabled={state === "sending"}>{state === "sending" ? "Sending…" : "Send what I found"}</button>
      <p role="status">{state && state !== "sending" ? MESSAGE[state] : ""}</p>
    </form>
  );
}
