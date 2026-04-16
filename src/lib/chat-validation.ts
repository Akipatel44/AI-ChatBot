import type { ConversationTurn } from "@/lib/chat-types";

export const MAX_MESSAGE_LENGTH = 4000;
const MAX_HISTORY_ITEMS = 24;

type ValidationSuccess = {
  ok: true;
  value: {
    message: string;
    history: ConversationTurn[];
  };
};

type ValidationFailure = {
  ok: false;
  error: string;
};

type ValidationResult = ValidationSuccess | ValidationFailure;

function sanitizeTurn(turn: unknown): ConversationTurn | null {
  if (typeof turn !== "object" || turn === null) {
    return null;
  }

  const maybeTurn = turn as {
    role?: unknown;
    content?: unknown;
  };

  if (maybeTurn.role !== "user" && maybeTurn.role !== "assistant") {
    return null;
  }

  if (typeof maybeTurn.content !== "string") {
    return null;
  }

  const normalizedContent = maybeTurn.content.trim();

  if (!normalizedContent || normalizedContent.length > MAX_MESSAGE_LENGTH) {
    return null;
  }

  return {
    role: maybeTurn.role,
    content: normalizedContent,
  };
}

export function validateChatRequest(body: unknown): ValidationResult {
  if (typeof body !== "object" || body === null) {
    return {
      ok: false,
      error: "Request body must be a JSON object.",
    };
  }

  const maybeBody = body as {
    message?: unknown;
    history?: unknown;
  };

  if (typeof maybeBody.message !== "string") {
    return {
      ok: false,
      error: "Field 'message' is required and must be a string.",
    };
  }

  const normalizedMessage = maybeBody.message.trim();

  if (!normalizedMessage) {
    return {
      ok: false,
      error: "Message cannot be empty.",
    };
  }

  if (normalizedMessage.length > MAX_MESSAGE_LENGTH) {
    return {
      ok: false,
      error: `Message exceeds ${MAX_MESSAGE_LENGTH} characters.`,
    };
  }

  if (maybeBody.history !== undefined && !Array.isArray(maybeBody.history)) {
    return {
      ok: false,
      error: "Field 'history' must be an array when provided.",
    };
  }

  const historyInput = maybeBody.history ?? [];

  if (historyInput.length > MAX_HISTORY_ITEMS) {
    return {
      ok: false,
      error: `History exceeds ${MAX_HISTORY_ITEMS} messages.`,
    };
  }

  const history = historyInput
    .map((item) => sanitizeTurn(item))
    .filter((item): item is ConversationTurn => item !== null);

  if (history.length !== historyInput.length) {
    return {
      ok: false,
      error: "History entries must include valid role and non-empty content.",
    };
  }

  return {
    ok: true,
    value: {
      message: normalizedMessage,
      history,
    },
  };
}
