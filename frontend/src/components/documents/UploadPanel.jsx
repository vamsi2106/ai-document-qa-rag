import IngestProgress from "./IngestProgress.jsx";
import DocumentList from "./DocumentList.jsx";
import "./UploadPanel.css";

export default function UploadPanel({
  files,
  ingest,
  uploading,
  isIngesting,
  disabled,
  onUpload,
}) {
  const busy = uploading || isIngesting;

  return (
    <section className="card upload-panel">
      <div className="card__header">
        <h2>Documents</h2>
        <span className="card__hint">PDF only</span>
      </div>

      <label
        className={`dropzone ${busy ? "dropzone--busy" : ""} ${disabled ? "dropzone--disabled" : ""}`}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          if (!busy && !disabled) onUpload(e.dataTransfer.files);
        }}
      >
        <input
          type="file"
          accept=".pdf,application/pdf"
          multiple
          disabled={busy || disabled}
          onChange={(e) => {
            onUpload(e.target.files);
            e.target.value = "";
          }}
        />
        <div className="dropzone__icon" aria-hidden>
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
            <path
              d="M12 16V4m0 0 7 7m-7-7-7 7M4 18v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
        <p className="dropzone__title">
          {uploading
            ? "Uploading files…"
            : isIngesting
              ? "Indexing in progress…"
              : "Drop PDFs or click to browse"}
        </p>
        <p className="dropzone__sub">Multiple files supported</p>
      </label>

      <IngestProgress ingest={ingest} visible={isIngesting || ingest?.status === "done"} />
      <DocumentList files={files} />
    </section>
  );
}
