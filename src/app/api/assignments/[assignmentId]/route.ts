import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { z } from "zod";

const submitAssignmentSchema = z.object({
  content: z.string().min(1, "Submission content is required"),
  attachments: z.array(z.string().url()).optional(),
});

const gradeAssignmentSchema = z.object({
  submissionId: z.string(),
  grade: z.number().min(0).max(100),
  feedback: z.string().max(5000).optional(),
});

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ assignmentId: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { assignmentId } = await params;

    const assignment = await db.assignment.findUnique({
      where: { id: assignmentId },
      include: {
        lesson: {
          include: {
            module: {
              include: {
                course: {
                  select: { id: true, title: true, instructorId: true },
                },
              },
            },
          },
        },
        submissions: {
          where: { userId: session.user.id },
          orderBy: { submittedAt: "desc" },
        },
      },
    });

    if (!assignment) {
      return NextResponse.json({ error: "Assignment not found" }, { status: 404 });
    }

    // If instructor or admin, include all submissions
    const isOwner = assignment.lesson.module.course.instructorId === session.user.id;
    const isAdmin = session.user.role === "ADMIN";

    if (isOwner || isAdmin) {
      const fullAssignment = await db.assignment.findUnique({
        where: { id: assignmentId },
        include: {
          lesson: true,
          submissions: {
            include: {
              user: {
                select: { id: true, name: true, image: true, email: true },
              },
            },
            orderBy: { submittedAt: "desc" },
          },
        },
      });
      return NextResponse.json(fullAssignment);
    }

    return NextResponse.json(assignment);
  } catch (error) {
    console.error("Error fetching assignment:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ assignmentId: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { assignmentId } = await params;

    const assignment = await db.assignment.findUnique({
      where: { id: assignmentId },
      include: {
        lesson: {
          include: {
            module: {
              include: {
                course: { select: { id: true } },
              },
            },
          },
        },
      },
    });

    if (!assignment) {
      return NextResponse.json({ error: "Assignment not found" }, { status: 404 });
    }

    // Check if student is enrolled
    const enrollment = await db.enrollment.findFirst({
      where: {
        userId: session.user.id,
        courseId: assignment.lesson.module.course.id,
      },
    });

    if (!enrollment) {
      return NextResponse.json(
        { error: "You must be enrolled in this course" },
        { status: 403 }
      );
    }

    // Check due date
    if (assignment.dueDate && new Date() > assignment.dueDate) {
      return NextResponse.json(
        { error: "Assignment submission deadline has passed" },
        { status: 400 }
      );
    }

    const body = await req.json();
    const validation = submitAssignmentSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: "Validation failed", details: validation.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const submission = await db.assignmentSubmission.create({
      data: {
        assignmentId,
        userId: session.user.id,
        content: validation.data.content,
      },
    });

    return NextResponse.json(submission, { status: 201 });
  } catch (error) {
    console.error("Error submitting assignment:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ assignmentId: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (session.user.role !== "INSTRUCTOR" && session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Only instructors can grade assignments" }, { status: 403 });
    }

    const { assignmentId } = await params;

    const assignment = await db.assignment.findUnique({
      where: { id: assignmentId },
      include: {
        lesson: {
          include: {
            module: {
              include: {
                course: { select: { instructorId: true } },
              },
            },
          },
        },
      },
    });

    if (!assignment) {
      return NextResponse.json({ error: "Assignment not found" }, { status: 404 });
    }

    if (
      assignment.lesson.module.course.instructorId !== session.user.id &&
      session.user.role !== "ADMIN"
    ) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json();
    const validation = gradeAssignmentSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: "Validation failed", details: validation.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { submissionId, grade, feedback } = validation.data;

    const submission = await db.assignmentSubmission.update({
      where: { id: submissionId },
      data: {
        score: grade,
        feedback,
        gradedAt: new Date(),
      },
      include: {
        user: {
          select: { id: true, name: true },
        },
      },
    });

    // Notify the student
    await db.notification.create({
      data: {
        userId: submission.user.id,
        type: "QUIZ_GRADED",
        title: "Assignment graded",
        message: `Your assignment has been graded: ${grade}/100`,
      },
    });

    return NextResponse.json(submission);
  } catch (error) {
    console.error("Error grading assignment:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
