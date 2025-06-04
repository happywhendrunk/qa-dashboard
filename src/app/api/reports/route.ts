import { NextRequest, NextResponse } from "next/server";
import { generateBugReport } from "./generate-report";
import { openai, openAiConfig } from "@/app/api/configs/openai-config";
import fs from "fs";
import path from "path";

export async function POST(req: NextRequest) {
  try {
    const data = await req.json();

    // Generate the prompt for each project
    const promptResult = await generateBugReport(data);
    if (!promptResult.success || !promptResult.prompts) {
      return NextResponse.json(
        { error: promptResult.error || "Failed to generate prompts" },
        { status: 500 }
      );
    }

    const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
    const reportDir = path.join(process.cwd(), "src/reports");

    // Ensure the reports directory exists
    if (!fs.existsSync(reportDir)) {
      fs.mkdirSync(reportDir, { recursive: true });
    }

    // Generate report for each project
    const projectReports = await Promise.all(
      Object.entries(promptResult.prompts).map(
        async ([projectName, prompt]) => {
          const completion = await openai.chat.completions.create({
            ...openAiConfig,
            messages: [
              {
                role: "system",
                content:
                  "You are an expert data analyst specializing in software development analytics.",
              },
              {
                role: "user",
                content: prompt,
              },
            ],
          });

          const report = completion.choices[0]?.message?.content;
          if (!report) {
            throw new Error(
              `Failed to generate report for project: ${projectName}`
            );
          }

          return {
            projectName,
            report,
          };
        }
      )
    );

    // Save individual project reports and create a combined report
    let combinedReport = "# Bug Analysis Report\n\n";

    projectReports.forEach(({ projectName, report }) => {
      // Save individual project report
      const projectFileName = `${projectName.replace(
        /[^a-zA-Z0-9]/g,
        "-"
      )}-report-${timestamp}.txt`;
      fs.writeFileSync(path.join(reportDir, projectFileName), report);

      // Add to combined report
      combinedReport += `\n## ${projectName}\n\n${report}\n\n---\n\n`;
    });

    // Save combined report
    const combinedFileName = `combined-report-${timestamp}.txt`;
    fs.writeFileSync(path.join(reportDir, combinedFileName), combinedReport);

    return NextResponse.json({
      success: true,
      reports: projectReports.map(({ projectName, report }) => ({
        projectName,
        report,
      })),
      combinedReport,
      reportFile: `src/reports/${combinedFileName}`,
    });
  } catch (error) {
    console.error("Error in report generation:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 }
    );
  }
}
