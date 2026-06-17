import MessageBubble from "./MessageBubble.jsx";
import EmptyChat from "./EmptyChat.jsx";
import ChatComposer from "./ChatComposer.jsx";
import "./ChatPanel.css";

export default function ChatPanel({
  messages,
  loading,
  input,
  onInputChange,
  onSend,
  endRef,
  disabled,
}) {
  return (
    <main className="chat-panel">
      <div className="chat-panel__messages">
        {messages.length === 0 && !loading && <EmptyChat />}
        {messages.map((msg) => (
          <MessageBubble key={msg.id} message={msg} />
        ))}
        {loading && (
          <MessageBubble
            message={{ role: "assistant", text: "", loading: true }}
          />
        )}
        <div ref={endRef} />
      </div>
      <ChatComposer
        value={input}
        onChange={onInputChange}
        onSend={onSend}
        loading={loading}
        disabled={disabled}
      />
    </main>
  );
}
