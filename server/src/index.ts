import express, { type Request, type Response } from "express";
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { fromNodeHeaders, toNodeHandler } from "better-auth/node";
import { z } from "zod";
import { prisma } from "./db";

const auth = betterAuth({
  database: prismaAdapter(prisma, { provider: "postgresql" }),
  emailAndPassword: { enabled: true },
  trustedOrigins: ["http://localhost:5173"],
});

const app = express();
app.all("/api/auth/*splat", toNodeHandler(auth)); // must come before express.json()
app.use(express.json());

async function userId(req: Request, res: Response) {
  const session = await auth.api.getSession({ headers: fromNodeHeaders(req.headers) });
  if (!session) res.status(401).json({ error: "Please sign in" });
  return session?.user.id;
}

app.get("/api/games", async (_req, res) => {
  res.json(await prisma.game.findMany({ where: { published: true } }));
});

app.get("/api/games/:id", async (req, res) => {
  if (!(await userId(req, res))) return;
  const id = z.coerce.number().int().parse(req.params.id);
  const questions = await prisma.question.findMany({
    where: { gameId: id, game: { published: true } },
    orderBy: { position: "asc" },
    select: { id: true, text: true, options: { select: { id: true, text: true } } },
  });
  questions.forEach((q) => q.options.sort(() => Math.random() - 0.5));
  res.json(questions);
});

const Submission = z.object({ answers: z.record(z.string(), z.number().int()) });

app.post("/api/games/:id/submit", async (req, res) => {
  const uid = await userId(req, res);
  if (!uid) return;
  const gameId = z.coerce.number().int().parse(req.params.id);
  const body = Submission.safeParse(req.body);
  if (!body.success) return void res.status(400).json({ error: "Invalid answers" });

  const questions = await prisma.question.findMany({
    where: { gameId, game: { published: true } },
    include: { options: true },
  });
  if (!questions.length) return void res.status(404).json({ error: "Game not found" });

  let score = 0;
  let correct = 0;
  const answers: { questionId: number; optionId: number }[] = [];
  for (const q of questions) {
    const option = q.options.find((o) => o.id === body.data.answers[q.id]);
    if (!option) continue;
    answers.push({ questionId: q.id, optionId: option.id });
    if (option.isCorrect) {
      score += q.points;
      correct++;
    }
  }

  const xp = await prisma.$transaction(async (tx) => {
    // Only the first play of each game earns XP, so replays can't farm it
    const first = !(await tx.attempt.findFirst({ where: { userId: uid, gameId } }));
    const attempt = await tx.attempt.create({
      data: { userId: uid, gameId, score, completedAt: new Date(), answers: { create: answers } },
    });
    if (first) await tx.xpEvent.create({ data: { userId: uid, attemptId: attempt.id, amount: score } });

    const names = ["First Quiz", ...(correct === questions.length ? ["Perfect Score"] : [])];
    const badges = await tx.badge.findMany({ where: { name: { in: names } } });
    await tx.userBadge.createMany({
      data: badges.map((b) => ({ userId: uid, badgeId: b.id })),
      skipDuplicates: true,
    });
    return first ? score : 0;
  }, { isolationLevel: "Serializable" });

  res.json({ score, correct, total: questions.length, xp });
});

app.get("/api/me", async (req, res) => {
  const uid = await userId(req, res);
  if (!uid) return;
  const sum = await prisma.xpEvent.aggregate({ where: { userId: uid }, _sum: { amount: true } });
  const badges = await prisma.userBadge.findMany({ where: { userId: uid }, include: { badge: true } });
  res.json({ xp: sum._sum.amount ?? 0, badges: badges.map((b) => b.badge.name) });
});

app.get("/api/leaderboard", async (_req, res) => {
  const top = await prisma.xpEvent.groupBy({
    by: ["userId"],
    _sum: { amount: true },
    orderBy: { _sum: { amount: "desc" } },
    take: 10,
  });
  const users = await prisma.user.findMany({
    where: { id: { in: top.map((t) => t.userId) } },
    select: { id: true, name: true },
  });
  res.json(top.map((t) => ({ name: users.find((u) => u.id === t.userId)?.name, xp: t._sum.amount })));
});

app.listen(3000, () => console.log("API on http://localhost:3000"));
