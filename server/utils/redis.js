import Redis from "ioredis";
import dotenv from "dotenv";

dotenv.config();

const redisUrl  = process.env.REDIS_URL;
const redisHost = process.env.REDIS_HOST;
const redisConfigured = !!(redisUrl || redisHost);

let _isConnected = false;

// No-op stub when Redis is not configured (prevents ECONNREFUSED floods)
const stub = new Proxy(
  { status: "end" },
  {
    get(target, prop) {
      if (prop === "status") return target.status;
      if (prop === "on")     return () => {};
      return () => Promise.resolve(null);
    },
  }
);

// Real Redis client (defaults to stub, replaced when configured)
let redis = stub;

if (redisConfigured) {
  const options = {
    maxRetriesPerRequest: null,
    enableReadyCheck: true,
    lazyConnect: true,
    retryStrategy(times) {
      return Math.min(times * 500, 5000);
    },
  };

  redis = redisUrl
    ? new Redis(redisUrl, options)
    : new Redis({
        host: redisHost,
        port: parseInt(process.env.REDIS_PORT) || 6379,
        password: process.env.REDIS_PASSWORD || undefined,
        ...options,
      });

  redis.on("connect", () => console.log("⚡ Redis connecting..."));
  redis.on("ready",   () => { _isConnected = true;  console.log("✅ Redis connected & ready!"); });
  redis.on("error",   (err) => { _isConnected = false; console.warn("⚠️ Redis error:", err.message); });
  redis.on("close",   () => { _isConnected = false; });

  redis.connect().catch(() => {
    console.warn("⚠️ Redis not reachable on startup — running in DB-fallback mode.");
  });
} else {
  console.info(
    "ℹ️  Redis not configured (no REDIS_URL / REDIS_HOST in .env).\n" +
    "   Caching and Redis rate-limiting are disabled.\n" +
    "   Set REDIS_URL or REDIS_HOST to enable Redis."
  );
}

// Check if Redis is connected and ready
export function isRedisAvailable() {
  return redisConfigured && _isConnected && redis.status === "ready";
}

export default redis;
