const STARTER_PROMPTS = [
  "Create a 30-day plan to learn AI engineering.",
  "Explain vector databases in simple terms.",
  "Draft a SaaS launch checklist for a solo founder.",
  "Give me three healthy dinner ideas in 20 minutes.",
];

type EmptyStateProps = {
  isLoading: boolean;
  onSuggestionClick: (prompt: string) => void;
};

export function EmptyState({ isLoading, onSuggestionClick }: EmptyStateProps) {
  return (
    <section className="message-enter mx-auto mt-10 max-w-3xl text-center sm:mt-14">
      <p className="text-xs uppercase tracking-[0.22em] text-[var(--muted)]">
        Start a conversation
      </p>
      <h2 className="mt-3 text-2xl font-semibold leading-tight text-[var(--foreground)] sm:text-4xl">
        Ask anything. Get fast, focused answers.
      </h2>
      <p className="mx-auto mt-3 max-w-2xl text-sm text-[var(--muted)] sm:text-base">
        PulseChat is wired to Groq for low-latency responses and a clean,
        production-ready chat experience.
      </p>

      <div className="mt-7 grid gap-3 sm:grid-cols-2">
        {STARTER_PROMPTS.map((prompt) => (
          <button
            key={prompt}
            type="button"
            onClick={() => onSuggestionClick(prompt)}
            disabled={isLoading}
            className="rounded-2xl border border-[var(--panel-border)] bg-[color:var(--panel-bg)]/70 px-4 py-3 text-left text-sm text-[var(--foreground)] transition hover:-translate-y-0.5 hover:border-[var(--accent)] hover:bg-[color:var(--panel-bg)] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {prompt}
          </button>
        ))}
      </div>
    </section>
  );
}
