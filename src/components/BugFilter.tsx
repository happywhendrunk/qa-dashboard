"use client";

import { IFilterTasks, Priority } from "@/app/api/projects/projects.type";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback } from "react";

interface BugFilterProps {
  projects: { id: number; name: string }[];
  statusList: string[];
}

const BugFilter = ({ projects, statusList }: BugFilterProps) => {
  const router = useRouter();
  const searchParams = useSearchParams();

  const createQueryString = useCallback(
    (name: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value) {
        params.set(name, value);
      } else {
        params.delete(name);
      }

      // Keep existing params
      const currentParams = new URLSearchParams(searchParams.toString());
      currentParams.forEach((value, key) => {
        if (key !== name) {
          params.set(key, value);
        }
      });

      return params.toString();
    },
    [searchParams]
  );

  const handleFilterChange = (name: keyof IFilterTasks, value: string) => {
    const queryString = createQueryString(name, value);
    const currentPath = window.location.pathname;
    router.push(`${currentPath}?${queryString}`);
  };

  const selectClassName =
    "w-full p-3 border border-gray-300 rounded-lg bg-white text-gray-700 shadow-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none";
  const inputClassName =
    "w-full p-3 border border-gray-300 rounded-lg bg-white text-gray-700 shadow-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none";

  return (
    <div className="bg-white p-6 rounded-lg shadow mb-8">
      <h2 className="text-lg font-semibold text-gray-700 mb-4">Filter Bugs</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Project
          </label>
          <select
            className={selectClassName}
            onChange={(e) => handleFilterChange("projectId", e.target.value)}
            value={searchParams.get("projectId") || ""}
          >
            <option value="">All Projects</option>
            {projects
              .sort((a, b) => a.name.localeCompare(b.name))
              .map((project) => (
                <option key={project.id} value={project.id.toString()}>
                  {project.name}
                </option>
              ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Status
          </label>
          <select
            className={selectClassName}
            onChange={(e) =>
              handleFilterChange("status", e.target.value.toLowerCase())
            }
            value={searchParams.get("status") || ""}
          >
            <option value="">All Statuses</option>
            {statusList.map((status) => (
              <option key={status} value={status.toLowerCase()}>
                {status}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Priority
          </label>
          <select
            className={selectClassName}
            onChange={(e) =>
              handleFilterChange("priority", e.target.value.toLowerCase())
            }
            value={searchParams.get("priority") || ""}
          >
            <option value="">All Priorities</option>
            {Object.values(Priority).map((priority) => (
              <option key={priority} value={priority}>
                {priority.charAt(0).toUpperCase() + priority.slice(1)}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Start Date
          </label>
          <input
            type="date"
            className={inputClassName}
            onChange={(e) => handleFilterChange("startDate", e.target.value)}
            value={searchParams.get("startDate") || ""}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            End Date
          </label>
          <input
            type="date"
            className={inputClassName}
            onChange={(e) => handleFilterChange("endDate", e.target.value)}
            value={searchParams.get("endDate") || ""}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Reporter
          </label>
          <select
            className={selectClassName}
            onChange={(e) =>
              handleFilterChange("reporter", e.target.value.toLowerCase())
            }
            value={searchParams.get("reporter") || ""}
          >
            <option value="">All Reporters</option>
            <option value="qa">QA</option>
            <option value="others(client/creative)">
              Others(Client/Creative)
            </option>
          </select>
        </div>
      </div>
    </div>
  );
};

export default BugFilter;
