export default function EmptyChat() {
  return (
    <div className="empty-chat">
      <div className="empty-chat__icon" aria-hidden>
        <svg width="40" height="40" viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.5" />
          <path
            d="M9.5 9.5a2.5 2.5 0 1 1 4.5 1.5c-.7.7-1.5 1-1.5 2"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <circle cx="12" cy="16.5" r="0.75" fill="currentColor" />
        </svg>
      </div>
      <h2>Ask your documents</h2>
      <p>
        Upload PDFs on the left, wait for indexing, then ask anything. Answers
        include source citations.
      </p>
      <p className="empty-chat__tip">
        Math queries like <code>12*9</code> route to the calculator tool.
      </p>
    </div>
  );
}
