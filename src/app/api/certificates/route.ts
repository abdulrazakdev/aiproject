import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { z } from "zod";

const generateCertificateSchema = z.object({
  courseId: z.string(),
});

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const certificates = await db.certificate.findMany({
      where: { userId: session.user.id },
      orderBy: { issueDate: "desc" },
    });

    return NextResponse.json({ certificates });
  } catch (error) {
    console.error("Error fetching certificates:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const validation = generateCertificateSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: "Validation failed", details: validation.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { courseId } = validation.data;

    const enrollment = await db.enrollment.findFirst({
      where: { userId: session.user.id, courseId },
    });

    if (!enrollment) {
      return NextResponse.json({ error: "You are not enrolled in this course" }, { status: 403 });
    }

    const course = await db.course.findUnique({
      where: { id: courseId },
      include: {
        modules: {
          include: { lessons: { select: { id: true } } },
        },
      },
    });

    if (!course) {
      return NextResponse.json({ error: "Course not found" }, { status: 404 });
    }

    const allLessonIds = course.modules.flatMap((m) => m.lessons.map((l) => l.id));

    if (allLessonIds.length === 0) {
      return NextResponse.json({ error: "Course has no lessons" }, { status: 400 });
    }

    const completedCount = await db.lessonProgress.count({
      where: {
        userId: session.user.id,
        lessonId: { in: allLessonIds },
        completed: true,
      },
    });

    const progressPercentage = Math.round((completedCount / allLessonIds.length) * 100);

    if (progressPercentage < 100) {
      return NextResponse.json({
        error: "Course not completed",
        progress: progressPercentage,
        message: `You have completed ${progressPercentage}% of the course. 100% completion is required.`,
      }, { status: 400 });
    }

    // Check if already exists
    const existing = await db.certificate.findFirst({
      where: { userId: session.user.id, courseTitle: course.title },
    });

    if (existing) {
      return NextResponse.json(existing);
    }

    const user = await db.user.findUnique({ where: { id: session.user.id } });

    const certificate = await db.certificate.create({
      data: {
        userId: session.user.id,
        courseTitle: course.title,
        courseName: course.slug,
        userName: user?.name || "Student",
      },
    });

    return NextResponse.json(certificate, { status: 201 });
  } catch (error) {
    console.error("Error generating certificate:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
