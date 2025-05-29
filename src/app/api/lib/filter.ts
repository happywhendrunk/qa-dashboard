import {
  FilterTasks,
  ITaskWithCountData,
  PriorityId,
} from "@/app/api/projects/projects.type";

export const applyFilterToTasks = (
  queries: FilterTasks,
  tasks: ITaskWithCountData[]
) => {
  const filteredTasks = tasks.map((taskGroup) => {
    const filtered = taskGroup.tasks.filter((task) => {
      // Early return if task is invalid
      if (!task) return false;

      // Date filters
      if (queries.startDate) {
        const startDate = new Date(queries.startDate);
        const taskDate = new Date(task.created_at);
        if (
          isNaN(startDate.getTime()) ||
          isNaN(taskDate.getTime()) ||
          taskDate < startDate
        ) {
          return false;
        }
      }

      if (queries.endDate) {
        const endDate = new Date(queries.endDate);
        const taskDate = new Date(task.created_at);
        if (
          isNaN(endDate.getTime()) ||
          isNaN(taskDate.getTime()) ||
          taskDate > endDate
        ) {
          return false;
        }
      }

      // Priority filter
      if (queries.priority) {
        const taskPriority = PriorityId[task.priority_id];
        const queryPriority = queries.priority.toUpperCase();
        if (taskPriority !== queryPriority) {
          return false;
        }
      }

      // Status filter
      if (
        queries.status &&
        task.status.toLowerCase() !== queries.status.toLowerCase()
      ) {
        return false;
      }

      // Assignee filter
      if (queries.assignedToId) {
        const assigneeId = parseInt(queries.assignedToId, 10);
        if (isNaN(assigneeId) || !task.assignee_ids.includes(assigneeId)) {
          return false;
        }
      }

      return true;
    });

    return {
      tasks: filtered,
      count: filtered.length,
    };
  });

  return filteredTasks;
};

export const hasQueries = (queries: FilterTasks): boolean => {
  return Object.entries(queries).some(
    ([_, value]) => value !== undefined && value !== "" && value !== null
  );
};
