import "./ChatComposer.css";

export default function ChatComposer({
  value,
  onChange,
  onSend,
  loading,
  disabled,
}) {
  return (
    <form
      className="composer"
      onSubmit={(e) => {
        e.preventDefault();
        onSend();
      }}
    >
      <input
        type="text"
        placeholder={
          disabled
            ? "Connect backend to start chatting…"
            : "Ask about your documents…"
        }
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={loading || disabled}
        aria-label="Message"
      />
      <button
        type="submit"
        disabled={loading || disabled || !value.trim()}
        aria-label="Send message"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
          <path
            d="m5 12 14-7-4 7 4 7-14-7Z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </svg>
      </button>
    </form>
  );
}
