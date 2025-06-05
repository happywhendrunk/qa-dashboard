// "use client";

// import React from "react";
// import { IBugsOverview } from "@/app/api/reports/report.type";

// interface ReportModalProps {
//   report: IBugsOverview;
//   onClose: () => void;
//   onDownload: () => void;
// }

// const ReportModal: React.FC<ReportModalProps> = ({
//   report,
//   onClose,
//   onDownload,
// }) => {
//   return (
//     <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
//       <div className="bg-white rounded-lg p-6 max-w-4xl w-full mx-4 relative max-h-[90vh] overflow-y-auto">
//         <div className="flex justify-between items-center mb-6">
//           <h2 className="text-2xl font-bold text-gray-900">
//             Bug Analysis Report
//           </h2>
//           <div className="flex gap-4">
//             <button
//               onClick={onDownload}
//               className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
//             >
//               Download Report
//             </button>
//             <button
//               onClick={onClose}
//               className="text-gray-500 hover:text-gray-700"
//             >
//               <svg
//                 className="w-6 h-6"
//                 fill="none"
//                 stroke="currentColor"
//                 viewBox="0 0 24 24"
//               >
//                 <path
//                   strokeLinecap="round"
//                   strokeLinejoin="round"
//                   strokeWidth={2}
//                   d="M6 18L18 6M6 6l12 12"
//                 />
//               </svg>
//             </button>
//           </div>
//         </div>

//         <div className="space-y-8">
//           {/* Overview Section */}
//           <section>
//             <h3 className="text-xl font-semibold text-gray-800 mb-4">
//               Overview
//             </h3>
//             <div className="bg-gray-50 rounded-lg p-4">
//               <p className="text-gray-700 mb-4">
//                 Total Critical Bugs:{" "}
//                 <span className="font-semibold">{report.criticalBugs}</span>
//               </p>
//               <div className="mb-4">
//                 <h4 className="text-lg font-medium text-gray-700 mb-2">
//                   Most Common Bug Categories
//                 </h4>
//                 <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
//                   {report.mostBugCategory.map(({ key, value }) => (
//                     <div
//                       key={key}
//                       className="bg-white p-3 rounded-md shadow-sm"
//                     >
//                       <div className="text-sm text-gray-600">{key}</div>
//                       <div className="text-xl font-bold text-blue-600">
//                         {value}
//                       </div>
//                     </div>
//                   ))}
//                 </div>
//               </div>
//             </div>
//           </section>

//           {/* Source of Bugs Section */}
//           <section>
//             <h3 className="text-xl font-semibold text-gray-800 mb-4">
//               Source of Bugs
//             </h3>
//             <div className="bg-gray-50 rounded-lg p-4">
//               <ul className="list-disc list-inside space-y-2">
//                 {report.sourceOfBugs.map((source, index) => (
//                   <li key={index} className="text-gray-700">
//                     {source}
//                   </li>
//                 ))}
//               </ul>
//             </div>
//           </section>

//           {/* Project Analysis Section */}
//           <section>
//             <h3 className="text-xl font-semibold text-gray-800 mb-4">
//               Project Analysis
//             </h3>
//             <div className="space-y-6">
//               {report.projects.map((project, index) => (
//                 <div key={index} className="bg-gray-50 rounded-lg p-4">
//                   <h4 className="text-lg font-medium text-gray-800 mb-3">
//                     {project.projectName}
//                   </h4>

//                   <div className="mb-4">
//                     <h5 className="font-medium text-gray-700 mb-2">
//                       Most Common Bugs
//                     </h5>
//                     <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
//                       {project.mostBugFound.map(({ key, value }) => (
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

//                   <div className="mb-4">
//                     <h5 className="font-medium text-gray-700 mb-2">
//                       Bug Analysis
//                     </h5>
//                     <ul className="list-disc list-inside space-y-2">
//                       {project.analysisOfBugs.map((analysis, idx) => (
//                         <li key={idx} className="text-gray-700">
//                           {analysis}
//                         </li>
//                       ))}
//                     </ul>
//                   </div>

//                   <div className="mb-4">
//                     <h5 className="font-medium text-gray-700 mb-2">
//                       Tag Analysis
//                     </h5>
//                     <ul className="list-disc list-inside space-y-2">
//                       {project.analysisOfTags.map((tag, idx) => (
//                         <li key={idx} className="text-gray-700">
//                           {tag}
//                         </li>
//                       ))}
//                     </ul>
//                   </div>

//                   <div>
//                     <h5 className="font-medium text-gray-700 mb-2">
//                       Recommendations
//                     </h5>
//                     <ul className="list-disc list-inside space-y-2">
//                       {project.recommendationToResolveBugAtSource.map(
//                         (rec, idx) => (
//                           <li key={idx} className="text-gray-700">
//                             {rec}
//                           </li>
//                         )
//                       )}
//                     </ul>
//                   </div>
//                 </div>
//               ))}
//             </div>
//           </section>

//           {/* Cross-Project Analysis */}
//           <section>
//             <h3 className="text-xl font-semibold text-gray-800 mb-4">
//               Cross-Project Analysis
//             </h3>
//             <div className="bg-gray-50 rounded-lg p-4">
//               <ul className="list-disc list-inside space-y-2">
//                 {report.analysisOfAllProjects.map((analysis, index) => (
//                   <li key={index} className="text-gray-700">
//                     {analysis}
//                   </li>
//                 ))}
//               </ul>
//             </div>
//           </section>

//           {/* Resolution Strategies */}
//           <section>
//             <h3 className="text-xl font-semibold text-gray-800 mb-4">
//               Bug Resolution Strategies
//             </h3>
//             <div className="bg-gray-50 rounded-lg p-4">
//               <ul className="list-disc list-inside space-y-2">
//                 {report.howToResolveBugAtSource.map((strategy, index) => (
//                   <li key={index} className="text-gray-700">
//                     {strategy}
//                   </li>
//                 ))}
//               </ul>
//             </div>
//           </section>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default ReportModal;
