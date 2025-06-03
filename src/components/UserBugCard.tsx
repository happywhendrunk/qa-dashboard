"use client";

import React, { useState } from "react";

interface UserBugStats {
  userId: string;
  name: string;
  email: string;
  totalBugsReported: number;
  tags: Record<string, number>;
  assignee: Record<string, number>;
  topAssignees: Array<{ id: string; name: string; count: number }>;
  priorityDistribution: Record<string, number>;
}

interface UserBugCardProps {
  user: UserBugStats;
}

// Helper function to format name to title case
const formatName = (name: string) => {
  return name
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
};

const UserDetailsModal: React.FC<{
  user: UserBugStats;
  onClose: () => void;
}> = ({ user, onClose }) => {
  // Get top 5 tags sorted by count
  const topTags = Object.entries(user.tags)
    .filter(([, count]) => count > 0)
    .sort(([, countA], [, countB]) => countB - countA)
    .slice(0, 5);
  user.tags;
  const topAssignees = Object.entries(user.assignee)
    .filter(([, count]) => count > 0)
    .sort(([, countA], [, countB]) => countB - countA)
    .slice(0, 5);
  const nonZeroPriorities = Object.entries(user.priorityDistribution).filter(
    ([, count]) => count > 0
  );

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4 relative max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-500 hover:text-gray-700"
        >
          <svg
            className="w-6 h-6"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>

        <h2 className="text-2xl font-bold text-gray-900 mb-6">
          {formatName(user.name)}
        </h2>

        <div className="space-y-8">
          {topTags.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold text-gray-700 mb-3">
                Top Bug Categories
              </h3>
              <div className="bg-gray-50 rounded-lg p-4 space-y-2">
                {topTags.map(([tag, count]) => (
                  <div key={tag} className="flex justify-between items-center">
                    <span className="text-gray-600">{tag}</span>
                    <span className="font-medium text-gray-800">{count}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {topAssignees.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold text-gray-700 mb-3">
                Most Assigned To
              </h3>
              <div className="bg-gray-50 rounded-lg p-4 space-y-2">
                {topAssignees.map(([assignee, count]) => (
                  <div
                    key={assignee}
                    className="flex justify-between items-center"
                  >
                    <span className="text-gray-600">
                      {formatName(assignee)}
                    </span>
                    <span className="font-medium text-gray-800">{count}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {nonZeroPriorities.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold text-gray-700 mb-3">
                Bug Priority Distribution
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {nonZeroPriorities.map(([priority, count]) => (
                  <div
                    key={priority}
                    className="bg-gray-50 p-4 rounded-lg text-center"
                  >
                    <div className="text-xl font-bold text-gray-800">
                      {count}
                    </div>
                    <div className="text-sm text-gray-600">{priority}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const UserBugCard: React.FC<UserBugCardProps> = ({ user }) => {
  const [showDetails, setShowDetails] = useState(false);

  // Don't render the card if user has no bugs reported
  if (user.totalBugsReported === 0) {
    return null;
  }

  return (
    <>
      <div
        className="bg-white rounded-lg shadow-lg p-6 hover:shadow-xl transition-shadow cursor-pointer"
        onClick={() => setShowDetails(true)}
      >
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-xl font-semibold text-gray-800">
              {formatName(user.name)}
            </h2>
            <p className="text-sm text-gray-500">{user.email}</p>
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold text-blue-600">
              {user.totalBugsReported}
            </div>
            <div className="text-sm text-gray-600">Bugs</div>
          </div>
        </div>
      </div>

      {showDetails && (
        <UserDetailsModal user={user} onClose={() => setShowDetails(false)} />
      )}
    </>
  );
};

export default UserBugCard;
