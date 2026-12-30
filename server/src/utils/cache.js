import { isRedisReady, redisClient } from "../lib/redis.js";

const CACHE_PREFIX = "spitty:v1";
const MAX_L1_ENTRIES = 600;

// L1 in-memory cache: Map<key, { json: string, value: any, expiresAt: number }>
const l1Cache = new Map();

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

const pruneL1 = () => {
  const now = Date.now();
  for (const [key, entry] of l1Cache) {
    if (entry.expiresAt <= now) {
      l1Cache.delete(key);
    }
  }
  while (l1Cache.size >= MAX_L1_ENTRIES) {
    const oldestKey = l1Cache.keys().next().value;
    if (oldestKey === undefined) break;
    l1Cache.delete(oldestKey);
  }
};

const setL1 = (key, value, ttlSeconds) => {
  if (!Number.isFinite(ttlSeconds) || ttlSeconds <= 0) return;
  if (l1Cache.size >= MAX_L1_ENTRIES) {
    pruneL1();
  }
  // Delete first to refresh insertion order (simple LRU behavior)
  l1Cache.delete(key);
  l1Cache.set(key, {
    value,
    expiresAt: Date.now() + ttlSeconds * 1000,
  });
};

const getL1 = (key) => {
  const entry = l1Cache.get(key);
  if (!entry) return null;
  if (entry.expiresAt <= Date.now()) {
    l1Cache.delete(key);
    return null;
  }
  // Refresh recency
  l1Cache.delete(key);
  l1Cache.set(key, entry);
  return entry.value;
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
  // L1 memory hit (< 1ms)
  const local = getL1(key);
  if (local !== null) return local;

  // L2 Redis hit (populates L1 for subsequent single-digit ms hits)
  if (!isRedisReady()) return null;
  try {
    const raw = await redisClient.get(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    setL1(key, parsed, 120);
    return parsed;
  } catch (err) {
    console.error("Redis GET error:", err.message);
    return null;
  }
};

export const getCacheWithTier = async (key) => {
  const local = getL1(key);
  if (local !== null) return { value: local, tier: "L1" };

  if (!isRedisReady()) return { value: null, tier: "MISS" };
  try {
    const raw = await redisClient.get(key);
    if (!raw) return { value: null, tier: "MISS" };
    const parsed = JSON.parse(raw);
    setL1(key, parsed, 120);
    return { value: parsed, tier: "L2" };
  } catch (err) {
    console.error("Redis GET error:", err.message);
    return { value: null, tier: "MISS" };
  }
};

export const setCache = async (key, value, ttlSeconds = 300) => {
  // Write immediately to L1 memory
  setL1(key, value, ttlSeconds);

  // Persist to L2 Redis asynchronously without blocking the HTTP response
  if (!isRedisReady()) return true;
  redisClient
    .set(key, JSON.stringify(value), { EX: ttlSeconds })
    .catch((err) => {
      console.error("Redis SET error:", err.message);
    });
  return true;
};

export const invalidateCachePrefix = async (namespace) => {
  const fullPrefix = `${CACHE_PREFIX}:${namespace}`;
  let deleted = 0;

  // Clear L1 immediately
  for (const key of l1Cache.keys()) {
    if (key.startsWith(fullPrefix)) {
      l1Cache.delete(key);
      deleted += 1;
    }
  }

  // Clear L2 Redis keys
  if (!isRedisReady()) return deleted;
  try {
    const match = `${fullPrefix}*`;
    for await (const keys of redisClient.scanIterator({
      MATCH: match,
      COUNT: 100,
    })) {
      const batch = Array.isArray(keys) ? keys : [keys];
      if (batch.length > 0) {
        deleted += await redisClient.del(batch);
      }
    }
  } catch (err) {
    console.error("Redis invalidation error:", err.message);
  }
  return deleted;
};

export const getL1Stats = () => ({
  entries: l1Cache.size,
  maxEntries: MAX_L1_ENTRIES,
});
