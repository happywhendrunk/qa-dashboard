import { bugHerdEndpoints } from "@/app/api/configs/endpoints";
import axios from "axios";
import { bugHerdAuth } from "@/app/api/configs/api-config";
import { getCached, setCached } from "@/app/api/lib/cache";
import {
  IUserDetailResponse,
  ITaskResponse,
  PriorityId,
  Tag,
} from "../projects/projects.type";
import { ProjectsService } from "../projects/projects.service";
import { NextRequest, NextResponse } from "next/server";
import { emailOfQAs } from "../constant/email";

interface UserBugStats {
  userId: string;
  name: string;
  email: string;
  totalBugsReported: number;
  topTags: Array<{ tag: string; count: number }>;
  tags: Record<string, number>;
  topAssignees: Array<{ id: string; name: string; count: number }>;
  assignee: Record<string, number>;
  priorityDistribution: Record<string, number>;
}

export class UsersService {
  async getAllUsers(): Promise<IUserDetailResponse[]> {
    const key = "All-Users";
    const cachedData = await getCached(key);
    if (cachedData) {
      return cachedData as IUserDetailResponse[];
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

  async getUserBugStatistics(req: NextRequest) {
    const key = "User-Bug-Statistics";
    const cachedData = await getCached(key);
    if (cachedData) {
      return cachedData;
    }
    const projectsService = new ProjectsService();

    // Get all tasks
    const allTasks = await projectsService.getAllTasksAcrossProjects(req);
    const taskFromDashboard: ITaskResponse[] =
      allTasks.dashboardResponseData?.tasks || [];
    const users = await this.getAllUsers();
    const userStats: Record<string, UserBugStats> = {};
    const userMap = new Map(users.map((user) => [user.id.toString(), user]));
    // const assignee: Record<string, number> = {};

    try {
      // Initialize user stats
      users.forEach((user) => {
        if (!emailOfQAs.includes(user.email)) {
          userStats[user.email] = {
            userId: user.id.toString(),
            name: user.name,
            email: user.email,
            totalBugsReported: 0,
            topTags: [],
            tags: {},
            topAssignees: [],
            assignee: {},
            priorityDistribution: {
              CRITICAL: 0,
              HIGH: 0,
              MEDIUM: 0,
              LOW: 0,
            },
          };
        }
      });

      // Process tasks for each user
      taskFromDashboard.forEach((task) => {
        const userEmail = task.requester_email;
        if (!userStats[userEmail]) return;

        // Increment total bugs
        userStats[userEmail].totalBugsReported++;

        // Process tags
        // const tagCounts: Record<string, number> = {};
        task.tag_names.forEach((tag) => {
          // Handle special tags
          if (
            [
              Tag.CLIENT_FEEDBACK,
              Tag.CLIENT_INTERNAL_DISCUSSION,
              Tag.CT_FEEDBACK,
              Tag.CHANGE_REQUEST,
            ].includes(tag as Tag)
          ) {
            userStats[userEmail].tags[tag] =
              (userStats[userEmail].tags[tag] || 0) + 1;
          } else {
            // Use first word of tag for categorization
            const baseTag = tag.split(" ")[0];
            userStats[userEmail].tags[baseTag] =
              (userStats[userEmail].tags[baseTag] || 0) + 1;
          }
        });

        // Process assignees

        task.assignee_ids?.forEach((id) => {
          const assigneeId = id.toString();
          const assigneeName = userMap.get(assigneeId)?.name;
          if (assigneeName) {
            userStats[userEmail].assignee[assigneeName] =
              (userStats[userEmail].assignee[assigneeName] || 0) + 1;
          }
        });
        // Update priority distribution
        const priority = PriorityId[task.priority_id];
        if (priority) {
          userStats[userEmail].priorityDistribution[priority]++;
        }
      });

      const userStatsArray = Object.values(userStats);
      await setCached(key, userStatsArray);
      return userStatsArray;
    } catch (error) {
      console.error("Error fetching user statistics:", error);
      return NextResponse.json(
        { error: "Failed to fetch user statistics" },
        { status: 500 }
      );
    }
  }
}
