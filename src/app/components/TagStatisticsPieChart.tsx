"use client";
import React from "react";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from "recharts";
import { ITagCount } from "../api/projects/projects.type";

// Define colors for the pie chart segments
const COLORS = [
  "#0088FE",
  "#00C49F",
  "#FFBB28",
  "#FF8042",
  "#8884d8",
  "#82ca9d",
  "#ffc658",
  "#ff7300",
  "#a4de6c",
  "#d0ed57",
];

interface TagStatisticsPieChartProps {
  tagStats: ITagCount[];
  title?: string;
}

interface PieLabelProps {
  name: string;
  percent: number;
}

const TagStatisticsPieChart: React.FC<TagStatisticsPieChartProps> = ({
  tagStats,
  title = "Bug Tags Distribution",
}) => {
  // Filter out tags with zero count and prepare data for the pie chart
  const chartData = tagStats
    .filter((stat) => stat.count > 0)
    .map((stat) => ({
      name: stat.tag,
      value: stat.count,
    }));

  // Calculate total for percentage
  const total = chartData.reduce((sum, item) => sum + item.value, 0);

  return (
    <div className="w-full h-[400px] bg-white rounded-lg shadow-sm p-4">
      <h3 className="text-lg font-semibold mb-4 text-center">{title}</h3>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={chartData}
            cx="50%"
            cy="50%"
            labelLine={false}
            label={({ name, percent }: PieLabelProps) =>
              `${name} (${(percent * 100).toFixed(0)}%)`
            }
            outerRadius={120}
            fill="#8884d8"
            dataKey="value"
          >
            {chartData.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={COLORS[index % COLORS.length]}
              />
            ))}
          </Pie>
          <Tooltip
            formatter={(value: number) => [
              `${value} (${((value / total) * 100).toFixed(1)}%)`,
              "Count",
            ]}
          />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};

export default TagStatisticsPieChart;
