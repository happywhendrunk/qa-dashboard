import { array, boolean, iso, number, object, string, z } from "zod/v4";

export const Project = object({
  id: number(),
  name: string(),
  tasks: boolean(),
  sites: array(string()),
});

export type IProject = z.infer<typeof Project>;

export const RawProjectData = object({
  projects: array(Project),
  meta: object({
    count: number(),
  }),
});

export type IProjectData = z.infer<typeof RawProjectData>;

export enum Status {
  BACKLOG = "backlog",
  TODO = "todo",
  DOING = "doing",
  DONE = "done",
  CLOSED = "closed",
}

export const Task = object({
  id: number(),
  created_at: iso.datetime(),
  updated_at: iso.datetime(),
  closed_at: iso.datetime(),
  local_task_id: number(),
  priority_id: number(),
  assigned_to_id: number(),
  status_id: number(),
  status: string(),
  description: string(),
  tag_names: array(string()),
  external_id: number(),
  requester_id: number(),
  requester_email: string(),
  due_at: iso.datetime(),
  assignee_ids: array(number()),
  column_id: number(),
});

export type ITask = z.infer<typeof Task>;

export const TaskResponse = object({
  id: number(),
  projectId: number(),
  projectName: string(),
  description: string(),
  created_at: iso.datetime(),
  updated_at: iso.datetime(),
  closed_at: iso.datetime(),
  priority_id: number(),
  assigned_to_id: number(),
  status_id: number(),
  status: string(),
  requester_id: number(),
  requester_email: string(),
  due_at: iso.datetime(),
  assignee_ids: array(number()),
  tag_names: array(string()),
});

export type ITaskResponse = z.infer<typeof TaskResponse>;

export const RawTaskData = object({
  tasks: array(Task),
  meta: object({
    count: number(),
  }),
});

export type IRawTaskData = z.infer<typeof RawTaskData>;

export const TaskWithCountData = object({
  tasks: array(TaskResponse),
  count: number(),
});

export type ITaskWithCountData = z.infer<typeof TaskWithCountData>;
export const FilterTasks = object({
  projectId: string().optional(),
  startDate: string().optional(),
  endDate: string().optional(),
  status: string().optional(),
  priority: string().optional(),
  reporter: string().optional(),
});
export type IFilterTasks = z.infer<typeof FilterTasks>;

export enum StatusId {
  BACKLOG = 0,
  TODO = 1,
  DOING = 2,
  DONE = 4,
  CLOSED = 5,
}

export enum PriorityId {
  NONE = 0,
  CRITICAL = 1,
  IMPORTANT = 2,
  NORMAL = 3,
  MINOR = 4,
}

export enum Priority {
  NONE = "n/a",
  CRITICAL = "critical",
  IMPORTANT = "important",
  NORMAL = "normal",
  MINOR = "minor",
}

export const AllProjectsCalculatedResponse = object({
  totalNumberOfCriticalBugs: string(),
  bugResolvedPercentage: number(),
  numberOfBugsResolved: number(),
});

export type IAllProjectsCalculatedResponse = z.infer<
  typeof AllProjectsCalculatedResponse
>;
export const TagCount = object({
  tag: string(),
  count: number(),
});

export type ITagCount = z.infer<typeof TagCount>;

export const TagStatistics = object({
  tags: array(TagCount),
  totalCount: number(),
});

export type ITagStatistics = z.infer<typeof TagStatistics>;
export const ReportReadyData = object({
  criticalBugs: number(),
  description: string(),
  query: FilterTasks,
  tagStatistics: TagStatistics,
});

export type IReportReadyData = z.infer<typeof ReportReadyData>;
export const DashboardResponseData = object({
  tasks: array(TaskResponse),
  totalBugs: number(),
  bugStatistics: AllProjectsCalculatedResponse,
  tagStatistics: TagStatistics,
  statusList: array(string()),
  monthlyBugs: z
    .record(z.number(), z.record(z.number(), z.number()))
    .optional(),
});

export type IDashBoardResponseData = z.infer<typeof DashboardResponseData>;

export const RecentBugsResponse = object({
  projectId: number(),
  createdAt: iso.datetime(),
  updatedAt: iso.datetime(),
  tags: array(string()),
  priority: string(),
  description: string(),
  assignedTo: array(string()),
  referredBy: string(),
  projectName: string(),
});

export type IRecentBugsResponse = z.infer<typeof RecentBugsResponse>;

export const RecentBugs = object({
  bugs: array(RecentBugsResponse),
  totalBugs: number(),
});

export type IRecentBugs = z.infer<typeof RecentBugs>;

export const UserDetailResponse = object({
  id: number(),
  name: string(),
  email: string(),
});

export type IUserDetailResponse = z.infer<typeof UserDetailResponse>;

export enum BugReporter {
  QA = "qa",
  OTHERS = "others(client/creative)",
}

export enum Tag {
  TYPOGRAPHY = "Typography",
  SPACING = "Spacing",
  SIZE = "Size",
  RESPONSIVE = "Responsive",
  ANIMATION = "Animation",
  CONTENT = "Content",
  FUNCTIONALITY = "Functionality",
  IMAGE = "Image",
  COLOR = "Color",
  LAYOUT = "Layout",
  SUGGESTION = "Suggestion",
  INQUIRY = "Inquiry",
  CHANGE_REQUEST = "Change Request",
  CLIENT_FEEDBACK = "Client Feedback",
  ABANDONED = "Abandoned",
  CROSS_BROWSER = "Cross-Browser",
  SCROLL = "Scroll",
  OPTIMIZATION = "Optimization",
  CLIENT_INTERNAL_DISCUSSION = "Client Internal Discussion",
  CT_FEEDBACK = "CT Feedback",
  CMS = "CMS",
  ALIGNMENT = "Alignment",
}

export const TaskAccrossProjects = object({
  dashboardResponseData: DashboardResponseData,
  activeProjects: RawProjectData,
  recentBugs: array(RecentBugsResponse),
  reportReadyData: ReportReadyData,
});

export type ITaskAccrossProjects = z.infer<typeof TaskAccrossProjects>;
