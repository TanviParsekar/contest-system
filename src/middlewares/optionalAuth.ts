import { NextFunction, Response } from "express";
import jwt from "jsonwebtoken";
import { PrismaClient } from "@prisma/client";
import type { AuthRequest } from "./auth";

const prisma = new PrismaClient();
const SECRET = process.env.JWT_SECRET ?? "supersecret";

export async function optionalAuth(
  req: AuthRequest,
  res: Response,
  next: NextFunction
) {
  const header = req.headers.authorization;
  if (!header) return next();

  const token = header.split(" ")[1];
  if (!token) return next();

  try {
    const payload = jwt.verify(token, SECRET) as any;
    const user = await prisma.user.findUnique({
      where: { id: Number(payload.id) },
    });
    if (user) {
      req.user = { id: user.id, role: user.role, email: user.email };
    } else {
      req.user = payload;
    }
  } catch {}

  next();
}
