# My Assistant

A UK-focused personal assistant and legal-information prototype, built with Next.js and TypeScript.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Current features

- Responsive landing page and conversational assistant UI
- Jurisdiction selector for England and Wales, Scotland, and Northern Ireland
- Server-side `POST /api/assistant` endpoint with input validation and topic-based responses
- Links to official and independent UK information services
- Prominent legal-information disclaimer and emergency signposting

## Important limitations

This is an early prototype. The assistant uses simple topic matching; it is **not connected to a generative AI model**, does not save conversations, provide reminders, or verify current law. Source links are starting points, not citations to a specific legal rule. It is not a solicitor and does not provide legal advice. Do not rely on it for legal decisions or deadlines. Consult a qualified adviser for advice tailored to your circumstances.

Before production, add automated tests, privacy and security review, authoritative source retrieval with freshness checks, data-retention controls, accessibility testing, and appropriate professional/regulatory review.
