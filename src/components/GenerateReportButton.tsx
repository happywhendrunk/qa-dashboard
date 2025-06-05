// "use client";

// import React, { useState } from "react";
// import { apiConfig } from "@/app/api/configs/api-config";
// import {
//   IDashBoardResponseData,
//   IRecentBugsResponse,
//   IReportReadyData,
// } from "@/app/api/projects/projects.type";

// interface GenerateReportButtonProps {
//   dashboardData: {
//     dashboardResponseData: IDashBoardResponseData;
//     recentBugs: IRecentBugsResponse[];
//     reportReadyData: Record<string, IReportReadyData>;
//   };
// }

// interface ParsedReport {
//   overview: {
//     criticalBugs: number;
//     mostBugCategory: Array<{ key: string; value: number }>;
//     sourceOfBugs: string[];
//   };
//   projects: Array<{
//     projectName: string;
//     mostBugFound: Array<{ key: string; value: number }>;
//     analysisOfBugs: string[];
//     analysisOfTags: string[];
//     recommendationToResolveBugAtSource: string[];
//   }>;
//   analysisOfAllProjects: string[];
//   howToResolveBugAtSource: string[];
// }

// export default function GenerateReportButton({
//   dashboardData,
// }: GenerateReportButtonProps) {
//   const [isLoading, setIsLoading] = useState(false);
//   const [error, setError] = useState<string | null>(null);
//   const [report, setReport] = useState<ParsedReport | null>(null);

//   const parseReportText = (text: string): ParsedReport => {
//     try {
//       // Split the text into sections
//       const sections = text.split("\n\n");
//       const parsedReport: ParsedReport = {
//         overview: {
//           criticalBugs: 0,
//           mostBugCategory: [],
//           sourceOfBugs: [],
//         },
//         projects: [],
//         analysisOfAllProjects: [],
//         howToResolveBugAtSource: [],
//       };

//       let currentSection = "";
//       let currentProject: ParsedReport["projects"][0] | null = null;

//       sections.forEach((section) => {
//         const lines = section.split("\n");
//         const firstLine = lines[0].trim();

