import { createClient } from "@redis/client";

let client;

export function getRedis() {
  if (!client) {
    client = createClient({ url: process.env.REDIS_URL });
    client.on("error", (err) => console.error("Redis error:", err));
    // Connect lazily and cache the promise
    client.connect().catch((err) => {
      console.error("Redis connect error:", err);
    });
  }
  return client;
}
