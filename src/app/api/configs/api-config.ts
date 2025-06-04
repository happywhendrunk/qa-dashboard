import * as dotenv from "dotenv";

dotenv.config();

export const apiConfig = {
  bugHerdApiKey: process.env.BUGHERD_API_KEY,
  bugHerdBaseURL: process.env.BUGHERD_BASE_URL,
  nextPublicApiUrl: process.env.NEXT_PUBLIC_API_URL,
  openAIApiKey: process.env.OPEN_AI_API_KEY,
  geminiApiKey: process.env.GEMINI_API_KEY,
  redisToken: process.env.UPSTASH_REDIS_REST_TOKEN,
  redisUrl: process.env.UPSTASH_REDIS_REST_URL,
  environment: process.env.APP_ENV,
};

export const bugHerdAuth = {
  username: apiConfig.bugHerdApiKey as string,
  password: "x",
};
