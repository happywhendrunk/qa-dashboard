"use client";

import React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { ITagCount, Tag } from "../app/api/projects/projects.type";

interface BugTagsBarChartProps {
  tagStats: ITagCount[];
  title?: string;
  projectId?: string | null;
}

const COLORS = [
  "#2563eb", // Blue
  "#dc2626", // Red
  "#16a34a", // Green
  "#d97706", // Amber
  "#7c3aed", // Purple
  "#db2777", // Pink
  "#0891b2", // Cyan
  "#ea580c", // Orange
  "#4f46e5", // Indigo
  "#059669", // Emerald
];

const BugTagsBarChart: React.FC<BugTagsBarChartProps> = ({
  tagStats,
  title = "Bug Distribution by Tags",
  projectId = null,
}) => {
  // Filter and sort tags by count in descending order
  const enumBasedTags = tagStats.filter(
    (stat) => Tag[stat.tag.split(" ").join("_") as keyof typeof Tag]
  );
  const filteredOtherTags = tagStats.filter(
    (stat) => !Tag[stat.tag.split(" ").join("_") as keyof typeof Tag]
  );
  const sortedFilteredTags = [...filteredOtherTags]
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);
  const chartData = [...enumBasedTags, ...sortedFilteredTags]
    .filter((stat) => (projectId ? true : stat.count))
    .sort((a, b) => b.count - a.count)
    .map((stat, index) => ({
      name: stat.tag,
      count: stat.count,
      fill: COLORS[index % COLORS.length],
    }));
  if (chartData.length === 0) {
    return (
      <div className="w-full h-[800px] bg-white rounded-lg shadow-sm p-4 flex items-center justify-center">
        <p className="text-gray-500">
          {projectId ? "No tags found" : "No tags with more than 5 bugs found"}
        </p>
      </div>
    );
  }

  return (
    <div className="w-full h-[800px] bg-white rounded-lg shadow-sm p-4">
      <h3 className="text-xl font-bold mb-2 text-center text-gray-900">
        {title}
      </h3>
      <div className="text-sm text-gray-500 mb-4 text-center">
        {!projectId && "Showing categories with more than 5 bugs"}
      </div>
      <ResponsiveContainer width="100%" height="92%">
        <BarChart
          data={chartData}
          margin={{
            top: 20,
            right: 30,
            left: 30,
            bottom: 80,
          }}
        >
          <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.8} />
          <XAxis
            dataKey="name"
            angle={-45}
            textAnchor="end"
            interval={0}
            height={80}
            tick={{ fontSize: 12 }}
          />
          <YAxis
            tick={{ fontSize: 12 }}
            tickCount={10}
            domain={[0, "dataMax + 5"]}
            padding={{ top: 20 }}
          />
          <Tooltip
            labelFormatter={(label) => {
              const item = chartData.find((d) => d.name === label);
              return item
                ? item.name.toLocaleUpperCase()
                : label.toLocaleUpperCase();
            }}
            formatter={(value: number) => [`${value} bugs`]}
            contentStyle={{
              backgroundColor: "rgba(255, 255, 255, 0.98)",
              border: "none",
              borderRadius: "4px",
              boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
              fontSize: "14px",
              color: "#111827",
              fontWeight: 500,
              padding: "8px 12px",
            }}
            labelStyle={{
              color: "#111827",
              fontWeight: "600",
              marginBottom: "4px",
            }}
            itemStyle={{
              color: "#374151",
              padding: "4px 0",
            }}
          />
          <Bar
            dataKey="count"
            fill="#2563eb"
            radius={[4, 4, 0, 0]}
            maxBarSize={80}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default BugTagsBarChart;
