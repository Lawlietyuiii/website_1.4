const BASE = import.meta.env.VITE_API_URL || "/api";
const TOKEN_KEY = "stockroom_token";

// Kept in memory too, so login still works for the session if the browser blocks localStorage.
function readStored() {
  try { return localStorage.getItem(TOKEN_KEY); } catch { return null; }
}
let current = readStored();

export const tokenStore = {
  get: () => current,
  set: (t) => {
    current = t;
    try { localStorage.setItem(TOKEN_KEY, t); } catch { /* storage blocked */ }
  },
  clear: () => {
    current = null;
    try { localStorage.removeItem(TOKEN_KEY); } catch { /* storage blocked */ }
  },
};

// AuthContext registers this so an expired or revoked token sends the user back to the login page.
let onUnauthorized = () => {};
export const setUnauthorizedHandler = (fn) => { onUnauthorized = fn; };

async function request(path, options = {}) {
  const token = tokenStore.get();
  const res = await fetch(`${BASE}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    ...options,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });
  let data = null;
  try { data = await res.json(); } catch { /* empty body */ }

  // A 401 on the login/register forms just means "wrong details", not "session expired".
  const isAuthForm = path.startsWith("/auth/login") || path.startsWith("/auth/register");
  if (res.status === 401 && token && !isAuthForm) {
    tokenStore.clear();
    onUnauthorized();
  }

  if (!res.ok) throw new Error(data?.message || `Request failed (${res.status})`);
  return data;
}

export const api = {
  get: (p) => request(p),
  post: (p, body) => request(p, { method: "POST", body }),
  put: (p, body) => request(p, { method: "PUT", body }),
  del: (p) => request(p, { method: "DELETE" }),
};