//         if (firstLine.includes("Overview")) {
//           currentSection = "overview";
//           // Parse critical bugs
//           const criticalBugsLine = lines.find((line) =>
//             line.includes("Total Critical Bugs")
//           );
//           if (criticalBugsLine) {
//             parsedReport.overview.criticalBugs = parseInt(
//               criticalBugsLine.split(":")[1].trim()
//             );
//           }
//           // Parse most common bug categories
//           const bugCategoriesStart = lines.findIndex((line) =>
//             line.includes("Most Common Bug Categories")
//           );
//           if (bugCategoriesStart !== -1) {
//             const bugCategories = lines
//               .slice(bugCategoriesStart + 1)
//               .filter((line) => line.trim().startsWith("-"))
//               .map((line) => {
//                 const [key, value] = line
//                   .trim()
//                   .substring(1)
//                   .split(":")
//                   .map((s) => s.trim());
//                 return { key, value: parseInt(value) || 0 };
//               });
//             parsedReport.overview.mostBugCategory = bugCategories;
//           }
//         } else if (firstLine.includes("Source of Bugs")) {
//           currentSection = "source";
//           parsedReport.overview.sourceOfBugs = lines
//             .filter((line) => line.trim().startsWith("-"))
//             .map((line) => line.trim().substring(1).trim());
//         } else if (firstLine.includes("Project Analysis")) {
//           currentSection = "projects";
//         } else if (firstLine.includes("Cross-Project Analysis")) {
//           currentSection = "cross-project";
//           // Get all lines after the header until the next section
//           const analysisLines = lines
//             .slice(1)
//             .filter((line) => line.trim().startsWith("-"))
//             .map((line) => line.trim().substring(1).trim());
//           parsedReport.analysisOfAllProjects = analysisLines;
//         } else if (firstLine.includes("Bug Resolution Strategies")) {
//           currentSection = "strategies";
//           // Get all lines after the header until the next section
//           const strategyLines = lines
//             .slice(1)
//             .filter((line) => line.trim().startsWith("-"))
//             .map((line) => line.trim().substring(1).trim());
//           parsedReport.howToResolveBugAtSource = strategyLines;
//         } else if (
//           currentSection === "projects" &&
//           !firstLine.startsWith("-")
//         ) {
//           // New project section
//           if (currentProject) {
//             parsedReport.projects.push(currentProject);
//           }
//           currentProject = {
//             projectName: firstLine,
//             mostBugFound: [],
//             analysisOfBugs: [],
//             analysisOfTags: [],
//             recommendationToResolveBugAtSource: [],
//           };
//         } else if (currentProject) {
//           if (firstLine.includes("Most Common Bugs")) {
//             currentProject.mostBugFound = lines
//               .slice(1)
//               .filter((line) => line.trim().startsWith("-"))
//               .map((line) => {
//                 const [key, value] = line
//                   .trim()
//                   .substring(1)
//                   .split(":")
//                   .map((s) => s.trim());
//                 return { key, value: parseInt(value) || 0 };
//               });
//           } else if (firstLine.includes("Bug Analysis")) {
//             currentProject.analysisOfBugs = lines
//               .slice(1)
//               .filter((line) => line.trim().startsWith("-"))
//               .map((line) => line.trim().substring(1).trim());
//           } else if (firstLine.includes("Tag Analysis")) {
//             currentProject.analysisOfTags = lines
//               .slice(1)
//               .filter((line) => line.trim().startsWith("-"))
//               .map((line) => line.trim().substring(1).trim());
//           } else if (firstLine.includes("Recommendations")) {
//             currentProject.recommendationToResolveBugAtSource = lines
//               .slice(1)
//               .filter((line) => line.trim().startsWith("-"))
//               .map((line) => line.trim().substring(1).trim());
//           }
//         }
//       });

//       // Add the last project if exists
//       if (currentProject) {
//         parsedReport.projects.push(currentProject);
//       }

//       return parsedReport;
//     } catch (error) {
//       console.error("Error parsing report:", error);
//       throw new Error("Failed to parse report");
//     }
//   };

//   const handleGenerateReport = async () => {
//     try {
//       setIsLoading(true);
//       setError(null);

//       const response = await fetch(
//         `${apiConfig.nextPublicApiUrl}/api/reports`,
//         {
//           method: "POST",
//           headers: {
//             "Content-Type": "application/json",
//           },
//           body: JSON.stringify(dashboardData),
//         }
//       );

//       const data = await response.json();

//       if (!response.ok) {
//         throw new Error(data.error || "Failed to generate report");
//       }

