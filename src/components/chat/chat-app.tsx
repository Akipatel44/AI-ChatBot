"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { ChatHeader } from "@/components/chat/chat-header";
import { ChatInput } from "@/components/chat/chat-input";
import { EmptyState } from "@/components/chat/empty-state";
import { MessageBubble } from "@/components/chat/message-bubble";
import { TypingIndicator } from "@/components/chat/typing-indicator";
import type {
  ChatApiResponse,
  ClientChatMessage,
  ConversationTurn,
} from "@/lib/chat-types";

const STORAGE_KEY = "pulsechat-history-v1";
const MAX_STORED_MESSAGES = 120;

function createMessage(
  role: ClientChatMessage["role"],
  content: string,
  isError = false,
): ClientChatMessage {
  const id =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(16).slice(2)}`;

  return {
    id,
    role,
    content,
    isError,
    createdAt: new Date().toISOString(),
  };
}

function toConversationTurns(messages: ClientChatMessage[]): ConversationTurn[] {
  return messages
    .filter((message) => !message.isError)
    .map((message) => ({
      role: message.role,
      content: message.content,
    }));
}

function isClientChatMessage(value: unknown): value is ClientChatMessage {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const item = value as Record<string, unknown>;

  return (
    (item.role === "user" || item.role === "assistant") &&
    typeof item.id === "string" &&
    typeof item.content === "string" &&
    typeof item.createdAt === "string" &&
    (item.isError === undefined || typeof item.isError === "boolean")
  );
}

function parseStoredMessages(rawValue: string | null): ClientChatMessage[] {
  if (!rawValue) {
    return [];
  }

  try {
    const parsed = JSON.parse(rawValue) as unknown;

    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed
      .filter((message) => isClientChatMessage(message))
      .slice(-MAX_STORED_MESSAGES);
  } catch {
    return [];
  }
}

export function ChatApp() {
  const [messages, setMessages] = useState<ClientChatMessage[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [copiedMessageId, setCopiedMessageId] = useState<string | null>(null);
  const [mode, setMode] = useState<"normal" | "context_only" | "qa">("normal");

  const messagesRef = useRef<ClientChatMessage[]>([]);
  const endOfMessagesRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  useEffect(() => {
    const stored = parseStoredMessages(localStorage.getItem(STORAGE_KEY));

    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMessages(stored);
  }, []);

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(messages.slice(-MAX_STORED_MESSAGES)),
    );
  }, [messages]);

  useEffect(() => {
    endOfMessagesRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "end",
    });
  }, [messages, isLoading]);

  const lastAssistantMessageId = useMemo(() => {
    for (let index = messages.length - 1; index >= 0; index -= 1) {
      const message = messages[index];

      if (message?.role === "assistant") {
        return message.id;
      }
    }

    return null;
  }, [messages]);

  const askAssistant = useCallback(
    async (message: string, history: ConversationTurn[]) => {
      setIsLoading(true);
      setErrorMessage(null);

      let response: Response;

      try {
        response = await fetch("/api/chat", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            message,
            history,
            mode,
          }),
        });
      } catch {
        const fallback = "Network error. Check connection and try again.";

        setErrorMessage(fallback);
        setMessages((previous) => [
          ...previous,
          createMessage("assistant", fallback, true),
        ]);
        setIsLoading(false);
        return;
      }

      let payload: ChatApiResponse | null = null;

      try {
        payload = (await response.json()) as ChatApiResponse;
      } catch {
        payload = null;
      }

      if (!response.ok || !payload || payload.status === "error") {
        const fallbackMessage =
          payload?.status === "error"
            ? payload.message
            : "The assistant could not generate a response.";

        setErrorMessage(fallbackMessage);
        setMessages((previous) => [
          ...previous,
          createMessage("assistant", fallbackMessage, true),
        ]);
        setIsLoading(false);
        return;
      }

      setMessages((previous) => [
        ...previous,
        createMessage("assistant", payload.data.reply),
      ]);
      setIsLoading(false);
    },
    [mode],
  );

  const handleSend = useCallback(
    async (seedMessage?: string) => {
      if (isLoading) {
        return;
      }

      const message = (seedMessage ?? inputValue).trim();

      if (!message) {
        return;
      }

      const history = toConversationTurns(messagesRef.current);

      setMessages((previous) => [...previous, createMessage("user", message)]);
      setInputValue("");
      await askAssistant(message, history);
    },
    [askAssistant, inputValue, isLoading],
  );

  const handleRegenerate = useCallback(async () => {
    if (isLoading) {
      return;
    }

    const currentMessages = messagesRef.current;
    let lastUserIndex = -1;

    for (let index = currentMessages.length - 1; index >= 0; index -= 1) {
      if (currentMessages[index]?.role === "user") {
        lastUserIndex = index;
        break;
      }
    }

    if (lastUserIndex < 0) {
      return;
    }

    const lastUserMessage = currentMessages[lastUserIndex];

    if (!lastUserMessage) {
      return;
    }

    setMessages(currentMessages.slice(0, lastUserIndex + 1));

    await askAssistant(
      lastUserMessage.content,
      toConversationTurns(currentMessages.slice(0, lastUserIndex)),
    );
  }, [askAssistant, isLoading]);

  const handleCopyMessage = useCallback(async (id: string, content: string) => {
    try {
      await navigator.clipboard.writeText(content);
      setCopiedMessageId(id);

      window.setTimeout(() => {
        setCopiedMessageId((currentValue) =>
          currentValue === id ? null : currentValue,
        );
      }, 1400);
    } catch {
      setCopiedMessageId(null);
    }
  }, []);

  const handleClearChat = useCallback(() => {
    if (isLoading) {
      return;
    }

    setMessages([]);
    setInputValue("");
    setErrorMessage(null);
    localStorage.removeItem(STORAGE_KEY);
  }, [isLoading]);

  return (
    <div className="mx-auto flex h-dvh w-full max-w-6xl flex-col px-4 py-4 sm:px-6 sm:py-5">
      <ChatHeader
        hasMessages={messages.length > 0}
        isLoading={isLoading}
        onClearChat={handleClearChat}
        mode={mode}
        onToggleMode={(m) => setMode(m)}
        onLoadFaq={async () => {
          // fetch public helpline.json and inject Q&A into chat
          try {
            const res = await fetch('/helpline.json');
            const doc = await res.json();
            if (Array.isArray(doc.quickAnswers)) {
              const items = doc.quickAnswers.slice(0, 10);
              const pairs: ClientChatMessage[] = [];
              for (const qa of items) {
                pairs.push(createMessage('user', qa.q));
                pairs.push(createMessage('assistant', qa.a));
              }

              setMessages((prev) => [...prev, ...pairs]);
            }
          } catch {
            // ignore
          }
        }}
      />

      <section className="glass-panel relative mt-4 flex flex-1 overflow-hidden rounded-[28px] border border-[var(--panel-border)]">
        <div className="atmospheric-grid pointer-events-none absolute inset-0 opacity-35" />

        <div className="relative flex h-full w-full flex-col">
          <div className="flex-1 overflow-y-auto px-4 pb-44 pt-5 sm:px-7 sm:pb-48 sm:pt-6">
            {messages.length === 0 ? (
              <EmptyState
                isLoading={isLoading}
                onSuggestionClick={(prompt) => {
                  void handleSend(prompt);
                }}
              />
            ) : (
              <div className="space-y-4">
                {messages.map((message) => (
                  <MessageBubble
                    key={message.id}
                    copied={copiedMessageId === message.id}
                    isLastAssistantMessage={
                      message.id === lastAssistantMessageId &&
                      message.role === "assistant"
                    }
                    isLoading={isLoading}
                    message={message}
                    onCopy={handleCopyMessage}
                    onRegenerate={() => {
                      void handleRegenerate();
                    }}
                  />
                ))}
                {isLoading && <TypingIndicator />}
              </div>
            )}

            <div ref={endOfMessagesRef} />
          </div>

          <div className="pointer-events-none absolute inset-x-0 bottom-28 h-24 bg-gradient-to-t from-[var(--panel-bg)] to-transparent" />

          <div className="absolute inset-x-0 bottom-0 border-t border-[var(--panel-border)] bg-[color:var(--panel-bg)]/95 p-3 backdrop-blur-xl sm:p-4">
            {errorMessage && (
              <p className="mb-2 px-2 text-xs text-rose-300">{errorMessage}</p>
            )}
            <ChatInput
              value={inputValue}
              isLoading={isLoading}
              onChange={setInputValue}
              onSend={() => {
                void handleSend();
              }}
            />
          </div>
        </div>
      </section>
    </div>
  );
}
