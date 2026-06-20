// lib/api.js
// Lớp giao tiếp trung tâm giữa frontend (Next.js) và backend (Spring Boot).
// Mọi component nên gọi qua các hàm ở đây thay vì fetch trực tiếp.

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

function getToken() {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("token");
}

function setToken(token) {
  if (typeof window === "undefined") return;
  if (token) localStorage.setItem("token", token);
  else localStorage.removeItem("token");
}

async function request(path, options = {}) {
  const token = getToken();

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });

  if (!res.ok) {
    let message = `Request failed: ${res.status}`;
    try {
      const body = await res.json();
      message = body.message || message;
    } catch {
      // response không phải JSON, bỏ qua
    }
    throw new Error(message);
  }

  // DELETE thường trả 204 No Content
  if (res.status === 204) return null;
  return res.json();
}

export const api = {
  // ---- Auth ----
  auth: {
    async register({ email, password, displayName }) {
      const data = await request("/api/auth/register", {
        method: "POST",
        body: JSON.stringify({ email, password, displayName }),
      });
      setToken(data.token);
      return data;
    },
    async login({ email, password }) {
      const data = await request("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      setToken(data.token);
      return data;
    },
    logout() {
      setToken(null);
    },
    isLoggedIn() {
      return !!getToken();
    },
  },

  // ---- Videos ----
  videos: {
    search({ level, category, maxDurationSeconds, q } = {}) {
      const params = new URLSearchParams();
      if (level) params.set("level", level);
      if (category) params.set("category", category);
      if (maxDurationSeconds) params.set("maxDurationSeconds", maxDurationSeconds);
      if (q) params.set("q", q);
      const qs = params.toString();
      return request(`/api/videos${qs ? `?${qs}` : ""}`);
    },
    popular() {
      return request("/api/videos/popular");
    },
    latest() {
      return request("/api/videos/new");
    },
    getById(id) {
      return request(`/api/videos/${id}`);
    },
  },

  // ---- Dashboard ----
  dashboard: {
    get() {
      return request("/api/dashboard");
    },
  },

  // ---- Vocab ----
  vocab: {
    all() {
      return request("/api/vocab");
    },
    due() {
      return request("/api/vocab/due");
    },
    review({ wordId, quality }) {
      return request("/api/vocab/review", {
        method: "POST",
        body: JSON.stringify({ wordId, quality }),
      });
    },
  },

  // ---- Speaking ----
  speaking: {
    prompts() {
      return request("/api/speaking/prompts");
    },
    submit(payload) {
      return request("/api/speaking/submit", {
        method: "POST",
        body: JSON.stringify(payload),
      });
    },
  },

  // ---- Arena ----
  arena: {
    leaderboard() {
      return request("/api/arena/leaderboard");
    },
  },

  // ---- Profile ----
  profile: {
    get() {
      return request("/api/profile");
    },
    update(payload) {
      return request("/api/profile", {
        method: "PATCH",
        body: JSON.stringify(payload),
      });
    },
  },

  // ---- Paywall ----
  paywall: {
    current() {
      return request("/api/paywall/subscription");
    },
    subscribe(payload) {
      return request("/api/paywall/subscribe", {
        method: "POST",
        body: JSON.stringify(payload),
      });
    },
    cancel() {
      return request("/api/paywall/cancel", { method: "POST" });
    },
  },
};