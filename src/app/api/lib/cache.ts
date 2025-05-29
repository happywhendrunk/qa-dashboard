import redis from "@/app/api/lib/redis";

const TTL = 60 * 60 * 24; // 24 hours
export const getCached = async (key: string) => {
  const cached = await redis.get(key);
  return cached ? JSON.parse(cached) : null;
};

export const setCached = async (key: string, data) => {
  await redis.set(key, JSON.stringify(data), "EX", TTL);
};
