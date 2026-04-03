"use client";

import { useState, useEffect, useCallback } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  Plus,
  Edit,
  Trash2,
  ChevronDown,
  ChevronUp,
  ArrowLeft,
  PlayCircle,
  FileText,
  GripVertical,
  X,
  Check,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Modal,
  ModalHeader,
  ModalTitle,
  ModalFooter,
} from "@/components/ui/modal";
import { cn } from "@/lib/utils";

interface Lesson {
  id: string;
  title: string;
  description: string;
  content: string;
  videoUrl: string;
  duration: number;
  isFree: boolean;
  position: number;
  type: "video" | "text";
}

interface Module {
  id: string;
  title: string;
  description: string;
  position: number;
  lessons: Lesson[];
}

const mockModules: Module[] = [
  {
    id: "m1",
    title: "Getting Started",
    description: "Introduction to the course and setup",
    position: 1,
    lessons: [
      {
        id: "l1",
        title: "Welcome to the Course",
        description: "Overview of what you will learn",
        content: "",
        videoUrl: "https://example.com/video1",
        duration: 300,
        isFree: true,
        position: 1,
        type: "video",
      },
      {
        id: "l2",
        title: "Setting Up Your Environment",
        description: "Install required tools",
        content: "Step by step setup guide...",
        videoUrl: "",
        duration: 600,
        isFree: false,
        position: 2,
        type: "text",
      },
    ],
  },
  {
    id: "m2",
    title: "Core Concepts",
    description: "Understanding the fundamental concepts",
    position: 2,
    lessons: [
      {
        id: "l3",
        title: "Understanding Components",
        description: "Learn about component architecture",
        content: "",
        videoUrl: "https://example.com/video3",
        duration: 900,
        isFree: false,
        position: 1,
        type: "video",
      },
    ],
  },
];

function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

interface LessonFormData {
  title: string;
  description: string;
  content: string;
  videoUrl: string;
  duration: string;
  isFree: boolean;
}

const emptyLesson: LessonFormData = {
  title: "",
  description: "",
  content: "",
  videoUrl: "",
  duration: "",
  isFree: false,
};

