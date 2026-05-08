import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import {
  ACCEPTED_IMAGE_TYPES,
  MAX_IMAGE_BYTES,
  createImageName,
  sanitizeImage,
  uploadPathFor
} from "@/lib/image";
import { requireSession } from "@/lib/session";

export const runtime = "nodejs";

const titleSchema = z.string().trim().max(80).optional();

export async function POST(request: Request) {
  const session = await requireSession();
  if (!session) {
    return NextResponse.json({ error: "Sign in to upload a loaf." }, { status: 401 });
  }

  const formData = await request.formData();
  const file = formData.get("image");
  const title = titleSchema.parse(formData.get("title")?.toString() || undefined);

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Choose an image to upload." }, { status: 400 });
  }

  if (!ACCEPTED_IMAGE_TYPES.has(file.type)) {
    return NextResponse.json({ error: "Only JPG, PNG, and WebP images are allowed." }, { status: 400 });
  }

  if (file.size > MAX_IMAGE_BYTES) {
    return NextResponse.json({ error: "Images must be 5 MB or smaller." }, { status: 400 });
  }

  const input = Buffer.from(await file.arrayBuffer());

  let output: Buffer;
  try {
    output = await sanitizeImage(input);
  } catch {
    return NextResponse.json({ error: "That file could not be processed as a safe image." }, { status: 400 });
  }

  const fileName = createImageName();
  const storagePath = uploadPathFor(fileName);
  await mkdir(path.dirname(storagePath), { recursive: true });
  await writeFile(storagePath, output, { flag: "wx" });

  const photo = await prisma.photo.create({
    data: {
      userId: session.user.id,
      imageUrl: `/uploads/${fileName}`,
      storagePath,
      title: title || null
    }
  });

  return NextResponse.json({ photo });
}
