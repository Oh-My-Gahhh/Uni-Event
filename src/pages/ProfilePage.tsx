import { useState } from 'react';
import { Award, BookOpen, Flame, Gamepad2, Save, Shield, Sparkles } from 'lucide-react';
import { AVATAR_OPTIONS, BADGES, COURSES, GRADE_TRACKS, SUBJECT_META } from '@/data/mockData';
import { useAppStore } from '@/store/useAppStore';
import { getLevelFromXp, cn } from '@/lib/utils';
import { AvatarWithFrame } from '@/components/shared/AvatarWithFrame';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input, Textarea } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { GradeTrack, SubjectKey } from '@/types';

export function ProfilePage() {
  const profile = useAppStore((s) => s.profile);
  const updateProfile = useAppStore((s) => s.updateProfile);
  const completedChapters = useAppStore((s) => s.completedChapters);
  const gamesPlayed = useAppStore((s) => s.gamesPlayed);
  const unlockedBadges = useAppStore((s) => s.unlockedBadges);

  const [name, setName] = useState(profile.name);
  const [bio, setBio] = useState(profile.bio);
  const [avatar, setAvatar] = useState(profile.avatar);
  const [gradeTrack, setGradeTrack] = useState<GradeTrack>(profile.gradeTrack);

  const levelInfo = getLevelFromXp(profile.xp);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({ name: name.trim() || profile.name, bio: bio.trim(), avatar, gradeTrack });
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
      {/* Profile Hero */}
      <Card className="overflow-hidden border-brand-200">
        <div className="h-28 bg-byjus-hero" />
        <div className="px-6 pb-6 -mt-12 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="flex items-end gap-4">
            <AvatarWithFrame avatar={profile.avatar} frame={profile.avatarFrame} size="xl" />
            <div className="pb-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-brand-900">
                  {profile.name}
                </h1>
                <Badge variant="solid">{profile.activeTitle}</Badge>
              </div>
              <p className="text-xs font-semibold text-muted-foreground">{profile.handle}</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Badge variant="gold" className="px-3 py-1">
              <Sparkles className="h-3.5 w-3.5" /> Level {levelInfo.level}
            </Badge>
            <Badge variant="rose" className="px-3 py-1">
              <Flame className="h-3.5 w-3.5" /> {profile.streak}d Streak
            </Badge>
            <Badge variant="sky" className="px-3 py-1">
              <Shield className="h-3.5 w-3.5" /> {profile.streakFreezes} Freeze
            </Badge>
          </div>
        </div>
      </Card>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total XP', val: profile.xp.toLocaleString(), icon: Sparkles, color: 'text-brand-600' },
          { label: 'Chapters', val: completedChapters.length, icon: BookOpen, color: 'text-sky-600' },
          { label: 'Games Played', val: gamesPlayed, icon: Gamepad2, color: 'text-fuchsia-600' },
          { label: 'Badges', val: `${unlockedBadges.length}/${BADGES.length}`, icon: Award, color: 'text-amber-600' },
        ].map((st) => (
          <Card key={st.label} className="p-4 text-center">
            <st.icon className={cn('mx-auto h-5 w-5 mb-1', st.color)} />
            <p className="font-display text-2xl font-extrabold text-brand-900">{st.val}</p>
            <p className="text-xs text-muted-foreground">{st.label}</p>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        {/* Edit Profile Form */}
        <Card className="p-6">
          <h2 className="font-display text-xl font-extrabold text-brand-900 mb-4">
            Customize Learner Profile
          </h2>
          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="text-xs font-bold text-slate-700 mb-2 block">Choose Avatar</label>
              <div className="flex flex-wrap gap-2">
                {AVATAR_OPTIONS.map((av) => (
                  <button
                    type="button"
                    key={av}
                    onClick={() => setAvatar(av)}
                    className={cn(
                      'flex h-11 w-11 items-center justify-center rounded-2xl text-2xl border-2 transition-all',
                      avatar === av
                        ? 'border-brand-600 bg-brand-100 scale-110 shadow-sm'
                        : 'border-brand-100 bg-white hover:bg-brand-50'
                    )}
                  >
                    {av}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 mb-1 block">Display Name</label>
              <Input value={name} onChange={(e) => setName(e.target.value)} />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 mb-1 block">Bio</label>
              <Textarea value={bio} onChange={(e) => setBio(e.target.value)} />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 mb-1.5 block">Learning Track</label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {GRADE_TRACKS.map((tr) => (
                  <button
                    type="button"
                    key={tr.id}
                    onClick={() => setGradeTrack(tr.id)}
                    className={cn(
                      'rounded-xl border-2 p-2 text-center text-xs font-bold transition-all',
                      gradeTrack === tr.id
                        ? 'border-brand-600 bg-brand-600 text-white'
                        : 'border-brand-100 bg-white text-slate-700 hover:bg-brand-50'
                    )}
                  >
                    {tr.label}
                  </button>
                ))}
              </div>
            </div>

            <Button type="submit" size="lg">
              <Save className="h-4 w-4" /> Save Changes
            </Button>
          </form>
        </Card>

        {/* Subject Mastery Bars */}
        <Card className="p-6 space-y-4">
          <h2 className="font-display text-xl font-extrabold text-brand-900">
            Subject Mastery
          </h2>
          <div className="space-y-4">
            {(Object.keys(SUBJECT_META) as SubjectKey[]).map((key) => {
              const subjectCourses = COURSES.filter((c) => c.subject === key);
              const totalCh = subjectCourses.reduce((sum, c) => sum + c.chapters.length, 0) || 1;
              const doneCh = subjectCourses.reduce(
                (sum, c) => sum + c.chapters.filter((ch) => completedChapters.includes(ch.id)).length,
                0
              );
              const pct = Math.min(100, Math.round((doneCh / totalCh) * 100));
              return (
                <div key={key} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="flex items-center gap-1.5 text-brand-900">
                      <span>{SUBJECT_META[key].icon}</span> {SUBJECT_META[key].label}
                    </span>
                    <span className="text-brand-600">{pct}%</span>
                  </div>
                  <Progress value={pct} />
                </div>
              );
            })}
          </div>

          <div className="pt-4 border-t border-brand-100">
            <h3 className="font-display text-sm font-extrabold text-brand-900 mb-3">
              Earned Badges
            </h3>
            <div className="flex flex-wrap gap-2">
              {BADGES.filter((b) => unlockedBadges.includes(b.id)).map((b) => (
                <div
                  key={b.id}
                  title={b.description}
                  className={cn(
                    'flex items-center gap-1.5 rounded-full bg-gradient-to-r px-3 py-1.5 text-xs font-bold text-white shadow-sm',
                    b.color
                  )}
                >
                  <span>{b.icon}</span>
                  <span>{b.title}</span>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
