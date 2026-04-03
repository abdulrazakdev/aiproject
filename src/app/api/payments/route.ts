import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { z } from "zod";

const checkoutSchema = z.object({
  courseIds: z.array(z.string()).min(1, "At least one course is required"),
  couponCode: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const validation = checkoutSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: "Validation failed", details: validation.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { courseIds, couponCode } = validation.data;

    const courses = await db.course.findMany({
      where: {
        id: { in: courseIds },
        status: "PUBLISHED",
      },
    });

    if (courses.length !== courseIds.length) {
      return NextResponse.json(
        { error: "One or more courses not found or unavailable" },
        { status: 404 }
      );
    }

    // Check for existing enrollments
    const existingEnrollments = await db.enrollment.findMany({
      where: {
        userId: session.user.id,
        courseId: { in: courseIds },
      },
    });

    if (existingEnrollments.length > 0) {
      return NextResponse.json(
        { error: "You are already enrolled in one or more of these courses" },
        { status: 409 }
      );
    }

    let totalAmount = courses.reduce((sum, course) => {
      const price = course.discountPrice ?? course.price;
      return sum + price;
    }, 0);

    let discount = 0;

    // Apply coupon if provided
    if (couponCode) {
      const coupon = await db.coupon.findUnique({
        where: { code: couponCode },
      });

      if (!coupon) {
        return NextResponse.json({ error: "Invalid coupon code" }, { status: 400 });
      }

      if (!coupon.isActive || (coupon.expiresAt && coupon.expiresAt < new Date())) {
        return NextResponse.json({ error: "Coupon has expired" }, { status: 400 });
      }

      if (coupon.maxUses && coupon.usedCount >= coupon.maxUses) {
        return NextResponse.json({ error: "Coupon usage limit reached" }, { status: 400 });
      }

      discount = (totalAmount * coupon.discount) / 100;

      totalAmount = Math.max(0, totalAmount - discount);

      await db.coupon.update({
        where: { id: coupon.id },
        data: { usedCount: { increment: 1 } },
      });
    }

    // Simulate payment success (no actual Stripe integration)
    const payments = await db.$transaction(async (tx) => {
      const createdPayments = [];

      for (const course of courses) {
        const coursePrice = course.discountPrice ?? course.price;

        const payment = await tx.payment.create({
          data: {
            userId: session.user.id,
            courseIds: [course.id],
            amount: coursePrice,
            status: "COMPLETED",
            couponCode: couponCode || undefined,
          },
        });

        createdPayments.push(payment);

        // Create enrollment on successful payment
        await tx.enrollment.create({
          data: {
            userId: session.user.id,
            courseId: course.id,
          },
        });

        // Create notification for the instructor
        await tx.notification.create({
          data: {
            userId: course.instructorId,
            type: "ENROLLMENT",
            title: "New enrollment",
            message: `A student enrolled in your course "${course.title}"`,
          },
        });
      }

      // Clear the user's cart for purchased courses
      await tx.cartItem.deleteMany({
        where: {
          userId: session.user.id,
          courseId: { in: courseIds },
        },
      });

      return createdPayments;
    });

    return NextResponse.json(
      {
        message: "Payment successful",
        payments,
        totalAmount,
        discount,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Payment error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
