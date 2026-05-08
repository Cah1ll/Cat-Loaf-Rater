import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireAdminSession } from "@/lib/session";

const reviewSchema = z.object({
  status: z.enum(["APPROVED", "DENIED"]),
  denialReason: z.string().trim().max(300).optional()
});

export async function PATCH(request: Request, context: { params: Promise<{ photoId: string }> }) {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  const params = await context.params;
  const parsed = reviewSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Choose approve or deny." }, { status: 400 });
  }

  const photo = await prisma.photo.update({
    where: { id: params.photoId },
    data: {
      status: parsed.data.status,
      denialReason: parsed.data.status === "DENIED" ? parsed.data.denialReason || null : null,
      reviewedById: session.user.id,
      reviewedAt: new Date()
    }
  });

  return NextResponse.json({ photo });
}
