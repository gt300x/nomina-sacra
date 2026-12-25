"use client";
import { useRouter } from "next/navigation";

export function Surprise({ ids }: { ids: string[] }) {
  const router = useRouter();
  return <button type="button" onClick={() => router.push(`/texts/${ids[Math.floor(Math.random() * ids.length)]}`)}>Show me something</button>;
}
