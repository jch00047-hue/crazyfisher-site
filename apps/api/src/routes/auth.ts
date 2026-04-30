import { Router } from "express";
import { z } from "zod";
import { loginSchema } from "@crazyfisher/shared";
import { prisma } from "../lib/prisma.js";
import {
  signAccessToken,
  signRefreshToken,
  verifyPassword,
  verifyRefreshToken,
} from "../lib/auth.js";
import { validateBody } from "../middleware/validate.js";

export const authRouter = Router();

authRouter.post("/login", validateBody(loginSchema), async (req, res) => {
  const { email, password } = req.body;
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return res.status(401).json({ error: "Invalid credentials" });
  const ok = await verifyPassword(password, user.passwordHash);
  if (!ok) return res.status(401).json({ error: "Invalid credentials" });
  const payload = { sub: user.id, email: user.email, role: user.role };
  return res.json({
    accessToken: signAccessToken(payload),
    refreshToken: signRefreshToken(payload),
    user: { id: user.id, email: user.email, role: user.role },
  });
});

const refreshSchema = z.object({ refreshToken: z.string().min(10) });
authRouter.post("/refresh", validateBody(refreshSchema), async (req, res) => {
  try {
    const decoded = verifyRefreshToken(req.body.refreshToken);
    const payload = {
      sub: decoded.sub,
      email: decoded.email,
      role: decoded.role,
    };
    return res.json({
      accessToken: signAccessToken(payload),
      refreshToken: signRefreshToken(payload),
    });
  } catch {
    return res.status(401).json({ error: "Invalid refresh token" });
  }
});