//       // Parse the report text into a structured format
//       const parsedReport = parseReportText(data.combinedReport);
//       setReport(parsedReport);
//     } catch (err) {
//       setError(err instanceof Error ? err.message : "An error occurred");
//       console.error("Error generating report:", err);
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   const handleDownload = () => {
//     if (!report) return;

//     // Create a formatted text version of the report
//     const formattedReport = `Bug Analysis Report
// ========================

// Overview
// --------
// Total Critical Bugs: ${report.overview.criticalBugs}

// Most Common Bug Categories:
// ${report.overview.mostBugCategory
//   .map(({ key, value }) => `- ${key}: ${value}`)
//   .join("\n")}

// Source of Bugs:
// ${report.overview.sourceOfBugs.map((source) => `- ${source}`).join("\n")}

// Project Analysis
// --------------
// ${report.projects
//   .map(
//     (project) => `
// ${project.projectName}
// ----------------
// Most Common Bugs:
// ${project.mostBugFound.map(({ key, value }) => `- ${key}: ${value}`).join("\n")}

// Bug Analysis:
// ${project.analysisOfBugs.map((analysis) => `- ${analysis}`).join("\n")}

// Tag Analysis:
// ${project.analysisOfTags.map((tag) => `- ${tag}`).join("\n")}

// Recommendations:
// ${project.recommendationToResolveBugAtSource
//   .map((rec) => `- ${rec}`)
//   .join("\n")}
// `
//   )
//   .join("\n")}

// Cross-Project Analysis
// --------------------
// ${report.analysisOfAllProjects.map((analysis) => `- ${analysis}`).join("\n")}

// Bug Resolution Strategies
// -----------------------
// ${report.howToResolveBugAtSource
//   .map((strategy) => `- ${strategy}`)
//   .join("\n")}`;

//     // Create and download the file
//     const blob = new Blob([formattedReport], { type: "text/plain" });
//     const url = window.URL.createObjectURL(blob);
//     const a = document.createElement("a");
//     a.href = url;
//     a.download = "bug-analysis-report.txt";
//     document.body.appendChild(a);
//     a.click();
//     window.URL.revokeObjectURL(url);
//     document.body.removeChild(a);
//   };

//   return (
//     <div className="relative">
//       <button
//         onClick={handleGenerateReport}
//         disabled={isLoading}
//         className={`px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors ${
//           isLoading ? "opacity-75 cursor-not-allowed" : ""
//         }`}
//       >
//         {isLoading ? (
//           <>
//             <span className="inline-block animate-spin mr-2">⟳</span>
//             Generating Reports...
//           </>
//         ) : (
//           "Generate Analysis Reports"
//         )}
//       </button>
//       {error && (
//         <div className="absolute top-full mt-2 w-full px-4 py-2 bg-red-100 text-red-700 rounded-md text-sm">
//           {error}
//         </div>
//       )}
//       {report && (
//         <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
//           <div className="bg-white rounded-lg p-6 max-w-4xl w-full mx-4 relative max-h-[90vh] overflow-y-auto">
//             <div className="flex justify-between items-center mb-6">
//               <h2 className="text-2xl font-bold text-gray-900">
//                 Bug Analysis Report
//               </h2>
//               <div className="flex gap-4">
//                 <button
//                   onClick={handleDownload}
//                   className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
//                 >
//                   Download Report
//                 </button>
//                 <button
//                   onClick={() => setReport(null)}
//                   className="text-gray-500 hover:text-gray-700"
//                 >
//                   <svg
//                     className="w-6 h-6"
//                     fill="none"
//                     stroke="currentColor"
//                     viewBox="0 0 24 24"
//                   >
//                     <path
//                       strokeLinecap="round"
//                       strokeLinejoin="round"
//                       strokeWidth={2}
//                       d="M6 18L18 6M6 6l12 12"
//                     />
//                   </svg>
//                 </button>
//               </div>
//             </div>

//             <div className="space-y-8">
//               {/* Overview Section */}
//               <section>
//                 <h3 className="text-xl font-semibold text-gray-800 mb-4">
//                   Overview
//                 </h3>
//                 <div className="bg-gray-50 rounded-lg p-4">
//                   <p className="text-gray-700 mb-4">
//                     Total Critical Bugs:{" "}
//                     <span className="font-semibold">
//                       {report.overview.criticalBugs}
//                     </span>
//                   </p>
//                   <div className="mb-4">
//                     <h4 className="text-lg font-medium text-gray-700 mb-2">
//                       Most Common Bug Categories
//                     </h4>
//                     <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
//                       {report.overview.mostBugCategory.map(({ key, value }) => (
//                         <div
//                           key={key}
//                           className="bg-white p-3 rounded-md shadow-sm"
//                         >
//                           <div className="text-sm text-gray-600">{key}</div>
//                           <div className="text-xl font-bold text-blue-600">
//                             {value}
//                           </div>
//                         </div>
//                       ))}
//                     </div>
//                   </div>
//                 </div>
//               </section>

//               {/* Source of Bugs Section */}
//               <section>
//                 <h3 className="text-xl font-semibold text-gray-800 mb-4">
//                   Source of Bugs
//                 </h3>
//                 <div className="bg-gray-50 rounded-lg p-4">
//                   <ul className="list-disc list-inside space-y-2">
//                     {report.overview.sourceOfBugs.map((source, index) => (
//                       <li key={index} className="text-gray-700">
//                         {source}
//                       </li>
//                     ))}
//                   </ul>
//                 </div>
//               </section>

//               {/* Project Analysis Section */}
//               <section>
//                 <h3 className="text-xl font-semibold text-gray-800 mb-4">
//                   Project Analysis
//                 </h3>
//                 <div className="space-y-6">
//                   {report.projects.map((project, index) => (
//                     <div key={index} className="bg-gray-50 rounded-lg p-4">
//                       <h4 className="text-lg font-medium text-gray-800 mb-3">
//                         {project.projectName}
//                       </h4>

//                       <div className="mb-4">
//                         <h5 className="font-medium text-gray-700 mb-2">
//                           Most Common Bugs
//                         </h5>
//                         <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
//                           {project.mostBugFound.map(({ key, value }) => (
//                             <div
//                               key={key}
//                               className="bg-white p-3 rounded-md shadow-sm"
//                             >
//                               <div className="text-sm text-gray-600">{key}</div>
//                               <div className="text-xl font-bold text-blue-600">
//                                 {value}
//                               </div>
//                             </div>
//                           ))}
//                         </div>
//                       </div>

//                       <div className="mb-4">
//                         <h5 className="font-medium text-gray-700 mb-2">
//                           Bug Analysis
//                         </h5>
//                         <ul className="list-disc list-inside space-y-2">
//                           {project.analysisOfBugs.map((analysis, idx) => (
//                             <li key={idx} className="text-gray-700">
//                               {analysis}
//                             </li>
//                           ))}
//                         </ul>
//                       </div>

//                       <div className="mb-4">
//                         <h5 className="font-medium text-gray-700 mb-2">
//                           Tag Analysis
//                         </h5>
//                         <ul className="list-disc list-inside space-y-2">
//                           {project.analysisOfTags.map((tag, idx) => (
//                             <li key={idx} className="text-gray-700">
//                               {tag}
//                             </li>
//                           ))}
//                         </ul>
//                       </div>

//                       <div>
//                         <h5 className="font-medium text-gray-700 mb-2">
//                           Recommendations
//                         </h5>
//                         <ul className="list-disc list-inside space-y-2">
//                           {project.recommendationToResolveBugAtSource.map(
//                             (rec, idx) => (
//                               <li key={idx} className="text-gray-700">
//                                 {rec}
//                               </li>
//                             )
//                           )}
//                         </ul>
//                       </div>
//                     </div>
//                   ))}
//                 </div>
//               </section>

//               {/* Cross-Project Analysis */}
//               <section>
//                 <h3 className="text-xl font-semibold text-gray-800 mb-4">
//                   Cross-Project Analysis
//                 </h3>
//                 <div className="bg-gray-50 rounded-lg p-4">
//                   <ul className="list-disc list-inside space-y-2">
//                     {report.analysisOfAllProjects.map((analysis, index) => (
//                       <li key={index} className="text-gray-700">
//                         {analysis}
//                       </li>
//                     ))}
//                   </ul>
//                 </div>
//               </section>

//               {/* Resolution Strategies */}
//               <section>
//                 <h3 className="text-xl font-semibold text-gray-800 mb-4">
//                   Bug Resolution Strategies
//                 </h3>
//                 <div className="bg-gray-50 rounded-lg p-4">
//                   <ul className="list-disc list-inside space-y-2">
//                     {report.howToResolveBugAtSource.map((strategy, index) => (
//                       <li key={index} className="text-gray-700">
//                         {strategy}
//                       </li>
//                     ))}
//                   </ul>
//                 </div>
//               </section>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }
