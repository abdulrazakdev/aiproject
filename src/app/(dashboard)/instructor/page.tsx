"use client";

import { useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  Users,
  DollarSign,
  Star,
  Plus,
  BarChart3,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { cn, formatPrice } from "@/lib/utils";

const stats = [
  {
    title: "Total Courses",
    value: "12",
    icon: BookOpen,
    change: "+2 this month",
    color: "text-blue-600 bg-blue-100",
  },
  {
    title: "Total Students",
    value: "1,247",
    icon: Users,
    change: "+89 this month",
    color: "text-green-600 bg-green-100",
  },
  {
    title: "Revenue",
    value: "$24,563",
    icon: DollarSign,
    change: "+12% from last month",
    color: "text-emerald-600 bg-emerald-100",
  },
  {
    title: "Avg Rating",
    value: "4.8",
    icon: Star,
    change: "Based on 342 reviews",
    color: "text-yellow-600 bg-yellow-100",
  },
];

const revenueData = [
  { day: "Mon", height: 40 },
  { day: "Tue", height: 65 },
  { day: "Wed", height: 50 },
  { day: "Thu", height: 80 },
  { day: "Fri", height: 70 },
  { day: "Sat", height: 90 },
  { day: "Sun", height: 55 },
];

const recentEnrollments = [
  { student: "Alice Johnson", course: "React Masterclass", date: "Apr 2, 2026" },
  { student: "Bob Smith", course: "Node.js Advanced", date: "Apr 1, 2026" },
  { student: "Carol White", course: "TypeScript Fundamentals", date: "Mar 31, 2026" },
  { student: "David Lee", course: "React Masterclass", date: "Mar 30, 2026" },
  { student: "Emma Davis", course: "Next.js Full Stack", date: "Mar 29, 2026" },
];

const latestReviews = [
  {
    student: "Alice Johnson",
    rating: 5,
    comment: "Excellent course! The explanations were clear and the projects were very practical.",
  },
  {
    student: "Bob Smith",
    rating: 4,
    comment: "Great content, would love more advanced topics covered in future updates.",
  },
  {
    student: "Carol White",
    rating: 5,
    comment: "Best course I have taken on this platform. Highly recommend!",
  },
];

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className={cn(
            "h-4 w-4",
            i < rating ? "fill-yellow-400 text-yellow-400" : "text-gray-300"
          )}
        />
      ))}
    </div>
  );
}

export default function InstructorDashboardPage() {
  return (
    <div className="space-y-8 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Instructor Dashboard</h1>
          <p className="text-muted-foreground">
            Welcome back! Here is an overview of your courses.
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
              <div className={cn("rounded-md p-2", stat.color)}>
                <stat.icon className="h-4 w-4" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <p className="text-xs text-muted-foreground">{stat.change}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Revenue Chart Placeholder */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Weekly Revenue</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex h-[200px] items-end justify-between gap-2">
              {revenueData.map((item) => (
                <div key={item.day} className="flex flex-1 flex-col items-center gap-2">
                  <div
                    className="w-full rounded-t-md bg-gradient-to-t from-blue-600 to-blue-400 transition-all"
                    style={{ height: `${item.height}%` }}
                  />
                  <span className="text-xs text-muted-foreground">{item.day}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Latest Reviews */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Latest Reviews</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {latestReviews.map((review, i) => (
              <div key={i} className="space-y-1 rounded-lg border p-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">{review.student}</span>
                  <StarRating rating={review.rating} />
                </div>
                <p className="text-sm text-muted-foreground">{review.comment}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Recent Enrollments */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Recent Enrollments</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left">
                  <th className="pb-3 font-medium">Student</th>
                  <th className="pb-3 font-medium">Course</th>
                  <th className="pb-3 font-medium">Enrollment Date</th>
                </tr>
              </thead>
              <tbody>
                {recentEnrollments.map((enrollment, i) => (
                  <tr key={i} className="border-b last:border-0">
                    <td className="py-3">
                      <div className="flex items-center gap-2">
                        <Avatar className="h-8 w-8">
                          <AvatarFallback className="text-xs">
                            {enrollment.student
                              .split(" ")
                              .map((n) => n[0])
                              .join("")}
                          </AvatarFallback>
                        </Avatar>
                        {enrollment.student}
                      </div>
                    </td>
                    <td className="py-3">{enrollment.course}</td>
                    <td className="py-3 text-muted-foreground">{enrollment.date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <div className="flex flex-wrap gap-4">
        <Link href="/instructor/courses/new">
          <Button>
            <Plus className="h-4 w-4" />
            Create New Course
          </Button>
        </Link>
        <Link href="/instructor/analytics">
          <Button variant="outline">
            <BarChart3 className="h-4 w-4" />
            View Analytics
          </Button>
        </Link>
      </div>
    </div>
  );
}
