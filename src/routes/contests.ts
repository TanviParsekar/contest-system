import { Router } from "express";
import { PrismaClient, ContestAccess, Role } from "@prisma/client";
import { authMiddleware, AuthRequest } from "../middlewares/auth";
import { optionalAuth } from "../middlewares/optionalAuth";
import { z } from "zod";

const prisma = new PrismaClient();
const router = Router();

// Zod schema for contest submission
const submitSchema = z.object({
  participationId: z.number(),
  answers: z
    .array(
      z.object({
        questionId: z.number(),
        selectedChoiceIds: z.array(z.number()),
      })
    )
    .min(1),
});

// List all Contests
router.get("/", async (_req, res) => {
  const contests = await prisma.contest.findMany({
    select: {
      id: true,
      name: true,
      access: true,
      startAt: true,
      endAt: true,
      prize: true,
    },
  });
  res.json(contests);
});

// Get Contest details
router.get("/:id", optionalAuth, async (req: AuthRequest, res) => {
  const contestId = Number(req.params.id);
  const contest = await prisma.contest.findUnique({
    where: { id: contestId },
    include: { questions: { include: { choices: true } } },
  });

  if (!contest) return res.status(404).json({ error: "Contest not found" });

  // If VIP contest - must be logged in as VIP/Admin
  if (contest.access === ContestAccess.VIP) {
    if (!req.user) {
      return res.status(401).json({ error: "Login required for VIP contests" });
    }
    if (req.user.role !== Role.VIP && req.user.role !== Role.ADMIN) {
      return res.status(403).json({ error: "Forbidden: VIP only contest" });
    }
  }

  res.json(contest);
});

// Join Contest
router.post("/:id/join", authMiddleware, async (req: AuthRequest, res) => {
  const contestId = Number(req.params.id);
  const contest = await prisma.contest.findUnique({ where: { id: contestId } });
  if (!contest) return res.status(404).json({ error: "Contest not found" });

  // Restricted access for VIP contests
  if (
    contest.access === ContestAccess.VIP &&
    req.user?.role !== Role.VIP &&
    req.user?.role !== Role.ADMIN
  ) {
    return res.status(403).json({ error: "Forbidden: VIP only contest" });
  }

  const existing = await prisma.participation.findFirst({
    where: { userId: req.user!.id, contestId },
  });

  if (existing) return res.json(existing);

  const participation = await prisma.participation.create({
    data: { userId: req.user!.id, contestId },
  });

  res.json(participation);
});

// Submit Answers
router.post("/:id/submit", authMiddleware, async (req: AuthRequest, res) => {
  const validated = submitSchema.parse(req.body);
  const { participationId, answers } = validated;
  const contestId = Number(req.params.id);

  const participation = await prisma.participation.findUnique({
    where: { id: participationId },
    include: { contest: true },
  });
  if (!participation)
    return res.status(404).json({ error: "Participation not found" });

  let score = 0;
  for (const ans of answers) {
    const question = await prisma.question.findUnique({
      where: { id: ans.questionId },
      include: { choices: true },
    });
    if (!question) continue;

    const correctIds = question.choices
      .filter((c) => c.isCorrect)
      .map((c) => c.id)
      .sort();
    const selected = ans.selectedChoiceIds.sort();

    if (JSON.stringify(correctIds) === JSON.stringify(selected)) {
      score += question.score;
    }

    await prisma.answer.create({
      data: {
        participationId,
        questionId: question.id,
        selectedChoiceIds: ans.selectedChoiceIds,
      },
    });
  }

  await prisma.participation.update({
    where: { id: participationId },
    data: { score, isSubmitted: true, submittedAt: new Date() },
  });

  const highestScore = await prisma.participation.findFirst({
    where: { contestId, isSubmitted: true },
    orderBy: { score: "desc" },
  });

  if (
    highestScore &&
    highestScore.id === participationId &&
    participation.contest.prize
  ) {
    await prisma.prize.create({
      data: {
        userId: req.user!.id,
        contestId,
        details: participation.contest.prize,
      },
    });
  }

  res.json({ score });
});

// Leaderboard
router.get("/:id/leaderboard", async (req, res) => {
  const contestId = Number(req.params.id);
  const leaderboard = await prisma.participation.findMany({
    where: { contestId, isSubmitted: true },
    orderBy: [{ score: "desc" }, { submittedAt: "asc" }],
    take: 10,
    include: { user: true },
  });
  res.json(leaderboard);
});

export default router;
