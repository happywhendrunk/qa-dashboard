import { IRecentBugsResponse } from "@/app/api/projects/projects.type";

interface RecentBugsProps {
  recentBugs: IRecentBugsResponse[];
}

export default function RecentBugs({ recentBugs }: RecentBugsProps) {
  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-lg font-semibold text-gray-700 mb-4">Recent Bugs</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {recentBugs.map((bug) => (
          <div
            key={`${bug.projectId}-${bug.created_at}`}
            className="bg-gray-50 p-4 rounded-lg border border-gray-200 hover:shadow-lg transition-shadow"
          >
            <div className="flex justify-between items-start mb-2">
              <h3 className="font-medium text-lg text-gray-900 truncate">
                {bug.projectName}
              </h3>
              <span
                className={`px-2 py-1 text-sm rounded ${
                  bug.priority === "CRITICAL"
                    ? "bg-red-100 text-red-800"
                    : bug.priority === "IMPORTANT"
                    ? "bg-orange-100 text-orange-800"
                    : bug.priority === "NORMAL"
                    ? "bg-blue-100 text-blue-800"
                    : "bg-gray-100 text-gray-800"
                }`}
              >
                {bug.priority}
              </span>
            </div>

            <p className="text-gray-700 text-sm mb-3 line-clamp-2">
              {bug.description}
            </p>

            <div className="mb-3">
              <div className="text-sm text-gray-500">
                <span className="font-medium">Reporter:</span>
                <div className="flex flex-wrap gap-1 mt-1">
                  <span className="inline-flex items-center px-2 py-1 bg-gray-200 text-xs rounded">
                    {bug.referredBy}
                  </span>
                </div>
              </div>
              <div className="text-sm text-gray-500">
                <span className="font-medium">Assigned to:</span>
                <div className="flex flex-wrap gap-1 mt-1">
                  {bug.assignedTo.length > 0 ? (
                    bug.assignedTo.map(
                      (user, idx) =>
                        user && (
                          <span
                            key={idx}
                            className="inline-flex items-center px-2 py-1 bg-gray-200 text-xs rounded"
                          >
                            {user.email}
                          </span>
                        )
                    )
                  ) : (
                    <span className="inline-flex items-center px-2 py-1 bg-gray-200 text-xs rounded">
                      {"Not Assigned"}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-1">
              {bug.tags.slice(0, 3).map((tag, idx) => (
                <span
                  key={idx}
                  className="px-2 py-1 bg-indigo-100 text-indigo-800 text-xs rounded"
                >
                  {tag}
                </span>
              ))}
              {bug.tags.length > 3 && (
                <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded">
                  +{bug.tags.length - 3} more
                </span>
              )}
            </div>

            <div className="mt-3 text-xs text-gray-400">
              Created: {new Date(bug.created_at).toLocaleDateString()}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
