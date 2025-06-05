// import { generateObject, GenerateObjectResult } from "ai";
// import { google } from "@ai-sdk/google";
// import { bugsOverviewSchema, IBugsOverview } from "../reports/report.type";

// export const analyseDataUsingAI = async (prompt: string) => {
//   const result: GenerateObjectResult<IBugsOverview> = await generateObject({
//     output: "object",
//     model: google("gemini-2.0-flash", {
//       structuredOutputs: false,
//     }),
//     schema: bugsOverviewSchema,
//     prompt: prompt,
//   });

//   return result.object;
// };
