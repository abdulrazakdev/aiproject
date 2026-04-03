"use client";

import * as React from "react";
import {
  ChevronDown,
  PlayCircle,
  FileText,
  HelpCircle,
  Lock,
  Eye,
} from "lucide-react";
import { cn, formatDuration } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

/* ---------- Types ---------- */

export interface Lesson {
  id: string;
  title: string;
  type: "video" | "article" | "quiz" | "assignment";
  durationSeconds: number;
  isFreePreview?: boolean;
  isLocked?: boolean;
}

export interface Module {
  id: string;
  title: string;
  lessons: Lesson[];
}

interface CourseContentAccordionProps {
  modules: Module[];
  className?: string;
  defaultExpandedIds?: string[];
}

/* ---------- Icon helper ---------- */

const lessonTypeIcon: Record<string, React.ElementType> = {
  video: PlayCircle,
  article: FileText,
  quiz: HelpCircle,
  assignment: FileText,
};

/* ---------- Single module ---------- */

function ModulePanel({
  module,
  isExpanded,
  onToggle,
}: {
  module: Module;
  isExpanded: boolean;
  onToggle: () => void;
}) {
  const totalDuration = module.lessons.reduce(
    (sum, l) => sum + l.durationSeconds,
    0
  );

  return (
    <div className="border-b last:border-b-0">
      {/* Header */}
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left hover:bg-muted/50 transition-colors"
        aria-expanded={isExpanded}
      >
        <div className="flex items-center gap-2 min-w-0">
          <ChevronDown
            className={cn(
              "h-4 w-4 shrink-0 transition-transform duration-200",
              isExpanded && "rotate-180"
            )}
          />
          <span className="font-medium text-sm truncate">{module.title}</span>
        </div>

        <span className="shrink-0 text-xs text-muted-foreground">
          {module.lessons.length} lesson{module.lessons.length !== 1 && "s"}{" "}
          &middot; {formatDuration(totalDuration)}
        </span>
      </button>

      {/* Lessons */}
      {isExpanded && (
        <ul className="divide-y bg-muted/20">
          {module.lessons.map((lesson) => {
            const Icon = lessonTypeIcon[lesson.type] ?? FileText;

            return (
              <li
                key={lesson.id}
                className="flex items-center gap-3 px-4 py-2.5 pl-10 text-sm"
              >
                <Icon className="h-4 w-4 shrink-0 text-muted-foreground" />
                <span className="flex-1 min-w-0 truncate">{lesson.title}</span>

                {lesson.isFreePreview && (
                  <Badge
                    variant="secondary"
                    className="shrink-0 text-[10px] px-1.5"
                  >
                    <Eye className="mr-1 h-3 w-3" />
                    Preview
                  </Badge>
                )}

                <span className="shrink-0 text-xs text-muted-foreground">
                  {formatDuration(lesson.durationSeconds)}
                </span>

                {lesson.isLocked && (
                  <Lock className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

/* ---------- Main component ---------- */

function CourseContentAccordion({
  modules,
  className,
  defaultExpandedIds,
}: CourseContentAccordionProps) {
  const [expandedIds, setExpandedIds] = React.useState<Set<string>>(
    () => new Set(defaultExpandedIds ?? (modules[0] ? [modules[0].id] : []))
  );

  const toggle = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const totalLessons = modules.reduce((s, m) => s + m.lessons.length, 0);
  const totalDuration = modules.reduce(
    (s, m) => s + m.lessons.reduce((ls, l) => ls + l.durationSeconds, 0),
    0
  );

  const allExpanded = modules.every((m) => expandedIds.has(m.id));

  const toggleAll = () => {
    if (allExpanded) {
      setExpandedIds(new Set());
    } else {
      setExpandedIds(new Set(modules.map((m) => m.id)));
    }
  };

  return (
    <div className={cn("rounded-lg border", className)}>
      {/* Summary header */}
      <div className="flex items-center justify-between px-4 py-3 border-b bg-muted/30">
        <span className="text-sm text-muted-foreground">
          {modules.length} module{modules.length !== 1 && "s"} &middot;{" "}
          {totalLessons} lesson{totalLessons !== 1 && "s"} &middot;{" "}
          {formatDuration(totalDuration)} total
        </span>
        <button
          type="button"
          onClick={toggleAll}
          className="text-xs font-medium text-primary hover:underline"
        >
          {allExpanded ? "Collapse all" : "Expand all"}
        </button>
      </div>

      {modules.map((mod) => (
        <ModulePanel
          key={mod.id}
          module={mod}
          isExpanded={expandedIds.has(mod.id)}
          onToggle={() => toggle(mod.id)}
        />
      ))}
    </div>
  );
}

export { CourseContentAccordion };
