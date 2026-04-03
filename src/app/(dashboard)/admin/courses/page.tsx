"use client";

import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { formatPrice } from "@/lib/utils";
import { Search, CheckCircle, XCircle, Star, Users, Eye } from "lucide-react";

const statusColors: Record<string, string> = {
  PUBLISHED: "default",
  DRAFT: "secondary",
  PENDING_REVIEW: "outline",
  ARCHIVED: "destructive",
};

export default function AdminCoursesPage() {
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("ALL");
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchCourses();
  }, [filter]);

  async function fetchCourses() {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filter !== "ALL") params.set("status", filter);
      const res = await fetch(`/api/admin/courses?${params}`);
      if (res.ok) {
        const data = await res.json();
        setCourses(data.courses || data || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function handleAction(courseId: string, status: string) {
    try {
      await fetch("/api/admin/courses", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courseId, status }),
      });
      fetchCourses();
    } catch (err) {
      console.error(err);
    }
  }

  const filtered = courses.filter(c =>
    c.title?.toLowerCase().includes(search.toLowerCase()) ||
    c.instructor?.name?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Course Management</h1>
        <p className="text-gray-500">Review and manage all courses</p>
      </div>

      <Tabs defaultValue="ALL" onValueChange={(v) => setFilter(v)}>
        <div className="flex items-center justify-between flex-wrap gap-4">
          <TabsList>
            <TabsTrigger value="ALL">All</TabsTrigger>
            <TabsTrigger value="PUBLISHED">Published</TabsTrigger>
            <TabsTrigger value="PENDING_REVIEW">Pending</TabsTrigger>
            <TabsTrigger value="DRAFT">Draft</TabsTrigger>
          </TabsList>
          <div className="relative w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input placeholder="Search courses..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10" />
          </div>
        </div>
      </Tabs>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-left text-sm text-gray-500 border-b">
                  <th className="p-4 font-medium">Course</th>
                  <th className="p-4 font-medium">Instructor</th>
                  <th className="p-4 font-medium">Status</th>
                  <th className="p-4 font-medium">Students</th>
                  <th className="p-4 font-medium">Rating</th>
                  <th className="p-4 font-medium">Price</th>
                  <th className="p-4 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i} className="border-b animate-pulse">
                      {Array.from({ length: 7 }).map((_, j) => (
                        <td key={j} className="p-4"><div className="h-4 bg-gray-200 rounded w-20" /></td>
                      ))}
                    </tr>
                  ))
                ) : filtered.length === 0 ? (
                  <tr><td colSpan={7} className="p-8 text-center text-gray-500">No courses found</td></tr>
                ) : (
                  filtered.map((course) => (
                    <tr key={course.id} className="border-b last:border-0 hover:bg-gray-50">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-8 rounded bg-gradient-to-r from-blue-500 to-purple-500 flex-shrink-0" />
                          <span className="font-medium text-sm line-clamp-1">{course.title}</span>
                        </div>
                      </td>
                      <td className="p-4 text-sm text-gray-500">{course.instructor?.name}</td>
                      <td className="p-4">
                        <Badge variant={statusColors[course.status] as any || "secondary"}>{course.status}</Badge>
                      </td>
                      <td className="p-4 text-sm"><Users className="h-3 w-3 inline mr-1" />{course.totalStudents}</td>
                      <td className="p-4 text-sm"><Star className="h-3 w-3 inline mr-1 text-yellow-500" />{course.avgRating?.toFixed(1) || "N/A"}</td>
                      <td className="p-4 text-sm font-medium">{formatPrice(course.price)}</td>
                      <td className="p-4">
                        <div className="flex gap-1">
                          {course.status === "PENDING_REVIEW" && (
                            <>
                              <Button size="sm" variant="outline" className="h-7 text-xs text-green-600" onClick={() => handleAction(course.id, "PUBLISHED")}>
                                <CheckCircle className="h-3 w-3 mr-1" /> Approve
                              </Button>
                              <Button size="sm" variant="outline" className="h-7 text-xs text-red-600" onClick={() => handleAction(course.id, "ARCHIVED")}>
                                <XCircle className="h-3 w-3 mr-1" /> Reject
                              </Button>
                            </>
                          )}
                          {course.status === "PUBLISHED" && (
                            <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => handleAction(course.id, "ARCHIVED")}>
                              Archive
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
