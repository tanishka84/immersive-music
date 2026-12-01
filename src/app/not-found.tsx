import Link from "next/link";

export default function NotFound() {
  return (
    <main className="wrap missing-page">
      <h1>Page unavailable</h1>
      <Link className="btn btn--primary" href="/">Open the listening room</Link>
    </main>
  );
}
