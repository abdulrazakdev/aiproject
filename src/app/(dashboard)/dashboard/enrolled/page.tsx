"use client";

import { useState, useMemo } from "react";
import { Search, BookOpen, PlayCircle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

interface Course {
  id: string;
  title: string;
  instructor: string;
  progress: number;
  thumbnail: string;
  lastAccessed: string;
  category: string;
}

const courses: Course[] = [
  {
    id: "1",
    title: "Complete Web Development Bootcamp",
    instructor: "Dr. Sarah Chen",
    progress: 68,
    thumbnail: "from-blue-500 to-purple-600",
    lastAccessed: "2 hours ago",
    category: "Web Development",
  },
  {
    id: "2",
    title: "Machine Learning A-Z",
    instructor: "Prof. James Miller",
    progress: 42,
    thumbnail: "from-green-500 to-teal-600",
    lastAccessed: "1 day ago",
    category: "Data Science",
  },
  {
    id: "3",
    title: "UI/UX Design Masterclass",
    instructor: "Emily Zhang",
    progress: 100,
    thumbnail: "from-pink-500 to-rose-600",
    lastAccessed: "3 days ago",
    category: "Design",
  },
  {
    id: "4",
    title: "Advanced React Patterns",
    instructor: "Alex Rivera",
    progress: 23,
    thumbnail: "from-cyan-500 to-blue-600",
    lastAccessed: "2 days ago",
    category: "Web Development",
  },
  {
    id: "5",
    title: "Data Structures & Algorithms",
    instructor: "Dr. Kevin Park",
    progress: 55,
    thumbnail: "from-amber-500 to-orange-600",
    lastAccessed: "5 hours ago",
    category: "Computer Science",
  },
  {
    id: "6",
    title: "Python for Data Science",
    instructor: "Maria Garcia",
    progress: 100,
    thumbnail: "from-yellow-500 to-green-600",
    lastAccessed: "1 week ago",
    category: "Data Science",
  },
  {
    id: "7",
    title: "Digital Marketing Fundamentals",
    instructor: "Tom Anderson",
    progress: 100,
    thumbnail: "from-red-500 to-pink-600",
    lastAccessed: "2 weeks ago",
    category: "Marketing",
  },
  {
    id: "8",
    title: "iOS App Development with Swift",
    instructor: "Jessica Lee",
    progress: 10,
    thumbnail: "from-violet-500 to-indigo-600",
    lastAccessed: "4 days ago",
    category: "Mobile Development",
  },
];

function CourseCard({ course }: { course: Course }) {
  const isCompleted = course.progress === 100;

  return (
    <Card className="overflow-hidden">
      <div
        className={cn(
          "h-36 bg-gradient-to-br",
          course.thumbnail
        )}
      />
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="line-clamp-2 font-semibold">{course.title}</h3>
          <Badge
            variant={isCompleted ? "default" : "secondary"}
            className={cn(
              "shrink-0 text-xs",
              isCompleted && "bg-green-600 hover:bg-green-700"
            )}
          >
            {isCompleted ? "Completed" : "In Progress"}
          </Badge>
        </div>
        <p className="mt-1 text-sm text-muted-foreground">
          {course.instructor}
        </p>
        <div className="mt-3">
          <Progress value={course.progress} showPercentage className="h-2" />
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          Last accessed {course.lastAccessed}
        </p>
        <Button
          className="mt-4 w-full"
          size="sm"
          variant={isCompleted ? "outline" : "default"}
        >
          {isCompleted ? (
            <>
              <BookOpen className="mr-2 h-4 w-4" />
              Review Course
            </>
          ) : (
            <>
              <PlayCircle className="mr-2 h-4 w-4" />
              Continue Learning
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-dashed py-16">
      <BookOpen className="h-12 w-12 text-muted-foreground/50" />
      <p className="mt-4 text-lg font-medium text-muted-foreground">
        {message}
      </p>
      <Button variant="outline" className="mt-4">
        Browse Courses
      </Button>
    </div>
  );
}

export default function EnrolledCoursesPage() {
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState("all");

  const filtered = useMemo(() => {
    let list = courses;
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (c) =>
          c.title.toLowerCase().includes(q) ||
          c.instructor.toLowerCase().includes(q)
      );
    }
    if (activeTab === "in-progress") {
      list = list.filter((c) => c.progress < 100);
    } else if (activeTab === "completed") {
      list = list.filter((c) => c.progress === 100);
    }
    return list;
  }, [search, activeTab]);

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-bold">My Courses</h1>
        <p className="mt-1 text-muted-foreground">
          Manage and continue your enrolled courses
        </p>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search your courses..."
          className="pl-10"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Tabs */}
      <Tabs defaultValue="all" onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="all">
            All ({courses.length})
          </TabsTrigger>
          <TabsTrigger value="in-progress">
            In Progress ({courses.filter((c) => c.progress < 100).length})
          </TabsTrigger>
          <TabsTrigger value="completed">
            Completed ({courses.filter((c) => c.progress === 100).length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="all">
          {filtered.length === 0 ? (
            <EmptyState message="No courses found matching your search." />
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filtered.map((course) => (
                <CourseCard key={course.id} course={course} />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="in-progress">
          {filtered.length === 0 ? (
            <EmptyState message="No courses in progress. Start learning something new!" />
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filtered.map((course) => (
                <CourseCard key={course.id} course={course} />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="completed">
          {filtered.length === 0 ? (
            <EmptyState message="No completed courses yet. Keep learning!" />
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filtered.map((course) => (
                <CourseCard key={course.id} course={course} />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
