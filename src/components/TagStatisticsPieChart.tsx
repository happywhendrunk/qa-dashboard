"use client";
import React from "react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { ITagCount } from "../app/api/projects/projects.type";

// Define colors for the pie chart segments with better contrast
const COLORS = [
  "#2563eb", // Blue
  "#dc2626", // Red
  "#16a34a", // Green
  "#d97706", // Amber
  "#7c3aed", // Purple
];

interface TagStatisticsPieChartProps {
  tagStats: ITagCount[];
  title?: string;
}

interface PieLabelProps {
  name: string;
  value: number;
}

const TagStatisticsPieChart: React.FC<TagStatisticsPieChartProps> = ({
  tagStats,
  title = "Bug Tags Distribution",
}) => {
  // Get top 5 tags by count and combine the rest into "Others"
  const sortedTags = [...tagStats].sort((a, b) => b.count - a.count);
  const top5Tags = sortedTags.slice(0, 5);
  const otherTags = sortedTags.slice(5);

  const chartData = top5Tags.map((stat) => ({
    name: stat.tag,
    value: stat.count,
  }));

  // Add "Others" category if there are more tags
  if (otherTags.length > 0) {
    const othersCount = otherTags.reduce((sum, tag) => sum + tag.count, 0);
    chartData.push({
      name: "Others",
      value: othersCount,
    });
  }

  if (chartData.length === 0) {
    return (
      <div className="w-full h-[400px] bg-white rounded-lg shadow-sm p-4 flex items-center justify-center">
        <p className="text-gray-500">No tag data available</p>
      </div>
    );
  }

  return (
    <div className="w-full h-[400px] bg-white rounded-lg shadow-sm p-4">
      <h3 className="text-xl font-bold mb-2 text-center text-gray-900">
        {title}
      </h3>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={chartData}
            cx="50%"
            cy="50%"
            labelLine={false}
            label={({ name, value }: PieLabelProps) => `${name}(${value})`}
            outerRadius={140}
            innerRadius={70}
            fill="#8884d8"
            dataKey="value"
            paddingAngle={2}
          >
            {chartData.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={COLORS[index % COLORS.length]}
                stroke="#fff"
                strokeWidth={2}
              />
            ))}
          </Pie>
          {/* <Tooltip
            formatter={(value: number, name: string) => [
              `${name}(${value})`,
              "Count",
            ]}
            contentStyle={{
              backgroundColor: "rgba(255, 255, 255, 0.95)",
              border: "none",
              borderRadius: "4px",
              boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
            }}
          /> */}
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};

export default TagStatisticsPieChart;
