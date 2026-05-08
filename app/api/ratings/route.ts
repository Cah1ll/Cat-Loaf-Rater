import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireSession } from "@/lib/session";

const ratingSchema = z.object({
  photoId: z.string().cuid(),
  value: z.number().int().min(1).max(10)
});

export async function POST(request: Request) {
  const session = await requireSession();
  if (!session) {
    return NextResponse.json({ error: "Sign in to rate loaves." }, { status: 401 });
  }

  const parsed = ratingSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Choose a rating from 1 to 10." }, { status: 400 });
  }

  const photo = await prisma.photo.findUnique({
    where: { id: parsed.data.photoId },
    select: { status: true }
  });

  if (photo?.status !== "APPROVED") {
    return NextResponse.json({ error: "Only approved loaves can be rated." }, { status: 400 });
  }

  const rating = await prisma.rating.upsert({
    where: {
      userId_photoId: {
        userId: session.user.id,
        photoId: parsed.data.photoId
      }
    },
    update: { value: parsed.data.value },
    create: {
      userId: session.user.id,
      photoId: parsed.data.photoId,
      value: parsed.data.value
    }
  });

  return NextResponse.json({ rating });
}
