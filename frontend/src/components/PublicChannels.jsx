// frontend/src/components/PublicChannels.jsx
import { useEffect, useState, useCallback } from "react";
import { api } from "../lib/api";

export default function PublicChannels({ onSelect, onClose, activeId }) {
  const [channels, setChannels] = useState([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  const loadPublic = useCallback(async () => {
    try {
      const { data } = await api.get("/api/channels/public");
      setChannels(Array.isArray(data) ? data : []);
    } catch (e) {
      if (import.meta.env.DEV) console.debug("loadPublic error:", e);
    }
  }, []);

  useEffect(() => {
    loadPublic();
    const id = setInterval(loadPublic, 5000);
    return () => clearInterval(id);
  }, [loadPublic]);

  const createChannel = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErr("");
    try {
      const { data } = await api.post("/api/channels", {
        name: name.trim(),
        description: description.trim(),
      });
      setChannels((prev) => [...prev, data]);
      setName("");
      setDescription("");
    } catch (e) {
      setErr(e?.response?.data?.error || "Failed to create channel");
    } finally {
      setLoading(false);
    }
  };

  const join = async (id) => {
    try {
      await api.post(`/api/channels/${id}/join`, {});
      onSelect?.(id);
      onClose?.();
    } catch (e) {
      alert(e?.response?.data?.error || "Failed to join");
    }
  };

  return (
    <aside className="h-full flex flex-col">
      <div className="p-3 border-b font-semibold flex items-center justify-between">
        <span>Public Channels</span>
        {onClose && (
          <button
            className="md:hidden text-sm px-2 py-1 rounded hover:bg-gray-100"
            onClick={onClose}
            type="button"
          >
            Close
          </button>
        )}
      </div>

      <div className="p-3 space-y-2 overflow-y-auto">
        {channels.map((c) => (
          <div
            key={c.id}
            role="button"
            tabIndex={0}
            onClick={() => join(c.id)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                join(c.id);
              }
            }}
            className={`rounded p-3 cursor-pointer focus:outline-none transition-colors border ${
              activeId === c.id
                ? "bg-gray-900 text-white border-gray-900 hover:bg-gray-800 focus:ring-2 focus:ring-blue-300"
                : "bg-white text-gray-900 hover:bg-gray-50 focus:ring-2 focus:ring-blue-500"
            }`}
            title={`Join #${c.name}`}
          >
            <div className="font-medium truncate">#{c.name}</div>
            {c.description && (
              <div
                className={`text-sm line-clamp-2 ${
                  activeId === c.id ? "text-gray-200" : "text-gray-600"
                }`}
              >
                {c.description}
              </div>
            )}
          </div>
        ))}

        {channels.length === 0 && (
          <div className="text-sm text-gray-500">No channels yet.</div>
        )}
      </div>

      <form onSubmit={createChannel} className="p-3 border-t space-y-2 mt-auto">
        <div className="text-sm font-medium">Create channel</div>
        <input
          className="w-full border rounded px-3 py-2"
          placeholder="Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <input
          className="w-full border rounded px-3 py-2"
          placeholder="Description (optional)"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        {err && <div className="text-xs text-red-600">{err}</div>}
        <button
          className="w-full py-2 rounded bg-emerald-600 text-white disabled:opacity-60"
          disabled={loading}
          type="submit"
        >
          {loading ? "Creating…" : "Create"}
        </button>
      </form>
    </aside>
  );
}
