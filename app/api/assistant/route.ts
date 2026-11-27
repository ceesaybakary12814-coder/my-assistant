import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const maxDuration = 30;

const jurisdictions = ["england-wales", "scotland", "northern-ireland"] as const;
type Jurisdiction = (typeof jurisdictions)[number];

const jurisdictionNames: Record<Jurisdiction, string> = {
  "england-wales": "England and Wales",
  scotland: "Scotland",
  "northern-ireland": "Northern Ireland",
};

const sourceSets: Record<Jurisdiction, { title: string; url: string }[]> = {
  "england-wales": [
    { title: "GOV.UK", url: "https://www.gov.uk/" },
    { title: "Citizens Advice", url: "https://www.citizensadvice.org.uk/" },
    { title: "Legislation.gov.uk", url: "https://www.legislation.gov.uk/" },
  ],
  scotland: [
    { title: "mygov.scot", url: "https://www.mygov.scot/" },
    { title: "Citizens Advice Scotland", url: "https://www.cas.org.uk/" },
    { title: "Legislation.gov.uk", url: "https://www.legislation.gov.uk/" },
  ],
  "northern-ireland": [
    { title: "nidirect", url: "https://www.nidirect.gov.uk/" },
    { title: "Advice NI", url: "https://www.adviceni.net/" },
    { title: "Legislation.gov.uk", url: "https://www.legislation.gov.uk/" },
  ],
};

function makeFallbackAnswer(message: string, jurisdiction: Jurisdiction) {
  const lower = message.toLowerCase();
  const place = jurisdictionNames[jurisdiction];
  if (/\b(999|emergency|immediate danger|hurt myself|suicid)\b/.test(lower)) {
    return "If you or someone else is in immediate danger, call 999 now. If it is urgent but not life-threatening, contact NHS 111 in England, NHS 24 on 111 in Scotland, or NHS 111 in Wales. In Northern Ireland, contact your GP or out-of-hours GP service for urgent medical advice. I can help with other steps once you are safe.";
  }
  if (/\b(landlord|tenant|rent|evict|eviction|deposit|housing|repairs?)\b/.test(lower)) {
    return `I’m sorry you’re dealing with a housing issue. The rules differ across the UK, and the details matter. In ${place}, keep your tenancy agreement, messages, photographs and dated records. Communicate important requests in writing and keep copies. Before withholding rent, leaving, or responding to an eviction notice, check current official guidance and seek independent advice. If you have received a notice or court papers, act promptly: deadlines can be short. What happened, and have you received anything with a deadline?`;
  }
  if (/\b(work|employer|employment|dismiss|fired|redundan|pay|wage|discriminat|workplace)\b/.test(lower)) {
    return `I can help you organise the facts, but this is general information, not legal advice. Employment rules differ across the UK. Write down key dates and preserve your contract, payslips and relevant messages. Check current official guidance for ${place}. If you are considering a tribunal or formal claim, get advice promptly: time limits may be strict and depend on the claim. What happened, when, and where do you work?`;
  }
  if (/\b(consumer|refund|faulty|bought|purchase|trader|small claim|court|claim)\b/.test(lower)) {
    return `Keep proof of purchase, the terms and messages with the other party, and note what happened and what outcome you want. The process depends on the dispute and where it arose (${place}). Check current official guidance before starting a court claim because procedure, fees and deadlines can vary. What is the dispute about, when did it happen, and what response have you had?`;
  }
  if (/\b(plan|remind|schedule|week|today|task|organis)\b/.test(lower)) {
    return "I can help you make a plan. List the tasks and deadlines, and I’ll help break them into manageable next steps. This prototype does not save reminders or send notifications, so add important dates to your calendar.";
  }
  return `I can help organise everyday tasks or provide a general starting point for legal information in ${place}. Tell me what happened, where and when, any relevant deadlines, and what outcome you hope for. Avoid sharing account numbers, full addresses or other sensitive personal details. AI responses are not enabled until the server is configured with an API key.`;
}

function isJurisdiction(value: unknown): value is Jurisdiction {
  return typeof value === "string" && jurisdictions.includes(value as Jurisdiction);
}

async function getAIAnswer(message: string, jurisdiction: Jurisdiction) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return null;

  const endpoint = process.env.OPENAI_BASE_URL ?? "https://api.openai.com/v1/chat/completions";
  const model = process.env.OPENAI_MODEL ?? "gpt-4o-mini";
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20_000);

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      signal: controller.signal,
      body: JSON.stringify({
        model,
        temperature: 0.2,
        max_tokens: 700,
        messages: [
          {
            role: "system",
            content: `You are a personal assistant that can explain general legal information for ${jurisdictionNames[jurisdiction]}, UK. You are not a solicitor, do not claim to provide legal advice, and cannot determine a user's legal position or guarantee outcomes. State uncertainty and ask clarifying questions when facts or jurisdiction are unclear. Never invent laws, deadlines, case names, or citations. Do not claim to have checked current law or browsed the web. Encourage users to verify important points using official sources and to consult a qualified adviser for urgent, complex, or consequential matters. Do not request unnecessary sensitive personal data. For immediate danger, tell the user to call 999. For other tasks, help with planning and organisation. Be concise, empathetic, and use plain English. Clearly distinguish general information from tailored legal advice.`,
          },
          { role: "user", content: message },
        ],
      }),
    });

    if (!response.ok) {
      console.error("AI provider returned HTTP", response.status);
      throw new Error("AI provider request failed");
    }

    const data: unknown = await response.json();
    if (!data || typeof data !== "object" || !("choices" in data)) throw new Error("Invalid AI provider response");
    const choices = (data as { choices?: { message?: { content?: unknown } }[] }).choices;
    const answer = choices?.[0]?.message?.content;
    if (typeof answer !== "string" || !answer.trim()) throw new Error("AI provider returned an empty answer");
    return answer.trim();
  } finally {
    clearTimeout(timeout);
  }
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Please send a valid JSON request." }, { status: 400 });
  }

  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "A message and jurisdiction are required." }, { status: 400 });
  }

  const { message, jurisdiction } = body as { message?: unknown; jurisdiction?: unknown };
  if (typeof message !== "string" || !message.trim()) {
    return NextResponse.json({ error: "Please enter a message." }, { status: 400 });
  }
  if (message.length > 4000) {
    return NextResponse.json({ error: "Messages must be 4,000 characters or fewer." }, { status: 413 });
  }
  if (!isJurisdiction(jurisdiction)) {
    return NextResponse.json({ error: "Choose a supported UK jurisdiction." }, { status: 400 });
  }

  try {
    const aiAnswer = await getAIAnswer(message.trim(), jurisdiction);
    return NextResponse.json({
      answer: aiAnswer ?? makeFallbackAnswer(message.trim(), jurisdiction),
      sources: sourceSets[jurisdiction],
      jurisdiction,
      provider: aiAnswer ? "openai-compatible" : "fallback",
      disclaimer: "General information only; not legal advice.",
    });
  } catch (error) {
    console.error("Assistant generation failed", error instanceof Error ? error.message : "Unknown error");
    return NextResponse.json({ error: "The assistant is temporarily unavailable. Please try again later." }, { status: 502 });
  }
}
