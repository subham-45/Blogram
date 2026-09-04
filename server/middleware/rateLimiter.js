import redis, { isRedisAvailable } from "../utils/redis.js";

// Atomic Token-Bucket algorithm executed inside Redis via Lua script
const TOKEN_BUCKET_LUA = `
local key = KEYS[1]
local capacity = tonumber(ARGV[1])
local refillRate = tonumber(ARGV[2])
local cost = tonumber(ARGV[3])
local now = tonumber(ARGV[4])

-- Get bucket state: [tokens, last_refill_timestamp]
local data = redis.call("HMGET", key, "tokens", "last")
local tokens = tonumber(data[1])
local last = tonumber(data[2])

if not tokens or not last then
  tokens = capacity
  last = now
else
  local elapsed = math.max(0, now - last)
  tokens = math.min(capacity, tokens + (elapsed * refillRate))
  last = now
end

if tokens >= cost then
  tokens = tokens - cost
  redis.call("HMSET", key, "tokens", tokens, "last", last)
  local ttl = math.ceil(capacity / refillRate) * 2
  redis.call("EXPIRE", key, math.max(ttl, 60))
  return { 1, math.floor(tokens), 0 }
else
  local deficit = cost - tokens
  local retryAfter = math.ceil(deficit / refillRate)
  return { 0, math.floor(tokens), retryAfter }
end
`;

// Fallback in-memory token bucket implementation when Redis is offline
const inMemoryBuckets = new Map();

function inMemoryTokenBucket(key, capacity, refillRate, cost = 1) {
  const now = Date.now() / 1000;
  let bucket = inMemoryBuckets.get(key);

  if (!bucket) {
    bucket = { tokens: capacity, last: now };
    inMemoryBuckets.set(key, bucket);
  } else {
    const elapsed = Math.max(0, now - bucket.last);
    bucket.tokens = Math.min(capacity, bucket.tokens + elapsed * refillRate);
    bucket.last = now;
  }

  if (bucket.tokens >= cost) {
    bucket.tokens -= cost;
    return { allowed: true, remaining: Math.floor(bucket.tokens), retryAfter: 0 };
  } else {
    const deficit = cost - bucket.tokens;
    const retryAfter = Math.ceil(deficit / refillRate);
    return { allowed: false, remaining: Math.floor(bucket.tokens), retryAfter };
  }
}

// Create configurable token-bucket rate limiter middleware
export function createRateLimiter({
  prefix = "ratelimit",
  capacity = 60,
  refillRate = 1,
  message = "Too many requests. Please slow down and try again later.",
  keyGenerator = (req) => req.ip || req.headers["x-forwarded-for"] || "unknown",
}) {
  return async (req, res, next) => {
    const identifier = keyGenerator(req);
    const redisKey = `ratelimit:${prefix}:${identifier}`;
    const nowInSeconds = Date.now() / 1000;
    const cost = 1;

    try {
      let allowed, remaining, retryAfter;

      if (isRedisAvailable()) {
        const result = await redis.eval(
          TOKEN_BUCKET_LUA,
          1,
          redisKey,
          capacity.toString(),
          refillRate.toString(),
          cost.toString(),
          nowInSeconds.toString()
        );

        allowed = Boolean(result[0]);
        remaining = Number(result[1]);
        retryAfter = Number(result[2]);
      } else {
        const result = inMemoryTokenBucket(redisKey, capacity, refillRate, cost);
        allowed = result.allowed;
        remaining = result.remaining;
        retryAfter = result.retryAfter;
      }

      res.setHeader("X-RateLimit-Limit", capacity);
      res.setHeader("X-RateLimit-Remaining", Math.max(0, remaining));

      if (!allowed) {
        res.setHeader("Retry-After", retryAfter);
        return res.status(429).json({
          message,
          retryAfter,
          limit: capacity,
          remaining: 0,
        });
      }

      next();
    } catch (err) {
      console.warn("Rate limiter evaluation warning, passing request through:", err.message);
      next();
    }
  };
}

// Rate limiter middleware for authentication routes
export const authLimiter = createRateLimiter({
  prefix: "auth",
  capacity: 5,
  refillRate: 0.1,
  message: "Too many login/register attempts. Please wait before trying again.",
});

// Rate limiter middleware for write operations and content updates
export const writeLimiter = createRateLimiter({
  prefix: "write",
  capacity: 15,
  refillRate: 0.5,
  message: "Action limit exceeded. Please wait a moment before trying again.",
  keyGenerator: (req) => req.user?._id?.toString() || req.ip || "anon",
});

// Global rate limiter middleware for API routes
export const globalLimiter = createRateLimiter({
  prefix: "global",
  capacity: 100,
  refillRate: 2,
  message: "Too many requests. Please slow down and try again.",
});
