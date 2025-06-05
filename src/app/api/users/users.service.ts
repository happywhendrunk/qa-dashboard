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

interface AssigneeBugStats {
  name: string | undefined;
  email: string;
  tags: Record<string, number>;
  requesterEmail: Record<string, number>;
  status: Record<string, number>;
}

export class UsersService {
  projectsService = new ProjectsService();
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

    // Get all tasks
    const allTasks = await this.projectsService.getAllTasksAcrossProjects(req);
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
            const baseTag = tag.includes(", ")
              ? tag.split(", ")[0]
              : tag.split(" ")[0];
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

  async getAssigneeBugStatistics(req: NextRequest) {
    const key = "Assignee-Bug-Statistics";
    const cachedData = await getCached(key);
    if (cachedData) {
      return cachedData;
    }

    const allTasks = await this.projectsService.getAllTasksAcrossProjects(req);
    const taskFromDashboard: ITaskResponse[] =
      allTasks.dashboardResponseData?.tasks || [];
    const users = await this.getAllUsers();
    const assigneeStats: Record<string, AssigneeBugStats> = {};
    const userMap = new Map(users.map((user) => [user.id.toString(), user]));
    // const assignee: Record<string, number> = {};

    try {
      //get assignee details from the task where assignee_ids is array of user ids and we need user name and email.
      // Initialize user stats
      users.forEach((user) => {
        assigneeStats[user.email] = {
          name: user.name,
          email: user.email as string,
          tags: {},
          requesterEmail: {},
          status: {},
        };
      });

      taskFromDashboard.forEach((t) => {
        t.assignee_ids.forEach((user) => {
          const assigneeId = user.toString();
          const assigneeName = userMap.get(assigneeId)?.name;
          if (assigneeName) {
            const assigneeEmail = userMap.get(assigneeId)?.email as string;
            if (!assigneeStats[assigneeEmail]) {
              assigneeStats[assigneeEmail] = {
                name: assigneeName,
                email: assigneeEmail,
                tags: {},
                requesterEmail: {},
                status: {},
              };
            }
            t.tag_names.forEach((tag) => {
              const baseTag = tag.includes(", ")
                ? tag.split(", ")[0]
                : tag.split(" ")[0];
              assigneeStats[assigneeEmail].tags[baseTag] =
                (assigneeStats[assigneeEmail].tags[baseTag] || 0) + 1;
            });

            assigneeStats[assigneeEmail].requesterEmail[t.requester_email] =
              (assigneeStats[assigneeEmail].requesterEmail[t.requester_email] ||
                0) + 1;
            assigneeStats[assigneeEmail].status[t.status] =
              (assigneeStats[assigneeEmail].status[t.status] || 0) + 1;
          }
        });
      });
      // console.log(assigneeStats);
      return assigneeStats;
    } catch (error) {
      console.error("Error fetching assignee statistics:", error);
      return NextResponse.json(
        { error: "Failed to fetch assignee statistics" },
        { status: 500 }
      );
    }
  }
}
