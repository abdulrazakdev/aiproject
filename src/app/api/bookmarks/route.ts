import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");
    const skip = (page - 1) * limit;

    const [bookmarks, total] = await Promise.all([
      db.bookmark.findMany({
        where: { userId: session.user.id },
        include: {
          lesson: {
            include: {
              module: {
                include: {
                  course: {
                    select: { id: true, title: true, thumbnail: true },
                  },
                },
              },
            },
          },
        },
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      }),
      db.bookmark.count({ where: { userId: session.user.id } }),
    ]);

    return NextResponse.json({
      bookmarks,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching bookmarks:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { lessonId } = await req.json();

    if (!lessonId) {
      return NextResponse.json({ error: "lessonId is required" }, { status: 400 });
    }

    const lesson = await db.lesson.findUnique({
      where: { id: lessonId },
    });

    if (!lesson) {
      return NextResponse.json({ error: "Lesson not found" }, { status: 404 });
    }

    // Toggle bookmark
    const existingBookmark = await db.bookmark.findFirst({
      where: {
        userId: session.user.id,
        lessonId,
      },
    });

    if (existingBookmark) {
      await db.bookmark.delete({ where: { id: existingBookmark.id } });
      return NextResponse.json({ message: "Bookmark removed", bookmarked: false });
    }

    const bookmark = await db.bookmark.create({
      data: {
        userId: session.user.id,
        lessonId,
      },
      include: {
        lesson: {
          select: { id: true, title: true },
        },
      },
    });

    return NextResponse.json({ message: "Bookmark added", bookmarked: true, bookmark }, { status: 201 });
  } catch (error) {
    console.error("Error toggling bookmark:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
