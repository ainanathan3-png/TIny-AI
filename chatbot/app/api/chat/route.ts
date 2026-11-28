import { NextResponse } from "next/server";

const MAX_MESSAGES = 20;
const MAX_MESSAGE_LENGTH = 6000;
const MAX_TOTAL_LENGTH = 20000;

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

export async function POST(request: Request) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "The chatbot is not configured yet. Add OPENAI_API_KEY to the server environment." },
      { status: 503 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Send a valid JSON request." }, { status: 400 });
  }

  if (!isRecord(body) || !Array.isArray(body.messages) || body.messages.length === 0) {
    return NextResponse.json({ error: "Add a message before sending." }, { status: 400 });
  }

  const rawMessages = body.messages.slice(-MAX_MESSAGES);
  const messages: ChatMessage[] = [];
  let totalLength = 0;

  for (const item of rawMessages) {
    if (
      !isRecord(item) ||
      (item.role !== "user" && item.role !== "assistant") ||
      typeof item.content !== "string"
    ) {
      return NextResponse.json({ error: "The conversation contains an invalid message." }, { status: 400 });
    }

    const content = item.content.trim();
    if (!content || content.length > MAX_MESSAGE_LENGTH) {
      return NextResponse.json(
        { error: `Each message must be between 1 and ${MAX_MESSAGE_LENGTH} characters.` },
        { status: 400 },
      );
    }

    totalLength += content.length;
    if (totalLength > MAX_TOTAL_LENGTH) {
      return NextResponse.json({ error: "This conversation is too long. Start a new chat." }, { status: 413 });
    }

    messages.push({ role: item.role, content });
  }

  let providerResponse: Response;
  try {
    providerResponse = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-4o-mini",
        instructions: "You are Tiny AI, a friendly and helpful assistant. Be clear, concise, and honest.",
        input: messages,
        max_output_tokens: 500,
        store: false,
      }),
      cache: "no-store",
    });
  } catch (error) {
    console.error("Unable to reach the OpenAI API:", error);
    return NextResponse.json(
      { error: "Couldn't reach the AI service. Check the server connection and try again." },
      { status: 502 },
    );
  }

  let result: unknown;
  try {
    result = await providerResponse.json();
  } catch {
    return NextResponse.json({ error: "The AI service returned an unreadable response." }, { status: 502 });
  }

  if (!providerResponse.ok) {
    const status = providerResponse.status === 401 ? 503 : 502;
    const error =
      providerResponse.status === 401
        ? "The AI API key was rejected. Check OPENAI_API_KEY in the server settings."
        : providerResponse.status === 429
          ? "The AI usage limit was reached. Check your API account's billing and limits."
          : "The AI service returned an error. Check the server logs and try again.";
    return NextResponse.json({ error }, { status });
  }

  const reply = getReply(result);
  if (!reply) {
    return NextResponse.json({ error: "The AI service returned an empty reply." }, { status: 502 });
  }

  return NextResponse.json({ reply });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function getReply(value: unknown): string {
  if (!isRecord(value) || !Array.isArray(value.output)) {
    return "";
  }

  return value.output
    .flatMap((item) => {
      if (!isRecord(item) || !Array.isArray(item.content)) {
        return [];
      }
      return item.content.flatMap((part) =>
        isRecord(part) && part.type === "output_text" && typeof part.text === "string"
          ? [part.text]
          : [],
      );
    })
    .join("")
    .trim();
}
