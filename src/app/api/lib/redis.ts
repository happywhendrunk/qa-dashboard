// import Redis from "ioredis";
import { apiConfig } from "@/app/api/configs/api-config";
import { Redis } from "@upstash/redis";

const redis = new Redis({
  url: apiConfig.redisUrl,
  token: apiConfig.redisToken,
});
// const redis = new Redis();

export default redis;
