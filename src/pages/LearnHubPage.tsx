import { useState, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Bookmark,
  Clock,
  Search,
  Sparkles,
  Star,
  Users,
} from 'lucide-react';
import { api } from '@/services/api';
import { SUBJECT_META } from '@/data/mockData';
import { SubjectKey } from '@/types';
import { useAppStore } from '@/store/useAppStore';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { cn, formatNumber } from '@/lib/utils';

export function LearnHubPage() {
  const [searchParams] = useSearchParams();
  const initialSubject = (searchParams.get('subject') as SubjectKey | null) || 'all';
  const [subject, setSubject] = useState<'all' | SubjectKey>(initialSubject);
  const [query, setQuery] = useState('');
  const [savedOnly, setSavedOnly] = useState(false);

  const completedChapters = useAppStore((s) => s.completedChapters);
  const bookmarkedCourses = useAppStore((s) => s.bookmarkedCourses);
  const toggleBookmark = useAppStore((s) => s.toggleBookmarkCourse);

  const { data: courses = [], isLoading } = useQuery({
    queryKey: ['courses'],
    queryFn: api.fetchCourses,
  });

  const filtered = useMemo(() => {
    return courses.filter((c) => {
      if (subject !== 'all' && c.subject !== subject) return false;
      if (savedOnly && !bookmarkedCourses.includes(c.id)) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        return c.title.toLowerCase().includes(q) || c.subtitle.toLowerCase().includes(q);
      }
      return true;
    });
  }, [courses, subject, query, savedOnly, bookmarkedCourses]);

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
      {/* Header Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-brand-700 via-purple-700 to-fuchsia-600 p-6 sm:p-8 text-white shadow-glow">
        <Badge variant="glass" className="mb-2">
          <Sparkles className="h-3.5 w-3.5 text-amber-300" /> Interactive Visual Courses
        </Badge>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold">Learn Hub</h1>
        <p className="mt-2 max-w-2xl text-sm sm:text-base text-purple-100/95">
          Every course pairs hands-on interactive simulations with instant concept quizzes and a
          matching Phaser 2D arcade game.
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setSubject('all')}
            className={cn(
              'rounded-full px-4 py-1.5 text-xs font-bold transition-all border',
              subject === 'all'
                ? 'bg-brand-600 border-brand-600 text-white shadow-sm'
                : 'bg-white border-brand-200 text-slate-700 hover:bg-brand-50 dark:border-brand-500/30 dark:bg-[#17102E] dark:text-slate-200 dark:hover:bg-[#20173D]'
            )}
          >
            All Subjects
          </button>
          {(Object.keys(SUBJECT_META) as SubjectKey[]).map((key) => (
            <button
              key={key}
              onClick={() => setSubject(key)}
              className={cn(
                'rounded-full px-3.5 py-1.5 text-xs font-bold transition-all border flex items-center gap-1',
                subject === key
                  ? 'bg-brand-600 border-brand-600 text-white shadow-sm'
                  : 'bg-white border-brand-200 text-slate-700 hover:bg-brand-50 dark:border-brand-500/30 dark:bg-[#17102E] dark:text-slate-200 dark:hover:bg-[#20173D]'
              )}
            >
              <span>{SUBJECT_META[key].icon}</span>
              <span>{SUBJECT_META[key].label}</span>
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <div className="relative flex-1 md:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search topics..."
              className="pl-9 h-10"
            />
          </div>
          <Button
            size="sm"
            variant={savedOnly ? 'default' : 'outline'}
            onClick={() => setSavedOnly((v) => !v)}
            className="h-10"
          >
            <Bookmark className={cn('h-4 w-4', savedOnly && 'fill-current')} />
            Saved
          </Button>
        </div>
      </div>

      {/* Course Grid */}
      {isLoading ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-80 rounded-3xl bg-brand-100/60 dark:bg-brand-500/15 animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <Card className="p-12 text-center">
          <p className="text-4xl mb-3">🔍</p>
          <h3 className="font-display text-lg font-bold text-brand-900 dark:text-brand-50">No matching courses</h3>
          <p className="text-sm text-muted-foreground mt-1">
            Try clearing your search or switching subject filters.
          </p>
          <Button
            className="mt-4"
            variant="secondary"
            onClick={() => {
              setQuery('');
              setSubject('all');
              setSavedOnly(false);
            }}
          >
            Reset Filters
          </Button>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((course) => {
            const doneCount = course.chapters.filter((ch) => completedChapters.includes(ch.id)).length;
            const pct = Math.round((doneCount / course.chapters.length) * 100);
            const saved = bookmarkedCourses.includes(course.id);

            return (
              <Card
                key={course.id}
                className="group flex flex-col overflow-hidden hover:-translate-y-1.5 hover:shadow-soft hover:border-brand-300"
              >
                <div className={cn('relative bg-gradient-to-br p-5 text-white', course.gradient)}>
                  <div className="flex items-center justify-between mb-4">
                    <Badge variant="glass">{SUBJECT_META[course.subject].label}</Badge>
                    <button
                      onClick={() => toggleBookmark(course.id)}
                      className="rounded-full bg-white/20 p-1.5 backdrop-blur-sm hover:bg-white/30 transition-colors"
                      aria-label="Bookmark course"
                    >
                      <Bookmark className={cn('h-4 w-4', saved && 'fill-amber-300 text-amber-300')} />
                    </button>
                  </div>
                  <div className="flex items-end justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-white/80">
                        {course.difficulty}
                      </span>
                      <h3 className="font-display text-xl font-extrabold leading-tight mt-0.5">
                        {course.title}
                      </h3>
                    </div>
                    <span className="text-4xl transition-transform group-hover:scale-110">
                      {course.icon}
                    </span>
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <p className="text-sm text-muted-foreground leading-relaxed mb-4">
                    {course.subtitle}
                  </p>

                  <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-slate-600 dark:text-slate-300 mb-4">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-brand-500 dark:text-brand-300" /> {course.duration}
                    </span>
                    <span className="flex items-center gap-1">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" /> {course.rating}
                    </span>
                    <span className="flex items-center gap-1">
                      <Users className="h-3.5 w-3.5 text-sky-500 dark:text-sky-400" /> {formatNumber(course.learners)}
                    </span>
                  </div>

                  <div className="mt-auto space-y-3">
                    <div>
                      <div className="flex justify-between text-xs font-bold mb-1.5">
                        <span className="text-brand-700 dark:text-brand-300">{doneCount}/{course.chapters.length} chapters</span>
                        <span className="text-amber-600 dark:text-amber-400">+{course.xpReward} XP</span>
                      </div>
                      <Progress value={pct} />
                    </div>
                    <Link to={`/learn/${course.id}`} className="block">
                      <Button className="w-full" variant={pct === 100 ? 'emerald' : 'default'}>
                        {pct === 100 ? 'Review Course' : pct > 0 ? 'Continue Learning' : 'Start Learning'}
                      </Button>
                    </Link>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
