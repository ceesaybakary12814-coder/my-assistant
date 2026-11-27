"use client";

import { FormEvent, useState } from "react";

type Jurisdiction = "england-wales" | "scotland" | "northern-ireland";
type Message = { role: "user" | "assistant"; content: string; sources?: { title: string; url: string }[] };

const jurisdictions: { value: Jurisdiction; label: string }[] = [
  { value: "england-wales", label: "England and Wales" },
  { value: "scotland", label: "Scotland" },
  { value: "northern-ireland", label: "Northern Ireland" },
];

const starters = ["I have a problem with my landlord", "Help me understand an employment issue", "I need help planning my week"];

export default function AssistantPage() {
  const [jurisdiction, setJurisdiction] = useState<Jurisdiction>("england-wales");
  const [messages, setMessages] = useState<Message[]>([
    { role: "assistant", content: "Hi, I’m your personal assistant. I can help organise everyday tasks and explain general UK legal information. What would you like help with?" },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function sendMessage(event?: FormEvent, text = input) {
    event?.preventDefault();
    const message = text.trim();
    if (!message || loading) return;
    setMessages((current) => [...current, { role: "user", content: message }]);
    setInput("");
    setError("");
    setLoading(true);
    try {
      const response = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, jurisdiction }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "The assistant could not respond. Please try again.");
      setMessages((current) => [...current, { role: "assistant", content: data.answer, sources: data.sources }]);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="assistant-shell">
      <header className="assistant-header">
        <a className="back-link" href="/">← My Assistant</a>
        <label className="jurisdiction-picker">
          <span>Jurisdiction</span>
          <select value={jurisdiction} onChange={(event) => setJurisdiction(event.target.value as Jurisdiction)}>
            {jurisdictions.map((item) => <option value={item.value} key={item.value}>{item.label}</option>)}
          </select>
        </label>
      </header>

      <section className="chat-panel" aria-label="Assistant conversation">
        <div className="chat-heading">
          <p className="eyebrow">Personal assistant</p>
          <h1>How can I help?</h1>
          <p>Ask a question, organise a task, or get a plain-English starting point.</p>
        </div>
        <div className="message-list" aria-live="polite" aria-relevant="additions">
          {messages.map((message, index) => (
            <article className={`message ${message.role}`} key={`${message.role}-${index}`}>
              <span className="message-label">{message.role === "assistant" ? "Assistant" : "You"}</span>
              <p>{message.content}</p>
              {message.sources && message.sources.length > 0 && (
                <div className="source-list"><strong>Official starting points</strong>
                  <ul>{message.sources.map((source) => <li key={source.url}><a href={source.url} target="_blank" rel="noreferrer">{source.title} ↗</a></li>)}</ul>
                </div>
              )}
            </article>
          ))}
          {loading && <div className="message assistant" role="status"><span className="message-label">Assistant</span><p>Thinking…</p></div>}
        </div>
        {messages.length === 1 && <div className="starter-list">{starters.map((starter) => <button key={starter} onClick={() => void sendMessage(undefined, starter)}>{starter}</button>)}</div>}
        {error && <p className="error-message" role="alert">{error}</p>}
        <form className="composer" onSubmit={(event) => void sendMessage(event)}>
          <label className="visually-hidden" htmlFor="message">Your message</label>
          <textarea id="message" value={input} onChange={(event) => setInput(event.target.value)} placeholder="Write a message…" rows={2} maxLength={4000} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); void sendMessage(); } }} />
          <button type="submit" disabled={loading || !input.trim()}>{loading ? "Sending…" : "Send"}</button>
          <span className="input-hint">Enter to send · Shift + Enter for a new line</span>
        </form>
        <aside className="legal-notice"><strong>General information only.</strong> This prototype is not a solicitor and does not provide legal advice. Laws and deadlines depend on your circumstances. Verify information with an official source or qualified adviser; seek urgent professional help where needed.</aside>
      </section>
    </main>
  );
}
