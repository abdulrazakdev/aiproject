"use client";

import { useState } from "react";
import {
  BookOpen,
  Award,
  Trophy,
  Clock,
  PlayCircle,
  ChevronRight,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const stats = [
  {
    label: "Enrolled Courses",
    value: 12,
    icon: BookOpen,
    color: "text-blue-600",
    bg: "bg-blue-50",
    border: "border-blue-200",
  },
  {
    label: "Completed",
    value: 7,
    icon: Award,
    color: "text-green-600",
    bg: "bg-green-50",
    border: "border-green-200",
  },
  {
    label: "Certificates",
    value: 5,
    icon: Trophy,
    color: "text-purple-600",
    bg: "bg-purple-50",
    border: "border-purple-200",
  },
  {
    label: "Hours Learned",
    value: 128,
    icon: Clock,
    color: "text-orange-600",
    bg: "bg-orange-50",
    border: "border-orange-200",
  },
];

const inProgressCourses = [
  {
    id: "1",
    title: "Complete Web Development Bootcamp",
    instructor: "Dr. Sarah Chen",
    progress: 68,
    thumbnail: "from-blue-500 to-purple-600",
    lastLesson: "Building REST APIs",
  },
  {
    id: "2",
    title: "Machine Learning A-Z",
    instructor: "Prof. James Miller",
    progress: 42,
    thumbnail: "from-green-500 to-teal-600",
    lastLesson: "Neural Networks Basics",
  },
  {
    id: "3",
    title: "UI/UX Design Masterclass",
    instructor: "Emily Zhang",
    progress: 85,
    thumbnail: "from-pink-500 to-rose-600",
    lastLesson: "Prototyping in Figma",
  },
  {
    id: "4",
    title: "Advanced React Patterns",
    instructor: "Alex Rivera",
    progress: 23,
    thumbnail: "from-cyan-500 to-blue-600",
    lastLesson: "Compound Components",
  },
  {
    id: "5",
    title: "Data Structures & Algorithms",
    instructor: "Dr. Kevin Park",
    progress: 55,
    thumbnail: "from-amber-500 to-orange-600",
    lastLesson: "Binary Search Trees",
  },
];

const recommendedCourses = [
  {
    id: "r1",
    title: "Cloud Computing with AWS",
    instructor: "Michael Torres",
    thumbnail: "from-indigo-500 to-blue-600",
    rating: 4.8,
    students: 15420,
    price: "$49.99",
  },
  {
    id: "r2",
    title: "TypeScript for Professionals",
    instructor: "Lisa Wang",
    thumbnail: "from-blue-600 to-cyan-500",
    rating: 4.9,
    students: 12300,
    price: "$39.99",
  },
  {
    id: "r3",
    title: "DevOps & CI/CD Pipeline",
    instructor: "Robert Kim",
    thumbnail: "from-violet-500 to-purple-600",
    rating: 4.7,
    students: 8750,
    price: "$59.99",
  },
];

export default function DashboardPage() {
  const userName = "Alex";

  return (
    <div className="space-y-8 p-6">
      {/* Welcome Banner */}
      <div className="rounded-xl bg-gradient-to-r from-blue-600 to-indigo-700 p-8 text-white shadow-lg">
        <h1 className="text-3xl font-bold">Welcome back, {userName}!</h1>
        <p className="mt-2 text-blue-100 text-lg">
          Keep up the great momentum. You&apos;re making excellent progress on
          your learning journey.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card
              key={stat.label}
              className={cn("border", stat.border)}
            >
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">
                      {stat.label}
                    </p>
                    <p className="mt-1 text-3xl font-bold">{stat.value}</p>
                  </div>
                  <div className={cn("rounded-full p-3", stat.bg)}>
                    <Icon className={cn("h-6 w-6", stat.color)} />
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Continue Learning */}
      <div>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-2xl font-bold">Continue Learning</h2>
          <Button variant="ghost" size="sm">
            View All <ChevronRight className="ml-1 h-4 w-4" />
          </Button>
        </div>
        <div className="flex gap-4 overflow-x-auto pb-4">
          {inProgressCourses.map((course) => (
            <Card
              key={course.id}
              className="min-w-[280px] max-w-[320px] flex-shrink-0"
            >
              <div
                className={cn(
                  "h-36 rounded-t-lg bg-gradient-to-br",
                  course.thumbnail
                )}
              />
              <CardContent className="p-4">
                <h3 className="line-clamp-2 font-semibold">{course.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  {course.instructor}
                </p>
                <p className="mt-2 text-xs text-muted-foreground">
                  Last: {course.lastLesson}
                </p>
                <div className="mt-3">
                  <Progress
                    value={course.progress}
                    showPercentage
                    className="h-2"
                  />
                </div>
                <Button className="mt-4 w-full" size="sm">
                  <PlayCircle className="mr-2 h-4 w-4" />
                  Resume
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Recommended for You */}
      <div>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-2xl font-bold">Recommended for You</h2>
          <Button variant="ghost" size="sm">
            Browse All <ChevronRight className="ml-1 h-4 w-4" />
          </Button>
        </div>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {recommendedCourses.map((course) => (
            <Card key={course.id} className="overflow-hidden">
              <div
                className={cn(
                  "h-40 bg-gradient-to-br",
                  course.thumbnail
                )}
              />
              <CardContent className="p-4">
                <h3 className="font-semibold">{course.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  {course.instructor}
                </p>
                <div className="mt-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary" className="text-xs">
                      {course.rating} ★
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      {course.students.toLocaleString()} students
                    </span>
                  </div>
                  <span className="font-bold text-primary">{course.price}</span>
                </div>
                <Button variant="outline" className="mt-4 w-full" size="sm">
                  Learn More
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
