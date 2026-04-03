"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { StarRating } from "@/components/ui/star-rating";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { CourseContentAccordion } from "@/components/course/course-content-accordion";
import { EnrollmentCard } from "@/components/course/enrollment-card";
import { cn, formatPrice, formatDuration, getInitials } from "@/lib/utils";
import {
  Clock, Globe, BarChart3, Users, PlayCircle, FileText,
  Award, CheckCircle, ChevronRight, BookOpen
} from "lucide-react";

export default function CourseDetailPage() {
  const params = useParams();
  const [course, setCourse] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchCourse() {
      try {
        const res = await fetch(`/api/courses/${params.slug}`);
        if (res.ok) {
          const data = await res.json();
          setCourse(data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    if (params.slug) fetchCourse();
  }, [params.slug]);

  if (loading) {
    return (
      <div className="min-h-screen">
        <div className="bg-gray-900 py-12">
          <div className="max-w-7xl mx-auto px-4">
            <Skeleton className="h-8 w-2/3 bg-gray-700 mb-4" />
            <Skeleton className="h-4 w-1/2 bg-gray-700 mb-4" />
            <Skeleton className="h-4 w-1/3 bg-gray-700" />
          </div>
        </div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-2">Course Not Found</h1>
          <p className="text-gray-600 mb-4">The course you&apos;re looking for doesn&apos;t exist.</p>
          <Link href="/courses">
            <Button>Browse Courses</Button>
          </Link>
        </div>
      </div>
    );
  }

  const totalLessons = course.modules?.reduce((acc: number, m: any) => acc + (m.lessons?.length || 0), 0) || 0;
  const totalDuration = course.modules?.reduce((acc: number, m: any) =>
    acc + (m.lessons?.reduce((a: number, l: any) => a + (l.duration || 0), 0) || 0), 0) || 0;

  return (
    <div className="min-h-screen">
      {/* Dark Header */}
      <div className="bg-gray-900 text-white py-8 lg:py-12">
        <div className="max-w-7xl mx-auto px-4 grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <nav className="flex items-center gap-2 text-sm text-gray-400 mb-4">
              <Link href="/courses" className="hover:text-white">Courses</Link>
              <ChevronRight className="h-4 w-4" />
              <span>{course.category?.name || "Uncategorized"}</span>
            </nav>
            <h1 className="text-2xl lg:text-4xl font-bold mb-4">{course.title}</h1>
            <p className="text-lg text-gray-300 mb-4">{course.shortDesc || course.description?.substring(0, 200)}</p>
            <div className="flex flex-wrap items-center gap-4 text-sm mb-4">
              {course.avgRating > 0 && (
                <div className="flex items-center gap-1">
                  <span className="text-yellow-400 font-bold">{course.avgRating.toFixed(1)}</span>
                  <StarRating value={course.avgRating} readonly size={16} />
                  <span className="text-gray-400">({course.totalReviews} reviews)</span>
                </div>
              )}
              <div className="flex items-center gap-1 text-gray-400">
                <Users className="h-4 w-4" />
                {course.totalStudents} students
              </div>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-400">
              <span>Created by</span>
              <Link href="#instructor" className="text-blue-400 hover:underline">
                {course.instructor?.name}
              </Link>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-sm text-gray-400 mt-2">
              <div className="flex items-center gap-1">
                <Globe className="h-4 w-4" />
                {course.language}
              </div>
              <div className="flex items-center gap-1">
                <BarChart3 className="h-4 w-4" />
                {course.level}
              </div>
              <div className="flex items-center gap-1">
                <Clock className="h-4 w-4" />
                {formatDuration(totalDuration)}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Content Area */}
      <div className="max-w-7xl mx-auto px-4 py-8 grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          {/* What you'll learn */}
          {course.whatYouLearn?.length > 0 && (
            <Card>
              <CardContent className="p-6">
                <h2 className="text-xl font-bold mb-4">What you&apos;ll learn</h2>
                <div className="grid md:grid-cols-2 gap-3">
                  {course.whatYouLearn.map((item: string, i: number) => (
                    <div key={i} className="flex items-start gap-2">
                      <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5" />
                      <span className="text-sm">{item}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Requirements */}
          {course.requirements?.length > 0 && (
            <div>
              <h2 className="text-xl font-bold mb-4">Requirements</h2>
              <ul className="space-y-2">
                {course.requirements.map((req: string, i: number) => (
                  <li key={i} className="flex items-start gap-2 text-sm">
                    <span className="text-gray-400 mt-1">•</span>
                    {req}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Course Content */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold">Course Content</h2>
              <span className="text-sm text-gray-500">
                {course.modules?.length || 0} modules • {totalLessons} lessons • {formatDuration(totalDuration)}
              </span>
            </div>
            <CourseContentAccordion modules={course.modules || []} />
          </div>

          {/* Description */}
          <div>
            <h2 className="text-xl font-bold mb-4">Description</h2>
            <div className="prose prose-sm max-w-none">
              <p className="whitespace-pre-wrap">{course.description}</p>
            </div>
          </div>

          {/* Instructor */}
          <div id="instructor">
            <h2 className="text-xl font-bold mb-4">Instructor</h2>
            <div className="flex items-start gap-4">
              <Avatar className="h-20 w-20">
                <AvatarImage src={course.instructor?.image} />
                <AvatarFallback className="text-xl">
                  {getInitials(course.instructor?.name || "")}
                </AvatarFallback>
              </Avatar>
              <div>
                <h3 className="text-lg font-semibold">{course.instructor?.name}</h3>
                <p className="text-sm text-gray-500">{course.instructor?.headline}</p>
                <p className="text-sm text-gray-600 mt-2">{course.instructor?.bio}</p>
              </div>
            </div>
          </div>

          {/* Reviews */}
          <div>
            <h2 className="text-xl font-bold mb-4">Student Reviews</h2>
            {course.reviews?.length > 0 ? (
              <div className="space-y-4">
                <div className="flex items-center gap-4 mb-6">
                  <div className="text-center">
                    <div className="text-5xl font-bold text-yellow-500">{course.avgRating?.toFixed(1)}</div>
                    <StarRating value={course.avgRating || 0} readonly size={20} />
                    <div className="text-sm text-gray-500 mt-1">Course Rating</div>
                  </div>
                </div>
                {course.reviews.map((review: any) => (
                  <Card key={review.id}>
                    <CardContent className="p-4">
                      <div className="flex items-center gap-3 mb-2">
                        <Avatar className="h-8 w-8">
                          <AvatarFallback>{getInitials(review.user?.name || "")}</AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium text-sm">{review.user?.name}</p>
                          <StarRating value={review.rating} readonly size={14} />
                        </div>
                        <span className="text-xs text-gray-400 ml-auto">
                          {new Date(review.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      {review.comment && <p className="text-sm text-gray-600">{review.comment}</p>}
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <p className="text-gray-500">No reviews yet.</p>
            )}
          </div>
        </div>

        {/* Sticky Sidebar */}
        <div className="lg:col-span-1">
          <EnrollmentCard
            price={course.price}
            originalPrice={course.discountPrice ? course.price : undefined}
            totalVideoSeconds={totalDuration}
            resourceCount={totalLessons}
            hasCertificate={true}
          />
        </div>
      </div>
    </div>
  );
}
