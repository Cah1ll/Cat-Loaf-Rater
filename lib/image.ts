import crypto from "node:crypto";
import path from "node:path";
import sharp from "sharp";

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const ACCEPTED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

export function createImageName() {
  return `${crypto.randomUUID()}.webp`;
}

export function uploadPathFor(fileName: string) {
  return path.join(process.cwd(), "public", "uploads", fileName);
}

export async function sanitizeImage(input: Buffer) {
  const image = sharp(input, {
    failOn: "error",
    limitInputPixels: 16_000_000
  });

  const metadata = await image.metadata();
  if (!metadata.width || !metadata.height) {
    throw new Error("Uploaded file is not a valid image.");
  }

  if (metadata.width < 100 || metadata.height < 100) {
    throw new Error("Image is too small.");
  }

  return image
    .rotate()
    .resize({
      width: 1600,
      height: 1600,
      fit: "inside",
      withoutEnlargement: true
    })
    .webp({ quality: 82 })
    .toBuffer();
}
