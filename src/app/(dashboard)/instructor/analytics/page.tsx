"use client";

import { useState } from "react";
import {
  BarChart3,
  TrendingUp,
  Users,
  DollarSign,
  Eye,
  Star,
  BookOpen,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn, formatPrice } from "@/lib/utils";

type DateRange = "7d" | "30d" | "all";

const statsData: Record<
  DateRange,
  { views: number; enrollments: number; completions: number; revenue: number }
> = {
  "7d": { views: 1243, enrollments: 47, completions: 18, revenue: 940 },
  "30d": { views: 5621, enrollments: 198, completions: 82, revenue: 3960 },
  all: { views: 48320, enrollments: 1247, completions: 643, revenue: 24563 },
};

const coursePerformance = [
  {
    name: "React Masterclass: From Zero to Hero",
    students: 423,
    completionRate: 68,
    revenue: 8460,
    rating: 4.8,
  },
  {
    name: "Node.js Advanced Backend Development",
    students: 287,
    completionRate: 54,
    revenue: 5740,
    rating: 4.6,
  },
  {
    name: "GraphQL API Design",
    students: 156,
    completionRate: 72,
    revenue: 3120,
    rating: 4.9,
  },
  {
    name: "Next.js Full Stack Applications",
    students: 198,
    completionRate: 45,
    revenue: 3960,
    rating: 4.5,
  },
  {
    name: "TypeScript Fundamentals",
    students: 183,
    completionRate: 61,
    revenue: 3283,
    rating: 4.7,
  },
];

const statCards = [
  { key: "views" as const, label: "Views", icon: Eye, color: "text-blue-600 bg-blue-100" },
  { key: "enrollments" as const, label: "Enrollments", icon: Users, color: "text-green-600 bg-green-100" },
  { key: "completions" as const, label: "Completions", icon: BookOpen, color: "text-purple-600 bg-purple-100" },
  { key: "revenue" as const, label: "Revenue", icon: DollarSign, color: "text-emerald-600 bg-emerald-100" },
];

export default function AnalyticsPage() {
  const [dateRange, setDateRange] = useState<DateRange>("30d");
  const stats = statsData[dateRange];

  const formatValue = (key: string, value: number) => {
    if (key === "revenue") return formatPrice(value);
    return value.toLocaleString();
  };

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Analytics</h1>
          <p className="text-muted-foreground">
            Track your course performance and student engagement.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {([
            { value: "7d" as const, label: "Last 7 Days" },
            { value: "30d" as const, label: "Last 30 Days" },
            { value: "all" as const, label: "All Time" },
          ]).map((range) => (
            <Button
              key={range.value}
              variant={dateRange === range.value ? "default" : "outline"}
              size="sm"
              onClick={() => setDateRange(range.value)}
            >
              {range.label}
            </Button>
          ))}
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((card) => (
          <Card key={card.key}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">
                {card.label}
              </CardTitle>
              <div className={cn("rounded-md p-2", card.color)}>
                <card.icon className="h-4 w-4" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {formatValue(card.key, stats[card.key])}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Per-Course Performance */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <TrendingUp className="h-5 w-5" />
            Course Performance
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left">
                  <th className="pb-3 font-medium">Course</th>
                  <th className="pb-3 font-medium">Students</th>
                  <th className="pb-3 font-medium">Completion Rate</th>
                  <th className="pb-3 font-medium">Revenue</th>
                  <th className="pb-3 font-medium">Rating</th>
                </tr>
              </thead>
              <tbody>
                {coursePerformance.map((course, i) => (
                  <tr key={i} className="border-b last:border-0">
                    <td className="py-4 font-medium">{course.name}</td>
                    <td className="py-4">
                      <div className="flex items-center gap-1">
                        <Users className="h-4 w-4 text-muted-foreground" />
                        {course.students}
                      </div>
                    </td>
                    <td className="py-4">
                      <div className="flex items-center gap-2">
                        <div className="h-2 w-24 rounded-full bg-muted">
                          <div
                            className="h-full rounded-full bg-primary"
                            style={{ width: `${course.completionRate}%` }}
                          />
                        </div>
                        <span className="text-muted-foreground">
                          {course.completionRate}%
                        </span>
                      </div>
                    </td>
                    <td className="py-4 font-medium">
                      {formatPrice(course.revenue)}
                    </td>
                    <td className="py-4">
                      <div className="flex items-center gap-1">
                        <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                        {course.rating}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
