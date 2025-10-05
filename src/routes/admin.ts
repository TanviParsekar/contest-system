import { PrismaClient, Prisma, ContestAccess, Role } from "@prisma/client";
import { z } from "zod";
import { Router } from "express";
import { authMiddleware, requireRole, AuthRequest } from "../middlewares/auth";

const prisma = new PrismaClient();
const router = Router();

const contestSchema = z.object({
  name: z.string().min(3),
  description: z.string().optional(),
  startAt: z
    .string()
    .or(z.date())
    .transform((val) => new Date(val)),
  endAt: z
    .string()
    .or(z.date())
    .transform((val) => new Date(val)),
  access: z.nativeEnum(ContestAccess).default(ContestAccess.NORMAL),
  prize: z.string().optional(),
});

// Create Contest
router.post(
  "/contests",
  authMiddleware,
  requireRole([Role.ADMIN]),
  async (req: AuthRequest, res) => {
    try {
      const parsed = contestSchema.safeParse(req.body);
      if (!parsed.success)
        return res.status(400).json({ error: parsed.error.issues });

      const data: Prisma.ContestCreateInput = {
        name: parsed.data.name,
        startAt: parsed.data.startAt,
        endAt: parsed.data.endAt,
        access: parsed.data.access,
        description: parsed.data.description ?? null,
        prize: parsed.data.prize ?? null,
      };

      const contest = await prisma.contest.create({ data });
      res.status(201).json(contest);
    } catch (error: any) {
      console.error(error);
      res.status(500).json({ error: "Failed to create contest" });
    }
  }
);

// Update Contest
router.put(
  "/contests/:id",
  authMiddleware,
  requireRole([Role.ADMIN]),
  async (req: AuthRequest, res) => {
    try {
      const contestId = Number(req.params.id);
      const { name, description, startAt, endAt, access, prize } = req.body;

      const data: any = {};
      if (name !== undefined) data.name = name;
      if (description !== undefined) data.description = description;
      if (startAt !== undefined) data.startAt = new Date(startAt);
      if (endAt !== undefined) data.endAt = new Date(endAt);
      if (access !== undefined) data.access = access;
      if (prize !== undefined) data.prize = prize;

      const contest = await prisma.contest.update({
        where: { id: contestId },
        data,
      });

      res.json(contest);
    } catch (error: any) {
      console.error(error);
      res.status(500).json({ error: "Failed to update contest" });
    }
  }
);

// Delete Contest
router.delete(
  "/contests/:id",
  authMiddleware,
  requireRole([Role.ADMIN]),
  async (req: AuthRequest, res) => {
    try {
      const contestId = Number(req.params.id);
      await prisma.contest.delete({ where: { id: contestId } });
      res.json({ message: "Contest deleted successfully" });
    } catch (error: any) {
      console.error(error);
      res.status(500).json({ error: "Failed to delete contest" });
    }
  }
);

// Get all Users
router.get(
  "/users",
  authMiddleware,
  requireRole([Role.ADMIN]),
  async (_req: AuthRequest, res) => {
    try {
      const users = await prisma.user.findMany({
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          joinedAt: true,
        },
      });
      res.json(users);
    } catch (error: any) {
      console.error(error);
      res.status(500).json({ error: "Failed to fetch users" });
    }
  }
);

// Update User role
const roleSchema = z.object({
  role: z.nativeEnum(Role),
});

router.put(
  "/users/:id/role",
  authMiddleware,
  requireRole([Role.ADMIN]),
  async (req: AuthRequest, res) => {
    try {
      const userId = Number(req.params.id);
      const parsed = roleSchema.safeParse(req.body);
      if (!parsed.success)
        return res.status(400).json({ error: parsed.error.issues });

      const updatedUser = await prisma.user.update({
        where: { id: userId },
        data: { role: parsed.data.role },
        select: { id: true, name: true, email: true, role: true },
      });

      res.json(updatedUser);
    } catch (error: any) {
      console.error(error);
      res.status(500).json({ error: "Failed to update user role" });
    }
  }
);

export default router;
