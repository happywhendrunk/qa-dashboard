import redis from "@/app/api/lib/redis";

const TTL = 60 * 5; // 5 minutes
export const getCached = async (key: string) => {
  const cached = await redis.get(key);
  return cached;
};

export const setCached = async (key: string, data: unknown) => {
  await redis.set(key, JSON.stringify(data), { ex: TTL });
};
