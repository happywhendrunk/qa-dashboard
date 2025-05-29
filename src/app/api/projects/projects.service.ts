import axios from "axios";
import { bugHerdAuth } from "@/app/api/configs/api-config";
import { bugHerdEndpoints } from "@/app/api/configs/endpoints";
import {
  BugReporter,
  FilterTasks,
  IAllProjectsCalculatedResponse,
  IDashBoardResponseData,
  IProject,
  IProjectData,
  IRawTaskData,
  IRecentBugsResponse,
  ITagStatistics,
  ITaskResponse,
  ITaskWithCountData,
  IUserDetailResponse,
  PriorityId,
  Status,
  Tag,
} from "@/app/api/projects/projects.type";
import { getCached, setCached } from "@/app/api/lib/cache";
import { NextRequest } from "next/server";
import { applyFilterToTasks, hasQueries } from "../lib/filter";
import { emailOfQAs } from "../constant/email";
import { UsersService } from "@/app/api/users/users.service";

export class ProjectsService {
  userService = new UsersService();
  async getAllProjects() {
    const key = "All-Projects";

    const projectDataFromCache = await getCached("All-Projects");

    // if (projectDataFromCache) {
    //   return projectDataFromCache;
    // }

    const projectUrl = bugHerdEndpoints.listAllProjects;

    const projectData: IProjectData = (
      await axios.get(projectUrl, { auth: bugHerdAuth })
    ).data;

    await setCached(key, projectData);

    return projectData;
  }

  async getAllActiveProjects(): Promise<IProjectData> {
    const key = "All-Active-Projects";

    // const projectDataFromCache = await getCached("All-Active-Projects");

    // if (projectDataFromCache) {
    //   return projectDataFromCache;
    // }

    const activeProjectUrl = bugHerdEndpoints.listActiveProjects;

    const projectData: IProjectData = (
      await axios.get(activeProjectUrl, { auth: bugHerdAuth })
    ).data;

    await setCached(key, projectData);
    return projectData;
  }

  async getProjectById(id: string) {
    const key = `Project-${id}`;

    const dataFromCache = await getCached(key);

    // if (dataFromCache) {
    //   return dataFromCache;
    // }

    const project: IProjectData = await this.getAllActiveProjects();

    const projectBasedOnId: IProject[] = project.projects.filter(
      (p) => p.id === Number(id)
    );
    await setCached(key, projectBasedOnId);

    return projectBasedOnId;
  }

  async getAllTasksForGivenProjectId(
    projectId: string,
    req: NextRequest
  ): Promise<ITaskWithCountData> {
    // const queries = await this.getQueriesFromURL(req);
    const projectDetail: IProject[] = await this.getProjectById(projectId);
    const key = `Bug-${projectId}`;
    const tasksInCache = await getCached(key);

    // if data is found in cache return directly from there
    // if (tasksInCache) {
    //   return tasksInCache;
    // }
    const entireTasksWithinAProject = [];
    let page = 1;
    let totalCount = 0;

    // Fetch first page to get total count
    const urlForFirstPage = bugHerdEndpoints.listAllTasksInAProject(
      projectId,
      page
    );
    const firstPageData: IRawTaskData = (
      await axios.get(urlForFirstPage, { auth: bugHerdAuth })
    ).data;

    entireTasksWithinAProject.push(...firstPageData.tasks);
    totalCount = firstPageData.meta.count;

    // Calculate remaining pages and fetch them concurrently
    if (totalCount > 100) {
      const totalPages = Math.round(totalCount / 100);
      const remainingPages = Array.from(
        { length: totalPages - 1 },
        (_, i) => i + 2
      );

      const pagePromises = remainingPages.map((pageNum) => {
        const url = bugHerdEndpoints.listAllTasksInAProject(projectId, pageNum);
        return axios
          .get(url, { auth: bugHerdAuth })
          .then((response) => response.data.tasks)
          .catch((error) => {
            console.error(`Error fetching page ${pageNum}:`, error);
            return [];
          });
      });

      const pagesResults = await Promise.all(pagePromises);
      pagesResults.forEach((tasks) => entireTasksWithinAProject.push(...tasks));
    }

    // Map tasks with project details
    const taskWithProjectId: ITaskResponse[] = entireTasksWithinAProject.map(
      (task) => ({
        id: task.id,
        description: task.description,
        created_at: task.created_at,
        updated_at: task.updated_at,
        closed_at: task.closed_at,
        priority_id: task.priority_id,
        assigned_to_id: task.assigned_to_id,
        status_id: task.status_id,
        status: task.status,
        requester_id: task.requester_id,
        requester_email: task.requester_email,
        due_at: task.due_at,
        assignee_ids: task.assignee_ids,
        tag_names: task.tag_names,
        projectId: Number(projectId),
        projectName: projectDetail[0]?.name,
      })
    );

    const response: ITaskWithCountData = {
      tasks: taskWithProjectId,
      count: totalCount,
    };

    // Save data in cache
    await setCached(key, response);

    return response;
  }

