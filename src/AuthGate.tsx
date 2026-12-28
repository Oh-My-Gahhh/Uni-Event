import { useEffect, useState, type FormEvent } from 'react';
import { createAuthClient } from 'better-auth/react';
import { Gamepad2, Eye, EyeOff, GraduationCap, Lock, LogOut, Mail, Trophy, User } from 'lucide-react';
import { App } from './App';
import { FocusTimer } from './components/shared/FocusTimer';
import { useAppStore } from './store/useAppStore';

const auth = createAuthClient();
const field = 'flex items-center gap-3 rounded-xl border border-slate-200 p-3 text-slate-400 focus-within:border-brand-500';
const input = 'w-full bg-transparent text-slate-900 outline-none';

// Loads this account's progress into the store, then saves every change
function Synced({ userId, name }: { userId: string; name: string }) {
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');

  useEffect(() => {
    let timer: number | undefined;
    let stop = () => {};
    let cancelled = false;
    const pick = () => useAppStore.persist.getOptions().partialize!(useAppStore.getState());

    (async () => {
      const res = await fetch('/api/progress');
      if (!res.ok) throw new Error();
      const saved = await res.json();
      if (cancelled) return;
      const start = useAppStore.getInitialState();
      useAppStore.setState(saved ?? {
        ...start,
        profile: { ...start.profile, name, handle: '@' + name.toLowerCase().replace(/\W+/g, '_'), xp: 0, coins: 0, streak: 0, dailyXpEarned: 0 },
        completedChapters: [], bookmarkedCourses: [], gameHighScores: {}, gamesPlayed: 0,
        tournamentsWon: 0, postsCreated: 0, unlockedBadges: [], ownedItems: [], claimedQuests: [], joinedSquads: [],
      });
      const save = () => fetch('/api/progress', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(pick()),
      });
      save();
      stop = useAppStore.subscribe(() => {
        clearTimeout(timer);
        timer = window.setTimeout(save, 800);
      });
      setStatus('ready');
    })().catch(() => setStatus('error'));

    return () => { cancelled = true; clearTimeout(timer); stop(); };
  }, [userId, name]);

  async function signOut() {
    await auth.signOut();
    useAppStore.persist.clearStorage();
    location.reload();
  }

  if (status !== 'ready') return <p className="p-6">{status === 'error' ? 'Could not load your progress. Refresh to retry.' : 'Loading…'}</p>;
  return (
    <>
      <App />
      <FocusTimer />
      <button onClick={signOut} title="Sign out" aria-label="Sign out" className="fixed bottom-20 right-4 z-50 rounded-full bg-slate-900 p-3 text-white shadow-lg transition hover:scale-110"><LogOut size={18} /></button>
    </>
  );
}

export function AuthGate() {
  const { data, isPending } = auth.useSession();
  const [isNew, setNew] = useState(false);
  const [show, setShow] = useState(false);
  const [length, setLength] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    setBusy(true);
    const result = isNew
      ? await auth.signUp.email({ name: f.name, email: f.email, password: f.password })
      : await auth.signIn.email({ email: f.email, password: f.password });
    setBusy(false);
    setError(result.error?.message ?? '');
  }

  if (isPending) return <p className="p-6">Loading…</p>;
  if (data) return <Synced key={data.user.id} userId={data.user.id} name={data.user.name} />;
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#0d0821] p-4">
      <div className="orb -left-20 top-0 h-96 w-96 bg-violet-600/50" />
      <div className="orb bottom-0 right-0 h-96 w-96 bg-fuchsia-600/40" />
      <div className="orb left-1/2 top-1/3 h-72 w-72 bg-amber-400/20" />
      <div className="rise relative grid w-full max-w-4xl overflow-hidden rounded-[2rem] border border-white/15 bg-white/95 shadow-2xl backdrop-blur-xl md:grid-cols-2">
        <aside className="hidden flex-col justify-center gap-6 bg-gradient-to-br from-[#1e1145] via-[#3b1a78] to-[#6d28d9] p-10 text-white md:flex">
          <p className="flex items-center gap-2 font-display text-xl font-extrabold"><img src="/favicon.svg" alt="" className="h-11 w-11" /> QuestLearn</p>
          <h2 className="font-serif text-4xl leading-tight">Learn. Play.<br /><span className="italic text-amber-300">Level up.</span></h2>
          <p className="flex gap-3"><GraduationCap /> Topic quizzes with explanations</p>
          <p className="flex gap-3"><Gamepad2 /> Educational games</p>
          <p className="flex gap-3"><Trophy /> XP, badges and leaderboard</p>
        </aside>
        <form onSubmit={submit} className="flex flex-col gap-4 p-8 md:p-12">
          <img src="/favicon.svg" alt="" className="h-12 w-12 md:hidden" />
          <h1 className="font-serif text-3xl text-slate-900">{isNew ? 'Create your account' : 'Welcome back'}</h1>
          {isNew && <label className={field}><User size={18} /><input name="name" placeholder="Name" required className={input} /></label>}
          <label className={field}><Mail size={18} /><input name="email" type="email" placeholder="Email" required className={input} /></label>
          <label className={field}><Lock size={18} /><input name="password" type={show ? 'text' : 'password'} placeholder="Password (8+ characters)" minLength={8} onChange={(e) => setLength(e.target.value.length)} required className={input} /><button type="button" onClick={() => setShow(!show)} aria-label="Show or hide password">{show ? <EyeOff size={18} /> : <Eye size={18} />}</button></label>
          {isNew && <div className="h-1.5 rounded-full bg-slate-100"><div className={`h-full rounded-full transition-all ${length >= 12 ? 'bg-emerald-500' : length >= 8 ? 'bg-amber-400' : 'bg-rose-400'}`} style={{ width: `${Math.min(100, length * 8)}%` }} /></div>}
          {error && <p className="text-sm text-rose-600">{error}</p>}
          <button disabled={busy} className="rounded-xl bg-gradient-to-r from-brand-600 to-fuchsia-600 p-3.5 font-semibold text-white shadow-lg hover:shadow-fuchsia-500/40 disabled:opacity-60">{busy ? 'Please wait…' : isNew ? 'Create account' : 'Sign in'}</button>
          <button type="button" onClick={() => { setNew(!isNew); setError(''); }} className="text-sm font-semibold text-brand-700">{isNew ? 'I have an account' : 'Create an account'}</button>
        </form>
      </div>
    </div>
  );
}
