// Keep /api on the current origin unless a separate API is explicitly configured.
export const ServerUrl = (import.meta.env.VITE_SERVER_URL || "")
  .trim()
  .replace(/\/+$/, "");
