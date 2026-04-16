import "server-only";

import type { ChatSuccessData, ConversationTurn } from "@/lib/chat-types";

const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";
const REQUEST_TIMEOUT_MS = 20000;
const DEFAULT_MODEL = process.env.GROQ_MODEL ?? "llama-3.3-70b-versatile";

// Base system prompt used for normal mode
const BASE_SYSTEM_PROMPT =
  "You are a fast, practical AI assistant. Keep answers clear, accurate, and concise unless the user asks for depth.";

type GroqCompletionResponse = {
  model?: string;
  choices?: Array<{
    message?: {
      content?: string;
    };
  }>;
  usage?: {
    prompt_tokens?: number;
    completion_tokens?: number;
    total_tokens?: number;
  };
  error?: {
    message?: string;
  };
};

export class ChatServiceError extends Error {
  public readonly statusCode: number;
  public readonly code: string;

  constructor(message: string, statusCode: number, code: string) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
  }
}

function buildGroqMessages(
  message: string,
  history: ConversationTurn[],
  contextText?: string | null,
  mode?: string,
  contactFallback?: string | null,
) {
  if (mode === "context_only" && contextText) {
    const system = `You are a support assistant grounded to the provided knowledge ONLY. Use the knowledge exactly as provided. Do NOT invent answers. If the answer is not contained in the provided knowledge, reply exactly: "I don't know. Please contact: ${contactFallback ?? "support"}."`;

    return [
      { role: "system", content: system },
      { role: "system", content: `KNOWLEDGE:\n${contextText}` },
      ...history,
      { role: "user", content: message },
    ];
  }

  return [
    { role: "system", content: BASE_SYSTEM_PROMPT },
    ...history,
    { role: "user", content: message },
  ];
}

function mapUpstreamError(response: Response, upstreamMessage?: string): ChatServiceError {
  if (response.status === 401 || response.status === 403) {
    return new ChatServiceError(
      "Groq authentication failed. Check GROQ_API_KEY.",
      500,
      "AUTH_FAILURE",
    );
  }

  if (response.status === 429) {
    return new ChatServiceError(
      "Groq rate limit reached. Please retry shortly.",
      429,
      "RATE_LIMIT",
    );
  }

  if (response.status >= 500) {
    return new ChatServiceError(
      "Groq service is temporarily unavailable.",
      503,
      "UPSTREAM_UNAVAILABLE",
    );
  }

  return new ChatServiceError(
    upstreamMessage || "Groq request failed.",
    502,
    "UPSTREAM_ERROR",
  );
}

export async function requestGroqResponse({
  message,
  history,
  contextText,
  contextFallbackContact,
  mode,
}: {
  message: string;
  history: ConversationTurn[];
  contextText?: string | null;
  contextFallbackContact?: string | null;
  mode?: "normal" | "context_only" | "qa";
}): Promise<ChatSuccessData> {
  const apiKey = process.env.GROQ_API_KEY;

  if (!apiKey) {
    throw new ChatServiceError(
      "Server is missing GROQ_API_KEY configuration.",
      500,
      "MISSING_API_KEY",
    );
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  let response: Response;

  try {
    response = await fetch(GROQ_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: DEFAULT_MODEL,
        messages: buildGroqMessages(
          message,
          history,
          contextText ?? null,
          mode ?? "normal",
          contextFallbackContact ?? null,
        ),
        temperature: 0.6,
        max_tokens: 1024,
      }),
      signal: controller.signal,
    });
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      throw new ChatServiceError(
        "AI provider timed out. Please try again.",
        504,
        "TIMEOUT",
      );
    }

    throw new ChatServiceError(
      "Unable to reach AI provider.",
      502,
      "NETWORK_ERROR",
    );
  } finally {
    clearTimeout(timeout);
  }

  let payload: GroqCompletionResponse | null = null;

  try {
    payload = (await response.json()) as GroqCompletionResponse;
  } catch {
    payload = null;
  }

  if (!response.ok) {
    throw mapUpstreamError(response, payload?.error?.message);
  }

  const reply = payload?.choices?.[0]?.message?.content?.trim();

  if (!reply) {
    throw new ChatServiceError(
      "AI provider returned an empty response.",
      502,
      "EMPTY_RESPONSE",
    );
  }

  return {
    reply,
    model: payload?.model ?? DEFAULT_MODEL,
    usage: payload?.usage
      ? {
          promptTokens: payload.usage.prompt_tokens,
          completionTokens: payload.usage.completion_tokens,
          totalTokens: payload.usage.total_tokens,
        }
      : undefined,
  };
}