  async getDetailsOfTasksBasedOnTasksAndProjectId(
    projectId: string,
    taskId: string
  ) {
    const urlForRetrievingDetailedTasksInProject =
      bugHerdEndpoints.listDetailOfTasksInAProject(projectId, taskId);

    const detailedTasksData = (
      await axios.get(urlForRetrievingDetailedTasksInProject, {
        auth: bugHerdAuth,
      })
    ).data;

    return detailedTasksData;
  }

  async getAllTasksAcrossProjects(req: NextRequest) {
    const queries = await this.getQueriesFromURL(req);
    const activeProjects = await this.getAllActiveProjects();
    const key = `ALL-PROJECTS-WITH-TASKS-${queries.projectId}:${queries.status}:${queries.priority}:${queries.startDate}:${queries.endDate}:${queries.reporter}:${queries.assignedToId}`;

    const cachedData = await getCached(key);
    // if (cachedData) {
    //   return cachedData;
    // }

    let flatTasks: ITaskResponse[];
    let totalBugs: number = 0;
    // let tagStatistics: ITagStatistics = { tags: [], totalCount: 0 };

    if (queries.projectId) {
      // Single project case
      const projectTasks = await this.getAllTasksForGivenProjectId(
        queries.projectId,
        req
      );
      const filteredTasks = applyFilterToTasks(queries, [projectTasks]);
      flatTasks = filteredTasks.flatMap((t) => t.tasks);
      // tagStatistics = await this.calculateTagStatistics(flatTasks);
      totalBugs = flatTasks.length;
    } else {
      // Multiple projects case
      const allProjectsTasks = await Promise.all(
        activeProjects.projects.map((project: IProject) =>
          this.getAllTasksForGivenProjectId(project.id.toString(), req)
        )
      );

      // Apply filters
      const filteredTasks = hasQueries(queries)
        ? applyFilterToTasks(queries, allProjectsTasks)
        : allProjectsTasks;

      flatTasks = filteredTasks.flatMap((t) => t.tasks);
      // tagStatistics = await this.calculateTagStatistics(flatTasks);
      // Apply reporter filter
      if (queries.reporter) {
        flatTasks.filter((t) =>
          queries.reporter === BugReporter.QA
            ? emailOfQAs.includes(t.requester_email)
            : !emailOfQAs.includes(t.requester_email)
        );
      }

      totalBugs = filteredTasks.reduce((acc, cur) => acc + (cur.count || 0), 0);
    }

    //get list of status based on project
    const statusList = await this.getStatusList(flatTasks);

    //get  list of recent bugs based on project and overall
    const recentBugs = await this.getRecentBugs(flatTasks);
    // const bugStatistics: IAllProjectsCalculatedResponse =
    //   await this.calculateBugMatrix(flatTasks, totalBugs);

    const dashboardResponseData: IDashBoardResponseData = {
      tasks: flatTasks,
      totalBugs,
      bugStatistics: await this.calculateBugMatrix(flatTasks, totalBugs),
      tagStatistics: await this.calculateTagStatistics(flatTasks),
      statusList,
      monthlyBugs: await this.calculateMonthlyBugs(flatTasks),
      // monthlyBugs: queries.projectId
      //   ? await this.calculateMonthlyBugs(flatTasks)
      //   : undefined,
    };
    const reportReadyData = await this.generateReportReadyData(
      dashboardResponseData
    );

    await setCached(key, dashboardResponseData);
    return { dashboardResponseData, recentBugs, reportReadyData };
  }

