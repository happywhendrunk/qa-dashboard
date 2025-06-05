// import { z } from "zod"; // Import zod v3
// // import { FilterTasks } from "../projects/projects.type";

// // Define reusable key-value schema for arrays like mostBugCategory and mostBugFound
// const keyValueNumberArray = z.array(
//   z.object({
//     key: z.string(),
//     value: z.number().min(0), // Ensure non-negative numbers, consistent with your intent
//   })
// );

// // Define the main schema
// export const bugsOverviewSchema = z.object({
//   criticalBugs: z
//     .number()
//     .min(0)
//     .describe("Total number of critical bugs (priority_id = 1)"),

//   mostBugCategory: keyValueNumberArray.describe(
//     "Top tags by count across all tasks"
//   ),
//   sourceOfBugs: z
//     .array(z.string())
//     .describe("What is the main cause of bugs in the project"),
//   projects: z
//     .array(
//       z.object({
//         projectName: z.string(),
//         mostBugFound: keyValueNumberArray,
//         recommendationToResolveBugAtSource: z.array(z.string()),
//         analysisOfBugs: z.array(z.string()),
//         analysisOfTags: z.array(z.string()),
//       })
//     )
//     .describe("Details of each project"),
//   analysisOfAllProjects: z
//     .array(z.string())
//     .describe("Analysis of bug distribution across all projects"),
//   howToResolveBugAtSource: z
//     .array(z.string())
//     .describe("Good and detailed suggestions for resolving bugs"),
// });

// // Export the type
// export type IBugsOverview = z.infer<typeof bugsOverviewSchema>;
