import { prisma } from "@/lib/prisma";
import { shareDocumentSchema } from "@/lib/validators";
import { NextRequest, NextResponse } from "next/server";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await request.json();
  const parsed = shareDocumentSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid input", details: parsed.error.issues },
      { status: 400 }
    );
  }

  // Verify document exists
  const document = await prisma.document.findUnique({ where: { id } });
  if (!document) {
    return NextResponse.json({ error: "Document not found" }, { status: 404 });
  }

  // Can't share with the owner
  if (parsed.data.userId === document.ownerId) {
    return NextResponse.json(
      { error: "Cannot share with the document owner" },
      { status: 400 }
    );
  }

  const share = await prisma.documentShare.upsert({
    where: {
      documentId_userId: {
        documentId: id,
        userId: parsed.data.userId,
      },
    },
    update: { permission: parsed.data.permission ?? "edit" },
    create: {
      documentId: id,
      userId: parsed.data.userId,
      permission: parsed.data.permission ?? "edit",
    },
    include: { user: { select: { id: true, name: true, email: true } } },
  });

  return NextResponse.json(share, { status: 201 });
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const { userId } = await request.json();

  if (!userId) {
    return NextResponse.json(
      { error: "userId is required" },
      { status: 400 }
    );
  }

  await prisma.documentShare.deleteMany({
    where: { documentId: id, userId },
  });

  return NextResponse.json({ success: true });
}
