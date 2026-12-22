export const ServerUrl =
  import.meta.env.VITE_SERVER_URL ??
  (import.meta.env.DEV ? "" : "http://localhost:8000");
