import "./DocumentList.css";

export default function DocumentList({ files }) {
  if (!files.length) return null;

  return (
    <div className="doc-list">
      <h3>Indexed files</h3>
      <ul>
        {files.map((name) => (
          <li key={name}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
              <path
                d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6Z"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
              <path d="M14 2v6h6" stroke="currentColor" strokeWidth="1.5" />
            </svg>
            <span>{name}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
