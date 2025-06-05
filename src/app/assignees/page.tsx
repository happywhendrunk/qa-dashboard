import { Suspense } from "react";
import { apiConfig } from "@/app/api/configs/api-config";
import LoadingSpinner from "@/components/LoadingSpinner";
import Sidebar from "@/components/Sidebar";
import AssigneeBugCard from "@/components/AssigneeBugCard";
import { headers } from "next/headers";

interface AssigneeBugStats {
  name: string | undefined;
  email: string;
  tags: Record<string, number>;
  requesterEmail: Record<string, number>;
  status: Record<string, number>;
}

async function getAssigneeStats(): Promise<AssigneeBugStats[]> {
  try {
    const headerList = await headers();
    const host = headerList.get("host");
    const isLive = apiConfig.environment === "production";
    const res = await fetch(
      `${isLive ? "https" : "http"}://${host}/api/users/assignee`,
      {
        cache: "no-store",
        next: { revalidate: 0 },
      }
    );

    if (!res.ok) {
      throw new Error("Failed to fetch assignee statistics");
    }

    const data = await res.json();
    // Convert object to array and sort by total bugs assigned
    const assigneeStatsArray = Object.values(
      data as Record<string, AssigneeBugStats>
    ).sort((a, b) => {
      const totalBugsA = Object.values(a.status).reduce(
        (sum, count) => sum + count,
        0
      );
      const totalBugsB = Object.values(b.status).reduce(
        (sum, count) => sum + count,
        0
      );
      return totalBugsB - totalBugsA;
    });
    return assigneeStatsArray;
  } catch (error) {
    console.error("Error fetching assignee statistics:", error);
    throw error;
  }
}

export const dynamic = "force-dynamic";
export default async function AssigneeProjects() {
  const assigneeStats = await getAssigneeStats();

  return (
    <div className="min-h-screen bg-gray-100">
      <Sidebar />
      <main className="ml-64 p-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">
          Bugs Assigned to Users
        </h1>

        <Suspense fallback={<LoadingSpinner />}>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {assigneeStats.map((assignee) => (
              <AssigneeBugCard key={assignee.email} assignee={assignee} />
            ))}
          </div>
        </Suspense>
      </main>
    </div>
  );
}
