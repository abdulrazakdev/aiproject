import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 });
    }

    const [
      totalUsers,
      totalCourses,
      totalEnrollments,
      totalRevenue,
      usersByRole,
      coursesByStatus,
      recentEnrollments,
      monthlyRevenue,
    ] = await Promise.all([
      db.user.count(),
      db.course.count(),
      db.enrollment.count(),
      db.payment.aggregate({
        where: { status: "COMPLETED" },
        _sum: { amount: true },
      }),
      db.user.groupBy({
        by: ["role"],
        _count: { id: true },
      }),
      db.course.groupBy({
        by: ["status"],
        _count: { id: true },
      }),
      db.enrollment.count({
        where: {
          createdAt: {
            gte: new Date(new Date().setDate(new Date().getDate() - 30)),
          },
        },
      }),
      db.payment.aggregate({
        where: {
          status: "COMPLETED",
          createdAt: {
            gte: new Date(new Date().setDate(new Date().getDate() - 30)),
          },
        },
        _sum: { amount: true },
      }),
    ]);

    // Top courses by enrollment
    const topCourses = await db.course.findMany({
      orderBy: {
        enrollments: { _count: "desc" },
      },
      take: 10,
      select: {
        id: true,
        title: true,
        price: true,
        avgRating: true,
        _count: {
          select: { enrollments: true, reviews: true },
        },
      },
    });

    return NextResponse.json({
      overview: {
        totalUsers,
        totalCourses,
        totalEnrollments,
        totalRevenue: totalRevenue._sum.amount || 0,
        recentEnrollments,
        monthlyRevenue: monthlyRevenue._sum.amount || 0,
      },
      usersByRole: usersByRole.reduce(
        (acc, item) => ({ ...acc, [item.role]: item._count.id }),
        {} as Record<string, number>
      ),
      coursesByStatus: coursesByStatus.reduce(
        (acc, item) => ({ ...acc, [item.status]: item._count.id }),
        {} as Record<string, number>
      ),
      topCourses,
    });
  } catch (error) {
    console.error("Error fetching analytics:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
