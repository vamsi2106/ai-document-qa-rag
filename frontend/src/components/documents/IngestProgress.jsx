import "./UploadPanel.css";

export default function IngestProgress({ ingest, visible }) {
  if (!visible || !ingest) return null;

  const progress = ingest.progress ?? 0;

  return (
    <div className="ingest-progress">
      <div className="ingest-progress__row">
        <span className="ingest-progress__msg">
          {ingest.message || "Processing…"}
        </span>
        <span className="ingest-progress__pct">{progress}%</span>
      </div>
      <div className="ingest-progress__track">
        <div
          className="ingest-progress__bar"
          style={{ width: `${progress}%` }}
        />
      </div>
      {ingest.chunks_total > 0 && (
        <p className="ingest-progress__meta">
          {ingest.chunks_done}/{ingest.chunks_total} chunks · {ingest.pages}{" "}
          pages
        </p>
      )}
    </div>
  );
}
