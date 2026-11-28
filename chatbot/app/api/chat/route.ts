import { NextResponse } from "next/server";

const MAX_MESSAGES = 20;
const MAX_MESSAGE_LENGTH = 6000;
const MAX_TOTAL_LENGTH = 20000;

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

export async function POST(request: Request) {
  if (process.env.VERCEL) {
    return NextResponse.json(
      { error: "Local AI runs only on your computer. Start the app at http://localhost:3000 with Ollama running." },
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

  let ollamaResponse: Response;
  try {
    ollamaResponse = await fetch("http://127.0.0.1:11434/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "qwen2.5:0.5b",
        messages: [
          {
            role: "system",
            content: "You are Tiny AI, a friendly and helpful assistant. Be clear, concise, and honest.",
          },
          ...messages,
        ],
        stream: false,
        options: {
          num_predict: 500,
          temperature: 0.7,
        },
      }),
      cache: "no-store",
    });
  } catch (error) {
    console.error("Unable to reach the local Ollama service:", error);
    return NextResponse.json(
      { error: "Ollama is not running. Install Ollama, run `ollama pull qwen2.5:0.5b`, then try again." },
      { status: 503 },
    );
  }

  let result: unknown;
  try {
    result = await ollamaResponse.json();
  } catch {
    return NextResponse.json({ error: "Ollama returned an unreadable response." }, { status: 502 });
  }

  if (!ollamaResponse.ok) {
    const status = ollamaResponse.status === 404 ? 503 : 502;
    const error = ollamaResponse.status === 404
      ? "The Qwen model is not installed. Run `ollama pull qwen2.5:0.5b` and try again."
      : `Ollama returned an error (HTTP ${ollamaResponse.status}). Check that the local service is running.`;
    return NextResponse.json({ error }, { status });
  }

  const reply = getReply(result);
  if (!reply) {
    return NextResponse.json({ error: "The local model returned an empty reply." }, { status: 502 });
  }

  return NextResponse.json({ reply });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function getReply(value: unknown): string {
  if (!isRecord(value) || !isRecord(value.message) || typeof value.message.content !== "string") {
    return "";
  }
  return value.message.content.trim();
}
