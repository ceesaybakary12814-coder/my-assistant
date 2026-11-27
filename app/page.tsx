import Link from "next/link";

const capabilities = [
  ["Plan", "Turn reminders and everyday tasks into a clear next-step plan."],
  ["Understand", "Explain UK legal information in plain English with source links."],
  ["Prepare", "Organise evidence, deadlines and draft correspondence for review."],
];

export default function Home() {
  return (
    <main>
      <nav className="nav" aria-label="Main navigation">
        <strong>My Assistant</strong>
        <Link href="/assistant">Open assistant</Link>
      </nav>

      <section className="hero">
        <p className="eyebrow">UK personal assistance</p>
        <h1>Plan your day. Understand your options.</h1>
        <p className="lede">
          A calm workspace for personal tasks and general legal information across England and Wales,
          Scotland and Northern Ireland.
        </p>
        <Link className="button" href="/assistant">Start a conversation</Link>
      </section>

      <section className="cards" aria-label="Capabilities">
        {capabilities.map(([title, description]) => (
          <article className="card" key={title}>
            <h2>{title}</h2>
            <p>{description}</p>
          </article>
        ))}
      </section>

      <aside className="notice">
        <strong>Information, not legal advice.</strong> Always verify important or urgent matters with a
        qualified adviser. Emergency? Call 999. Crime reporting and crisis support may require specialist help.
      </aside>
    </main>
  );
}
