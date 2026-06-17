import "./MessageBubble.css";

export default function MessageBubble({ message }) {
  const isUser = message.role === "user";

  return (
    <article
      className={`message message--${message.role} ${message.isError ? "message--error" : ""}`}
    >
      <div className="message__avatar" aria-hidden>
        {isUser ? "You" : "AI"}
      </div>
      <div className="message__body">
        <header className="message__header">
          {isUser ? "You" : "Assistant"}
        </header>
        {message.loading ? (
          <div className="message__typing">
            <span />
            <span />
            <span />
          </div>
        ) : (
          <p>{message.text}</p>
        )}
        {message.sources?.length > 0 && (
          <footer className="message__sources">
            {message.sources.map((src) => (
              <span key={src} className="source-chip">
                {src.replace("data/", "").replace("calculator tool", "Calculator")}
              </span>
            ))}
          </footer>
        )}
      </div>
    </article>
  );
}
