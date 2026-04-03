import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { z } from "zod";

const voteSchema = z.object({
  value: z.number().refine((v) => v === 1 || v === -1, "Value must be 1 or -1"),
});

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ postId: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { postId } = await params;

    const body = await req.json();
    const validation = voteSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json({ error: "Invalid vote value" }, { status: 400 });
    }

    const { value } = validation.data;

    const existingVote = await db.postVote.findUnique({
      where: { userId_postId: { userId: session.user.id, postId } },
    });

    if (existingVote) {
      if (existingVote.value === value) {
        await db.postVote.delete({ where: { id: existingVote.id } });
        return NextResponse.json({ message: "Vote removed", voted: null });
      }
      const updated = await db.postVote.update({
        where: { id: existingVote.id },
        data: { value },
      });
      return NextResponse.json({ message: "Vote updated", voted: updated.value });
    }

    const vote = await db.postVote.create({
      data: { userId: session.user.id, postId, value },
    });

    return NextResponse.json({ message: "Vote cast", voted: vote.value });
  } catch (error) {
    console.error("Vote error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
