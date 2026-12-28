import { useEffect, useState } from 'react';
import { Flame } from 'lucide-react';
import { TOPICS } from '@/data/topics';
import { useAppStore } from '@/store/useAppStore';

export function DailyChallenge() {
  const today = new Date().toLocaleDateString('en-CA');
  const key = `daily-${today}`;
  const score = useAppStore((s) => s.gameHighScores[key]);
  const [run, setRun] = useState<{ i: number; right: number; time: number }>();
  const day = Math.floor(Date.parse(today) / 86400000);
  const questions = [0, 1, 2, 3, 4].map((n) => TOPICS[(day + n) % TOPICS.length].q[(day + n) % 3]);

  function answer(ok: boolean) {
    if (!run) return;
    const right = run.right + (ok ? 1 : 0);
    if (run.i < 4) return setRun({ i: run.i + 1, right, time: 15 });
    const s = useAppStore.getState();
    s.recordGameResult(key, right, right * 30, right * 10);
    if (right === 5) s.fireConfetti();
    setRun(undefined);
  }

  useEffect(() => {
    if (!run) return;
    const id = setTimeout(() => (run.time > 1 ? setRun({ ...run, time: run.time - 1 }) : answer(false)), 1000);
    return () => clearTimeout(id);
  });

  const q = run && questions[run.i];
  return (
    <section className="rise rounded-3xl bg-gradient-to-br from-slate-900 via-brand-900 to-fuchsia-900 p-6 text-white shadow-xl">
      <h2 className="flex items-center gap-2 text-xl font-bold"><Flame className="animate-pulse text-amber-400" /> Daily Challenge</h2>
      {run && q ? (
        <>
          <p className="mt-2 text-sm text-amber-300">Question {run.i + 1}/5 · {run.time}s</p>
          <p className="my-3 text-lg font-semibold">{q[0]}</p>
          <div className="grid gap-2 sm:grid-cols-3">
            {[q[1], q[2], q[3]].sort().map((o) => (
              <button key={o} onClick={() => answer(o === q[1])} className="rounded-xl bg-white/10 p-3 hover:bg-white/25">{o}</button>
            ))}
          </div>
        </>
      ) : score !== undefined ? (
        <p className="mt-3">Done for today: {score}/5. Come back tomorrow.</p>
      ) : (
        <>
          <p className="my-3 text-white/80">5 mixed questions, 15 seconds each, one attempt a day. 30 XP per correct answer.</p>
          <button onClick={() => setRun({ i: 0, right: 0, time: 15 })} className="rounded-xl bg-amber-400 px-5 py-2 font-bold text-slate-900">Start</button>
        </>
      )}
    </section>
  );
}
