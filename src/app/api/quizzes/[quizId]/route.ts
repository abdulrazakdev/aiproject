import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { z } from "zod";

const submitQuizSchema = z.object({
  answers: z.array(
    z.object({
      questionId: z.string(),
      answer: z.string(),
    })
  ),
});

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ quizId: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { quizId } = await params;

    const quiz = await db.quiz.findUnique({
      where: { id: quizId },
      include: {
        questions: {
          orderBy: { position: "asc" },
          select: {
            id: true,
            text: true,
            type: true,
            options: true,
            points: true,
            position: true,
            // Do not include correctAnswer for students
          },
        },
        lesson: {
          include: {
            module: {
              include: {
                course: {
                  select: { id: true, instructorId: true },
                },
              },
            },
          },
        },
      },
    });

    if (!quiz) {
      return NextResponse.json({ error: "Quiz not found" }, { status: 404 });
    }

    // If user is the instructor or admin, include correct answers
    const isOwner = quiz.lesson.module.course.instructorId === session.user.id;
    const isAdmin = session.user.role === "ADMIN";

    if (isOwner || isAdmin) {
      const fullQuiz = await db.quiz.findUnique({
        where: { id: quizId },
        include: {
          questions: {
            orderBy: { position: "asc" },
          },
        },
      });
      return NextResponse.json(fullQuiz);
    }

    // Get previous attempts for the student
    const attempts = await db.quizAttempt.findMany({
      where: {
        quizId,
        userId: session.user.id,
      },
      orderBy: { startedAt: "desc" },
      take: 5,
    });

    return NextResponse.json({ ...quiz, previousAttempts: attempts });
  } catch (error) {
    console.error("Error fetching quiz:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ quizId: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { quizId } = await params;

    const quiz = await db.quiz.findUnique({
      where: { id: quizId },
      include: {
        questions: true,
      },
    });

    if (!quiz) {
      return NextResponse.json({ error: "Quiz not found" }, { status: 404 });
    }

    const body = await req.json();
    const validation = submitQuizSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: "Validation failed", details: validation.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { answers } = validation.data;

    // Auto-grade
    let totalPoints = 0;
    let earnedPoints = 0;
    const gradedAnswers = [];

    for (const question of quiz.questions) {
      totalPoints += question.points;
      const studentAnswer = answers.find((a) => a.questionId === question.id);
      const isCorrect =
        studentAnswer?.answer?.toLowerCase().trim() ===
        question.correctAnswer.toLowerCase().trim();

      if (isCorrect) {
        earnedPoints += question.points;
      }

      gradedAnswers.push({
        questionId: question.id,
        studentAnswer: studentAnswer?.answer || "",
        correctAnswer: question.correctAnswer,
        isCorrect,
        points: isCorrect ? question.points : 0,
        explanation: question.explanation,
      });
    }

    const score = totalPoints > 0 ? Math.round((earnedPoints / totalPoints) * 100) : 0;
    const passed = score >= quiz.passingScore;

    const attempt = await db.quizAttempt.create({
      data: {
        quizId,
        userId: session.user.id,
        score,
        passed,
        answers: gradedAnswers,
      },
    });

    return NextResponse.json(
      {
        attempt,
        score,
        passed,
        totalPoints,
        earnedPoints,
        gradedAnswers,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error submitting quiz:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
