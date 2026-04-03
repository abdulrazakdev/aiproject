"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Bookmark } from "lucide-react";
import { cn } from "@/lib/utils";

interface BookmarkButtonProps {
  lessonId: string;
  initialBookmarked?: boolean;
  className?: string;
}

export function BookmarkButton({ lessonId, initialBookmarked = false, className }: BookmarkButtonProps) {
  const [bookmarked, setBookmarked] = useState(initialBookmarked);
  const [loading, setLoading] = useState(false);

  async function toggle() {
    setLoading(true);
    try {
      const res = await fetch("/api/bookmarks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lessonId }),
      });
      if (res.ok) {
        const data = await res.json();
        setBookmarked(data.bookmarked);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Button variant="ghost" size="sm" onClick={toggle} disabled={loading} className={cn("gap-1", className)}>
      <Bookmark className={cn("h-4 w-4", bookmarked && "fill-current text-blue-600")} />
      {bookmarked ? "Bookmarked" : "Bookmark"}
    </Button>
  );
}
