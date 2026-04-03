"use client";

import * as React from "react";
import {
  ChevronDown,
  ChevronRight,
  CheckCircle2,
  PlayCircle,
  FileText,
  HelpCircle,
  ClipboardList,
  Lock,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { formatDuration } from "@/lib/utils";

export interface LessonItem {
  id: string;
  title: string;
  type: "video" | "document" | "quiz" | "assignment";
  duration?: number; // seconds
  isCompleted?: boolean;
  isLocked?: boolean;
}

export interface ModuleItem {
  id: string;
  title: string;
  lessons: LessonItem[];
}

interface LessonSidebarProps {
  modules: ModuleItem[];
  currentLessonId: string;
  courseTitle: string;
  onSelectLesson: (lessonId: string) => void;
  className?: string;
}

const lessonTypeIcon: Record<LessonItem["type"], React.ReactNode> = {
  video: <PlayCircle className="h-4 w-4" />,
  document: <FileText className="h-4 w-4" />,
  quiz: <HelpCircle className="h-4 w-4" />,
  assignment: <ClipboardList className="h-4 w-4" />,
};

export function LessonSidebar({
  modules,
  currentLessonId,
  courseTitle,
  onSelectLesson,
  className,
}: LessonSidebarProps) {
  // Open the module that contains the current lesson by default
  const initialOpen = React.useMemo(() => {
    const set = new Set<string>();
    for (const mod of modules) {
      if (mod.lessons.some((l) => l.id === currentLessonId)) {
        set.add(mod.id);
      }
    }
    return set;
  }, [modules, currentLessonId]);

  const [openModules, setOpenModules] = React.useState<Set<string>>(initialOpen);

  const toggleModule = (moduleId: string) => {
    setOpenModules((prev) => {
      const next = new Set(prev);
      if (next.has(moduleId)) {
        next.delete(moduleId);
      } else {
        next.add(moduleId);
      }
      return next;
    });
  };

  const totalLessons = modules.reduce((acc, m) => acc + m.lessons.length, 0);
  const completedLessons = modules.reduce(
    (acc, m) => acc + m.lessons.filter((l) => l.isCompleted).length,
    0
  );

  return (
    <aside
      className={cn(
        "flex h-full flex-col border-l bg-background",
        className
      )}
    >
      {/* Header */}
      <div className="border-b px-4 py-3">
        <h3 className="text-sm font-semibold line-clamp-1">{courseTitle}</h3>
        <p className="mt-1 text-xs text-muted-foreground">
          {completedLessons} / {totalLessons} lessons completed
        </p>
      </div>

      {/* Module list */}
      <div className="flex-1 overflow-y-auto">
        {modules.map((mod, modIdx) => {
          const isOpen = openModules.has(mod.id);
          const modCompleted = mod.lessons.filter((l) => l.isCompleted).length;

          return (
            <div key={mod.id} className="border-b">
              {/* Module header */}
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
                  <p className="text-sm font-medium line-clamp-1">{mod.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {modCompleted}/{mod.lessons.length} completed
                  </p>
                </div>
              </button>

              {/* Lessons */}
              {isOpen && (
                <div className="pb-1">
                  {mod.lessons.map((lesson) => {
                    const isCurrent = lesson.id === currentLessonId;

                    return (
                      <button
                        key={lesson.id}
                        onClick={() =>
                          !lesson.isLocked && onSelectLesson(lesson.id)
                        }
                        disabled={lesson.isLocked}
                        className={cn(
                          "flex w-full items-start gap-3 px-4 py-2.5 text-left transition-colors",
                          isCurrent
                            ? "bg-blue-50 dark:bg-blue-950/30 border-l-2 border-blue-600"
                            : "hover:bg-muted/50",
                          lesson.isLocked && "opacity-50 cursor-not-allowed"
                        )}
                      >
                        {/* Status icon */}
                        <div className="mt-0.5 shrink-0">
                          {lesson.isLocked ? (
                            <Lock className="h-4 w-4 text-muted-foreground" />
                          ) : lesson.isCompleted ? (
                            <CheckCircle2 className="h-4 w-4 text-green-600" />
                          ) : (
                            <span className="text-muted-foreground">
                              {lessonTypeIcon[lesson.type]}
                            </span>
                          )}
                        </div>

                        {/* Lesson info */}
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
                          <div className="mt-0.5 flex items-center gap-2 text-xs text-muted-foreground">
                            <span className="capitalize">{lesson.type}</span>
                            {lesson.duration && lesson.duration > 0 && (
                              <>
                                <span>&middot;</span>
                                <span>{formatDuration(lesson.duration)}</span>
                              </>
                            )}
                          </div>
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
    </aside>
  );
}
