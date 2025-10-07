import { useState, useEffect } from "react";
import { api } from "../lib/api";

export default function Auth() {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ username: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  useEffect(() => {
    if (!err) return;
    const t = setTimeout(() => setErr(""), 5000);
    return () => clearTimeout(t);
  }, [err]);

  const onChange = (e) => {
    if (err) setErr("");
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErr("");
    try {
      if (mode === "register") {
        await api.post("/api/auth/register", {
          username: form.username.trim(),
          email: form.email.trim().toLowerCase(),
          password: form.password,
        });
        const { data } = await api.post("/api/auth/login", {
          email: form.email.trim().toLowerCase(),
          password: form.password,
        });
        localStorage.setItem("token", data.token);
        window.location.reload();
      } else {
        const { data } = await api.post("/api/auth/login", {
          email: form.email.trim().toLowerCase(),
          password: form.password,
        });
        localStorage.setItem("token", data.token);
        window.location.reload();
      }
    } catch (e) {
      setErr(e?.response?.data?.error || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid place-items-center bg-gray-50 p-6">
      <div className="w-full max-w-md bg-white rounded-2xl shadow p-6">
        <h1 className="h-14 border-b bg-white px-4 flex items-center justify-center gap-2">
          <img
            src="/chatterbox_logo.png"
            alt="ChatterBox logo"
            className="h-10 w-10"
          />
          <span className="text-2xl font-bold">ChatterBox</span>
        </h1>

        <div className="grid grid-cols-2 gap-2 mt-4">
          <button
            className={`py-2 rounded ${
              mode === "login" ? "bg-blue-600 text-white" : "bg-gray-100"
            }`}
            onClick={() => {
              setMode("login");
              setErr("");
            }}
            type="button"
          >
            Login
          </button>
          <button
            className={`py-2 rounded ${
              mode === "register" ? "bg-blue-600 text-white" : "bg-gray-100"
            }`}
            onClick={() => {
              setMode("register");
              setErr("");
            }}
            type="button"
          >
            Register
          </button>
        </div>

        <form className="mt-4 space-y-3" onSubmit={onSubmit}>
          {mode === "register" && (
            <div>
              <label className="block text-sm mb-1">Username</label>
              <input
                name="username"
                value={form.username}
                onChange={onChange}
                className="w-full border rounded px-3 py-2"
                placeholder="user"
                required
              />
            </div>
          )}

          <div>
            <label className="block text-sm mb-1">Email</label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={onChange}
              className="w-full border rounded px-3 py-2"
              placeholder="user@example.com"
              required
            />
          </div>

          <div>
            <label className="block text-sm mb-1">Password</label>
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={onChange}
              className="w-full border rounded px-3 py-2"
              placeholder="••••••••"
              required
            />
          </div>

          {err && <div className="text-sm text-red-600">{err}</div>}

          <button
            className="w-full py-2 rounded bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-60"
            disabled={loading}
            type="submit"
          >
            {loading
              ? "Please wait…"
              : mode === "login"
              ? "Login"
              : "Create account"}
          </button>
        </form>
      </div>
    </div>
  );
}
