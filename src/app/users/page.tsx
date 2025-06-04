import { Suspense } from "react";
import { apiConfig } from "@/app/api/configs/api-config";
import LoadingSpinner from "@/components/LoadingSpinner";
import Sidebar from "@/components/Sidebar";
import UserBugCard from "@/components/UserBugCard";
import { headers } from "next/headers";

interface UserBugStats {
  userId: string;
  name: string;
  email: string;
  totalBugsReported: number;
  topTags: Array<{ tag: string; count: number }>;
  tags: Record<string, number>;
  assignee: Record<string, number>;
  topAssignees: Array<{ id: string; name: string; count: number }>;
  priorityDistribution: Record<string, number>;
}

async function getReporterStats(): Promise<UserBugStats[]> {
  try {
    const headerList = await headers();
    const host = headerList.get("host");
    const isLive = apiConfig.environment === "production";
    const res = await fetch(
      `${isLive ? "https" : "http"}://${host}/api/users/reporter`,
      {
        cache: "no-store",
        next: { revalidate: 0 },
      }
    );

    if (!res.ok) {
      throw new Error("Failed to fetch user statistics");
    }

    const data = await res.json();
    // Sort users by total bugs reported in descending order
    return data.sort(
      (a: UserBugStats, b: UserBugStats) =>
        b.totalBugsReported - a.totalBugsReported
    );
  } catch (error) {
    console.error("Error fetching user statistics:", error);
    throw error;
  }
}

export const dynamic = "force-dynamic";
export default async function UserProjects() {
  const userStats = await getReporterStats();

  return (
    <div className="min-h-screen bg-gray-100">
      <Sidebar />
      <main className="ml-64 p-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">
          Bugs Reported by Users
        </h1>

        <Suspense fallback={<LoadingSpinner />}>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {userStats.map((user) => (
              <UserBugCard key={user.userId} user={user} />
            ))}
          </div>
        </Suspense>
      </main>
    </div>
  );
}
