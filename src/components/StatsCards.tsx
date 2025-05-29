import { IAllProjectsCalculatedResponse } from "@/app/api/projects/projects.type";

interface StatsCardsProps {
  stats: IAllProjectsCalculatedResponse;
  totalBugs: number;
}

const StatsCards = ({ stats, totalBugs }: StatsCardsProps) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-gray-500 text-sm font-medium">Total Bugs</h3>
        <p className="text-3xl font-bold text-gray-900">{totalBugs}</p>
      </div>
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-gray-500 text-sm font-medium">Critical Bugs</h3>
        <p className="text-3xl font-bold text-red-600">
          {stats.totalNumberOfCriticalBugs || "0"}
        </p>
      </div>
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-gray-500 text-sm font-medium">Resolution Rate</h3>
        <p className="text-3xl font-bold text-green-600">
          {stats.bugResolvedPercentage || 0}%
        </p>
      </div>
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-gray-500 text-sm font-medium">Bugs Resolved</h3>
        <p className="text-3xl font-bold text-blue-600">
          {stats.numberOfBugsResolved || 0}
        </p>
      </div>
    </div>
  );
};

export default StatsCards;
