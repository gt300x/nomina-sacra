import Link from "next/link";
export default function NotFound() {
  return <div className="prose"><h1>We don’t have that text</h1><p>It may not mention Jesus or Christ, or the number may be mistyped. <Link href="/texts">Search the collection</Link>.</p></div>;
}
