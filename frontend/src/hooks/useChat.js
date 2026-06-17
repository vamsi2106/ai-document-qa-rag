import { useCallback, useEffect, useRef, useState } from "react";
import { askQuestion } from "../api/index.js";

let messageId = 0;
function nextId() {
  messageId += 1;
  return messageId;
}

export function useChat({ onError } = {}) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const endRef = useRef(null);
  const onErrorRef = useRef(onError);
  onErrorRef.current = onError;

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const send = useCallback(
    async (text) => {
      const question = (text ?? input).trim();
      if (!question || loading) return;

      setInput("");
      setMessages((prev) => [
        ...prev,
        { id: nextId(), role: "user", text: question },
      ]);
      setLoading(true);

      try {
        const data = await askQuestion(question);
        setMessages((prev) => [
          ...prev,
          {
            id: nextId(),
            role: "assistant",
            text: data.answer,
            sources: data.sources ?? [],
          },
        ]);
      } catch (err) {
        onErrorRef.current?.(err.message);
        setMessages((prev) => [
          ...prev,
          {
            id: nextId(),
            role: "assistant",
            text: err.message,
            isError: true,
            sources: [],
          },
        ]);
      } finally {
        setLoading(false);
      }
    },
    [input, loading]
  );

  return { messages, input, setInput, loading, send, endRef };
}
