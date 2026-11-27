import { NextResponse } from "next/server";

const jurisdictions = ["england-wales", "scotland", "northern-ireland"] as const;
type Jurisdiction = (typeof jurisdictions)[number];

const jurisdictionNames: Record<Jurisdiction, string> = {
  "england-wales": "England and Wales",
  scotland: "Scotland",
  "northern-ireland": "Northern Ireland",
};

const sourceSets: Record<Jurisdiction, { title: string; url: string }[]> = {
  "england-wales": [
    { title: "GOV.UK — work, benefits and services", url: "https://www.gov.uk/" },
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

function makeAnswer(message: string, jurisdiction: Jurisdiction) {
  const lower = message.toLowerCase();
  const place = jurisdictionNames[jurisdiction];
  if (/\b(999|emergency|immediate danger|hurt myself|suicid)\b/.test(lower)) {
    return "If you or someone else is in immediate danger, call 999 now. If this is a health emergency, contact NHS 111 for urgent advice when it is not life-threatening. I can help with other next steps once you are safe.";
  }

  if (/\b(landlord|tenant|rent|evict|eviction|deposit|housing|repairs?)\b/.test(lower)) {
    return `I’m sorry you’re dealing with a housing issue. The rules and routes differ across the UK, and the details matter. In ${place}, consider: (1) keep your tenancy agreement, messages, photographs and a dated record of events; (2) communicate important requests in writing and keep copies; (3) check the official housing guidance and get independent advice before withholding rent, leaving, or responding to an eviction notice. If you have received a notice or court papers, act promptly and speak to a qualified housing adviser—the applicable deadlines can be short. What happened, and have you received anything with a deadline?`;
  }

  if (/\b(work|employer|employment|dismiss|fired|redundan|pay|wage|discriminat|workplace)\b/.test(lower)) {
    return `I can help you organise the facts, but this is general information rather than legal advice. Employment rules differ across the UK. Write down key dates, preserve your contract, payslips and relevant messages, and check the official guidance for ${place}. If you are considering a tribunal or formal claim, get advice quickly: time limits may be strict and depend on the claim. What happened, when did it happen, and where do you work?`;
  }

  if (/\b(consumer|refund|faulty|bought|purchase|trader|small claim|court|claim)\b/.test(lower)) {
    return `A useful first step is to keep proof of purchase, the terms, and all messages with the other party, then set out what happened and what outcome you want. The process depends on the type of dispute and where in the UK it arose (${place}). Check the relevant official guidance before starting a court claim, because procedure, fees and deadlines can vary. Tell me what you bought or what the dispute concerns, when it happened, and what response you have had so far.`;
  }

  if (/\b(plan|remind|schedule|week|today|task|organis)\b/.test(lower)) {
    return "I can help you make a plan. List the tasks and any deadlines, and I’ll help break them into manageable next steps. This prototype does not save reminders or send notifications yet, so please add important dates to your calendar.";
  }

  return `I can help organise everyday tasks or provide a general starting point for legal information in ${place}. To make the response useful, tell me what happened, where it happened, relevant dates or deadlines, and what outcome you are hoping for. Please avoid sharing account numbers, full addresses, or other sensitive personal details. This prototype uses a limited topic-based response flow and is not connected to a live AI model.`;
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
  if (typeof jurisdiction !== "string" || !jurisdictions.includes(jurisdiction as Jurisdiction)) {
    return NextResponse.json({ error: "Choose a supported UK jurisdiction." }, { status: 400 });
  }

  const selectedJurisdiction = jurisdiction as Jurisdiction;
  return NextResponse.json({
    answer: makeAnswer(message.trim(), selectedJurisdiction),
    sources: sourceSets[selectedJurisdiction],
    jurisdiction: selectedJurisdiction,
    disclaimer: "General information only; not legal advice.",
  });
}
