import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { z } from "zod";

const updateCourseStatusSchema = z.object({
  courseId: z.string(),
  status: z.enum(["DRAFT", "PENDING_REVIEW", "PUBLISHED", "ARCHIVED"]),
  rejectionReason: z.string().max(1000).optional(),
});

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");
    const status = searchParams.get("status");
    const search = searchParams.get("search") || "";
    const skip = (page - 1) * limit;

    const where: Record<string, unknown> = {};

    if (status) {
      where.status = status;
    }

    if (search) {
      where.OR = [
        { title: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } },
      ];
    }

    const [courses, total] = await Promise.all([
      db.course.findMany({
        where,
        include: {
          instructor: {
            select: { id: true, name: true, email: true, image: true },
          },
          category: true,
          _count: {
            select: { enrollments: true, reviews: true, modules: true },
          },
        },
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      }),
      db.course.count({ where }),
    ]);

    return NextResponse.json({
      courses,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching courses:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 });
    }

    const body = await req.json();
    const validation = updateCourseStatusSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: "Validation failed", details: validation.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { courseId, status, rejectionReason } = validation.data;

    const course = await db.course.findUnique({
      where: { id: courseId },
    });

    if (!course) {
      return NextResponse.json({ error: "Course not found" }, { status: 404 });
    }

    const updated = await db.course.update({
      where: { id: courseId },
      data: { status },
      include: {
        instructor: {
          select: { id: true, name: true },
        },
      },
    });

    // Notify the instructor about the status change
    let notificationMessage = "";
    if (status === "PUBLISHED") {
      notificationMessage = `Your course "${course.title}" has been approved and published.`;
    } else if (status === "ARCHIVED" || status === "DRAFT") {
      notificationMessage = `Your course "${course.title}" has been ${status === "ARCHIVED" ? "archived" : "rejected"}.${rejectionReason ? ` Reason: ${rejectionReason}` : ""}`;
    }

    if (notificationMessage) {
      await db.notification.create({
        data: {
          userId: course.instructorId,
          type: "COURSE_UPDATE",
          title: "Course status updated",
          message: notificationMessage,
        },
      });
    }

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Error updating course status:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
