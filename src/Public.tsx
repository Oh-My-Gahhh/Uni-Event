import { useEffect, useState, type FormEvent } from 'react';
import { ArrowRight, Brain, Check, Eye, EyeOff, Flame, Gamepad2, Lock, Mail, Trophy, User, X } from 'lucide-react';
import { auth } from './lib/auth';

const gold = 'bg-gradient-to-r from-amber-200 to-amber-400 text-slate-900 font-semibold rounded-full px-6 py-3 hover:shadow-lg hover:shadow-amber-300/30';

function Strength({ value }: { value: string }) {
  const rules: [string, boolean][] = [
    ['8+ characters', value.length >= 8],
    ['Upper and lower case', /[a-z]/.test(value) && /[A-Z]/.test(value)],
    ['A number', /\d/.test(value)],
    ['A symbol', /[^A-Za-z0-9]/.test(value)],
  ];
  const n = rules.filter((r) => r[1]).length;
  const color = ['bg-rose-500', 'bg-rose-500', 'bg-amber-400', 'bg-lime-400', 'bg-emerald-400'][n];
  return (
    <div aria-live="polite">
      <div className="flex gap-1">{[1, 2, 3, 4].map((i) => <div key={i} className={`h-1.5 flex-1 rounded-full transition-colors ${i <= n ? color : 'bg-white/10'}`} />)}</div>
      <p className="my-2 text-sm">Strength: {value ? ['Very weak', 'Weak', 'Fair', 'Good', 'Strong'][n] : '—'}</p>
      <ul className="grid grid-cols-2 gap-1 text-xs">
        {rules.map(([label, ok]) => <li key={label} className={`flex items-center gap-1 ${ok ? 'text-emerald-300' : 'text-white/50'}`}>{ok ? <Check size={12} /> : <X size={12} />}{label}</li>)}
      </ul>
    </div>
  );
}

function AuthForm({ signup, onSignedIn }: { signup: boolean; onSignedIn?: () => Promise<void> }) {
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const field = 'flex items-center gap-3 rounded-xl border border-white/15 bg-white/5 p-3.5 focus-within:border-amber-300';
  const input = 'w-full bg-transparent outline-none placeholder:text-white/40';

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    if (signup && f.confirm !== password) return setError('Passwords do not match');
    setError('');
    setBusy(true);
    try {
      const res = signup
        ? await auth.signUp.email({ name: f.name, email: f.email, password })
        : await auth.signIn.email({ email: f.email, password });
      if (res.error) {
        setError(res.error.message ?? 'Something went wrong');
        return;
      }
      if (onSignedIn) await onSignedIn();
      else location.hash = '#/dashboard';
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="rise mx-auto my-10 flex w-full max-w-md flex-col gap-4 rounded-3xl border border-white/10 bg-white/5 p-8 shadow-2xl backdrop-blur-xl">
      <h1 className="font-serif text-4xl">{signup ? 'Begin your quest' : 'Welcome back'}</h1>
      {signup && <label className={field}><User size={18} /><input name="name" placeholder="Name" autoComplete="name" required className={input} /></label>}
      <label className={field}><Mail size={18} /><input name="email" type="email" placeholder="Email" autoComplete="email" required className={input} /></label>
      <label className={field}>
        <Lock size={18} />
        <input type={show ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" autoComplete={signup ? 'new-password' : 'current-password'} minLength={8} required className={input} />
        <button type="button" onClick={() => setShow(!show)} aria-label="Show or hide password">{show ? <EyeOff size={18} /> : <Eye size={18} />}</button>
      </label>
      {signup && <><Strength value={password} /><label className={field}><Lock size={18} /><input name="confirm" type={show ? 'text' : 'password'} placeholder="Confirm password" autoComplete="new-password" required className={input} /></label></>}
      {error && <p className="text-sm text-rose-300">{error}</p>}
      <button disabled={busy} className={gold}>{busy ? 'Please wait…' : signup ? 'Create account' : 'Sign in'}</button>
      <a href={signup ? '#/login' : '#/signup'} className="text-center text-sm text-amber-200">{signup ? 'I already have an account' : 'Create an account'}</a>
    </form>
  );
}

export function Public({ onSignedIn }: { onSignedIn?: () => Promise<void> } = {}) {
  const [path, setPath] = useState(location.hash);
  useEffect(() => {
    const update = () => setPath(location.hash);
    window.addEventListener('hashchange', update);
    return () => window.removeEventListener('hashchange', update);
  }, []);

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#0c0820] px-5 text-white">
      <div className="orb -left-24 top-10 h-96 w-96 bg-violet-600/40" />
      <div className="orb -right-24 top-1/2 h-96 w-96 bg-fuchsia-600/30" />
      <div className="relative mx-auto max-w-5xl">
        <header className="flex items-center justify-between py-5">
          <a href="#/" className="flex items-center gap-2 text-lg font-bold"><img src="/favicon.svg" alt="" className="h-9 w-9" /> QuestLearn</a>
          <nav className="flex items-center gap-4 text-sm">
            <a href="#/login">Sign in</a>
            <a href="#/signup" className="rounded-full border border-amber-300/60 px-4 py-2 text-amber-200">Join free</a>
          </nav>
        </header>
        {path === '#/login' || path === '#/signup' ? <AuthForm key={path} signup={path === '#/signup'} onSignedIn={onSignedIn} /> : (
          <main className="py-16 text-center">
            <p className="text-sm uppercase tracking-[.3em] text-amber-300">Play · Learn · Rank</p>
            <h1 className="my-6 font-serif text-5xl leading-tight sm:text-7xl">Knowledge, made<br /><em className="text-amber-200">delightfully</em> playful.</h1>
            <p className="mx-auto mb-8 max-w-xl text-white/70">Visual lessons, quick quizzes and educational games that reward every bit of progress.</p>
            <a href="#/signup" className={`inline-flex items-center gap-2 ${gold}`}>Start learning <ArrowRight size={18} /></a>
            <section className="mt-20 grid gap-4 text-left sm:grid-cols-2 lg:grid-cols-4">
              {([[Brain, 'Practice', '8 topics with explanations'], [Gamepad2, 'Arcade', '3 educational games'], [Flame, 'Daily challenge', '5 timed questions a day'], [Trophy, 'Leaderboard', 'Earn XP and climb']] as const).map(([Icon, title, text]) => (
                <article key={title} className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur">
                  <Icon className="text-amber-300" />
                  <h2 className="mt-4 font-serif text-xl">{title}</h2>
                  <p className="mt-1 text-sm text-white/60">{text}</p>
                </article>
              ))}
            </section>
          </main>
        )}
      </div>
    </div>
  );
}
