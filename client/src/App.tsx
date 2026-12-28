import { useEffect, useState, type FormEvent } from "react";
import { createAuthClient } from "better-auth/react";

const auth = createAuthClient();
const btn = "rounded-lg bg-indigo-600 px-4 py-2 text-white disabled:opacity-50";
const card = "rounded-xl border border-slate-300 p-4";

type Game = { id: number; title: string };
type Question = { id: number; text: string; options: { id: number; text: string }[] };

async function api<T>(url: string, body?: unknown): Promise<T> {
  const res = await fetch(url, body ? {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  } : undefined);
  if (!res.ok) throw new Error("Request failed");
  return res.json();
}

function Login() {
  const [isNew, setNew] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const { error } = isNew
      ? await auth.signUp.email({ name: f.name, email: f.email, password: f.password })
      : await auth.signIn.email({ email: f.email, password: f.password });
    setError(error?.message ?? "");
  }

  return (
    <form onSubmit={submit} className="mx-auto mt-16 flex max-w-sm flex-col gap-3 p-4">
      <h1 className="text-3xl font-bold">Uni-Event</h1>
      {isNew && <input name="name" placeholder="Name (shown on leaderboard)" required className={card} />}
      <input name="email" type="email" placeholder="Email" required className={card} />
      <input name="password" type="password" placeholder="Password (8+ characters)" minLength={8} required className={card} />
      <p className="text-red-600">{error}</p>
      <button className={btn}>{isNew ? "Sign up" : "Sign in"}</button>
      <button type="button" onClick={() => setNew(!isNew)} className="underline">
        {isNew ? "I have an account" : "Create an account"}
      </button>
    </form>
  );
}

function Quiz({ game, done }: { game: Game; done: () => void }) {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [result, setResult] = useState<{ score: number; correct: number; total: number; xp: number }>();
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    api<Question[]>(`/api/games/${game.id}`).then(setQuestions).catch((e) => setError(e.message));
  }, [game.id]);

  async function submit() {
    setSending(true);
    try {
      setResult(await api(`/api/games/${game.id}/submit`, { answers }));
    } catch {
      setError("Could not submit. Try again.");
      setSending(false);
    }
  }

  if (result)
    return (
      <div className={card}>
        <p className="text-xl">{result.correct}/{result.total} correct, {result.score} points, +{result.xp} XP</p>
        <button onClick={done} className={btn}>Back</button>
      </div>
    );

  return (
    <div className="flex flex-col gap-4">
      <button onClick={done} className="self-start underline">Back</button>
      <h2 className="text-2xl font-bold">{game.title}</h2>
      {questions.map((q) => (
        <fieldset key={q.id} className={card}>
          <legend className="font-semibold">{q.text}</legend>
          {q.options.map((o) => (
            <label key={o.id} className="block">
              <input type="radio" name={`q${q.id}`} onChange={() => setAnswers((a) => ({ ...a, [q.id]: o.id }))} /> {o.text}
            </label>
          ))}
        </fieldset>
      ))}
      <p className="text-red-600">{error}</p>
      <button onClick={submit} disabled={sending || !questions.length || Object.keys(answers).length < questions.length} className={btn}>
        Submit
      </button>
    </div>
  );
}

function Home({ name }: { name: string }) {
  const [playing, setPlaying] = useState<Game>();
  const [games, setGames] = useState<Game[]>([]);
  const [me, setMe] = useState<{ xp: number; badges: string[] }>();
  const [board, setBoard] = useState<{ name: string; xp: number }[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    if (playing) return;
    const fail = (e: Error) => setError(e.message);
    api<Game[]>("/api/games").then(setGames).catch(fail);
    api<{ xp: number; badges: string[] }>("/api/me").then(setMe).catch(fail);
    api<{ name: string; xp: number }[]>("/api/leaderboard").then(setBoard).catch(fail);
  }, [playing]);

  return (
    <main className="mx-auto flex max-w-2xl flex-col gap-6 p-4">
      <header className="flex justify-between">
        <span>{name}: {me?.xp ?? 0} XP</span>
        <button onClick={() => auth.signOut()} className="underline">Sign out</button>
      </header>
      {playing ? (
        <Quiz game={playing} done={() => setPlaying(undefined)} />
      ) : (
        <>
          <p className="text-red-600">{error}</p>
          <section className="grid gap-3 sm:grid-cols-2">
            {games.map((g) => (
              <button key={g.id} onClick={() => setPlaying(g)} className={btn}>Play {g.title}</button>
            ))}
          </section>
          <p>Badges: {me?.badges.join(", ") || "none yet"}</p>
          <section className={card}>
            <h2 className="font-bold">Leaderboard</h2>
            <ol className="list-inside list-decimal">
              {board.map((r, i) => <li key={i}>{r.name}: {r.xp} XP</li>)}
            </ol>
          </section>
        </>
      )}
    </main>
  );
}

export default function App() {
  const { data, isPending } = auth.useSession();
  if (isPending) return <p className="p-4">Loading…</p>;
  return data ? <Home key={data.user.id} name={data.user.name} /> : <Login />;
}
