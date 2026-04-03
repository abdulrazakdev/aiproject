"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Plus,
  Edit,
  Trash2,
  Eye,
  MoreVertical,
  BookOpen,
  Star,
  Users,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { cn, formatPrice } from "@/lib/utils";

interface Course {
  id: string;
  title: string;
  thumbnail: string;
  status: "published" | "draft" | "pending";
  students: number;
  rating: number;
  revenue: number;
}

const mockCourses: Course[] = [
  {
    id: "1",
    title: "React Masterclass: From Zero to Hero",
    thumbnail: "/placeholder-course.jpg",
    status: "published",
    students: 423,
    rating: 4.8,
    revenue: 8460,
  },
  {
    id: "2",
    title: "Node.js Advanced Backend Development",
    thumbnail: "/placeholder-course.jpg",
    status: "published",
    students: 287,
    rating: 4.6,
    revenue: 5740,
  },
  {
    id: "3",
    title: "TypeScript Fundamentals",
    thumbnail: "/placeholder-course.jpg",
    status: "draft",
    students: 0,
    rating: 0,
    revenue: 0,
  },
  {
    id: "4",
    title: "Next.js Full Stack Applications",
    thumbnail: "/placeholder-course.jpg",
    status: "pending",
    students: 0,
    rating: 0,
    revenue: 0,
  },
  {
    id: "5",
    title: "GraphQL API Design",
    thumbnail: "/placeholder-course.jpg",
    status: "published",
    students: 156,
    rating: 4.9,
    revenue: 3120,
  },
];

const statusStyles: Record<string, string> = {
  published: "bg-green-100 text-green-800 border-green-200",
  draft: "bg-yellow-100 text-yellow-800 border-yellow-200",
  pending: "bg-blue-100 text-blue-800 border-blue-200",
};

function CourseActionsDropdown({ courseId }: { courseId: string }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <Button
        variant="ghost"
        size="icon"
        onClick={() => setOpen(!open)}
      >
        <MoreVertical className="h-4 w-4" />
      </Button>
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute right-0 z-20 mt-1 w-48 rounded-md border bg-background shadow-lg">
            <Link
              href={`/instructor/courses/${courseId}/edit`}
              className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-muted"
              onClick={() => setOpen(false)}
            >
              <Edit className="h-4 w-4" />
              Edit
            </Link>
            <Link
              href={`/instructor/courses/${courseId}/modules`}
              className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-muted"
              onClick={() => setOpen(false)}
            >
              <BookOpen className="h-4 w-4" />
              Manage Modules
            </Link>
            <Link
              href={`/courses/${courseId}`}
              className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-muted"
              onClick={() => setOpen(false)}
            >
              <Eye className="h-4 w-4" />
              View
            </Link>
            <button
              className="flex w-full items-center gap-2 px-4 py-2 text-sm text-destructive hover:bg-muted"
              onClick={() => {
                setOpen(false);
                // TODO: delete confirmation
              }}
            >
              <Trash2 className="h-4 w-4" />
              Delete
            </button>
          </div>
        </>
      )}
    </div>
  );
}

function CourseTable({ courses }: { courses: Course[] }) {
  if (courses.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <BookOpen className="h-12 w-12 text-muted-foreground/50" />
        <h3 className="mt-4 text-lg font-semibold">No courses found</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Get started by creating your first course.
        </p>
        <Link href="/instructor/courses/new" className="mt-4">
          <Button>
            <Plus className="h-4 w-4" />
            Create New Course
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b text-left">
            <th className="pb-3 font-medium">Course</th>
            <th className="pb-3 font-medium">Status</th>
            <th className="pb-3 font-medium">Students</th>
            <th className="pb-3 font-medium">Rating</th>
            <th className="pb-3 font-medium">Revenue</th>
            <th className="pb-3 font-medium">Actions</th>
          </tr>
        </thead>
        <tbody>
          {courses.map((course) => (
            <tr key={course.id} className="border-b last:border-0">
              <td className="py-4">
                <div className="flex items-center gap-3">
                  <div className="h-12 w-20 shrink-0 rounded-md bg-muted" />
                  <span className="font-medium">{course.title}</span>
                </div>
              </td>
              <td className="py-4">
                <Badge
                  className={cn(
                    "capitalize",
                    statusStyles[course.status]
                  )}
                >
                  {course.status}
                </Badge>
              </td>
              <td className="py-4">
                <div className="flex items-center gap-1">
                  <Users className="h-4 w-4 text-muted-foreground" />
                  {course.students}
                </div>
              </td>
              <td className="py-4">
                {course.rating > 0 ? (
                  <div className="flex items-center gap-1">
                    <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    {course.rating}
                  </div>
                ) : (
                  <span className="text-muted-foreground">-</span>
                )}
              </td>
              <td className="py-4 font-medium">
                {formatPrice(course.revenue)}
              </td>
              <td className="py-4">
                <CourseActionsDropdown courseId={course.id} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function InstructorCoursesPage() {
  const [filter, setFilter] = useState("all");

  const filteredCourses =
    filter === "all"
      ? mockCourses
      : mockCourses.filter((c) => c.status === filter);

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">My Courses</h1>
          <p className="text-muted-foreground">
            Manage and organize your courses.
          </p>
        </div>
        <Link href="/instructor/courses/new">
          <Button>
            <Plus className="h-4 w-4" />
            Create New Course
          </Button>
        </Link>
      </div>

      <Tabs defaultValue="all" onValueChange={setFilter}>
        <TabsList>
          <TabsTrigger value="all">
            All ({mockCourses.length})
          </TabsTrigger>
          <TabsTrigger value="published">
            Published ({mockCourses.filter((c) => c.status === "published").length})
          </TabsTrigger>
          <TabsTrigger value="draft">
            Draft ({mockCourses.filter((c) => c.status === "draft").length})
          </TabsTrigger>
          <TabsTrigger value="pending">
            Pending ({mockCourses.filter((c) => c.status === "pending").length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="all">
          <Card>
            <CardContent className="pt-6">
              <CourseTable courses={filteredCourses} />
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="published">
          <Card>
            <CardContent className="pt-6">
              <CourseTable courses={filteredCourses} />
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="draft">
          <Card>
            <CardContent className="pt-6">
              <CourseTable courses={filteredCourses} />
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="pending">
          <Card>
            <CardContent className="pt-6">
              <CourseTable courses={filteredCourses} />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
