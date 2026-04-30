import path from "node:path";
import fs from "node:fs/promises";
import multer from "multer";
import { env } from "./env.js";

const uploadDir = path.resolve(process.cwd(), "uploads");

export async function ensureUploadDir() {
  await fs.mkdir(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: async (_req, _file, cb) => {
    await ensureUploadDir();
    cb(null, uploadDir);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname);
    const safe = file.originalname
      .replace(ext, "")
      .replace(/[^a-z0-9_-]/gi, "_")
      .slice(0, 40);
    cb(null, `${Date.now()}_${safe}${ext.toLowerCase()}`);
  },
});

export const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB (builder artwork limit)
});

export function publicUrlFor(filename: string) {
  if (env.STORAGE === "s3" && env.S3_PUBLIC_URL) {
    return `${env.S3_PUBLIC_URL.replace(/\/$/, "")}/${filename}`;
  }
  return `/uploads/${filename}`;
}
