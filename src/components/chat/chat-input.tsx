import { KeyboardEvent } from "react";

type ChatInputProps = {
  value: string;
  isLoading: boolean;
  onChange: (value: string) => void;
  onSend: () => void;
};

export function ChatInput({
  value,
  isLoading,
  onChange,
  onSend,
}: ChatInputProps) {
  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      onSend();
    }
  };

  return (
    <div>
      <div className="flex items-end gap-3 rounded-2xl border border-[var(--panel-border)] bg-black/10 p-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]">
        <textarea
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Message PulseChat..."
          rows={1}
          disabled={isLoading}
          className="max-h-40 min-h-11 w-full resize-none bg-transparent px-2 py-2 text-sm text-[var(--foreground)] outline-none placeholder:text-[var(--muted)] disabled:cursor-not-allowed"
        />

        <button
          type="button"
          onClick={onSend}
          disabled={isLoading || !value.trim()}
          className="h-11 rounded-xl bg-[var(--accent)] px-4 text-sm font-semibold text-[var(--accent-contrast)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isLoading ? "Thinking..." : "Send"}
        </button>
      </div>
      <p className="mt-2 px-2 text-xs text-[var(--muted)]">
        Press Enter to send, Shift+Enter for a new line.
      </p>
    </div>
  );
}
