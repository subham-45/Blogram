import redis, { isRedisAvailable } from "./redis.js";

// Fetch cached JSON from Redis (returns parsed object or null)
export async function getCache(key) {
  if (!isRedisAvailable()) return null;
  try {
    const raw = await redis.get(key);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch (err) {
    console.warn(`Cache get error for key "${key}":`, err.message);
    return null;
  }
}

// Store data as JSON in Redis with a TTL (default: 60s)
export async function setCache(key, data, ttlSeconds = 60) {
  if (!isRedisAvailable()) return;
  try {
    const serialized = JSON.stringify(data);
    await redis.set(key, serialized, "EX", ttlSeconds);
  } catch (err) {
    console.warn(`Cache set error for key "${key}":`, err.message);
  }
}

// Delete a specific cache key
export async function deleteCacheKey(key) {
  if (!isRedisAvailable()) return;
  try {
    await redis.del(key);
  } catch (err) {
    console.warn(`Cache delete error for key "${key}":`, err.message);
  }
}

// Invalidate all keys matching a glob pattern using SCAN
export async function invalidateCachePattern(pattern) {
  if (!isRedisAvailable()) return;
  try {
    let cursor = "0";
    do {
      const [nextCursor, keys] = await redis.scan(cursor, "MATCH", pattern, "COUNT", 100);
      cursor = nextCursor;
      if (keys && keys.length > 0) {
        await redis.del(...keys);
      }
    } while (cursor !== "0");
  } catch (err) {
    console.warn(`Cache invalidation error for pattern "${pattern}":`, err.message);
  }
}

// Invalidate all post-related caches (feeds, top stories, user lists)
export async function invalidatePostCaches(username = null, postId = null) {
  await Promise.all([
    invalidateCachePattern("posts:all:*"),
    deleteCacheKey("posts:top"),
    username ? invalidateCachePattern(`posts:user:${username}:*`) : Promise.resolve(),
    username ? deleteCacheKey(`profile:${username}`) : Promise.resolve(),
    postId ? deleteCacheKey(`posts:single:${postId}`) : Promise.resolve(),
  ]);
}
