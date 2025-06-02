import { NextRequest, NextResponse } from "next/server";
import { ProjectsService } from "@/app/api/projects/projects.service";

const projectsService = new ProjectsService();
export const getAllProjects = async () => {
  const projects = await projectsService.getAllProjects();
  return NextResponse.json(projects);
};

export const getAllActiveProjects = async () => {
  const activeProjects = await projectsService.getAllActiveProjects();
  return NextResponse.json(activeProjects);
};

export const getProjectById = async (
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) => {
  const { id } = await params;

  const project = await projectsService.getProjectById(id);
  return NextResponse.json(project);
};

export const getAllTasksInProject = async (
  projectId: string,
  req: NextRequest
) => {
  const tasks = await projectsService.getAllTasksForGivenProjectId(
    projectId,
    req
  );
  return NextResponse.json(tasks);
};

export const getDetailsOfTasksBasedOnTasksAndProjectId = async (
  projectId: string,
  taskId: string
) => {
  const tasksDetail =
    await projectsService.getDetailsOfTasksBasedOnTasksAndProjectId(
      projectId,
      taskId
    );

  return NextResponse.json(tasksDetail);
};

export const getAllTasksInOrganization = async (req: NextRequest) => {
  const tasks = await projectsService.getAllTasksAcrossProjects(req);
  return NextResponse.json(tasks);
};

// export const getListOfProjectAndBugs = async (req: NextRequest) => {
//   const projectLists = await projectsService.getListOfProjectAndBugs(req);
//   return NextResponse.json(projectLists);
// };
