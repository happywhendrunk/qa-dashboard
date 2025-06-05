"use client";

import React, { useState } from "react";

interface AssigneeBugStats {
  name: string | undefined;
  email: string;
  tags: Record<string, number>;
  requesterEmail: Record<string, number>;
  status: Record<string, number>;
}

interface AssigneeBugCardProps {
  assignee: AssigneeBugStats;
}

// Helper function to format name to title case
const formatName = (name: string) => {
  return name
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
};

const AssigneeDetailsModal: React.FC<{
  assignee: AssigneeBugStats;
  onClose: () => void;
}> = ({ assignee, onClose }) => {
  // Get top 5 tags sorted by count
  const topTags = Object.entries(assignee.tags)
    .filter(([, count]) => count > 0)
    .sort(([, countA], [, countB]) => countB - countA)
    .slice(0, 5);

  // Get top 5 requesters sorted by count
  const topRequesters = Object.entries(assignee.requesterEmail)
    .filter(([, count]) => count > 0)
    .sort(([, countA], [, countB]) => countB - countA)
    .slice(0, 5);

  // Get status distribution
  const statusDistribution = Object.entries(assignee.status)
    .filter(([, count]) => count > 0)
    .sort(([, countA], [, countB]) => countB - countA);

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
          {formatName(assignee.name || "Unknown")}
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

          {topRequesters.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold text-gray-700 mb-3">
                Top Bug Reporters
              </h3>
              <div className="bg-gray-50 rounded-lg p-4 space-y-2">
                {topRequesters.map(([email, count]) => (
                  <div
                    key={email}
                    className="flex justify-between items-center"
                  >
                    <span className="text-gray-600">{email}</span>
                    <span className="font-medium text-gray-800">{count}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {statusDistribution.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold text-gray-700 mb-3">
                Bug Status Distribution
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {statusDistribution.map(([status, count]) => (
                  <div
                    key={status}
                    className="bg-gray-50 p-4 rounded-lg text-center"
                  >
                    <div className="text-xl font-bold text-gray-800">
                      {count}
                    </div>
                    <div className="text-sm text-gray-600">{status}</div>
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

const AssigneeBugCard: React.FC<AssigneeBugCardProps> = ({ assignee }) => {
  const [showDetails, setShowDetails] = useState(false);

  // Calculate total bugs assigned
  const totalBugsAssigned = Object.values(assignee.status).reduce(
    (sum, count) => sum + count,
    0
  );

  // Don't render the card if assignee has no bugs assigned
  if (totalBugsAssigned === 0) {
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
              {formatName(assignee.name || "Unknown")}
            </h2>
            <p className="text-sm text-gray-500">{assignee.email}</p>
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold text-blue-600">
              {totalBugsAssigned}
            </div>
            <div className="text-sm text-gray-600">Bugs Assigned</div>
          </div>
        </div>
      </div>

      {showDetails && (
        <AssigneeDetailsModal
          assignee={assignee}
          onClose={() => setShowDetails(false)}
        />
      )}
    </>
  );
};

export default AssigneeBugCard;
