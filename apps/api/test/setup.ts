import { execSync } from "node:child_process";
import { rmSync } from "node:fs";
import path from "node:path";

const dbPath = path.resolve(process.cwd(), "prisma/test.db");

process.env.NODE_ENV = "test";
process.env.DATABASE_URL = `file:${dbPath}`;
process.env.JWT_SECRET = "test-jwt-secret";
process.env.JWT_REFRESH_SECRET = "test-jwt-refresh-secret";
process.env.ADMIN_EMAIL = "test-admin@example.com";
process.env.ADMIN_PASSWORD = "test-password-123";
process.env.STORAGE = "local";
process.env.CORS_ORIGINS = "http://localhost:5173";

try {
  rmSync(dbPath, { force: true });
} catch {}

execSync(
  `npx prisma db push --schema=../../prisma/schema.prisma --skip-generate --accept-data-loss`,
  { stdio: "inherit", env: process.env }
);
execSync(`npx tsx prisma/seed.ts`, { stdio: "inherit", env: process.env });
