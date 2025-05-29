import { apiConfig } from "@/app/api/configs/api-config";

export const bugHerdEndpoints = {
  getUsersDetail: `${apiConfig.bugHerdBaseURL}/users.json`,
  listAllProjects: `${apiConfig.bugHerdBaseURL}/projects.json`,
  listActiveProjects: `${apiConfig.bugHerdBaseURL}/projects/active.json`,
  listAllTasksInAProject: (projectId: string, page: number) =>
    `${apiConfig.bugHerdBaseURL}/projects/${projectId}/tasks.json?page=${page}`,
  listDetailOfTasksInAProject: (projectId: string, taskId: string) =>
    `${apiConfig.bugHerdBaseURL}/projects/${projectId}/tasks/${taskId}.json`,
};
