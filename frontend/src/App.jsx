import { useCallback, useState } from "react";
import BackendBanner from "./components/layout/BackendBanner.jsx";
import Header from "./components/layout/Header.jsx";
import UploadPanel from "./components/documents/UploadPanel.jsx";
import SuggestedQuestions from "./components/suggestions/SuggestedQuestions.jsx";
import ChatPanel from "./components/chat/ChatPanel.jsx";
import { useBackendHealth } from "./hooks/useBackendHealth.js";
import { useDocuments } from "./hooks/useDocuments.js";
import { useChat } from "./hooks/useChat.js";
import "./styles/app.css";

export default function App() {
  const [toast, setToast] = useState("");

  const showError = useCallback((msg) => setToast(msg), []);

  const { online, retry } = useBackendHealth();
  const docs = useDocuments({ onError: showError });
  const chat = useChat({ onError: showError });

  const backendDown = online === false;
  const chatDisabled = backendDown || docs.isIngesting;

  return (
    <div className="app-shell">
      <BackendBanner online={online} onRetry={retry} />
      <Header
        isReady={docs.isReady}
        isIngesting={docs.isIngesting}
        hasFiles={docs.files.length > 0}
      />

      <div className="app-shell__body">
        <aside className="sidebar">
          <UploadPanel
            files={docs.files}
            ingest={docs.ingest}
            uploading={docs.uploading}
            isIngesting={docs.isIngesting}
            disabled={backendDown}
            onUpload={docs.upload}
          />
          <SuggestedQuestions
            questions={docs.suggestions}
            disabled={chatDisabled || chat.loading}
            onSelect={chat.send}
          />
        </aside>

        <ChatPanel
          messages={chat.messages}
          loading={chat.loading}
          input={chat.input}
          onInputChange={chat.setInput}
          onSend={() => chat.send()}
          endRef={chat.endRef}
          disabled={chatDisabled}
        />
      </div>

      {toast && (
        <div className="toast" role="status">
          <span>{toast}</span>
          <button type="button" onClick={() => setToast("")} aria-label="Dismiss">
            ×
          </button>
        </div>
      )}
    </div>
  );
}
