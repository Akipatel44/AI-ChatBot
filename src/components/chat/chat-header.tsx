type ChatHeaderProps = {
  hasMessages: boolean;
  isLoading: boolean;
  onClearChat: () => void;
  mode: "normal" | "context_only" | "qa";
  onToggleMode: (mode: "normal" | "context_only" | "qa") => void;
  onLoadFaq: () => void;
};

export function ChatHeader({
  hasMessages,
  isLoading,
  onClearChat,
  mode,
  onToggleMode,
  onLoadFaq,
}: ChatHeaderProps) {
  return (
    <header className="glass-panel flex items-center justify-between gap-4 rounded-2xl border border-[var(--panel-border)] px-4 py-3 sm:px-5">
      <div className="min-w-0">
        <p className="text-xs uppercase tracking-[0.22em] text-[var(--muted)]">
          AI Assistant
        </p>
        <h1 className="mt-1 text-lg font-semibold text-[var(--foreground)] sm:text-xl">
          PulseChat by Groq
        </h1>
      </div>

      <div className="flex items-center gap-3">
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 rounded-full border border-[var(--panel-border)] px-3 py-1 text-xs text-[var(--muted)]">
            <input
              type="checkbox"
              checked={mode !== "normal"}
              onChange={(e) => onToggleMode(e.target.checked ? "context_only" : "normal")}
              className="h-4 w-4"
            />
            <span className="hidden sm:inline">Context-only</span>
          </label>

          <button
            type="button"
            onClick={onLoadFaq}
            disabled={isLoading}
            className="rounded-full border border-[var(--panel-border)] px-3 py-1.5 text-xs font-medium text-[var(--foreground)] transition hover:border-[var(--accent)] hover:text-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-40"
          >
            Load FAQ
          </button>
        </div>
        <button
          type="button"
          onClick={onClearChat}
          disabled={!hasMessages || isLoading}
          className="rounded-full border border-[var(--panel-border)] px-3 py-1.5 text-xs font-medium text-[var(--foreground)] transition hover:border-[var(--accent)] hover:text-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-40"
        >
          Clear Chat
        </button>
      </div>
    </header>
  );
}