  async calculateBugMatrix(
    tasks: ITaskResponse[],
    totalNumberOfBugs: number
  ): Promise<IAllProjectsCalculatedResponse> {
    let resolvedRate: number = 0;
    let criticalBugs: number = 0;
    let totalBugSolvingTime: number = 0;
    let numberOfBugsResolved: number = 0;

    for (const task of tasks) {
      if (task.status === Status.DONE) {
        numberOfBugsResolved++;
        const bugCreatedTime = new Date(task.created_at).getTime();
        const bugResolvedTime = new Date(task.updated_at).getTime();
        const durationMs = bugResolvedTime - bugCreatedTime;
        if (durationMs > 0) totalBugSolvingTime += durationMs;
      }
      if (task.priority_id === PriorityId.CRITICAL) {
        criticalBugs++;
      }
    }

    resolvedRate = +((numberOfBugsResolved / totalNumberOfBugs) * 100).toFixed(
      2
    );
    const averageBugResolutionTime =
      numberOfBugsResolved > 0
        ? (
            totalBugSolvingTime /
            numberOfBugsResolved /
            (1000 * 60 * 60 * 24)
          ).toFixed(2)
        : 0;
    return {
      totalNumberOfCriticalBugs: criticalBugs.toString(),
      estimatedBugSolvingTimeInDays: +averageBugResolutionTime,
      bugResolvedPercentage: resolvedRate,
      numberOfBugsResolved,
    };
  }

  async calculateTagStatistics(
    tasks: ITaskResponse[]
  ): Promise<ITagStatistics> {
    const tagCounts: Record<string, number> = {};
    let totalCount = 0;
    // let pieChartData = [];
    // let barChartData = [];
    for (const task of tasks) {
      for (const tag of task.tag_names) {
        // Handle special cases first
        if (
          tag === Tag.CLIENT_FEEDBACK ||
          tag === Tag.CLIENT_INTERNAL_DISCUSSION ||
          tag === Tag.CT_FEEDBACK ||
          tag === Tag.CHANGE_REQUEST
        ) {
          tagCounts[tag] = (tagCounts[tag] || 0) + 1;
          totalCount++;
          continue;
        }

        // Handle regular tags
        const splitTag = tag.split(" ")[0];

        tagCounts[splitTag] = (tagCounts[splitTag] || 0) + 1;
        totalCount++;
      }
    }

    // Convert to array format for pie chart
    const tags = Object.entries(tagCounts).map(([tag, count]) => ({
      tag,
      count,
    }));

    // Sort by count in descending order
    tags.sort((a, b) => b.count - a.count);

    return {
      tags,
      totalCount,
    };
  }

  async getQueriesFromURL(req: NextRequest) {
    const query: FilterTasks = {
      projectId: req.nextUrl.searchParams.get("projectId") || undefined,
      startDate: req.nextUrl.searchParams.get("startDate") || undefined,
      endDate: req.nextUrl.searchParams.get("endDate") || undefined,
      status: req.nextUrl.searchParams.get("status") || undefined,
      priority: req.nextUrl.searchParams.get("priority") || undefined,
      assignedToId: req.nextUrl.searchParams.get("assignedToId") || undefined,
      reporter: req.nextUrl.searchParams.get("reporter") || undefined,
    };
    return query;
  }

  async getListOfProjectAndBugs(req: NextRequest) {
    const key = `List-Of-Project-And-Bugs`;
    const cachedData = await getCached(key);
    if (cachedData) {
      return cachedData;
    }

    const allActiveProjects = (await this.getAllActiveProjects()).projects;

    const projectIdsAndName = allActiveProjects.map((p) => ({
      projectId: p.id,
      projectName: p.name,
    }));

    const projectListWithData = [];
    for (const data of projectIdsAndName) {
      const projectDetail = await this.getAllTasksForGivenProjectId(
        data.projectId.toString(),
        req
      );
      const totalBugs = projectDetail.count;
      const calculateData = await this.calculateBugMatrix(
        projectDetail.tasks,
        totalBugs
      );
      const response = {
        id: data.projectId,
        name: data.projectName,
        ...calculateData,
      };
      projectListWithData.push(response);
    }
    await setCached(key, projectListWithData);
    return projectListWithData;
  }

  async getStatusList(tasks: ITaskResponse[]) {
    const statusList = tasks.map((t) => t.status.toLocaleUpperCase());
    const uniqList = new Set(statusList);
    const status = [...uniqList];
    return status;
  }

  async getRecentBugs(tasks: ITaskResponse[]): Promise<IRecentBugsResponse[]> {
    const recentBugs = tasks.sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );

