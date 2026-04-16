type ChatHeaderProps = {
  hasMessages: boolean;
  isLoading: boolean;
  onClearChat: () => void;
};

export function ChatHeader({
  hasMessages,
  isLoading,
  onClearChat,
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
        <span className="hidden items-center gap-2 rounded-full border border-[var(--panel-border)] px-3 py-1 text-xs text-[var(--muted)] sm:inline-flex">
          <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_0_4px_rgba(74,222,128,0.15)]" />
          Live
        </span>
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
