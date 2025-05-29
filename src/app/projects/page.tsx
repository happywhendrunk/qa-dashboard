import { Suspense } from "react";
import Sidebar from "@/components/Sidebar";
import BugFilter from "@/components/BugFilter";
import ProjectsList from "@/components/ProjectsList";
import LoadingSpinner from "@/components/LoadingSpinner";
import { apiConfig } from "@/app/api/configs/api-config";

async function getProjects() {
  try {
    const res = await fetch(`${apiConfig.nextPublicApiUrl}/api/projects/list`, {
      cache: "no-store",
    });

    if (!res.ok) {
      throw new Error("Failed to fetch projects");
    }

    return res.json();
  } catch (error) {
    console.error("Error fetching projects:", error);
    throw error;
  }
}

async function getActiveProjects() {
  const res = await fetch(`${apiConfig.nextPublicApiUrl}/api/projects/active`, {
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error("Failed to fetch active projects");
  }

  return res.json();
}

export default async function Projects() {
  try {
    const [projectsData, activeProjects] = await Promise.all([
      getProjects(),
      getActiveProjects(),
    ]);

    return (
      <div className="min-h-screen bg-gray-100">
        <Sidebar />
        <main className="ml-64 p-8">
          <h1 className="text-2xl font-bold mb-8">Projects List</h1>

          {/* <Suspense fallback={<LoadingSpinner />}>
            <BugFilter projects={activeProjects.projects} />
          </Suspense> */}

          <Suspense fallback={<LoadingSpinner />}>
            <ProjectsList projects={projectsData} />
          </Suspense>
        </main>
      </div>
    );
  } catch (error) {
    console.error("Error in Projects page:", error);
    return <div>Error loading projects. Please try again later.</div>;
  }
}
