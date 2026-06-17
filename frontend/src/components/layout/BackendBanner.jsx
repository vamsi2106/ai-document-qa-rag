import "./BackendBanner.css";

export default function BackendBanner({ online, onRetry }) {
  if (online !== false) return null;

  return (
    <div className="backend-banner" role="alert">
      <div className="backend-banner__content">
        <span className="backend-banner__dot" />
        <div>
          <strong>Backend offline</strong>
          <p>
            Run{" "}
            <code>uvicorn backend.app:app --reload</code> in the project root,
            then retry.
          </p>
        </div>
      </div>
      <button type="button" className="backend-banner__btn" onClick={onRetry}>
        Retry
      </button>
    </div>
  );
}
