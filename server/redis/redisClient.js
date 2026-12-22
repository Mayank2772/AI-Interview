import { createClient } from "redis";

let client;
let retryAt = 0;

export async function getRedis() {
  if (!process.env.REDIS_URL || Date.now() < retryAt) return null;
  if (!client) {
    client = createClient({
      url: process.env.REDIS_URL,
      socket: { connectTimeout: 2000, reconnectStrategy: false },
      disableOfflineQueue: true,
    });
    client.on("error", (error) => console.error("Redis:", error.code));
  }
  if (!client.isOpen) {
    await client.connect().catch(() => { retryAt = Date.now() + 30000; });
  }
  return client.isReady ? client : null;
}
