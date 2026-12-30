import { isRedisReady, redisClient } from "../lib/redis.js";

const CACHE_PREFIX = "spitty:v1";

const normalizeValue = (value) => {
  if (Array.isArray(value)) {
    return [...value]
      .map((item) => String(item).trim().toLowerCase())
      .filter(Boolean)
      .sort()
      .join(",");
  }
  if (value === null || value === undefined) return "";
  return String(value).trim().toLowerCase();
};

export const buildCacheKey = (namespace, params = {}) => {
  const parts = Object.entries(params)
    .map(([key, value]) => [key, normalizeValue(value)])
    .filter(([, value]) => value !== "")
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, value]) => `${key}=${value}`);

  return parts.length > 0
    ? `${CACHE_PREFIX}:${namespace}:${parts.join("&")}`
    : `${CACHE_PREFIX}:${namespace}:all`;
};

export const getCache = async (key) => {
  if (!isRedisReady()) return null;
  try {
    const raw = await redisClient.get(key);
    return raw ? JSON.parse(raw) : null;
  } catch (err) {
    console.error("Redis GET error:", err.message);
    return null;
  }
};

export const setCache = async (key, value, ttlSeconds = 300) => {
  if (!isRedisReady()) return false;
  try {
    await redisClient.set(key, JSON.stringify(value), { EX: ttlSeconds });
    return true;
  } catch (err) {
    console.error("Redis SET error:", err.message);
    return false;
  }
};

export const invalidateCachePrefix = async (namespace) => {
  if (!isRedisReady()) return 0;
  try {
    const match = `${CACHE_PREFIX}:${namespace}*`;
    let deleted = 0;
    for await (const keys of redisClient.scanIterator({ MATCH: match, COUNT: 100 })) {
      const batch = Array.isArray(keys) ? keys : [keys];
      if (batch.length > 0) {
        deleted += await redisClient.del(batch);
      }
    }
    return deleted;
  } catch (err) {
    console.error("Redis invalidation error:", err.message);
    return 0;
  }
};
