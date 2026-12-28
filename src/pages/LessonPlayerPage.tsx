import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Gamepad2,
  Lightbulb,
  Share2,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { COURSES, SUBJECT_META } from '@/data/mockData';
import { useAppStore } from '@/store/useAppStore';
import { InteractiveVisualLab } from '@/components/learn/InteractiveVisualLab';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';

export function LessonPlayerPage() {
  const { courseId } = useParams();
  const course = COURSES.find((c) => c.id === courseId) || COURSES[0];

  const completedChapters = useAppStore((s) => s.completedChapters);
  const completeChapter = useAppStore((s) => s.completeChapter);
  const addPost = useAppStore((s) => s.addPost);

  const [chapterIdx, setChapterIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);

  const chapter = course.chapters[chapterIdx];
  const isCompleted = completedChapters.includes(chapter.id);
  const isCorrect = selectedOption === chapter.quiz.correctIndex;

  useEffect(() => {
    setSelectedOption(null);
  }, [chapterIdx, course.id]);

  const courseDoneCount = course.chapters.filter((ch) => completedChapters.includes(ch.id)).length;
  const pct = Math.round((courseDoneCount / course.chapters.length) * 100);

  const handleComplete = () => {
    completeChapter(course.id, chapter.id, chapter.quiz.xp + 50, 25);
  };

  const handleShareAchievement = () => {
    addPost({
      category: 'Achievement',
      title: `Completed "${chapter.title}" in ${course.title}!`,
      content: `Loved the interactive lab in this chapter — visual learning really makes concepts stick! Who else is learning ${SUBJECT_META[course.subject].label} this week?`,
      tags: [SUBJECT_META[course.subject].label.replace(/\s+/g, ''), 'LessonComplete', 'VisualLearning'],
      achievementCard: {
        icon: course.icon,
        label: course.title,
        metric: `Chapter ${chapterIdx + 1} Mastered • +${chapter.quiz.xp + 50} XP`,
        gradient: course.gradient,
      },
    });
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
      {/* Breadcrumb */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/learn"
          className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-700 dark:text-brand-300 hover:underline"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Learn Hub
        </Link>
        <div className="flex items-center gap-2">
          <Link to={`/games/${course.recommendedGameId}`}>
            <Button size="sm" variant="gold">
              <Gamepad2 className="h-4 w-4" /> Practice in Arcade
            </Button>
          </Link>
          <Button size="sm" variant="outline" onClick={handleShareAchievement}>
            <Share2 className="h-4 w-4" /> Share
          </Button>
        </div>
      </div>

      {/* Main Split Layout */}
      <div className="grid gap-6 lg:grid-cols-[290px_1fr]">
        {/* Chapter Roadmap Sidebar */}
        <Card className="p-5 h-fit lg:sticky lg:top-24">
          <div className={cn('rounded-2xl bg-gradient-to-br p-4 text-white mb-4', course.gradient)}>
            <span className="text-2xl">{course.icon}</span>
            <h2 className="font-display text-base font-extrabold mt-1 leading-tight">
              {course.title}
            </h2>
            <div className="mt-3">
              <div className="flex justify-between text-[11px] font-bold mb-1">
                <span>{courseDoneCount}/{course.chapters.length} Done</span>
                <span>{pct}%</span>
              </div>
              <Progress value={pct} className="bg-white/25 h-1.5" indicatorClassName="bg-amber-300" />
            </div>
          </div>

          <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2.5">
            Chapter Roadmap
          </p>
          <div className="space-y-2">
            {course.chapters.map((ch, idx) => {
              const done = completedChapters.includes(ch.id);
              const active = idx === chapterIdx;
              return (
                <button
                  key={ch.id}
                  onClick={() => setChapterIdx(idx)}
                  className={cn(
                    'flex w-full items-start gap-2.5 rounded-xl border p-3 text-left transition-all',
                    active
                      ? 'border-brand-500 bg-brand-50 shadow-sm dark:bg-brand-500/20'
                      : 'border-brand-100 bg-white hover:bg-brand-50/40 dark:border-brand-500/20 dark:bg-[#20173D]/50 dark:hover:bg-[#20173D]'
                  )}
                >
                  <div className="mt-0.5 shrink-0">
                    {done ? (
                      <CheckCircle2 className="h-4.5 w-4.5 text-emerald-500" />
                    ) : (
                      <span
                        className={cn(
                          'flex h-4.5 w-4.5 items-center justify-center rounded-full text-[10px] font-extrabold',
                          active ? 'bg-brand-600 text-white' : 'bg-brand-100 text-brand-700 dark:bg-brand-500/25 dark:text-brand-200'
                        )}
                      >
                        {idx + 1}
                      </span>
                    )}
                  </div>
                  <div>
                    <p className={cn('text-xs font-bold leading-snug', active ? 'text-brand-900 dark:text-brand-50' : 'text-slate-700 dark:text-slate-300')}>
                      {ch.title}
                    </p>
                    <p className="text-[10px] text-muted-foreground mt-0.5">{ch.duration}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </Card>

        {/* Lesson Content Card */}
        <div className="space-y-6">
          <Card className="p-6 sm:p-8 space-y-6">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <Badge variant="default">Chapter {chapterIdx + 1}</Badge>
                <Badge variant="outline">{chapter.duration}</Badge>
                {isCompleted && <Badge variant="emerald">✓ Completed</Badge>}
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-brand-900 dark:text-brand-50">
                {chapter.title}
              </h1>
              <p className="mt-3 text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
                {chapter.summary}
              </p>
            </div>

            {/* Key Formula / Snippet Banner */}
            {chapter.formulaOrSnippet && (
              <div className="rounded-2xl bg-[#1E1433] px-5 py-3.5 text-center font-mono text-sm sm:text-base font-bold text-amber-300 shadow-inner">
                {chapter.formulaOrSnippet}
              </div>
            )}

            {/* Interactive Visual Lab */}
            <InteractiveVisualLab visualType={chapter.visualType} />

            {/* Key Takeaways */}
            <div className="grid gap-4 md:grid-cols-[1.2fr_0.8fr]">
              <div className="rounded-2xl border border-brand-100 bg-brand-50/50 p-4 dark:border-brand-500/20 dark:bg-[#20173D]/60">
                <h3 className="font-display text-sm font-extrabold text-brand-900 dark:text-brand-50 mb-2.5">
                  Key Concept Takeaways
                </h3>
                <ul className="space-y-2">
                  {chapter.keyTakeaways.map((tip) => (
                    <li key={tip} className="flex items-start gap-2 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                      <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50 to-orange-50 p-4 flex flex-col justify-center dark:border-amber-500/30 dark:from-amber-950/40 dark:to-orange-950/30">
                <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-amber-700 dark:text-amber-300 mb-1.5">
                  <Lightbulb className="h-4 w-4" /> Mind-Blowing Fact
                </div>
                <p className="text-xs sm:text-sm font-medium text-amber-950 dark:text-amber-100 leading-relaxed">
                  {chapter.funFact}
                </p>
              </div>
            </div>

            {/* Inline Quick-Check Quiz */}
            <div className="rounded-2xl border-2 border-brand-200 bg-white p-5 dark:border-brand-500/30 dark:bg-[#20173D]/60">
              <div className="flex items-center justify-between mb-3">
                <Badge variant="solid">
                  <Sparkles className="h-3 w-3" /> Quick Concept Check
                </Badge>
                <span className="text-xs font-bold text-amber-600 dark:text-amber-400">+{chapter.quiz.xp} XP</span>
              </div>
              <h3 className="font-display text-base sm:text-lg font-extrabold text-brand-900 dark:text-brand-50 mb-4">
                {chapter.quiz.question}
              </h3>

              <div className="grid gap-2.5 sm:grid-cols-2">
                {chapter.quiz.options.map((opt, i) => {
                  const chosen = selectedOption === i;
                  const right = i === chapter.quiz.correctIndex;
                  return (
                    <button
                      key={opt}
                      onClick={() => {
                        if (selectedOption === null) setSelectedOption(i);
                      }}
                      className={cn(
                        'flex items-center justify-between rounded-xl border-2 px-4 py-3 text-left text-sm font-semibold transition-all',
                        selectedOption === null
                          ? 'border-brand-100 bg-brand-50/40 hover:border-brand-400 hover:bg-brand-50 dark:border-brand-500/25 dark:bg-[#17102E] dark:text-slate-100 dark:hover:border-brand-400 dark:hover:bg-[#2B1F50]'
                          : right
                            ? 'border-emerald-500 bg-emerald-50 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200'
                            : chosen
                              ? 'border-rose-400 bg-rose-50 text-rose-700 dark:bg-rose-500/20 dark:text-rose-200'
                              : 'border-slate-100 bg-slate-50 text-slate-400 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-500'
                      )}
                    >
                      <span>{opt}</span>
                      {selectedOption !== null && right && <CheckCircle2 className="h-4.5 w-4.5 text-emerald-600 shrink-0" />}
                      {selectedOption !== null && chosen && !right && <XCircle className="h-4.5 w-4.5 text-rose-500 shrink-0" />}
                    </button>
                  );
                })}
              </div>

              {selectedOption !== null && (
                <div className="mt-4 rounded-xl bg-brand-50 p-3.5 text-xs sm:text-sm text-brand-900 dark:bg-brand-500/15 dark:text-brand-100 animate-pop-in">
                  <span className="font-bold">
                    {isCorrect ? '🎉 Nailed it! ' : '💡 Close! '}
                  </span>
                  {chapter.quiz.explanation}
                </div>
              )}
            </div>

            {/* Footer Controls */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-brand-100 dark:border-brand-500/20">
              <Button
                variant="outline"
                disabled={chapterIdx === 0}
                onClick={() => setChapterIdx((i) => Math.max(0, i - 1))}
              >
                <ArrowLeft className="h-4 w-4" /> Previous
              </Button>

              <div className="flex flex-wrap items-center gap-2.5">
                <Button
                  variant={isCompleted ? 'emerald' : 'gold'}
                  onClick={handleComplete}
                >
                  <CheckCircle2 className="h-4 w-4" />
                  {isCompleted ? 'Completed ✓' : `Complete Chapter (+${chapter.quiz.xp + 50} XP)`}
                </Button>
                {chapterIdx < course.chapters.length - 1 ? (
                  <Button onClick={() => setChapterIdx((i) => i + 1)}>
                    Next Chapter <ArrowRight className="h-4 w-4" />
                  </Button>
                ) : (
                  <Link to={`/games/${course.recommendedGameId}`}>
                    <Button>
                      Play Matching Game <Gamepad2 className="h-4 w-4" />
                    </Button>
                  </Link>
                )}
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
