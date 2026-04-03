import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ certificateId: string }> }
) {
  try {
    const { certificateId } = await params;

    // Support lookup by both ID and credentialId
    const certificate = await db.certificate.findFirst({
      where: {
        OR: [
          { id: certificateId },
          { certificateId: certificateId },
        ],
      },
      include: {
        user: {
          select: { id: true, name: true, image: true },
        },
      },
    });

    if (!certificate) {
      return NextResponse.json({ error: "Certificate not found" }, { status: 404 });
    }

    return NextResponse.json({
      verified: true,
      certificate,
    });
  } catch (error) {
    console.error("Error verifying certificate:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
