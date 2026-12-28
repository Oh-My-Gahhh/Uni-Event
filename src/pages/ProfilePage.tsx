import { useRef, useState } from 'react';
import {
  Award,
  BookOpen,
  Flame,
  Gamepad2,
  ImagePlus,
  Link2,
  Save,
  Shield,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { AVATAR_OPTIONS, BADGES, COURSES, GRADE_TRACKS, SUBJECT_META } from '@/data/mockData';
import { useAppStore } from '@/store/useAppStore';
import { processAvatarFile, validateAvatarUrl } from '@/lib/imageUpload';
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
  const [avatarImage, setAvatarImage] = useState<string | undefined>(profile.avatarImage);
  const [gradeTrack, setGradeTrack] = useState<GradeTrack>(profile.gradeTrack);

  const [showUrlInput, setShowUrlInput] = useState(false);
  const [urlDraft, setUrlDraft] = useState(
    profile.avatarImage && /^https?:\/\//i.test(profile.avatarImage) ? profile.avatarImage : ''
  );
  const [imageError, setImageError] = useState('');
  const [processingImage, setProcessingImage] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const levelInfo = getLevelFromXp(profile.xp);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setImageError('');
    setProcessingImage(true);
    try {
      const processed = await processAvatarFile(file);
      setAvatarImage(processed);
      setUrlDraft('');
      setShowUrlInput(false);
    } catch (err) {
      setImageError(err instanceof Error ? err.message : 'Failed to process image.');
    } finally {
      setProcessingImage(false);
    }
  };

  const handleApplyUrl = () => {
    setImageError('');
    try {
      const valid = validateAvatarUrl(urlDraft);
      if (!valid) {
        setAvatarImage(undefined);
      } else {
        setAvatarImage(valid);
      }
      setShowUrlInput(false);
    } catch (err) {
      setImageError(err instanceof Error ? err.message : 'Invalid image URL.');
    }
  };

  const handleRemoveImage = () => {
    setAvatarImage(undefined);
    setUrlDraft('');
    setImageError('');
    setShowUrlInput(false);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      name: name.trim() || profile.name,
      bio: bio.trim(),
      avatar,
      avatarImage,
      gradeTrack,
    });
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
      {/* Profile Hero */}
      <Card className="overflow-hidden border-brand-200 dark:border-brand-500/25">
        <div className="h-28 bg-byjus-hero" />
        <div className="px-6 pb-6 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="flex flex-col sm:flex-row sm:items-start gap-4 min-w-0">
            <div className="-mt-12 flex shrink-0 self-start rounded-full ring-4 ring-white dark:ring-[#17102E]">
              <AvatarWithFrame
                avatar={profile.avatar}
                image={profile.avatarImage}
                alt={profile.name}
                frame={profile.avatarFrame}
                size="xl"
              />
            </div>
            <div className="sm:pt-3.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-brand-900 dark:text-brand-50">
                  {profile.name}
                </h1>
                <Badge variant="solid">{profile.activeTitle}</Badge>
              </div>
              <p className="mt-0.5 text-xs font-semibold text-muted-foreground">{profile.handle}</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 sm:pt-4 shrink-0">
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
          { label: 'Total XP', val: profile.xp.toLocaleString(), icon: Sparkles, color: 'text-brand-600 dark:text-brand-300' },
          { label: 'Chapters', val: completedChapters.length, icon: BookOpen, color: 'text-sky-600 dark:text-sky-400' },
          { label: 'Games Played', val: gamesPlayed, icon: Gamepad2, color: 'text-fuchsia-600 dark:text-fuchsia-400' },
          { label: 'Badges', val: `${unlockedBadges.length}/${BADGES.length}`, icon: Award, color: 'text-amber-600 dark:text-amber-400' },
        ].map((st) => (
          <Card key={st.label} className="p-4 text-center">
            <st.icon className={cn('mx-auto h-5 w-5 mb-1', st.color)} />
            <p className="font-display text-2xl font-extrabold text-brand-900 dark:text-brand-50">{st.val}</p>
            <p className="text-xs text-muted-foreground">{st.label}</p>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        {/* Edit Profile Form */}
        <Card className="p-6">
          <h2 className="font-display text-xl font-extrabold text-brand-900 dark:text-brand-50 mb-4">
            Customize Learner Profile
          </h2>
          <form onSubmit={handleSave} className="space-y-4">
            {/* Custom Profile Image */}
            <div className="rounded-2xl border border-brand-100 bg-brand-50/50 p-4 dark:border-brand-500/20 dark:bg-[#20173D]/70">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-200 mb-3 block">
                Profile Picture
              </label>
              <div className="flex flex-wrap items-center gap-4">
                <AvatarWithFrame
                  avatar={avatar}
                  image={avatarImage}
                  alt={name || 'Profile preview'}
                  frame={profile.avatarFrame}
                  size="lg"
                />
                <div className="flex-1 min-w-[200px] space-y-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif"
                    onChange={handleFileChange}
                    className="hidden"
                    aria-label="Upload custom profile image"
                  />
                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="default"
                      disabled={processingImage}
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <ImagePlus className="h-4 w-4" />
                      {processingImage ? 'Processing…' : avatarImage ? 'Change Photo' : 'Upload Photo'}
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setImageError('');
                        setShowUrlInput((prev) => !prev);
                      }}
                    >
                      <Link2 className="h-4 w-4" /> Image URL
                    </Button>
                    {avatarImage && (
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={handleRemoveImage}
                        className="text-rose-600 hover:bg-rose-50 hover:text-rose-700 dark:text-rose-400 dark:hover:bg-rose-500/15 dark:hover:text-rose-300"
                      >
                        <Trash2 className="h-4 w-4" /> Remove
                      </Button>
                    )}
                  </div>
                  <p className="text-[11px] text-muted-foreground">
                    PNG, JPG, WebP, or GIF up to 5 MB (auto-cropped to square).
                  </p>
                </div>
              </div>

              {showUrlInput && (
                <div className="mt-3 flex flex-col sm:flex-row gap-2">
                  <Input
                    type="url"
                    value={urlDraft}
                    onChange={(e) => setUrlDraft(e.target.value)}
                    placeholder="https://example.com/your-photo.jpg"
                    className="h-9 text-xs"
                  />
                  <Button type="button" size="sm" variant="secondary" onClick={handleApplyUrl}>
                    Apply URL
                  </Button>
                </div>
              )}

              {imageError && (
                <p className="mt-2 text-xs font-semibold text-rose-600 dark:text-rose-400">
                  {imageError}
                </p>
              )}
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-200 mb-2 block">
                {avatarImage ? 'Or Switch to an Emoji Avatar' : 'Choose Avatar'}
              </label>
              <div className="flex flex-wrap gap-2">
                {AVATAR_OPTIONS.map((av) => (
                  <button
                    type="button"
                    key={av}
                    onClick={() => {
                      setAvatar(av);
                      setAvatarImage(undefined);
                      setUrlDraft('');
                      setImageError('');
                    }}
                    className={cn(
                      'flex h-11 w-11 items-center justify-center rounded-2xl text-2xl border-2 transition-all',
                      !avatarImage && avatar === av
                        ? 'border-brand-600 bg-brand-100 scale-110 shadow-sm dark:border-brand-400 dark:bg-brand-500/30'
                        : 'border-brand-100 bg-white hover:bg-brand-50 dark:border-brand-500/20 dark:bg-[#20173D] dark:hover:bg-[#2B1F50]'
                    )}
                  >
                    {av}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-200 mb-1 block">
                Display Name
              </label>
              <Input value={name} onChange={(e) => setName(e.target.value)} />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-200 mb-1 block">
                Bio
              </label>
              <Textarea value={bio} onChange={(e) => setBio(e.target.value)} />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-200 mb-1.5 block">
                Learning Track
              </label>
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
                        : 'border-brand-100 bg-white text-slate-700 hover:bg-brand-50 dark:border-brand-500/25 dark:bg-[#20173D] dark:text-slate-200 dark:hover:bg-[#2B1F50]'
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
          <h2 className="font-display text-xl font-extrabold text-brand-900 dark:text-brand-50">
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
                    <span className="flex items-center gap-1.5 text-brand-900 dark:text-brand-100">
                      <span>{SUBJECT_META[key].icon}</span> {SUBJECT_META[key].label}
                    </span>
                    <span className="text-brand-600 dark:text-brand-300">{pct}%</span>
                  </div>
                  <Progress value={pct} />
                </div>
              );
            })}
          </div>

          <div className="pt-4 border-t border-brand-100 dark:border-brand-500/20">
            <h3 className="font-display text-sm font-extrabold text-brand-900 dark:text-brand-50 mb-3">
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
