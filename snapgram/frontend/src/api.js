const BASE = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
let accessToken = localStorage.getItem("snapgram_access");

export const setAccessToken = token => {
  accessToken = token;
  if (token) localStorage.setItem("snapgram_access", token);
  else localStorage.removeItem("snapgram_access");
};

async function request(path, options = {}, retry = true) {
  const headers = { ...(options.body ? { "Content-Type": "application/json" } : {}), ...(options.headers || {}) };
  if (accessToken) headers.Authorization = `Bearer ${accessToken}`;
  let response = await fetch(`${BASE}${path}`, { ...options, headers, credentials: "include" });
  if (response.status === 401 && retry && !path.startsWith("/auth/")) {
    const refreshed = await fetch(`${BASE}/auth/refresh`, { method: "POST", credentials: "include" });
    if (refreshed.ok) {
      const data = await refreshed.json();
      setAccessToken(data.accessToken);
      headers.Authorization = `Bearer ${data.accessToken}`;
      response = await fetch(`${BASE}${path}`, { ...options, headers, credentials: "include" });
    }
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || "Request failed");
  return data;
}

export const api = {
  get: path => request(path),
  post: (path, body = {}) => request(path, { method: "POST", body: JSON.stringify(body) }),
  put: (path, body = {}) => request(path, { method: "PUT", body: JSON.stringify(body) }),
  delete: path => request(path, { method: "DELETE" }),
  auth: (path, body = {}) => request(`/auth/${path}`, { method: "POST", body: JSON.stringify(body) }, false),
  logout: () => request("/auth/logout", { method: "POST" }, false)
};