    const recentBugsResponse = await Promise.all(
      recentBugs.map(async (t) => ({
        projectId: t.projectId,
        projectName: t.projectName,
        description: t.description,
        referredBy: t.requester_email,
        assignedTo: await this.getUserDetails(t.assignee_ids),
        created_at: t.created_at,
        updated_at: t.updated_at,
        tags: t.tag_names,
        priority: PriorityId[t.priority_id],
      }))
    );
    // console.log(recentBugsResponse.slice(0, 20));
    return recentBugsResponse.slice(0, 18);
  }

  async getUserDetails(userId: number[]) {
    const userDetails: IUserDetailResponse[] =
      await this.userService.getAllUsers();
    const userDetail = userDetails.filter((u) => {
      if (userId.includes(u.id)) {
        return true;
      }
    });
    return userDetail;
  }

  async calculateMonthlyBugs(tasks: ITaskResponse[]) {
    const bugsByYear: Record<number, Record<string, number>> = {};

    tasks.forEach((task) => {
      const date = new Date(task.created_at);
      const year = date.getFullYear();
      const monthName = date.getMonth() + 1;

      /**
       * bugsByYear is an object.
       * bugsByYear[year] creates a key inside bugsByYear object
       * bugsByYear[year]={} creates a empty object as value for key 'year',
       */
      if (!bugsByYear[year]) {
        bugsByYear[year] = {};
      }

      if (!bugsByYear[year][monthName]) {
        bugsByYear[year][monthName] = 0;
      }

      bugsByYear[year][monthName]++;
    });
    return bugsByYear;
  }

  async generateReportReadyData(dashboardResponseData: IDashBoardResponseData) {
    const projectGroups = dashboardResponseData.tasks.reduce(
      (acc, task) => {
        const projectName = task.projectName || "Unassigned";

        if (!acc[projectName]) {
          acc[projectName] = {
            totalBugs: 0,
            criticalBugs: 0,
            resolvedBugs: 0,
            estimatedResolvedTime: 0,
            tagStatistics: {} as Record<string, number>,
            totalResolutionTime: 0, // Helper field for calculation
          };
        }

        // Update bug counts
        acc[projectName].totalBugs++;

        // Update critical bugs
        if (task.priority_id === 4) {
          // CRITICAL
          acc[projectName].criticalBugs++;
        }

        // Update resolved bugs and resolution time
        if (task.status === "DONE" || task.status === "CLOSED") {
          acc[projectName].resolvedBugs++;
          const resolutionTime =
            new Date(task.updated_at).getTime() -
            new Date(task.created_at).getTime();
          acc[projectName].totalResolutionTime += resolutionTime;
          acc[projectName].estimatedResolvedTime =
            acc[projectName].totalResolutionTime /
            acc[projectName].resolvedBugs /
            (1000 * 60 * 60 * 24);
        }

        // Update tag statistics
        task.tag_names.forEach((tag) => {
          // Handle special cases first
          if (
            tag === Tag.CLIENT_FEEDBACK ||
            tag === Tag.CLIENT_INTERNAL_DISCUSSION ||
            tag === Tag.CT_FEEDBACK ||
            tag === Tag.CHANGE_REQUEST
          ) {
            acc[projectName].tagStatistics[tag] =
              (acc[projectName].tagStatistics[tag] || 0) + 1;
            return;
          }

          // Handle regular tags
          const splitTag = tag.split(" ")[0];
          acc[projectName].tagStatistics[splitTag] =
            (acc[projectName].tagStatistics[splitTag] || 0) + 1;
        });

        return acc;
      },
      {} as Record<
        string,
        {
          totalBugs: number;
          criticalBugs: number;
          resolvedBugs: number;
          estimatedResolvedTime: number;
          tagStatistics: Record<string, number>;
          totalResolutionTime: number;
        }
      >
    );

    // Clean up and format the data
    const formattedData = Object.entries(projectGroups).reduce(
      (acc, [projectName, data]) => {
        const { totalResolutionTime, ...rest } = data;
        acc[projectName] = {
          ...rest,
          estimatedResolvedTime: +data.estimatedResolvedTime.toFixed(2),
        };
        return acc;
      },
      {} as Record<
        string,
        {
          totalBugs: number;
          criticalBugs: number;
          resolvedBugs: number;
          estimatedResolvedTime: number;
          tagStatistics: Record<string, number>;
        }
      >
    );

    return formattedData;
  }

  async getUserNames(userId: number) {
    const userDetails: IUserDetailResponse[] =
      await this.userService.getAllUsers();
    const userDetail = userDetails.filter((u) => {
      if (userId === u.id) {
        return true;
      }
    });
    return userDetail.map((u) => u.name)[0];
  }
}
