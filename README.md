# My Assistant

A UK-focused personal assistant and legal-information prototype, built with Next.js and TypeScript.

## Run locally

```bash
npm install
cp .env.example .env.local
# Add your server-side provider key to .env.local to enable live AI
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Current features

- Responsive landing page and conversational assistant UI
- Jurisdiction selector for England and Wales, Scotland, and Northern Ireland
- Server-side `POST /api/assistant` endpoint with validation and timeout handling
- Optional OpenAI-compatible chat completions integration, configured with server-only `OPENAI_API_KEY`
- Topic-based fallback responses when no key is configured
- Links to official and independent UK information services
- Prominent legal-information disclaimer and emergency signposting

## AI provider configuration

Set `OPENAI_API_KEY` in the deployment platform's server-side environment settings. Optionally set `OPENAI_MODEL` and `OPENAI_BASE_URL` for a compatible provider. Do not use a `NEXT_PUBLIC_` prefix for the secret. No provider key is needed to run the local fallback. Provider requests receive the user message and selected jurisdiction; do not enter sensitive personal information.

## Important limitations

This is an early prototype. AI output can be inaccurate or incomplete and has not been validated as legal guidance. The assistant does not browse or verify current law; source links are general starting points, not citations to specific legal rules. It does not save conversations, provide reminders, or replace a solicitor or qualified adviser. Do not rely on it for legal decisions or deadlines. Consult a qualified adviser for advice tailored to your circumstances.

Before production, add automated tests, request rate limiting and abuse controls, privacy and security review, authoritative source retrieval with freshness checks, data-retention controls, accessibility testing, and appropriate professional/regulatory review.
