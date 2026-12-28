import 'dotenv/config';
import path from 'node:path';
import express, { type Request, type Response } from 'express';
import { betterAuth } from 'better-auth';
import { prismaAdapter } from 'better-auth/adapters/prisma';
import { fromNodeHeaders, toNodeHandler } from 'better-auth/node';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generated/prisma/client';

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL ?? process.env.RENDER_EXTERNAL_URL,
  database: prismaAdapter(prisma, { provider: 'postgresql' }),
  emailAndPassword: { enabled: true }, // passwords are stored as salted scrypt hashes
});

const app = express();
app.all('/api/auth/*splat', toNodeHandler(auth));
app.use(express.json({ limit: '1mb' }));

async function userId(req: Request, res: Response) {
  const session = await auth.api.getSession({ headers: fromNodeHeaders(req.headers) });
  if (!session) res.status(401).json({ error: 'Please sign in' });
  return session?.user.id;
}

app.get('/api/progress', async (req, res) => {
  const id = await userId(req, res);
  if (!id) return;
  const row = await prisma.progress.findUnique({ where: { userId: id } });
  res.json(row?.data ?? null);
});

app.put('/api/progress', async (req, res) => {
  const id = await userId(req, res);
  if (!id) return;
  const data = req.body;
  if (!data?.profile) return void res.status(400).json({ error: 'Invalid data' });
  await prisma.progress.upsert({ where: { userId: id }, update: { data }, create: { userId: id, data } });
  res.json({ ok: true });
});

app.get('/api/leaderboard', async (req, res) => {
  if (!(await userId(req, res))) return;
  const rows = await prisma.progress.findMany({ select: { data: true, user: { select: { name: true } } } });
  const list = rows.map((r) => ({ name: r.user.name, xp: Number((r.data as { profile?: { xp?: number } }).profile?.xp) || 0 }));
  res.json(list.sort((a, b) => b.xp - a.xp).slice(0, 10));
});

app.use(express.static(path.join(import.meta.dirname, '../../dist')));
app.listen(Number(process.env.PORT ?? 3000), () => console.log('Server running'));
