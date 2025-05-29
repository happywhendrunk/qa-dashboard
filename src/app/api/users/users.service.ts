import { bugHerdEndpoints } from "@/app/api/configs/endpoints";
import axios from "axios";
import { bugHerdAuth } from "@/app/api/configs/api-config";
import { getCached, setCached } from "../lib/cache";
import { IUserDetailResponse } from "../projects/projects.type";

export class UsersService {
  async getAllUsers(): Promise<IUserDetailResponse[]> {
    const key = "All-Users";
    const cachedData = await getCached(key);
    if (cachedData) {
      return cachedData;
    }
    const urlToFetchUser = bugHerdEndpoints.getUsersDetail;
    const userData = (
      await axios.get(urlToFetchUser, {
        auth: bugHerdAuth,
      })
    ).data;
    const users = userData.users.map((user: Record<string, string>) => ({
      id: user.id,
      email: user.email,
      name: user.display_name,
    }));
    await setCached(key, users);
    return users;
  }
}
