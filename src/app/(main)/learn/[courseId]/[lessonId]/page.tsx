"use client";

import { use, useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  PlayCircle,
  FileText,
  HelpCircle,
  CheckCircle,
  ChevronDown,
  ChevronRight,
  BookOpen,
  Clock,
} from "lucide-react";
import { cn, formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";

// --- Types ---

interface Lesson {
  id: string;
  title: string;
  type: "video" | "text" | "quiz";
  duration?: number;
  content?: string;
  description?: string;
  isCompleted?: boolean;
  videoUrl?: string;
}

interface Module {
  id: string;
  title: string;
  lessons: Lesson[];
}

interface Course {
  id: string;
  title: string;
  description?: string;
  modules: Module[];
}

interface Resource {
  id: string;
  name: string;
  type: string;
  size?: string;
  url?: string;
}

interface Note {
  id: string;
  content: string;
  createdAt: string;
}

// --- Helper: lesson type icon ---

function LessonTypeIcon({ type }: { type: Lesson["type"] }) {
  switch (type) {
    case "video":
      return <PlayCircle className="h-4 w-4" />;
    case "text":
      return <FileText className="h-4 w-4" />;
    case "quiz":
      return <HelpCircle className="h-4 w-4" />;
    default:
      return <FileText className="h-4 w-4" />;
  }
}

// --- Main Page ---

export default function CourseLearningPage({
  params,
}: {
  params: Promise<{ courseId: string; lessonId: string }>;
}) {
  const { courseId, lessonId } = use(params);
  const router = useRouter();

  const [course, setCourse] = useState<Course | null>(null);
  const [currentLesson, setCurrentLesson] = useState<Lesson | null>(null);
  const [loading, setLoading] = useState(true);
  const [marking, setMarking] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [openModules, setOpenModules] = useState<Set<string>>(new Set());
  const [notes, setNotes] = useState<Note[]>([]);
  const [noteText, setNoteText] = useState("");
  const [resources] = useState<Resource[]>([
    { id: "1", name: "Lesson Slides.pdf", type: "PDF", size: "2.4 MB" },
    { id: "2", name: "Source Code.zip", type: "ZIP", size: "1.1 MB" },
    { id: "3", name: "Reference Guide.pdf", type: "PDF", size: "850 KB" },
  ]);

  // Fetch course data
  useEffect(() => {
    let cancelled = false;
    async function fetchData() {
      setLoading(true);
      try {
        const res = await fetch(`/api/courses/${courseId}`);
        if (res.ok) {
          const data = await res.json();
          if (!cancelled) {
            setCourse(data);
            // Find current lesson
            for (const mod of data.modules ?? []) {
              const found = mod.lessons?.find(
                (l: Lesson) => l.id === lessonId
              );
              if (found) {
                setCurrentLesson(found);
                setOpenModules(new Set([mod.id]));
                break;
              }
            }
          }
        }
      } catch {
        // silent
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    fetchData();
    return () => {
      cancelled = true;
    };
  }, [courseId, lessonId]);

  // Fetch notes
  useEffect(() => {
    async function fetchNotes() {
      try {
        const res = await fetch(`/api/notes?lessonId=${lessonId}`);
        if (res.ok) {
          const data = await res.json();
          setNotes(data.notes ?? data ?? []);
        }
      } catch {
        // silent
      }
    }
    fetchNotes();
  }, [lessonId]);

  // Compute progress
  const allLessons =
    course?.modules?.flatMap((m) => m.lessons) ?? [];
  const completedCount = allLessons.filter((l) => l.isCompleted).length;
  const totalCount = allLessons.length;
  const progressPercent =
    totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  // Find prev/next lesson
  const currentIndex = allLessons.findIndex((l) => l.id === lessonId);
  const prevLesson = currentIndex > 0 ? allLessons[currentIndex - 1] : null;
  const nextLesson =
    currentIndex < allLessons.length - 1
      ? allLessons[currentIndex + 1]
      : null;

  const navigateToLesson = useCallback(
    (id: string) => {
      router.push(`/learn/${courseId}/${id}`);
    },
    [router, courseId]
  );

  const handleMarkComplete = async () => {
    setMarking(true);
    try {
      await fetch(`/api/progress`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courseId, lessonId, completed: true }),
      });
      // Update local state
      if (currentLesson) {
        setCurrentLesson({ ...currentLesson, isCompleted: true });
      }
      if (course) {
        const updated = {
          ...course,
          modules: course.modules.map((mod) => ({
            ...mod,
            lessons: mod.lessons.map((l) =>
              l.id === lessonId ? { ...l, isCompleted: true } : l
            ),
          })),
        };
        setCourse(updated);
      }
    } catch {
      // silent
    } finally {
      setMarking(false);
    }
  };

  const handleAddNote = async () => {
    if (!noteText.trim()) return;
    try {
      const res = await fetch("/api/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lessonId, content: noteText.trim() }),
      });
      if (res.ok) {
        const saved = await res.json();
        setNotes((prev) => [
          saved,
          ...prev,
        ]);
        setNoteText("");
      }
    } catch {
      // silent
    }
  };

  const toggleModule = (moduleId: string) => {
    setOpenModules((prev) => {
      const next = new Set(prev);
      if (next.has(moduleId)) next.delete(moduleId);
      else next.add(moduleId);
      return next;
    });
  };

  if (loading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="text-sm text-muted-foreground">Loading lesson...</p>
        </div>
      </div>
    );
  }

  if (!course || !currentLesson) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <div className="text-center">
          <BookOpen className="mx-auto h-12 w-12 text-muted-foreground" />
          <h2 className="mt-4 text-lg font-semibold">Lesson not found</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            The lesson you are looking for does not exist.
          </p>
          <Button
            variant="outline"
            className="mt-4"
            onClick={() => router.push("/courses")}
          >
            Browse Courses
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="flex items-center gap-4 px-4 py-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => router.push(`/courses/${courseId}`)}
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-sm font-semibold">{course.title}</h1>
            <div className="mt-1 flex items-center gap-3">
              <Progress value={progressPercent} className="h-2 flex-1 max-w-xs" />
              <span className="shrink-0 text-xs text-muted-foreground">
                {completedCount}/{totalCount} lessons
              </span>
            </div>
          </div>
          {/* Mobile sidebar toggle */}
          <Button
            variant="outline"
            size="sm"
            className="lg:hidden"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            <BookOpen className="mr-1 h-4 w-4" />
            Contents
            <ChevronDown
              className={cn(
                "ml-1 h-4 w-4 transition-transform",
                sidebarOpen && "rotate-180"
              )}
            />
          </Button>
        </div>
      </header>

      {/* Mobile sidebar dropdown */}
      {sidebarOpen && (
        <div className="border-b bg-background lg:hidden">
          <SidebarContent
            course={course}
            currentLessonId={lessonId}
            openModules={openModules}
            toggleModule={toggleModule}
            onSelectLesson={(id) => {
              setSidebarOpen(false);
              navigateToLesson(id);
            }}
          />
        </div>
      )}

      {/* Two-panel layout */}
      <div className="flex flex-1">
        {/* Main content - left 70% */}
        <main className="flex-1 overflow-y-auto lg:w-[70%]">
          <div className="mx-auto max-w-4xl p-4 lg:p-6">
            {/* Video player area */}
            <div className="relative flex aspect-video w-full items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900">
              <div className="absolute inset-0 overflow-hidden">
                <div className="absolute -left-20 -top-20 h-60 w-60 rounded-full bg-blue-500/10 blur-3xl" />
                <div className="absolute -bottom-20 -right-20 h-60 w-60 rounded-full bg-purple-500/10 blur-3xl" />
              </div>
              <div className="relative flex flex-col items-center gap-4 text-white">
                <button className="flex h-20 w-20 items-center justify-center rounded-full bg-white/10 backdrop-blur-sm transition-transform hover:scale-110 hover:bg-white/20">
                  <PlayCircle className="h-10 w-10 text-white/90" />
                </button>
                <p className="max-w-md text-center text-sm text-white/70">
                  {course.title}
                </p>
              </div>
            </div>

            {/* Lesson title and content */}
            <div className="mt-6">
              <div className="flex items-center gap-2">
                <Badge variant="secondary" className="capitalize">
                  {currentLesson.type}
                </Badge>
                {currentLesson.duration && (
                  <span className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Clock className="h-3 w-3" />
                    {Math.ceil(currentLesson.duration / 60)} min
                  </span>
                )}
              </div>
              <h2 className="mt-2 text-2xl font-bold">{currentLesson.title}</h2>
              {currentLesson.content && (
                <p className="mt-3 leading-relaxed text-muted-foreground">
                  {currentLesson.content}
                </p>
              )}
            </div>

            {/* Mark as Complete + Nav buttons */}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Button
                onClick={handleMarkComplete}
                disabled={marking || currentLesson.isCompleted}
                className={cn(
                  currentLesson.isCompleted &&
                    "bg-green-600 hover:bg-green-600"
                )}
              >
                <CheckCircle className="h-4 w-4" />
                {currentLesson.isCompleted
                  ? "Completed"
                  : marking
                    ? "Marking..."
                    : "Mark as Complete"}
              </Button>
              <div className="ml-auto flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={!prevLesson}
                  onClick={() => prevLesson && navigateToLesson(prevLesson.id)}
                >
                  Previous
                </Button>
                <Button
                  size="sm"
                  disabled={!nextLesson}
                  onClick={() => nextLesson && navigateToLesson(nextLesson.id)}
                >
                  Next Lesson
                </Button>
              </div>
            </div>

            {/* Tabs: Overview, Notes, Discussion, Resources */}
            <div className="mt-8">
              <Tabs defaultValue="overview">
                <TabsList className="w-full justify-start">
                  <TabsTrigger value="overview">Overview</TabsTrigger>
                  <TabsTrigger value="notes">Notes</TabsTrigger>
                  <TabsTrigger value="discussion">Discussion</TabsTrigger>
                  <TabsTrigger value="resources">Resources</TabsTrigger>
                </TabsList>

                {/* Overview */}
                <TabsContent value="overview">
                  <Card className="mt-4">
                    <CardContent className="p-6">
                      <h3 className="text-lg font-semibold">
                        About this lesson
                      </h3>
                      <p className="mt-2 leading-relaxed text-muted-foreground">
                        {currentLesson.description ||
                          currentLesson.content ||
                          "This lesson covers important concepts in the course curriculum. Follow along with the video and complete the exercises to reinforce your understanding."}
                      </p>
                    </CardContent>
                  </Card>
                </TabsContent>

                {/* Notes */}
                <TabsContent value="notes">
                  <Card className="mt-4">
                    <CardContent className="p-6">
                      <h3 className="mb-3 text-lg font-semibold">
                        Your Notes
                      </h3>
                      <textarea
                        placeholder="Write a note for this lesson..."
                        value={noteText}
                        onChange={(e) => setNoteText(e.target.value)}
                        className="flex min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 resize-none"
                      />
                      <Button
                        size="sm"
                        className="mt-3"
                        onClick={handleAddNote}
                        disabled={!noteText.trim()}
                      >
                        Save Note
                      </Button>
                      {/* Note list */}
                      <div className="mt-6 space-y-3">
                        {notes.length === 0 ? (
                          <p className="text-center text-sm text-muted-foreground py-4">
                            No notes yet. Add your first note above.
                          </p>
                        ) : (
                          notes.map((note) => (
                            <div
                              key={note.id}
                              className="rounded-lg border bg-muted/30 p-3"
                            >
                              <p className="text-sm whitespace-pre-wrap">
                                {note.content}
                              </p>
                              <p className="mt-1 text-xs text-muted-foreground">
                                {new Date(note.createdAt).toLocaleDateString()}
                              </p>
                            </div>
                          ))
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                {/* Discussion */}
                <TabsContent value="discussion">
                  <Card className="mt-4">
                    <CardContent className="flex flex-col items-center justify-center p-12 text-center">
                      <BookOpen className="h-12 w-12 text-muted-foreground" />
                      <h3 className="mt-4 text-lg font-semibold">
                        Discussion Coming Soon
                      </h3>
                      <p className="mt-1 text-sm text-muted-foreground">
                        Join the conversation with fellow learners and
                        instructors. This feature is under development.
                      </p>
                    </CardContent>
                  </Card>
                </TabsContent>

                {/* Resources */}
                <TabsContent value="resources">
                  <Card className="mt-4">
                    <CardContent className="p-6">
                      <h3 className="mb-4 text-lg font-semibold">
                        Lesson Resources
                      </h3>
                      <div className="space-y-2">
                        {resources.map((resource) => (
                          <div
                            key={resource.id}
                            className="flex items-center justify-between rounded-lg border p-3 transition-colors hover:bg-muted/50"
                          >
                            <div className="flex items-center gap-3">
                              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                                <FileText className="h-5 w-5 text-primary" />
                              </div>
                              <div>
                                <p className="text-sm font-medium">
                                  {resource.name}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                  {resource.type}
                                  {resource.size && ` - ${resource.size}`}
                                </p>
                              </div>
                            </div>
                            <Button variant="ghost" size="sm">
                              Download
                            </Button>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>
            </div>
          </div>
        </main>

        {/* Right sidebar - desktop only */}
        <aside className="hidden w-[30%] min-w-[280px] max-w-[380px] border-l bg-background lg:block">
          <div className="sticky top-[73px] h-[calc(100vh-73px)] overflow-y-auto">
            <SidebarContent
              course={course}
              currentLessonId={lessonId}
              openModules={openModules}
              toggleModule={toggleModule}
              onSelectLesson={navigateToLesson}
            />
          </div>
        </aside>
      </div>
    </div>
  );
}

// --- Sidebar Content (reused for desktop + mobile dropdown) ---

function SidebarContent({
  course,
  currentLessonId,
  openModules,
  toggleModule,
  onSelectLesson,
}: {
  course: Course;
  currentLessonId: string;
  openModules: Set<string>;
  toggleModule: (id: string) => void;
  onSelectLesson: (id: string) => void;
}) {
  const allLessons = course.modules.flatMap((m) => m.lessons);
  const completedCount = allLessons.filter((l) => l.isCompleted).length;

  return (
    <div>
      {/* Sidebar header */}
      <div className="border-b px-4 py-3">
        <h3 className="text-sm font-semibold line-clamp-1">{course.title}</h3>
        <p className="mt-1 text-xs text-muted-foreground">
          {completedCount} / {allLessons.length} lessons completed
        </p>
      </div>

      {/* Module list */}
      <div>
        {course.modules.map((mod, modIdx) => {
          const isOpen = openModules.has(mod.id);
          const modCompleted = mod.lessons.filter(
            (l) => l.isCompleted
          ).length;

          return (
            <div key={mod.id} className="border-b">
              <button
                onClick={() => toggleModule(mod.id)}
                className="flex w-full items-center gap-2 px-4 py-3 text-left hover:bg-muted/50 transition-colors"
              >
                {isOpen ? (
                  <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground" />
                ) : (
                  <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
                )}
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium text-muted-foreground">
                    Module {modIdx + 1}
                  </p>
                  <p className="text-sm font-medium line-clamp-1">
                    {mod.title}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {modCompleted}/{mod.lessons.length} completed
                  </p>
                </div>
              </button>

              {isOpen && (
                <div className="pb-1">
                  {mod.lessons.map((lesson) => {
                    const isCurrent = lesson.id === currentLessonId;

                    return (
                      <button
                        key={lesson.id}
                        onClick={() => onSelectLesson(lesson.id)}
                        className={cn(
                          "flex w-full items-start gap-3 px-4 py-2.5 text-left transition-colors",
                          isCurrent
                            ? "bg-blue-50 dark:bg-blue-950/30 border-l-2 border-blue-600"
                            : "hover:bg-muted/50"
                        )}
                      >
                        <div className="mt-0.5 shrink-0">
                          {lesson.isCompleted ? (
                            <CheckCircle className="h-4 w-4 text-green-600" />
                          ) : (
                            <span className="text-muted-foreground">
                              <LessonTypeIcon type={lesson.type} />
                            </span>
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p
                            className={cn(
                              "text-sm line-clamp-2",
                              isCurrent
                                ? "font-semibold text-blue-700 dark:text-blue-400"
                                : "font-medium"
                            )}
                          >
                            {lesson.title}
                          </p>
                          {lesson.duration && (
                            <p className="mt-0.5 text-xs text-muted-foreground">
                              <Clock className="mr-1 inline h-3 w-3" />
                              {Math.ceil(lesson.duration / 60)} min
                            </p>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
