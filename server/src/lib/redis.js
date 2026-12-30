import "dotenv/config";
import { createClient } from "redis";

const username = process.env.REDIS_USERNAME;
const password = process.env.REDIS_PASSWORD;
const host = process.env.REDIS_HOST;
const port = Number(process.env.REDIS_PORT);

const hasRedisConfig = Boolean(
  username && password && host && Number.isFinite(port) && port > 0,
);

export const redisClient = hasRedisConfig
  ? createClient({
      username,
      password,
      socket: {
        host,
        port,
        reconnectStrategy: (retries) => {
          if (retries > 5) return new Error("Redis reconnect limit reached");
          return Math.min(retries * 200, 2000);
        },
      },
    })
  : null;

if (redisClient) {
  redisClient.on("error", (err) => {
    console.error("Redis Client Error:", err.message);
  });
}

let connectPromise = null;

export const connectRedis = async () => {
  if (!redisClient) {
    console.warn("Redis env variables missing; caching disabled.");
    return false;
  }
  if (redisClient.isReady) return true;
  if (!connectPromise) {
    connectPromise = redisClient
      .connect()
      .then(() => {
        console.log("Redis connected");
        return true;
      })
      .catch((err) => {
        console.error("Redis connection failed:", err.message);
        connectPromise = null;
        return false;
      });
  }
  return connectPromise;
};

export const isRedisReady = () => Boolean(redisClient?.isReady);

export const disconnectRedis = async () => {
  if (!redisClient || !redisClient.isOpen) return;
  try {
    await redisClient.quit();
  } catch (err) {
    console.error("Redis disconnect error:", err.message);
  }
};
