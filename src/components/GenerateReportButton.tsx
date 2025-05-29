"use client";

import React, { useState } from "react";
import { apiConfig } from "@/app/api/configs/api-config";
import {
  IDashBoardResponseData,
  IRecentBugsResponse,
} from "@/app/api/projects/projects.type";

interface ReportReadyData {
  projectId: number;
  tasks: Array<{
    description: string;
    tags: string[];
    priority: number;
    status: string;
    created_at: string;
    updated_at: string;
    assignedTo: number[];
    reporter: string;
    due_at: string;
  }>;
  statistics: {
    totalBugs: number;
    resolvedBugs: number;
    criticalBugs: number;
    averageResolutionTime: number;
  };
}

interface GenerateReportButtonProps {
  dashboardData: {
    dashboardResponseData: IDashBoardResponseData;
    recentBugs: IRecentBugsResponse[];
    reportReadyData: Record<string, ReportReadyData>;
  };
}

export default function GenerateReportButton({
  dashboardData,
}: GenerateReportButtonProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerateReport = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await fetch(
        `${apiConfig.nextPublicApiUrl}/api/reports`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(dashboardData),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to generate report");
      }

      // Create a blob from the combined report content
      const blob = new Blob([data.combinedReport], { type: "text/plain" });
      const url = window.URL.createObjectURL(blob);

      // Create a link and trigger download
      const a = document.createElement("a");
      a.href = url;
      a.download = "bug-analysis-report.txt";
      document.body.appendChild(a);
      a.click();

      // Cleanup
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      // Also download individual project reports if available
      if (data.reports) {
        data.reports.forEach(
          ({
            projectName,
            report,
          }: {
            projectName: string;
            report: string;
          }) => {
            const projectBlob = new Blob([report], { type: "text/plain" });
            const projectUrl = window.URL.createObjectURL(projectBlob);
            const projectLink = document.createElement("a");
            projectLink.href = projectUrl;
            projectLink.download = `${projectName.replace(
              /[^a-zA-Z0-9]/g,
              "-"
            )}-report.txt`;
            document.body.appendChild(projectLink);
            projectLink.click();
            window.URL.revokeObjectURL(projectUrl);
            document.body.removeChild(projectLink);
          }
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
      console.error("Error generating report:", err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative">
      <button
        onClick={handleGenerateReport}
        disabled={isLoading}
        className={`px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors ${
          isLoading ? "opacity-75 cursor-not-allowed" : ""
        }`}
      >
        {isLoading ? (
          <>
            <span className="inline-block animate-spin mr-2">⟳</span>
            Generating Reports...
          </>
        ) : (
          "Generate Analysis Reports"
        )}
      </button>
      {error && (
        <div className="absolute top-full mt-2 w-full px-4 py-2 bg-red-100 text-red-700 rounded-md text-sm">
          {error}
        </div>
      )}
    </div>
  );
}
