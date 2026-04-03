"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Upload, FileText, CheckCircle, Clock, AlertCircle } from "lucide-react";

interface AssignmentSubmissionProps {
  assignmentId: string;
  isInstructor?: boolean;
}

export function AssignmentSubmission({ assignmentId, isInstructor }: AssignmentSubmissionProps) {
  const [assignment, setAssignment] = useState<any>(null);
  const [submission, setSubmission] = useState<any>(null);
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    async function fetchAssignment() {
      try {
        const res = await fetch(`/api/assignments/${assignmentId}`);
        if (res.ok) {
          const data = await res.json();
          setAssignment(data.assignment || data);
          setSubmission(data.submission);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchAssignment();
  }, [assignmentId]);

  async function handleSubmit() {
    setSubmitting(true);
    try {
      const res = await fetch(`/api/assignments/${assignmentId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
      });
      if (res.ok) {
        const data = await res.json();
        setSubmission(data);
        setContent("");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <div className="animate-pulse h-40 bg-gray-100 rounded-lg" />;
  if (!assignment) return <p className="text-gray-500">Assignment not found</p>;

  const dueDate = assignment.dueDate ? new Date(assignment.dueDate) : null;
  const isOverdue = dueDate && dueDate < new Date();

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">{assignment.title}</CardTitle>
          {dueDate && (
            <Badge variant={isOverdue ? "destructive" : "outline"}>
              <Clock className="h-3 w-3 mr-1" />
              Due: {dueDate.toLocaleDateString()}
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="text-sm text-gray-600 whitespace-pre-wrap">{assignment.description}</div>

        <div className="text-xs text-gray-500">
          Max Score: <span className="font-medium">{assignment.maxScore}</span>
        </div>

        {submission ? (
          <div className={cn("p-4 rounded-lg border", submission.score !== null ? "border-green-200 bg-green-50" : "border-blue-200 bg-blue-50")}>
            <div className="flex items-center gap-2 mb-2">
              {submission.score !== null ? (
                <CheckCircle className="h-5 w-5 text-green-600" />
              ) : (
                <Clock className="h-5 w-5 text-blue-600" />
              )}
              <span className="font-medium text-sm">
                {submission.score !== null ? "Graded" : "Submitted - Awaiting Review"}
              </span>
            </div>
            {submission.score !== null && (
              <div className="mb-2">
                <span className="text-2xl font-bold">{submission.score}</span>
                <span className="text-gray-500">/{assignment.maxScore}</span>
              </div>
            )}
            {submission.feedback && (
              <div className="mt-2 p-3 bg-white rounded border">
                <p className="text-xs font-medium text-gray-500 mb-1">Instructor Feedback</p>
                <p className="text-sm">{submission.feedback}</p>
              </div>
            )}
            <div className="mt-2 text-xs text-gray-500">
              Submitted: {new Date(submission.submittedAt).toLocaleString()}
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <Textarea
              placeholder="Write your assignment submission here..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={6}
            />
            <div className="flex items-center gap-3">
              <Button onClick={handleSubmit} disabled={!content.trim() || submitting}>
                {submitting ? "Submitting..." : "Submit Assignment"}
              </Button>
              {isOverdue && (
                <span className="text-xs text-red-500 flex items-center gap-1">
                  <AlertCircle className="h-3 w-3" /> Past due date
                </span>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
