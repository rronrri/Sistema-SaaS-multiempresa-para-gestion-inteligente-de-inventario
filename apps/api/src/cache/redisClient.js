import { createClient } from "redis";

let client;

export async function getRedis() {
  if (client?.isOpen) return client;

  client = createClient({
    url: process.env.REDIS_URL || "redis://localhost:6379"
  });

  client.on("error", (error) => {
    console.error("Redis error:", error.message);
  });

  await client.connect();
  return client;
}

export async function cacheGetJson(key) {
  const redis = await getRedis();
  const value = await redis.get(key);
  return value ? JSON.parse(value) : null;
}

export async function cacheSetJson(key, value, ttlSeconds = 30) {
  const redis = await getRedis();
  await redis.set(key, JSON.stringify(value), { EX: ttlSeconds });
}

export async function deleteKeys(pattern) {
  const redis = await getRedis();
  const keys = await redis.keys(pattern);
  if (keys.length) await redis.del(keys);
}

export async function recordEvent(event) {
  const redis = await getRedis();
  await redis.xAdd("events:inventory", "*", {
    type: event.type,
    tenantId: event.tenantId,
    detail: event.detail,
    at: new Date().toISOString()
  });
  await redis.set("events:last", JSON.stringify(event));
  await redis.incr(`metrics:${event.type}`);
}

export async function redisStatus() {
  const redis = await getRedis();
  const [pong, dbSize, lastEvent] = await Promise.all([
    redis.ping(),
    redis.dbSize(),
    redis.get("events:last")
  ]);

  return {
    pong,
    dbSize,
    lastEvent: lastEvent ? JSON.parse(lastEvent) : null
  };
}
