export function TypingIndicator() {
  return (
    <div className="message-enter flex justify-start">
      <div className="max-w-[85%] rounded-2xl rounded-bl-md border border-[var(--panel-border)] bg-[var(--assistant-bubble)] px-4 py-3 text-sm text-[var(--muted)]">
        <div className="flex items-center gap-1.5">
          <span className="typing-dot" />
          <span className="typing-dot" />
          <span className="typing-dot" />
        </div>
      </div>
    </div>
  );
}
