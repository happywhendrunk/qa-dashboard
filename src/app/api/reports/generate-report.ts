import fs from "fs";
import path from "path";
import {
  IDashBoardResponseData,
  IRecentBugsResponse,
} from "../projects/projects.type";

interface ReportData {
  dashboardResponseData: IDashBoardResponseData;
  recentBugs: IRecentBugsResponse[];
  reportReadyData: Record<
    string,
    {
      projectId: number;
      tags: string[];
      priority: number;
      status: string;
      created_at: string;
      updated_at: string;
      assignedTo: number[];
      reporter: string;
      statistics: {
        totalBugs: number;
        resolvedBugs: number;
        criticalBugs: number;
        averageResolutionTime: number;
      };
    }
  >;
}

export async function generateBugReport(data: ReportData) {
  try {
    // Read the prompt template
    const promptTemplate = fs.readFileSync(
      path.join(process.cwd(), "src/prompts/report-generation-prompt.txt"),
      "utf-8"
    );

    // Generate prompts for each project
    const prompts: Record<string, string> = {};

    for (const [projectName, projectData] of Object.entries(
      data.reportReadyData
    )) {
      // Create project-specific data
      const projectReport = {
        projectName,
        projectId: projectData.projectId,
        bugData: {
          tags: projectData.tags,
          priority:
            ["CRITICAL", "IMPORTANT", "NORMAL", "MINOR"][
              projectData.priority - 1
            ] || "NONE",
          status: projectData.status,
          created_at: projectData.created_at,
          updated_at: projectData.updated_at,
          assignedTo: projectData.assignedTo,
          reporter: projectData.reporter,
        },
        statistics: projectData.statistics,
        recentBugs: data.recentBugs.filter(
          (bug) => bug.projectName === projectName
        ),
      };

      // Generate prompt for this project
      prompts[projectName] = promptTemplate.replace(
        "[DATA_PLACEHOLDER]",
        JSON.stringify(projectReport, null, 2)
      );
    }

    return {
      success: true,
      prompts,
    };
  } catch (error) {
    console.error("Error generating report prompt:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}
