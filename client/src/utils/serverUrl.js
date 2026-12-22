// Vercel proxies /api in production so Safari receives first-party cookies.
export const ServerUrl = import.meta.env.DEV
  ? (import.meta.env.VITE_SERVER_URL || "").trim().replace(/\/+$/, "")
  : "";
