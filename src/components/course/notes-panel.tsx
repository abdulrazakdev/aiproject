"use client";

import * as React from "react";
import { Save, Pencil, Trash2, Clock, X, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export interface NoteItem {
  id: string;
  content: string;
  timestamp?: number | null; // seconds into the video
  createdAt: string;
}

interface NotesPanelProps {
  lessonId: string;
  currentVideoTime?: number;
  onTimestampClick?: (time: number) => void;
  className?: string;
}

export function NotesPanel({
  lessonId,
  currentVideoTime = 0,
  onTimestampClick,
  className,
}: NotesPanelProps) {
  const [notes, setNotes] = React.useState<NoteItem[]>([]);
  const [newContent, setNewContent] = React.useState("");
  const [newTimestamp, setNewTimestamp] = React.useState("");
  const [useCurrentTime, setUseCurrentTime] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [editContent, setEditContent] = React.useState("");

  // Fetch notes
  const fetchNotes = React.useCallback(async () => {
    try {
      const res = await fetch(`/api/notes?lessonId=${lessonId}`);
      if (res.ok) {
        const data = await res.json();
        setNotes(data.notes ?? data ?? []);
      }
    } catch {
      // silent
    }
  }, [lessonId]);

  React.useEffect(() => {
    fetchNotes();
  }, [fetchNotes]);

  const formatTimestamp = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  const parseTimestamp = (str: string): number | null => {
    const parts = str.split(":").map(Number);
    if (parts.length === 2 && !isNaN(parts[0]) && !isNaN(parts[1])) {
      return parts[0] * 60 + parts[1];
    }
    if (parts.length === 1 && !isNaN(parts[0])) {
      return parts[0];
    }
    return null;
  };

  const handleSave = async () => {
    if (!newContent.trim()) return;
    setLoading(true);
    const ts = useCurrentTime
      ? Math.floor(currentVideoTime)
      : newTimestamp
        ? parseTimestamp(newTimestamp)
        : null;

    try {
      const res = await fetch("/api/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lessonId,
          content: newContent.trim(),
          timestamp: ts,
        }),
      });
      if (res.ok) {
        setNewContent("");
        setNewTimestamp("");
        setUseCurrentTime(false);
        fetchNotes();
      }
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (noteId: string) => {
    if (!editContent.trim()) return;
    try {
      const res = await fetch(`/api/notes/${noteId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: editContent.trim() }),
      });
      if (res.ok) {
        setEditingId(null);
        setEditContent("");
        fetchNotes();
      }
    } catch {
      // silent
    }
  };

  const handleDelete = async (noteId: string) => {
    try {
      const res = await fetch(`/api/notes/${noteId}`, { method: "DELETE" });
      if (res.ok) {
        setNotes((prev) => prev.filter((n) => n.id !== noteId));
      }
    } catch {
      // silent
    }
  };

  const sortedNotes = [...notes].sort((a, b) => {
    if (a.timestamp != null && b.timestamp != null) return a.timestamp - b.timestamp;
    if (a.timestamp != null) return -1;
    if (b.timestamp != null) return 1;
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  return (
    <div className={cn("flex flex-col gap-4", className)}>
      {/* Add new note */}
      <div className="rounded-lg border bg-card p-4">
        <h4 className="mb-2 text-sm font-semibold">Add a Note</h4>
        <Textarea
          placeholder="Write your note here..."
          value={newContent}
          onChange={(e) => setNewContent(e.target.value)}
          className="min-h-[80px] resize-none"
        />
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <label className="flex items-center gap-1.5 text-xs text-muted-foreground cursor-pointer">
              <input
                type="checkbox"
                checked={useCurrentTime}
                onChange={(e) => setUseCurrentTime(e.target.checked)}
                className="rounded"
              />
              Use current time ({formatTimestamp(currentVideoTime)})
            </label>
          </div>
          {!useCurrentTime && (
            <Input
              placeholder="Timestamp (m:ss)"
              value={newTimestamp}
              onChange={(e) => setNewTimestamp(e.target.value)}
              className="h-8 w-28 text-xs"
            />
          )}
          <Button
            size="sm"
            onClick={handleSave}
            disabled={!newContent.trim() || loading}
            className="ml-auto"
          >
            <Save className="h-4 w-4" />
            Save Note
          </Button>
        </div>
      </div>

      {/* Notes list */}
      {sortedNotes.length === 0 ? (
        <div className="py-8 text-center text-sm text-muted-foreground">
          No notes yet. Add your first note above.
        </div>
      ) : (
        <div className="space-y-2">
          {sortedNotes.map((note) => (
            <div
              key={note.id}
              className="group rounded-lg border bg-card p-3 transition-colors hover:bg-muted/30"
            >
              {editingId === note.id ? (
                <div className="space-y-2">
                  <Textarea
                    value={editContent}
                    onChange={(e) => setEditContent(e.target.value)}
                    className="min-h-[60px] resize-none text-sm"
                    autoFocus
                  />
                  <div className="flex gap-2">
                    <Button size="sm" variant="ghost" onClick={() => setEditingId(null)}>
                      <X className="h-3 w-3" />
                      Cancel
                    </Button>
                    <Button size="sm" onClick={() => handleUpdate(note.id)}>
                      <Check className="h-3 w-3" />
                      Save
                    </Button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      {note.timestamp != null && (
                        <button
                          onClick={() => onTimestampClick?.(note.timestamp!)}
                          className="mb-1 inline-flex items-center gap-1 rounded bg-blue-100 px-1.5 py-0.5 text-xs font-medium text-blue-700 hover:bg-blue-200 dark:bg-blue-950 dark:text-blue-400"
                        >
                          <Clock className="h-3 w-3" />
                          {formatTimestamp(note.timestamp)}
                        </button>
                      )}
                      <p className="text-sm whitespace-pre-wrap">{note.content}</p>
                    </div>
                    <div className="flex shrink-0 gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => {
                          setEditingId(note.id);
                          setEditContent(note.content);
                        }}
                        className="rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(note.id)}
                        className="rounded p-1 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {new Date(note.createdAt).toLocaleDateString()}
                  </p>
                </>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
