import { Suspense } from "react";
import Sidebar from "@/components/Sidebar";
import StatsCards from "@/components/StatsCards";
import BugFilter from "@/components/BugFilter";
import LoadingSpinner from "@/components/LoadingSpinner";
import TagStatisticsPieChart from "@/components/TagStatisticsPieChart";
import BugTagsBarChart from "@/components/BugTagsBarChart";
import RecentBugs from "@/components/RecentBugs";
import MonthlyBugTrends from "@/components/MonthlyBugTrends";
// import GenerateReportButton from "@/components/GenerateReportButton";
import {
  IDashBoardResponseData,
  IProjectData,
  IRecentBugsResponse,
  IReportReadyData,
} from "./api/projects/projects.type";
import { apiConfig } from "@/app/api/configs/api-config";

interface DashboardResponse {
  dashboardResponseData: IDashBoardResponseData;
  recentBugs: IRecentBugsResponse[];
  reportReadyData: Record<string, IReportReadyData>;
  activeProjects: IProjectData;
}

async function getDashboardData(
  searchParams?: { [key: string]: string | string[] } | undefined
): Promise<DashboardResponse> {
  try {
    // Build query string from searchParams
    const params = new URLSearchParams();

    if (searchParams) {
      // Convert searchParams to entries safely
      const entries = Array.from(Object.entries(searchParams));
      entries.forEach(([key, value]) => {
        if (value) {
          // Handle both string and array values
          if (Array.isArray(value)) {
            value.forEach((v) => params.append(key, v));
          } else {
            params.append(key, value);
          }
        }
      });
    }
    const queryString = params.toString() ? `?${params.toString()}` : "";

    // Fetch tasks with filters
    const res = await fetch(
      `${apiConfig.nextPublicApiUrl}/api/projects/tasks${queryString}`,
      {
        cache: "no-store",
        next: { revalidate: 0 },
        headers: {
          "Cache-Control": "no-cache, no-store, must-revalidate",
          Pragma: "no-cache",
          Expires: "0",
        },
      }
    );

    if (!res.ok) {
      throw new Error("Failed to fetch dashboard data");
    }

    const data = await res.json();
    return data as DashboardResponse;
  } catch (error) {
    console.error("Error fetching dashboard data:", error);
    throw error;
  }
}

// async function getAllActiveProjects() {
//   try {
//     const res = await fetch(
//       `${apiConfig.nextPublicApiUrl}/api/projects/active`,
//       {
//         cache: "no-store",
//       }
//     );

//     if (!res.ok) {
//       throw new Error("Failed to fetch projects");
//     }

//     const data = await res.json();

//     return data;
//   } catch (error) {
//     console.error("Error fetching projects:", error);
//     throw error;
//   }
// }

// interface Project {
//   id: number;
//   name: string;
// }
export const dynamic = "force-dynamic";
export default async function Dashboard({
  searchParams,
}: {
  searchParams?: Promise<{ [key: string]: string | string[] }> | undefined;
}) {
  try {
    const params = await searchParams;
    const dashboardData = await getDashboardData(params);
    const selectedProjectId = params?.projectId as string;
    const selectedProject = selectedProjectId
      ? dashboardData.dashboardResponseData.tasks.find(
          (t) => t.projectId.toString() === selectedProjectId
        )
      : null;

    return (
      <div className="min-h-screen bg-gray-100">
        <Sidebar />
        <main className="ml-64 p-8">
          <div className="flex justify-between items-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900">
              Dashboard Overview
            </h1>
            {/* <GenerateReportButton dashboardData={dashboardData} /> */}
          </div>

          <Suspense fallback={<LoadingSpinner />}>
            <BugFilter
              projects={dashboardData.activeProjects.projects}
              statusList={dashboardData.dashboardResponseData.statusList}
            />
          </Suspense>

          <Suspense fallback={<LoadingSpinner />}>
            {dashboardData.dashboardResponseData?.bugStatistics && (
              <StatsCards
                stats={dashboardData.dashboardResponseData.bugStatistics}
                totalBugs={dashboardData.dashboardResponseData.totalBugs}
              />
            )}
          </Suspense>

          <div className="flex flex-col gap-8 mt-8">
            <Suspense fallback={<LoadingSpinner />}>
              {dashboardData.dashboardResponseData?.tagStatistics && (
                <TagStatisticsPieChart
                  tagStats={
                    dashboardData.dashboardResponseData.tagStatistics.tags
                  }
                  title={
                    selectedProject
                      ? `Top 5 Bug Categories - ${selectedProject.projectName}`
                      : "Top 5 Bug Categories Overview"
                  }
                />
              )}
            </Suspense>

            <Suspense fallback={<LoadingSpinner />}>
              <RecentBugs recentBugs={dashboardData.recentBugs} />
            </Suspense>

            <Suspense fallback={<LoadingSpinner />}>
              {dashboardData.dashboardResponseData?.tagStatistics && (
                <BugTagsBarChart
                  tagStats={
                    dashboardData.dashboardResponseData.tagStatistics.tags
                  }
                  title={
                    selectedProject
                      ? `All Bug Categories - ${selectedProject.projectName}`
                      : "All Bug Categories Overview"
                  }
                  projectId={selectedProject?.projectId.toString() || null}
                />
              )}
            </Suspense>

            {selectedProject &&
              dashboardData.dashboardResponseData.monthlyBugs && (
                <Suspense fallback={<LoadingSpinner />}>
                  <MonthlyBugTrends
                    monthlyBugs={
                      dashboardData.dashboardResponseData.monthlyBugs
                    }
                    projectName={selectedProject.projectName}
                  />
                </Suspense>
              )}
          </div>
        </main>
      </div>
    );
  } catch (error) {
    console.error("Error in Dashboard:", error);
    return <div>Error loading dashboard. Please try again later.</div>;
  }
}