export default function ModulesPage() {
  const params = useParams();
  const courseId = params.courseId as string;

  const [modules, setModules] = useState<Module[]>(mockModules);
  const [loading, setLoading] = useState(false);
  const [expandedModules, setExpandedModules] = useState<Set<string>>(
    new Set(mockModules.map((m) => m.id))
  );

  // Module inline form state
  const [editingModuleId, setEditingModuleId] = useState<string | null>(null);
  const [addingModule, setAddingModule] = useState(false);
  const [moduleFormTitle, setModuleFormTitle] = useState("");
  const [moduleFormDesc, setModuleFormDesc] = useState("");

  // Lesson modal state
  const [lessonModalOpen, setLessonModalOpen] = useState(false);
  const [lessonModuleId, setLessonModuleId] = useState<string | null>(null);
  const [editingLessonId, setEditingLessonId] = useState<string | null>(null);
  const [lessonForm, setLessonForm] = useState<LessonFormData>(emptyLesson);
  const [savingLesson, setSavingLesson] = useState(false);

  const toggleModule = (id: string) => {
    setExpandedModules((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  // --- Module CRUD ---

  const startAddModule = () => {
    setAddingModule(true);
    setModuleFormTitle("");
    setModuleFormDesc("");
  };

  const cancelModuleForm = () => {
    setAddingModule(false);
    setEditingModuleId(null);
    setModuleFormTitle("");
    setModuleFormDesc("");
  };

  const saveNewModule = async () => {
    if (!moduleFormTitle.trim()) return;
    try {
      const res = await fetch(
        `/api/courses/${courseId}/modules`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: moduleFormTitle,
            description: moduleFormDesc,
            position: modules.length + 1,
          }),
        }
      );
      if (res.ok) {
        const newModule = await res.json();
        setModules((prev) => [
          ...prev,
          { ...newModule, lessons: newModule.lessons || [] },
        ]);
      } else {
        // Fallback: add locally
        const newModule: Module = {
          id: `m${Date.now()}`,
          title: moduleFormTitle,
          description: moduleFormDesc,
          position: modules.length + 1,
          lessons: [],
        };
        setModules((prev) => [...prev, newModule]);
        setExpandedModules((prev) => new Set(prev).add(newModule.id));
      }
    } catch {
      const newModule: Module = {
        id: `m${Date.now()}`,
        title: moduleFormTitle,
        description: moduleFormDesc,
        position: modules.length + 1,
        lessons: [],
      };
      setModules((prev) => [...prev, newModule]);
      setExpandedModules((prev) => new Set(prev).add(newModule.id));
    }
    cancelModuleForm();
  };

  const startEditModule = (mod: Module) => {
    setEditingModuleId(mod.id);
    setModuleFormTitle(mod.title);
    setModuleFormDesc(mod.description);
  };

  const saveEditModule = async () => {
    if (!editingModuleId || !moduleFormTitle.trim()) return;
    try {
      await fetch(
        `/api/courses/${courseId}/modules/${editingModuleId}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: moduleFormTitle,
            description: moduleFormDesc,
          }),
        }
      );
    } catch {
      // continue with local update
    }
    setModules((prev) =>
      prev.map((m) =>
        m.id === editingModuleId
          ? { ...m, title: moduleFormTitle, description: moduleFormDesc }
          : m
      )
    );
    cancelModuleForm();
  };

  const deleteModule = async (moduleId: string) => {
    if (!confirm("Delete this module and all its lessons?")) return;
    try {
      await fetch(
        `/api/courses/${courseId}/modules/${moduleId}`,
        { method: "DELETE" }
      );
    } catch {
      // continue with local update
    }
    setModules((prev) => prev.filter((m) => m.id !== moduleId));
  };

  // --- Lesson CRUD ---

  const openAddLesson = (moduleId: string) => {
    setLessonModuleId(moduleId);
    setEditingLessonId(null);
    setLessonForm(emptyLesson);
    setLessonModalOpen(true);
  };

  const openEditLesson = (moduleId: string, lesson: Lesson) => {
    setLessonModuleId(moduleId);
    setEditingLessonId(lesson.id);
    setLessonForm({
      title: lesson.title,
      description: lesson.description,
      content: lesson.content,
      videoUrl: lesson.videoUrl,
      duration: lesson.duration.toString(),
      isFree: lesson.isFree,
    });
    setLessonModalOpen(true);
  };

  const closeLessonModal = () => {
    setLessonModalOpen(false);
    setLessonModuleId(null);
    setEditingLessonId(null);
    setLessonForm(emptyLesson);
  };

  const saveLesson = async () => {
    if (!lessonModuleId || !lessonForm.title.trim()) return;
    setSavingLesson(true);

    const mod = modules.find((m) => m.id === lessonModuleId);
    const lessonData = {
      title: lessonForm.title,
      description: lessonForm.description,
      content: lessonForm.content,
      videoUrl: lessonForm.videoUrl,
      duration: parseInt(lessonForm.duration) || 0,
      isFree: lessonForm.isFree,
      type: lessonForm.videoUrl ? "video" : "text",
    };

    if (editingLessonId) {
      // Update existing lesson
      try {
        await fetch(
          `/api/courses/${courseId}/modules/${lessonModuleId}/lessons/${editingLessonId}`,
          {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(lessonData),
          }
        );
      } catch {
        // continue with local update
      }
      setModules((prev) =>
        prev.map((m) =>
          m.id === lessonModuleId
            ? {
                ...m,
                lessons: m.lessons.map((l) =>
                  l.id === editingLessonId
                    ? { ...l, ...lessonData, type: lessonData.type as "video" | "text" }
                    : l
                ),
              }
            : m
        )
      );
    } else {
      // Create new lesson
      const newLesson: Lesson = {
        id: `l${Date.now()}`,
        ...lessonData,
        type: lessonData.type as "video" | "text",
        position: (mod?.lessons.length || 0) + 1,
      };
      try {
        const res = await fetch(
          `/api/courses/${courseId}/modules/${lessonModuleId}/lessons`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ ...lessonData, position: newLesson.position }),
          }
        );
        if (res.ok) {
          const created = await res.json();
          newLesson.id = created.id || newLesson.id;
        }
      } catch {
        // continue with local
      }
      setModules((prev) =>
        prev.map((m) =>
          m.id === lessonModuleId
            ? { ...m, lessons: [...m.lessons, newLesson] }
            : m
        )
      );
    }

    setSavingLesson(false);
    closeLessonModal();
  };

  const deleteLesson = async (moduleId: string, lessonId: string) => {
    if (!confirm("Delete this lesson?")) return;
    try {
      await fetch(
        `/api/courses/${courseId}/modules/${moduleId}/lessons/${lessonId}`,
        { method: "DELETE" }
      );
    } catch {
      // continue with local update
    }
    setModules((prev) =>
      prev.map((m) =>
        m.id === moduleId
          ? { ...m, lessons: m.lessons.filter((l) => l.id !== lessonId) }
          : m
      )
    );
  };

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Link href={`/instructor/courses/${courseId}/edit`}>
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              Modules & Lessons
            </h1>
            <p className="text-muted-foreground">
              Organize your course content into modules and lessons.
            </p>
          </div>
        </div>
        <Button onClick={startAddModule}>
          <Plus className="h-4 w-4" />
          Add Module
        </Button>
      </div>

      {/* Module List */}
      <div className="space-y-4">
        {modules.map((mod) => {
          const isExpanded = expandedModules.has(mod.id);
          const isEditing = editingModuleId === mod.id;

          return (
            <Card key={mod.id}>
              {isEditing ? (
                <CardContent className="pt-6">
                  <div className="space-y-3">
                    <Input
                      value={moduleFormTitle}
                      onChange={(e) => setModuleFormTitle(e.target.value)}
                      placeholder="Module title"
                      autoFocus
                    />
                    <Input
                      value={moduleFormDesc}
                      onChange={(e) => setModuleFormDesc(e.target.value)}
                      placeholder="Module description (optional)"
                    />
                    <div className="flex items-center gap-2">
                      <Button size="sm" onClick={saveEditModule}>
                        <Check className="h-4 w-4" />
                        Save
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={cancelModuleForm}
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                </CardContent>
              ) : (
                <>
                  <CardHeader className="flex flex-row items-center justify-between py-4">
                    <div className="flex items-center gap-3">
                      <GripVertical className="h-5 w-5 text-muted-foreground/50 cursor-grab" />
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-xs font-medium text-primary-foreground">
                            {mod.position}
                          </span>
                          <CardTitle className="text-base">
                            {mod.title}
                          </CardTitle>
                        </div>
                        <p className="mt-0.5 text-sm text-muted-foreground">
                          {mod.lessons.length}{" "}
                          {mod.lessons.length === 1 ? "lesson" : "lessons"}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => startEditModule(mod)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => deleteModule(mod.id)}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => toggleModule(mod.id)}
                      >
                        {isExpanded ? (
                          <ChevronUp className="h-4 w-4" />
                        ) : (
                          <ChevronDown className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                  </CardHeader>

                  {isExpanded && (
                    <CardContent className="border-t pt-4">
                      {mod.lessons.length === 0 ? (
                        <p className="py-4 text-center text-sm text-muted-foreground">
                          No lessons yet. Add your first lesson.
                        </p>
                      ) : (
                        <div className="space-y-2">
                          {mod.lessons.map((lesson) => (
                            <div
                              key={lesson.id}
                              className="flex items-center justify-between rounded-md border p-3"
                            >
                              <div className="flex items-center gap-3">
                                <GripVertical className="h-4 w-4 text-muted-foreground/50 cursor-grab" />
                                <span className="text-sm font-medium text-muted-foreground">
                                  {lesson.position}.
                                </span>
                                {lesson.type === "video" ? (
                                  <PlayCircle className="h-4 w-4 text-blue-500" />
                                ) : (
                                  <FileText className="h-4 w-4 text-green-500" />
                                )}
                                <span className="text-sm font-medium">
                                  {lesson.title}
                                </span>
                                {lesson.isFree && (
                                  <Badge className="bg-green-100 text-green-800 border-green-200">
                                    Free
                                  </Badge>
                                )}
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="text-xs text-muted-foreground">
                                  {formatDuration(lesson.duration)}
                                </span>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-8 w-8"
                                  onClick={() =>
                                    openEditLesson(mod.id, lesson)
                                  }
                                >
                                  <Edit className="h-3.5 w-3.5" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-8 w-8"
                                  onClick={() =>
                                    deleteLesson(mod.id, lesson.id)
                                  }
                                >
                                  <Trash2 className="h-3.5 w-3.5 text-destructive" />
                                </Button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                      <Button
                        variant="outline"
                        size="sm"
                        className="mt-3"
                        onClick={() => openAddLesson(mod.id)}
                      >
                        <Plus className="h-4 w-4" />
                        Add Lesson
                      </Button>
                    </CardContent>
                  )}
                </>
              )}
            </Card>
          );
        })}

        {/* Add Module Inline Form */}
        {addingModule && (
          <Card>
            <CardContent className="pt-6">
              <div className="space-y-3">
                <Input
                  value={moduleFormTitle}
                  onChange={(e) => setModuleFormTitle(e.target.value)}
                  placeholder="Module title"
                  autoFocus
                />
                <Input
                  value={moduleFormDesc}
                  onChange={(e) => setModuleFormDesc(e.target.value)}
                  placeholder="Module description (optional)"
                />
                <div className="flex items-center gap-2">
                  <Button size="sm" onClick={saveNewModule}>
                    <Check className="h-4 w-4" />
                    Add Module
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={cancelModuleForm}
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {modules.length === 0 && !addingModule && (
          <div className="flex flex-col items-center justify-center rounded-lg border border-dashed py-16 text-center">
            <GripVertical className="h-12 w-12 text-muted-foreground/30" />
            <h3 className="mt-4 text-lg font-semibold">No modules yet</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Start organizing your course by adding the first module.
            </p>
            <Button className="mt-4" onClick={startAddModule}>
              <Plus className="h-4 w-4" />
              Add Module
            </Button>
          </div>
        )}
      </div>

      {/* Add/Edit Lesson Modal */}
      <Modal open={lessonModalOpen} onClose={closeLessonModal}>
        <ModalHeader>
          <ModalTitle>
            {editingLessonId ? "Edit Lesson" : "Add Lesson"}
          </ModalTitle>
        </ModalHeader>
        <div className="mt-4 space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Title</label>
            <Input
              value={lessonForm.title}
              onChange={(e) =>
                setLessonForm((f) => ({ ...f, title: e.target.value }))
              }
              placeholder="Lesson title"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Description</label>
            <Textarea
              value={lessonForm.description}
              onChange={(e) =>
                setLessonForm((f) => ({ ...f, description: e.target.value }))
              }
              placeholder="Brief description of this lesson"
              rows={2}
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Content</label>
            <Textarea
              value={lessonForm.content}
              onChange={(e) =>
                setLessonForm((f) => ({ ...f, content: e.target.value }))
              }
              placeholder="Lesson content (text/markdown)"
              rows={4}
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Video URL</label>
            <Input
              value={lessonForm.videoUrl}
              onChange={(e) =>
                setLessonForm((f) => ({ ...f, videoUrl: e.target.value }))
              }
              placeholder="https://youtube.com/watch?v=..."
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <label className="text-sm font-medium">Duration (seconds)</label>
              <Input
                type="number"
                min="0"
                value={lessonForm.duration}
                onChange={(e) =>
                  setLessonForm((f) => ({ ...f, duration: e.target.value }))
                }
                placeholder="300"
              />
            </div>
            <div className="flex items-end pb-2">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  className="h-4 w-4 rounded border-gray-300"
                  checked={lessonForm.isFree}
                  onChange={(e) =>
                    setLessonForm((f) => ({ ...f, isFree: e.target.checked }))
                  }
                />
                <span className="text-sm font-medium">Free preview</span>
              </label>
            </div>
          </div>
        </div>

        <ModalFooter>
          <Button variant="outline" onClick={closeLessonModal}>
            Cancel
          </Button>
          <Button onClick={saveLesson} disabled={savingLesson}>
            {savingLesson
              ? "Saving..."
              : editingLessonId
              ? "Update Lesson"
              : "Add Lesson"}
          </Button>
        </ModalFooter>
      </Modal>
    </div>
  );
}
