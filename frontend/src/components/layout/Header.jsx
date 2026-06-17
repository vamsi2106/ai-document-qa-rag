import "./Header.css";

const STATUS = {
  ready: { label: "Ready", tone: "success" },
  indexing: { label: "Indexing", tone: "warning" },
  needsIngest: { label: "Needs ingest", tone: "warning" },
  empty: { label: "No documents", tone: "muted" },
};

export default function Header({ isReady, isIngesting, hasFiles }) {
  const key = isReady
    ? "ready"
    : isIngesting
      ? "indexing"
      : hasFiles
        ? "needsIngest"
        : "empty";
  const { label, tone } = STATUS[key];

  return (
    <header className="app-header">
      <div className="app-header__brand">
        <div className="app-header__logo" aria-hidden>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
            <path
              d="M4 6.5A2.5 2.5 0 0 1 6.5 4H17a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H8l-4 3V6.5Z"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <path
              d="M8 9h8M8 12.5h5"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
        </div>
        <div>
          <h1>Document Q&amp;A</h1>
          <p>RAG · Gemini · Chroma</p>
        </div>
      </div>
      <span className={`status-pill status-pill--${tone}`}>{label}</span>
    </header>
  );
}
