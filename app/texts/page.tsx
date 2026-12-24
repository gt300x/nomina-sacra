import type { Metadata } from "next";
import { Suspense } from "react";
import { Browser } from "@/components/Browser";
import { rows } from "@/lib/data";

export const metadata: Metadata = { title: "Texts" };
export default function Page() {
  return (
    <>
      <h1>Texts</h1>
      <p className="intro">“Needs a translation” means papyri.info has none on file. A printed edition may still include one.</p>
      <Suspense fallback={<p>Loading the list…</p>}><Browser rows={rows} /></Suspense>
    </>
  );
}
