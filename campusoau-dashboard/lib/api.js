// BROWSER-SIDE client. Talks only to same-origin Next.js route handlers,
// so the JWT (HttpOnly cookie) is never readable from JavaScript.
import axios from "axios";

export class ApiError extends Error {
  constructor(message, { status = 0, errors = null, data = null, network = false } = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errors = errors;
    this.data = data;
    this.network = network;
  }
}

const DEFAULTS = {
  400: "Please check the details you entered.",
  401: "Your session has expired. Please sign in again.",
  403: "You don't have permission to do that.",
  404: "We couldn't find what you were looking for.",
  409: "That conflicts with existing data.",
};

function toApiError(err) {
  if (err.response) {
    const { status, data } = err.response;
    return new ApiError(data?.message || DEFAULTS[status] || "Something went wrong. Please try again.", {
      status,
      errors: data?.errors ?? null,
      data: data?.data ?? null,
    });
  }
  return new ApiError(
    err.code === "ECONNABORTED" ? "The request timed out. Please try again." : "Network error. Check your connection and try again.",
    { network: true }
  );
}

const clean = (obj) => Object.fromEntries(Object.entries(obj || {}).filter(([, v]) => v !== undefined && v !== null && v !== ""));

const backend = axios.create({ baseURL: "/api/backend", timeout: 20000 });
backend.interceptors.response.use(
  (r) => r,
  (err) => {
    const e = toApiError(err);
    // 401 => session is dead. This route clears the cookie and returns to /login.
    if (e.status === 401 && typeof window !== "undefined") window.location.assign("/api/auth/logout");
    return Promise.reject(e);
  }
);

export const api = {
  get: (url, params) => backend.get(url, { params: clean(params) }).then((r) => r.data),
  post: (url, body) => backend.post(url, body).then((r) => r.data),
  patch: (url, body) => backend.patch(url, body).then((r) => r.data),
  del: (url) => backend.delete(url).then((r) => r.data),
};

const local = axios.create({ baseURL: "/api/auth", timeout: 20000 });
local.interceptors.response.use((r) => r, (err) => Promise.reject(toApiError(err)));

export const authApi = {
  login: (identifier, password) => local.post("/login", { identifier, password }).then((r) => r.data),
  googleLogin: (token) => local.post("/google", { token }).then((r) => r.data),
  googleOrganizerSignup: (token, organizationName, description) =>
    local.post("/google", { token, mode: "organizer-signup", organizationName, description }).then((r) => r.data),
  register: (details) => local.post("/register", details).then((r) => r.data),
  verifyEmail: (email, code) => local.post("/verify-email", { email, code }).then((r) => r.data),
  resendVerification: (email) => local.post("/resend-verification", { email }).then((r) => r.data),
  requestPasswordReset: (email) => local.post("/forgot-password", { email }).then((r) => r.data),
  verifyPasswordResetCode: (email, code) =>
    local.post("/reset-password", { email, code }).then((r) => r.data),
  resetPassword: (email, code, password) =>
    local.post("/reset-password", { email, code, password }).then((r) => r.data),
  logout: () => local.post("/logout").then((r) => r.data),
};
