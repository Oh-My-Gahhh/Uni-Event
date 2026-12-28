import { useEffect, useState, type FormEvent } from 'react';
import { createAuthClient } from 'better-auth/react';
import { Gamepad2, Eye, EyeOff, GraduationCap, Lock, LogOut, Sparkles, Mail, Trophy, User } from 'lucide-react';
import { App } from './App';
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
      <button onClick={signOut} title="Sign out" aria-label="Sign out" className="fixed bottom-20 right-4 z-50 rounded-full bg-slate-900 p-3 text-white shadow-lg transition hover:scale-110"><LogOut size={18} /></button>
    </>
  );
}

export function AuthGate() {
  const { data, isPending } = auth.useSession();
  const [isNew, setNew] = useState(false);
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const result = isNew
      ? await auth.signUp.email({ name: f.name, email: f.email, password: f.password })
      : await auth.signIn.email({ email: f.email, password: f.password });
    setError(result.error?.message ?? '');
  }

  if (isPending) return <p className="p-6">Loading…</p>;
  if (data) return <Synced key={data.user.id} userId={data.user.id} name={data.user.name} />;
  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="grid w-full max-w-3xl overflow-hidden rounded-3xl border border-brand-100 bg-white shadow-glow md:grid-cols-2">
        <aside className="hidden flex-col justify-center gap-6 bg-gradient-to-br from-brand-600 via-brand-500 to-fuchsia-600 p-8 text-white md:flex">
          <p className="flex items-center gap-2 font-display text-xl font-extrabold"><Sparkles /> QuestLearn</p>
          <h2 className="text-2xl font-bold">Learn. Play. Level up.</h2>
          <p className="flex gap-3"><GraduationCap /> Topic quizzes with explanations</p>
          <p className="flex gap-3"><Gamepad2 /> Educational games</p>
          <p className="flex gap-3"><Trophy /> XP, badges and leaderboard</p>
        </aside>
        <form onSubmit={submit} className="flex flex-col gap-4 p-8">
          <h1 className="text-2xl font-bold text-slate-900">{isNew ? 'Create your account' : 'Welcome back'}</h1>
          {isNew && <label className={field}><User size={18} /><input name="name" placeholder="Name" required className={input} /></label>}
          <label className={field}><Mail size={18} /><input name="email" type="email" placeholder="Email" required className={input} /></label>
          <label className={field}><Lock size={18} /><input name="password" type={show ? 'text' : 'password'} placeholder="Password (8+ characters)" minLength={8} required className={input} /><button type="button" onClick={() => setShow(!show)} aria-label="Show or hide password">{show ? <EyeOff size={18} /> : <Eye size={18} />}</button></label>
          {error && <p className="text-sm text-rose-600">{error}</p>}
          <button className="rounded-xl bg-brand-600 p-3 font-semibold text-white transition hover:bg-brand-700">{isNew ? 'Sign up' : 'Sign in'}</button>
          <button type="button" onClick={() => { setNew(!isNew); setError(''); }} className="text-sm font-semibold text-brand-700">{isNew ? 'I have an account' : 'Create an account'}</button>
        </form>
      </div>
    </div>
  );
}
