"use client";

import { useState, useMemo } from "react";
import {
  Search,
  ChevronDown,
  ChevronRight,
  Edit2,
  Trash2,
  BookOpen,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface Note {
  id: string;
  content: string;
  lessonName: string;
  courseName: string;
  date: string;
  timestamp?: string;
}

const notesData: Note[] = [
  {
    id: "1",
    content:
      "REST APIs use HTTP methods (GET, POST, PUT, DELETE) to perform CRUD operations. Status codes are essential for communicating results to the client.",
    lessonName: "Building REST APIs",
    courseName: "Complete Web Development Bootcamp",
    date: "March 28, 2026",
    timestamp: "14:32",
  },
  {
    id: "2",
    content:
      "Express middleware functions have access to req, res, and next. They execute in order and can modify the request/response cycle.",
    lessonName: "Express Middleware",
    courseName: "Complete Web Development Bootcamp",
    date: "March 25, 2026",
    timestamp: "10:15",
  },
  {
    id: "3",
    content:
      "Backpropagation calculates gradients layer by layer from output to input. The chain rule is fundamental to understanding how weights are updated.",
    lessonName: "Neural Networks Basics",
    courseName: "Machine Learning A-Z",
    date: "March 27, 2026",
    timestamp: "16:45",
  },
  {
    id: "4",
    content:
      "Gradient descent variants: Batch (uses all data), Stochastic (one sample), Mini-batch (subset). Mini-batch is most commonly used in practice.",
    lessonName: "Optimization Algorithms",
    courseName: "Machine Learning A-Z",
    date: "March 22, 2026",
  },
  {
    id: "5",
    content:
      "Figma auto-layout is essential for responsive designs. Use constraints and resizing to control how elements behave when the frame changes size.",
    lessonName: "Prototyping in Figma",
    courseName: "UI/UX Design Masterclass",
    date: "March 20, 2026",
    timestamp: "09:20",
  },
  {
    id: "6",
    content:
      "User personas should include demographics, goals, frustrations, and preferred channels. They help keep the design user-centered throughout the process.",
    lessonName: "User Research Methods",
    courseName: "UI/UX Design Masterclass",
    date: "March 18, 2026",
  },
  {
    id: "7",
    content:
      "Compound components share implicit state through React context. This pattern gives consumers flexibility in composition while keeping internal logic encapsulated.",
    lessonName: "Compound Components",
    courseName: "Advanced React Patterns",
    date: "March 26, 2026",
    timestamp: "11:00",
  },
];

function NoteCard({
  note,
  onEdit,
  onDelete,
}: {
  note: Note;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
}) {
  return (
    <Card className="group">
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-3">
          <p className="text-sm leading-relaxed">{note.content}</p>
          <div className="flex shrink-0 gap-1 opacity-0 transition-opacity group-hover:opacity-100">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={() => onEdit(note.id)}
            >
              <Edit2 className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-destructive hover:text-destructive"
              onClick={() => onDelete(note.id)}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <Badge variant="secondary" className="text-xs">
            {note.lessonName}
          </Badge>
          <span className="text-xs text-muted-foreground">{note.date}</span>
          {note.timestamp && (
            <span className="text-xs text-muted-foreground">
              at {note.timestamp}
            </span>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-dashed py-20">
      <div className="rounded-full bg-muted p-4">
        <BookOpen className="h-12 w-12 text-muted-foreground/50" />
      </div>
      <h3 className="mt-4 text-lg font-semibold">No Notes Yet</h3>
      <p className="mt-2 max-w-sm text-center text-muted-foreground">
        Start taking notes while watching course lessons. Your notes will be
        organized by course automatically.
      </p>
      <Button className="mt-6">Browse Courses</Button>
    </div>
  );
}

export default function NotesPage() {
  const [search, setSearch] = useState("");
  const [expandedCourses, setExpandedCourses] = useState<Set<string>>(
    new Set(["all"])
  );

  const groupedNotes = useMemo(() => {
    const q = search.toLowerCase().trim();
    const filtered = q
      ? notesData.filter(
          (n) =>
            n.content.toLowerCase().includes(q) ||
            n.lessonName.toLowerCase().includes(q) ||
            n.courseName.toLowerCase().includes(q)
        )
      : notesData;

    const groups: Record<string, Note[]> = {};
    for (const note of filtered) {
      if (!groups[note.courseName]) {
        groups[note.courseName] = [];
      }
      groups[note.courseName].push(note);
    }
    return groups;
  }, [search]);

  const courseNames = Object.keys(groupedNotes);

  // Initialize all courses as expanded
  useState(() => {
    setExpandedCourses(new Set(courseNames));
  });

  const toggleCourse = (courseName: string) => {
    setExpandedCourses((prev) => {
      const next = new Set(prev);
      if (next.has(courseName)) {
        next.delete(courseName);
      } else {
        next.add(courseName);
      }
      return next;
    });
  };

  const handleEdit = (id: string) => {
    // Placeholder for edit functionality
    console.log("Edit note:", id);
  };

  const handleDelete = (id: string) => {
    // Placeholder for delete functionality
    console.log("Delete note:", id);
  };

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-bold">My Notes</h1>
        <p className="mt-1 text-muted-foreground">
          Review and manage your course notes
        </p>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search notes..."
          className="pl-10"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {courseNames.length === 0 ? (
        <EmptyState />
      ) : (
        <div className="space-y-4">
          {courseNames.map((courseName) => {
            const isExpanded = expandedCourses.has(courseName);
            const notes = groupedNotes[courseName];

            return (
              <div key={courseName} className="rounded-lg border">
                <button
                  onClick={() => toggleCourse(courseName)}
                  className="flex w-full items-center justify-between p-4 text-left hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    {isExpanded ? (
                      <ChevronDown className="h-5 w-5 text-muted-foreground" />
                    ) : (
                      <ChevronRight className="h-5 w-5 text-muted-foreground" />
                    )}
                    <h2 className="font-semibold">{courseName}</h2>
                    <Badge variant="secondary" className="text-xs">
                      {notes.length} {notes.length === 1 ? "note" : "notes"}
                    </Badge>
                  </div>
                </button>
                {isExpanded && (
                  <div className="space-y-3 px-4 pb-4">
                    {notes.map((note) => (
                      <NoteCard
                        key={note.id}
                        note={note}
                        onEdit={handleEdit}
                        onDelete={handleDelete}
                      />
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
