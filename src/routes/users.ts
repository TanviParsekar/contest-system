import { Router } from "express";
import { PrismaClient } from "@prisma/client";
import { authMiddleware, AuthRequest } from "../middlewares/auth";

const prisma = new PrismaClient();
const router = Router();

// Users Contest history
router.get("/me/history", authMiddleware, async (req: AuthRequest, res) => {
  const participations = await prisma.participation.findMany({
    where: { userId: req.user!.id },
    include: { contest: true },
    orderBy: { startedAt: "desc" },
  });
  res.json(participations);
});

// Users prizes
router.get("/me/prizes", authMiddleware, async (req: AuthRequest, res) => {
  const prizes = await prisma.prize.findMany({
    where: { userId: req.user!.id },
    include: { contest: true },
    orderBy: { awardedAt: "desc" },
  });
  res.json(prizes);
});

export default router;
