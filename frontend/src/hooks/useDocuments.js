import { useCallback, useEffect, useRef, useState } from "react";
import {
  getIngestStatus,
  getSuggestedQuestions,
  listDocuments,
  startIngest,
  uploadPdfs,
} from "../api/index.js";

const POLL_MS = 1500;

export function useDocuments({ onError } = {}) {
  const [files, setFiles] = useState([]);
  const [ingest, setIngest] = useState(null);
  const [suggestions, setSuggestions] = useState([]);
  const [uploading, setUploading] = useState(false);
  const pollRef = useRef(null);
  const onErrorRef = useRef(onError);
  onErrorRef.current = onError;

  const refreshFiles = useCallback(async () => {
    const data = await listDocuments();
    setFiles(data.files ?? []);
  }, []);

  const refreshSuggestions = useCallback(async () => {
    try {
      const data = await getSuggestedQuestions(5);
      setSuggestions(data.questions ?? []);
    } catch {
      setSuggestions([]);
    }
  }, []);

  const stopPolling = useCallback(() => {
    if (pollRef.current) {
      clearInterval(pollRef.current);
      pollRef.current = null;
    }
  }, []);

  const startPolling = useCallback(() => {
    stopPolling();
    pollRef.current = setInterval(async () => {
      try {
        const status = await getIngestStatus();
        setIngest(status);
        if (status.status === "done") {
          stopPolling();
          await refreshFiles();
          await refreshSuggestions();
        } else if (status.status === "error") {
          stopPolling();
          onErrorRef.current?.(status.message || "Ingestion failed");
        }
      } catch (err) {
        stopPolling();
        onErrorRef.current?.(err.message);
      }
    }, POLL_MS);
  }, [stopPolling, refreshFiles, refreshSuggestions]);

  // Run once on mount — do NOT depend on callbacks that change every render
  useEffect(() => {
    let active = true;

    (async () => {
      try {
        await refreshFiles();
        if (!active) return;

        const status = await getIngestStatus();
        if (!active) return;

        setIngest(status);
        if (status.status === "running") {
          startPolling();
        }
        await refreshSuggestions();
      } catch {
        /* backend offline — health banner handles UX */
      }
    })();

    return () => {
      active = false;
      stopPolling();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- intentional mount-only init
  }, []);

  const upload = useCallback(
    async (fileList) => {
      const pdfs = Array.from(fileList ?? []).filter((f) =>
        f.name.toLowerCase().endsWith(".pdf")
      );
      if (!pdfs.length) {
        onErrorRef.current?.("Please select at least one PDF file.");
        return;
      }

      setUploading(true);
      try {
        await uploadPdfs(pdfs);
        await refreshFiles();
        const started = await startIngest();
        setIngest({
          status: "running",
          progress: 0,
          message: started.message,
        });
        startPolling();
      } catch (err) {
        onErrorRef.current?.(err.message);
        throw err;
      } finally {
        setUploading(false);
      }
    },
    [refreshFiles, startPolling]
  );

  const isIngesting = ingest?.status === "running";
  const isReady = files.length > 0 && ingest?.status === "done";

  return {
    files,
    ingest,
    suggestions,
    uploading,
    isIngesting,
    isReady,
    upload,
  };
}
