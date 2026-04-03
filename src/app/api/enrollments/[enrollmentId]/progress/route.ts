import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ enrollmentId: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { enrollmentId } = await params;

    const enrollment = await db.enrollment.findUnique({
      where: { id: enrollmentId },
      include: {
        course: {
          include: {
            modules: {
              include: {
                lessons: {
                  select: { id: true },
                },
              },
            },
          },
        },
      },
    });

    if (!enrollment) {
      return NextResponse.json({ error: "Enrollment not found" }, { status: 404 });
    }

    if (enrollment.userId !== session.user.id && session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const allLessonIds = enrollment.course.modules.flatMap((m) =>
      m.lessons.map((l) => l.id)
    );

    const completedLessons = await db.lessonProgress.findMany({
      where: {
        userId: enrollment.userId,
        lessonId: { in: allLessonIds },
        completed: true,
      },
    });

    const totalLessons = allLessonIds.length;
    const completedCount = completedLessons.length;
    const progressPercentage =
      totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

    const lessonProgressRecords = await db.lessonProgress.findMany({
      where: { userId: enrollment.userId, lessonId: { in: allLessonIds } },
    });

    return NextResponse.json({
      enrollmentId,
      courseId: enrollment.courseId,
      totalLessons,
      completedLessons: completedCount,
      progressPercentage,
      lessonProgress: lessonProgressRecords,
    });
  } catch (error) {
    console.error("Error fetching progress:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ enrollmentId: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { enrollmentId } = await params;

    const enrollment = await db.enrollment.findUnique({
      where: { id: enrollmentId },
    });

    if (!enrollment) {
      return NextResponse.json({ error: "Enrollment not found" }, { status: 404 });
    }

    if (enrollment.userId !== session.user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { lessonId, completed, watchTime, lastPosition } = await req.json();

    if (!lessonId) {
      return NextResponse.json({ error: "lessonId is required" }, { status: 400 });
    }

    const lessonProgress = await db.lessonProgress.upsert({
      where: {
        userId_lessonId: {
          userId: session.user.id,
          lessonId,
        },
      },
      update: {
        completed: completed ?? undefined,
        watchTime: watchTime ?? undefined,
        lastPosition: lastPosition ?? undefined,
        ...(completed ? { completedAt: new Date() } : {}),
      },
      create: {
        userId: session.user.id,
        lessonId,
        completed: completed ?? false,
        watchTime: watchTime ?? 0,
        lastPosition: lastPosition ?? 0,
        ...(completed ? { completedAt: new Date() } : {}),
      },
    });

    // Recalculate overall progress
    const course = await db.course.findUnique({
      where: { id: enrollment.courseId },
      include: {
        modules: {
          include: {
            lessons: { select: { id: true } },
          },
        },
      },
    });

    const allLessonIds = course!.modules.flatMap((m) =>
      m.lessons.map((l) => l.id)
    );

    const completedCount = await db.lessonProgress.count({
      where: {
        userId: session.user.id,
        lessonId: { in: allLessonIds },
        completed: true,
      },
    });

    const totalLessons = allLessonIds.length;
    const progressPercentage =
      totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

    await db.enrollment.update({
      where: { id: enrollmentId },
      data: { progress: progressPercentage },
    });

    return NextResponse.json({
      lessonProgress,
      overallProgress: progressPercentage,
    });
  } catch (error) {
    console.error("Error updating progress:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
