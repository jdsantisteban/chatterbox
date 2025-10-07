import { useEffect, useRef, useState, useCallback } from "react";
import { api } from "../lib/api";

const initials = (name) => (name || "?").slice(0, 2).toUpperCase();

export default function ChannelView({ channelId }) {
  const [channel, setChannel] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const listRef = useRef(null);

  const loadChannel = useCallback(async () => {
    try {
      const { data } = await api.get(`/api/channels/${channelId}`);
      setChannel(data);
    } catch {
      // ignore errors
    }
  }, [channelId]);

  const loadMessages = useCallback(async () => {
    try {
      const { data } = await api.get(`/api/channels/${channelId}/messages`);
      setMessages(Array.isArray(data) ? data : []);
      queueMicrotask(() => {
        listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
      });
    } catch {
      // ignore errors
    }
  }, [channelId]);

  useEffect(() => {
    if (!channelId) return;
    loadChannel();
    const id = setInterval(loadChannel, 5000);
    return () => clearInterval(id);
  }, [channelId, loadChannel]);

  useEffect(() => {
    if (!channelId) return;
    loadMessages();
    const id = setInterval(loadMessages, 3000);
    return () => clearInterval(id);
  }, [channelId, loadMessages]);

  const send = async () => {
    const content = text.trim();
    if (!content) return;
    try {
      await api.post(`/api/channels/${channelId}/messages`, { content });
      setText("");
      loadMessages();
    } catch {
      alert("Failed to send");
    }
  };

  return (
    <div className="flex-1 flex min-h-0">
      {/* Chat column */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="p-3 border-b bg-white">
          {channel ? (
            <div className="flex items-center justify-between">
              <div>
                <b>#{channel.name}</b>
                {channel.description && (
                  <span className="ml-2 text-sm text-gray-500">
                    {channel.description}
                  </span>
                )}
              </div>
            </div>
          ) : (
            "Channel"
          )}
        </header>

        <main
          ref={listRef}
          className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50"
        >
          {messages.map((m) => (
            <div key={m.id} className="bg-white rounded-xl shadow p-2">
              <div className="text-xs text-gray-500">
                {m.sender?.username || "user"} ·{" "}
                {new Date(m.timestamp).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </div>
              <div className="whitespace-pre-wrap break-words">{m.content}</div>
            </div>
          ))}
          {messages.length === 0 && (
            <div className="text-sm text-gray-500">No messages yet.</div>
          )}
        </main>

        <footer className="p-3 border-t bg-white flex gap-2">
          <input
            className="flex-1 border rounded px-3 py-2"
            placeholder="Type a message…"
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && send()}
          />
          <button
            className="px-4 py-2 rounded bg-blue-600 text-white"
            onClick={send}
          >
            Send
          </button>
        </footer>
      </div>

      {/* Members column */}

      <aside className="hidden lg:flex w-64 border-l bg-white flex-col">
        <div className="p-3 border-b font-semibold">
          Members {channel ? `(${channel.members?.length || 0})` : ""}
        </div>

        <div className="p-2 overflow-y-auto">
          {(channel?.members || []).map((m) => (
            <div
              key={m.id}
              className="flex items-center gap-2 px-2 py-1 rounded hover:bg-gray-50 text-sm text-gray-700"
              title={m.username}
            >
              <div className="h-5 w-5 rounded-full bg-green-600 text-white grid place-items-center text-xs">
                {initials(m.username)}
              </div>
              <span className="truncate">{m.username}</span>
            </div>
          ))}
          {channel && (channel.members?.length ?? 0) === 0 && (
            <div className="text-sm text-gray-500 px-2">No members yet.</div>
          )}
        </div>
      </aside>
    </div>
  );
}
