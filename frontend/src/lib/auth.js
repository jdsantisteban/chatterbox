export function getToken() {
  const t = localStorage.getItem("token");
  if (!t || t === "undefined" || t === "null") return null;
  return t.includes(".") ? t : null;
}

export function hasValidToken() {
  return !!getToken();
}

export function getCurrentUser() {
  const token = getToken();
  if (!token) return null;
  try {
    const [, payload] = token.split(".");
    const b64 = payload.replace(/-/g, "+").replace(/_/g, "/");
    const json = decodeURIComponent(
      atob(b64)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join("")
    );
    const data = JSON.parse(json);
    return { id: data.userId, username: data.username, exp: data.exp };
  } catch {
    return null;
  }
}
