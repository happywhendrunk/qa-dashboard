"use client";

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
import { useState, useEffect } from "react";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

interface MonthlyBugTrendsProps {
  monthlyBugs: Record<number, Record<number, number>>;
  projectName: string;
}

export default function MonthlyBugTrends({
  monthlyBugs,
  projectName,
}: MonthlyBugTrendsProps) {
  const monthNames = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];

  // Get all available years and sort them in descending order for the dropdown
  const availableYears = Object.keys(monthlyBugs)
    .map(Number)
    .sort((a, b) => b - a);

  // Initialize state with the latest year
  const [selectedYear, setSelectedYear] = useState<number | "all">(
    availableYears[0]
  );
  const [isInitialLoad, setIsInitialLoad] = useState(true);

  // Only update the selected year on project change if it's the initial load
  // or if the current selected year doesn't exist in the new project's data
  useEffect(() => {
    if (
      isInitialLoad ||
      (selectedYear !== "all" && !monthlyBugs[selectedYear])
    ) {
      setSelectedYear(availableYears[0]);
      setIsInitialLoad(false);
    }
  }, [projectName, availableYears, monthlyBugs, selectedYear, isInitialLoad]);

  const getChartData = () => {
    if (selectedYear === "all") {
      // Create a dataset for each year, but sort years in ascending order for the graph
      const datasets = [...availableYears]
        .sort((a, b) => a - b) // Sort in ascending order for the graph display
        .map((year) => {
          const yearData = Array(12).fill(0);
          Object.entries(monthlyBugs[year] || {}).forEach(([month, count]) => {
            yearData[Number(month)] = count;
          });

          return {
            label: `Bugs in ${year}`,
            data: yearData,
            borderColor: `hsl(${(year * 70) % 360}, 70%, 50%)`,
            backgroundColor: `hsla(${(year * 70) % 360}, 70%, 50%, 0.5)`,
            tension: 0.3,
          };
        });

      return {
        labels: monthNames,
        datasets,
      };
    } else {
      // Single year data
      const monthlyData = Array(12).fill(0);
      Object.entries(monthlyBugs[selectedYear] || {}).forEach(
        ([month, count]) => {
          monthlyData[Number(month)] = count;
        }
      );

      return {
        labels: monthNames,
        datasets: [
          {
            label: `Bugs in ${selectedYear}`,
            data: monthlyData,
            borderColor: "rgb(75, 192, 192)",
            backgroundColor: "rgba(75, 192, 192, 0.5)",
            tension: 0.3,
          },
        ],
      };
    }
  };

  const handleYearChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const value = event.target.value;
    setSelectedYear(value === "all" ? "all" : Number(value));
  };

  const options = {
    responsive: true,
    plugins: {
      legend: {
        position: "top" as const,
        display: selectedYear === "all", // Only show legend for all years view
      },
      title: {
        display: true,
        text:
          selectedYear === "all"
            ? `Monthly Bug Trends - ${projectName} (All Years)`
            : `Monthly Bug Trends - ${projectName} (${selectedYear})`,
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          stepSize: 1,
        },
      },
    },
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <div className="flex justify-end mb-4">
        <div className="relative">
          <select
            value={selectedYear}
            onChange={handleYearChange}
            className="block appearance-none w-32 bg-white border border-gray-300 text-gray-700 py-2 px-4 pr-8 rounded leading-tight focus:outline-none focus:bg-white focus:border-blue-500"
          >
            <option value="all">All Years</option>
            {availableYears.map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>
          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
            <svg
              className="fill-current h-4 w-4"
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 20 20"
            >
              <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
            </svg>
          </div>
        </div>
      </div>
      <Line options={options} data={getChartData()} />
    </div>
  );
}
