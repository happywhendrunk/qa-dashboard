import redis from "@/app/api/lib/redis";

const TTL = 60 * 60 * 24; // 24 hours
export const getCached = async (key: string) => {
  const cached = await redis.get(key);
  return cached;
};

export const setCached = async (key: string, data: any) => {
  await redis.set(key, JSON.stringify(data), { ex: TTL });
};
