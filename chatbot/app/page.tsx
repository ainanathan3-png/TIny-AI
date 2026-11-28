"use client";

import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import Link from "next/link";
import styles from "./page.module.css";

type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
};

const suggestions = [
  "Explain a tricky idea in simple terms",
  "Help me brainstorm a creative project",
  "Write a polite email for me",
];

export default function Home() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const endOfMessages = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endOfMessages.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  async function sendMessage(text: string) {
    const content = text.trim();
    if (!content || isLoading) return;

    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content,
    };
    const conversation = [...messages, userMessage];

    setMessages(conversation);
    setDraft("");
    setError("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: conversation.map(({ role, content: message }) => ({
            role,
            content: message,
          })),
        }),
      });
      const payload: unknown = await response.json();

      if (!response.ok) {
        const message =
          isRecord(payload) && typeof payload.error === "string"
            ? payload.error
            : "The assistant couldn't reply. Please try again.";
        throw new Error(message);
      }

      if (!isRecord(payload) || typeof payload.reply !== "string") {
        throw new Error("The assistant returned an invalid response. Please try again.");
      }

      setMessages([
        ...conversation,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content: payload.reply,
        },
      ]);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "The assistant couldn't reply. Please try again.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void sendMessage(draft);
  }

  function handleComposerKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      event.currentTarget.form?.requestSubmit();
    }
  }

  function startNewChat() {
    setMessages([]);
    setDraft("");
    setError("");
  }

  const hasMessages = messages.length > 0;

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <Link className={styles.brand} href="/" aria-label="Tiny AI home">
          <span className={styles.brandMark} aria-hidden="true">✦</span>
          <span>Tiny AI</span>
        </Link>
        <div className={styles.headerActions}>
          <span className={styles.status}><span /> AI assistant</span>
          {hasMessages && (
            <button className={styles.newChatButton} onClick={startNewChat} type="button">
              New chat
            </button>
          )}
        </div>
      </header>

      <section className={styles.chat} aria-label="Chat with Tiny AI">
        {!hasMessages ? (
          <div className={styles.welcome}>
            <div className={styles.welcomeMark} aria-hidden="true">✦</div>
            <p className={styles.eyebrow}>YOUR AI, READY WHEN YOU ARE</p>
            <h1>What can I help with?</h1>
            <p className={styles.welcomeCopy}>
              Ask a question, explore an idea, or get a hand with something you&apos;re working on.
            </p>
            <div className={styles.suggestions}>
              {suggestions.map((suggestion) => (
                <button
                  className={styles.suggestion}
                  key={suggestion}
                  onClick={() => void sendMessage(suggestion)}
                  type="button"
                >
                  <span>{suggestion}</span>
                  <span aria-hidden="true">↗</span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className={styles.transcript} role="log" aria-live="polite" aria-relevant="additions">
            {messages.map((message) => (
              <article
                className={`${styles.message} ${message.role === "user" ? styles.userMessage : ""}`}
                key={message.id}
              >
                {message.role === "assistant" && (
                  <div className={styles.assistantAvatar} aria-hidden="true">✦</div>
                )}
                <div className={styles.messageContent}>
                  <p className={styles.messageLabel}>{message.role === "user" ? "You" : "Tiny AI"}</p>
                  <p className={styles.messageText}>{message.content}</p>
                </div>
              </article>
            ))}
            {isLoading && (
              <div className={styles.message} aria-label="Tiny AI is thinking">
                <div className={styles.assistantAvatar} aria-hidden="true">✦</div>
                <div className={styles.typing} aria-hidden="true">
                  <span /><span /><span />
                </div>
              </div>
            )}
            <div ref={endOfMessages} />
          </div>
        )}
      </section>

      <div className={styles.composerArea}>
        {error && <p className={styles.error} role="alert">{error}</p>}
        <form className={styles.composer} onSubmit={handleSubmit}>
          <label className={styles.visuallyHidden} htmlFor="message">Message Tiny AI</label>
          <textarea
            autoComplete="off"
            id="message"
            maxLength={6000}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={handleComposerKeyDown}
            placeholder="Message Tiny AI..."
            rows={1}
            value={draft}
          />
          <button
            aria-label="Send message"
            className={styles.sendButton}
            disabled={!draft.trim() || isLoading}
            type="submit"
          >
            <span aria-hidden="true">↑</span>
          </button>
        </form>
        <p className={styles.disclaimer}>
          Tiny AI can make mistakes. Avoid sharing sensitive information.
        </p>
      </div>
    </main>
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}
