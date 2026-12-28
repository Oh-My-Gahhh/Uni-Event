import { useEffect, useState, type FormEvent } from 'react';
import { createAuthClient } from 'better-auth/react';
import { App } from './App';
import { useAppStore } from './store/useAppStore';

const auth = createAuthClient();
const field = 'rounded-lg border border-slate-300 p-3 text-slate-900';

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
      <button onClick={signOut} className="fixed bottom-4 right-4 z-50 rounded-full bg-slate-900 px-4 py-2 text-sm text-white">Sign out</button>
    </>
  );
}

export function AuthGate() {
  const { data, isPending } = auth.useSession();
  const [isNew, setNew] = useState(false);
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
    <form onSubmit={submit} className="mx-auto mt-20 flex max-w-sm flex-col gap-3 p-4">
      <h1 className="text-3xl font-bold">QuestLearn</h1>
      {isNew && <input name="name" placeholder="Name" required className={field} />}
      <input name="email" type="email" placeholder="Email" required className={field} />
      <input name="password" type="password" placeholder="Password (8+ characters)" minLength={8} required className={field} />
      <p className="text-red-500">{error}</p>
      <button className="rounded-lg bg-indigo-600 p-3 text-white">{isNew ? 'Sign up' : 'Sign in'}</button>
      <button type="button" onClick={() => setNew(!isNew)} className="underline">{isNew ? 'I have an account' : 'Create an account'}</button>
    </form>
  );
}
