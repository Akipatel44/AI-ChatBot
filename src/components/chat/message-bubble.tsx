import type { ClientChatMessage } from "@/lib/chat-types";

type MessageBubbleProps = {
  copied: boolean;
  isLastAssistantMessage: boolean;
  isLoading: boolean;
  message: ClientChatMessage;
  onCopy: (id: string, content: string) => void;
  onRegenerate: () => void;
};

function formatTimestamp(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Now";
  }

  return date.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function MessageBubble({
  copied,
  isLastAssistantMessage,
  isLoading,
  message,
  onCopy,
  onRegenerate,
}: MessageBubbleProps) {
  const isUser = message.role === "user";

  return (
    <div className={`message-enter flex ${isUser ? "justify-end" : "justify-start"}`}>
      <article
        className={`group max-w-[85%] rounded-2xl px-4 py-3 sm:max-w-[78%] ${
          isUser
            ? "rounded-br-md bg-[var(--user-bubble)] text-[var(--user-text)] shadow-[0_12px_30px_rgba(15,23,42,0.25)]"
            : "rounded-bl-md border border-[var(--panel-border)] bg-[var(--assistant-bubble)] text-[var(--foreground)]"
        } ${message.isError ? "border-rose-400/50 bg-rose-950/30 text-rose-100" : ""}`}
      >
        <p className="whitespace-pre-wrap break-words text-[15px] leading-6">
          {message.content}
        </p>

        <div
          className={`mt-2 flex items-center justify-between gap-4 text-[11px] ${
            isUser ? "text-white/75" : "text-[var(--muted)]"
          }`}
        >
          <span>{formatTimestamp(message.createdAt)}</span>

          {!isUser && (
            <div className="flex items-center gap-2 opacity-0 transition group-hover:opacity-100 focus-within:opacity-100">
              <button
                type="button"
                className="rounded-full border border-[var(--panel-border)] px-2 py-0.5 transition hover:border-[var(--accent)] hover:text-[var(--foreground)]"
                onClick={() => onCopy(message.id, message.content)}
              >
                {copied ? "Copied" : "Copy"}
              </button>

              {isLastAssistantMessage && !isLoading && !message.isError && (
                <button
                  type="button"
                  onClick={onRegenerate}
                  className="rounded-full border border-[var(--panel-border)] px-2 py-0.5 transition hover:border-[var(--accent)] hover:text-[var(--foreground)]"
                >
                  Regenerate
                </button>
              )}
            </div>
          )}
        </div>
      </article>
    </div>
  );
}
