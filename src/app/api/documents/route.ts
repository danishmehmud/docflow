import { prisma } from "@/lib/prisma";
import { createDocumentSchema } from "@/lib/validators";
import { type Prisma } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const userId = request.nextUrl.searchParams.get("userId");

  if (!userId) {
    return NextResponse.json(
      { error: "userId is required" },
      { status: 400 }
    );
  }

  const [owned, shared] = await Promise.all([
    prisma.document.findMany({
      where: { ownerId: userId },
      include: { owner: { select: { id: true, name: true, email: true } } },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.document.findMany({
      where: {
        shares: { some: { userId } },
      },
      include: {
        owner: { select: { id: true, name: true, email: true } },
        shares: {
          where: { userId },
          include: { user: { select: { id: true, name: true, email: true } } },
        },
      },
      orderBy: { updatedAt: "desc" },
    }),
  ]);

  return NextResponse.json({ owned, shared });
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const parsed = createDocumentSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid input", details: parsed.error.issues },
      { status: 400 }
    );
  }

  const document = await prisma.document.create({
    data: {
      title: parsed.data.title ?? "Untitled Document",
      content: (parsed.data.content ?? {}) as Prisma.InputJsonValue,
      ownerId: parsed.data.ownerId,
    },
    include: { owner: { select: { id: true, name: true, email: true } } },
  });

  return NextResponse.json(document, { status: 201 });
}
