import { useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, Medal, Search, XCircle } from 'lucide-react';
import { DailyChallenge } from './DailyChallenge';
import { TOPICS } from '@/data/topics';
import { useAppStore } from '@/store/useAppStore';

type Topic = (typeof TOPICS)[number];

function Quiz({ topic, exit }: { topic: Topic; exit: () => void }) {
  const [questions] = useState(() =>
    topic.q.map(([text, answer, b, c, why]) => ({ text, answer, why, options: [answer, b, c].sort(() => Math.random() - 0.5) })));
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState('');
  const [correct, setCorrect] = useState(0);
  const [done, setDone] = useState(false);
  const q = questions[i];

  function next() {
    if (i + 1 < questions.length) { setI(i + 1); setPicked(''); return; }
    const s = useAppStore.getState();
    const key = `practice-${topic.id}`;
    const gained = Math.max(0, correct - (s.gameHighScores[key] ?? 0)); // XP only for beating your best
    s.recordGameResult(key, correct, gained * 20, gained * 5);
    if (correct === questions.length) s.fireConfetti();
    setDone(true);
  }

  function pick(o: string) {
    if (picked || done) return;
    setPicked(o);
    if (o === q.answer) setCorrect((n) => n + 1);
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const o = q.options[Number(e.key) - 1];
      if (o) pick(o);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <div className="mx-auto max-w-xl rounded-2xl border border-brand-100 bg-white p-6 text-slate-900 shadow-lg dark:border-brand-500/20 dark:bg-[#17102E] dark:text-brand-50">
      <button onClick={exit} className="flex items-center gap-1 text-sm"><ArrowLeft size={16} /> Topics</button>
      {done ? <p className="py-8 text-center text-2xl font-bold">You scored {correct}/{questions.length}</p> : (
        <>
          <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">{topic.title}: question {i + 1} of {questions.length}</p>
          <div className="mt-2 h-2 rounded-full bg-slate-100 dark:bg-[#20173D]"><div className="h-2 rounded-full bg-indigo-600 transition-all duration-500" style={{ width: `${((i + (picked ? 1 : 0)) / questions.length) * 100}%` }} /></div>
          <h2 className="my-3 text-xl font-bold">{q.text}</h2>
          {q.options.map((o) => (
            <button key={o} disabled={!!picked} onClick={() => pick(o)}
              className={`transition hover:translate-x-1 mb-2 flex w-full justify-between rounded-xl border p-3 text-left ${picked && o === q.answer ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-500/20 dark:text-emerald-200' : picked === o ? 'border-rose-500 bg-rose-50 dark:bg-rose-500/20 dark:text-rose-200' : 'border-slate-200 dark:border-brand-500/25 dark:bg-[#20173D]'}`}>
              {o}
              {picked && o === q.answer && <CheckCircle2 className="text-emerald-600" />}
              {picked === o && o !== q.answer && <XCircle className="text-rose-600" />}
            </button>
          ))}
          {picked && <><p className="my-3 text-slate-600 dark:text-slate-300">{q.why}</p><button onClick={next} className="w-full rounded-xl bg-indigo-600 p-3 text-white">{i + 1 < questions.length ? 'Next' : 'Finish'}</button></>}
        </>
      )}
    </div>
  );
}

export function PracticePage() {
  const [topic, setTopic] = useState<Topic>();
  const [search, setSearch] = useState('');
  const [leaders, setLeaders] = useState<{ name: string; xp: number }[]>([]);
  const best = useAppStore((s) => s.gameHighScores);

  useEffect(() => {
    fetch('/api/leaderboard').then((r) => (r.ok ? r.json() : [])).then(setLeaders).catch(() => {});
  }, [topic]);

  if (topic) return <div className="p-4"><Quiz topic={topic} exit={() => setTopic(undefined)} /></div>;
  return (
    <div className="mx-auto max-w-5xl space-y-6 p-4">
      <h1 className="text-3xl font-bold text-brand-900 dark:text-brand-50">Practice topics</h1>
      <DailyChallenge />
      <label className="flex items-center gap-2 rounded-xl border border-transparent bg-white p-3 text-slate-900 shadow dark:border-brand-500/20 dark:bg-[#17102E] dark:text-brand-50">
        <Search size={18} /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search topics" className="w-full bg-transparent outline-none placeholder:text-muted-foreground" />
      </label>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {TOPICS.filter((t) => t.title.toLowerCase().includes(search.toLowerCase())).map((t) => (
          <button key={t.id} onClick={() => setTopic(t)} className={`${t.color} rounded-2xl p-5 text-left text-white shadow transition hover:-translate-y-2 hover:shadow-2xl hover:brightness-110`}>
            <t.icon size={32} />
            <p className="mt-3 font-bold">{t.title}</p>
            <p className="text-sm opacity-80">Best: {best[`practice-${t.id}`] ?? 0}/{t.q.length}</p>
          </button>
        ))}
      </div>
      <section className="rounded-2xl border border-transparent bg-white p-5 text-slate-900 shadow dark:border-brand-500/20 dark:bg-[#17102E] dark:text-brand-50">
        <h2 className="flex items-center gap-2 font-bold"><Medal className="text-amber-500" /> Live leaderboard</h2>
        {!leaders.length && <p className="py-2 text-slate-500 dark:text-slate-400">Finish a quiz to get on the board.</p>}
        {leaders.map((l, n) => <p key={n} className="flex justify-between border-b border-brand-100 dark:border-brand-500/20 py-2"><span>{n + 1}. {l.name}</span><span>{l.xp} XP</span></p>)}
      </section>
    </div>
  );
}
