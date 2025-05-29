"use client";

import { ITaskResponse, Status } from "@/app/api/projects/projects.type";
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

interface BugTrendsChartProps {
  tasks: ITaskResponse[];
}

const BugTrendsChart = ({ tasks = [] }: BugTrendsChartProps) => {
  // Process tasks to get trends data
  const processTasksData = () => {
    const last30Days = [...Array(30)]
      .map((_, i) => {
        const date = new Date();
        date.setDate(date.getDate() - i);
        return date.toISOString().split("T")[0];
      })
      .reverse();

    const dailyBugCounts = last30Days.map((date) => {
      return {
        date,
        created: (tasks || []).filter(
          (task) => task?.created_at?.split("T")[0] === date
        ).length,
        resolved: (tasks || []).filter(
          (task) =>
            task?.status &&
            (task.status === Status.DONE || task.status === Status.CLOSED) &&
            task?.updated_at?.split("T")[0] === date
        ).length,
      };
    });

    return {
      labels: last30Days,
      datasets: [
        {
          label: "New Bugs",
          data: dailyBugCounts.map((d) => d.created),
          borderColor: "rgb(255, 99, 132)",
          backgroundColor: "rgba(255, 99, 132, 0.5)",
        },
        {
          label: "Resolved Bugs",
          data: dailyBugCounts.map((d) => d.resolved),
          borderColor: "rgb(75, 192, 192)",
          backgroundColor: "rgba(75, 192, 192, 0.5)",
        },
      ],
    };
  };

  const options = {
    responsive: true,
    plugins: {
      legend: {
        position: "top" as const,
      },
      title: {
        display: true,
        text: "Bug Trends - Last 30 Days",
      },
    },
    scales: {
      y: {
        beginAtZero: true,
      },
    },
  };

  if (!tasks?.length) {
    return (
      <div className="bg-white rounded-lg shadow p-6 text-center text-gray-500">
        No bug data available
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <Line options={options} data={processTasksData()} />
    </div>
  );
};

export default BugTrendsChart;
