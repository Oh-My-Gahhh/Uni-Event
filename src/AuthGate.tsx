import { useEffect, useState } from 'react';
import { LogOut } from 'lucide-react';
import { App } from './App';
import { Public } from './Public';
import { LEADERBOARD_DATA } from './data/mockData';
import { FocusTimer } from './components/shared/FocusTimer';
import { auth } from './lib/auth';
import { useAppStore } from './store/useAppStore';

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
      const board: { id: string; me: boolean; name: string; xp: number }[] = await fetch('/api/leaderboard').then((r) => (r.ok ? r.json() : []));
      LEADERBOARD_DATA.splice(0, LEADERBOARD_DATA.length, ...board.filter((u) => !u.me).map((u) => ({
        id: u.id, name: u.name, xp: u.xp, avatar: '🎓', grade: 'Learner', streak: 0, change: 0,
        school: 'QuestLearn', division: 'Silver' as const,
      })));
      if (saved) {
        // drop the old demo posts and alerts stored with earlier accounts
        saved.posts = (saved.posts ?? []).filter((p: { author: string }) => p.author === saved.profile.name);
        saved.notifications = [];
      }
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
    location.hash = '/';
    useAppStore.persist.clearStorage();
    location.reload();
  }

  if (status !== 'ready') return <p className="p-6">{status === 'error' ? 'Could not load your progress. Refresh to retry.' : 'Loading…'}</p>;
  return (
    <>
      <App />
      <FocusTimer />
      <button onClick={signOut} title="Sign out" aria-label="Sign out" className="fixed bottom-20 right-4 z-50 rounded-full border border-transparent bg-slate-900 p-3 text-white shadow-lg transition hover:scale-110 dark:border-brand-500/35 dark:bg-[#20173D] dark:hover:bg-[#2D2252]"><LogOut size={18} /></button>
    </>
  );
}

export function AuthGate() {
  const { data, isPending, refetch } = auth.useSession();

  async function handleSignedIn() {
    await refetch();
    location.hash = '#/dashboard';
  }

  if (isPending) return <p className="p-6">Loading…</p>;
  if (data) return <Synced key={data.user.id} userId={data.user.id} name={data.user.name} />;
  return <Public onSignedIn={handleSignedIn} />;
}
