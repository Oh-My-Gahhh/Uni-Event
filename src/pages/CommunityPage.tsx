import { useState, useMemo } from 'react';
import {
  Bookmark,
  Heart,
  MessageCircle,
  Plus,
  Send,
  Sparkles,
  TrendingUp,
  Users,
} from 'lucide-react';
import { STUDY_SQUADS } from '@/data/mockData';
import { useAppStore } from '@/store/useAppStore';
import { CommunityPost } from '@/types';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input, Textarea } from '@/components/ui/input';
import { Modal } from '@/components/ui/modal';
import { cn, formatRelativeTime } from '@/lib/utils';

type CategoryFilter = 'All' | CommunityPost['category'];

export function CommunityPage() {
  const posts = useAppStore((s) => s.posts);
  const profile = useAppStore((s) => s.profile);
  const addPost = useAppStore((s) => s.addPost);
  const toggleLike = useAppStore((s) => s.toggleLikePost);
  const toggleBookmark = useAppStore((s) => s.toggleBookmarkPost);
  const addComment = useAppStore((s) => s.addComment);
  const joinedSquads = useAppStore((s) => s.joinedSquads);
  const toggleJoinSquad = useAppStore((s) => s.toggleJoinSquad);
  const gameHighScores = useAppStore((s) => s.gameHighScores);

  const [category, setCategory] = useState<CategoryFilter>('All');
  const [expandedComments, setExpandedComments] = useState<Record<string, boolean>>({ p1: true });
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});
  const [composerOpen, setComposerOpen] = useState(false);

  // Composer form
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [postCat, setPostCat] = useState<CommunityPost['category']>('Study Tip');
  const [tagsText, setTagsText] = useState('StudyTips, QuestLearn');
  const [attachScore, setAttachScore] = useState(false);

  const filtered = useMemo(() => {
    if (category === 'All') return posts;
    return posts.filter((p) => p.category === category);
  }, [posts, category]);

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    const bestMath = gameHighScores['math-blaster'] || 0;
    addPost({
      category: postCat,
      title: title.trim(),
      content: content.trim(),
      tags: tagsText
        .split(',')
        .map((t) => t.trim().replace(/^#/, ''))
        .filter(Boolean)
        .slice(0, 4),
      achievementCard: attachScore
        ? {
            icon: '🚀',
            label: 'Math Blaster Galaxy',
            metric: `Personal Best: ${bestMath} PTS`,
            gradient: 'from-violet-600 via-purple-600 to-fuchsia-600',
          }
        : undefined,
    });
    setTitle('');
    setContent('');
    setAttachScore(false);
    setComposerOpen(false);
  };

  const submitComment = (postId: string) => {
    const draft = commentDrafts[postId]?.trim();
    if (!draft) return;
    addComment(postId, draft);
    setCommentDrafts((d) => ({ ...d, [postId]: '' }));
    setExpandedComments((e) => ({ ...e, [postId]: true }));
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-3xl bg-gradient-to-r from-brand-700 via-fuchsia-600 to-rose-500 p-6 sm:p-8 text-white shadow-glow">
        <div>
          <Badge variant="glass" className="mb-2">
            <Users className="h-3.5 w-3.5 text-amber-300" /> Squads • Q&A • Achievements
          </Badge>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold">Community Hub</h1>
          <p className="mt-1.5 max-w-xl text-sm sm:text-base text-purple-100/95">
            Share game high scores, trade visual study hacks, ask tough questions, and level up
            alongside fellow learners!
          </p>
        </div>
        <Button variant="gold" size="lg" onClick={() => setComposerOpen(true)}>
          <Plus className="h-5 w-5" /> Create Post
        </Button>
      </div>

      {/* Category Pills */}
      <div className="flex flex-wrap gap-2">
        {(['All', 'Achievement', 'Study Tip', 'Q&A', 'Showcase'] as CategoryFilter[]).map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={cn(
              'rounded-full px-4 py-1.5 text-xs font-bold border transition-all',
              category === cat
                ? 'bg-brand-600 border-brand-600 text-white shadow-sm'
                : 'bg-white border-brand-200 text-slate-700 hover:bg-brand-50 dark:border-brand-500/30 dark:bg-[#17102E] dark:text-slate-200 dark:hover:bg-[#20173D]'
            )}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.45fr_0.75fr]">
        {/* Posts Feed */}
        <div className="space-y-5">
          {filtered.map((post) => {
            const commentsOpen = !!expandedComments[post.id];
            const catVariant =
              post.category === 'Achievement'
                ? 'gold'
                : post.category === 'Q&A'
                  ? 'sky'
                  : post.category === 'Study Tip'
                    ? 'emerald'
                    : 'default';

            const postImg =
              post.authorAvatarImage || (post.author === profile.name ? profile.avatarImage : undefined);

            return (
              <Card key={post.id} className="p-5 sm:p-6 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-brand-100 text-2xl dark:bg-brand-500/20">
                      {postImg ? (
                        <img src={postImg} alt={post.author} className="h-full w-full object-cover" />
                      ) : (
                        post.authorAvatar
                      )}
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-display text-sm font-extrabold text-brand-900 dark:text-brand-50">
                          {post.author}
                        </span>
                        <Badge variant="outline" className="text-[10px] py-0 px-2">
                          {post.authorBadge}
                        </Badge>
                      </div>
                      <p className="text-[11px] text-muted-foreground">
                        {post.grade} • {formatRelativeTime(post.createdAt)}
                      </p>
                    </div>
                  </div>
                  <Badge variant={catVariant}>{post.category}</Badge>
                </div>

                <div>
                  <h3 className="font-display text-lg font-extrabold text-brand-900 dark:text-brand-50 leading-snug">
                    {post.title}
                  </h3>
                  <p className="mt-1.5 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{post.content}</p>
                </div>

                {post.achievementCard && (
                  <div
                    className={cn(
                      'flex items-center justify-between rounded-2xl bg-gradient-to-r p-4 text-white shadow-md',
                      post.achievementCard.gradient
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/20 text-2xl backdrop-blur-sm">
                        {post.achievementCard.icon}
                      </span>
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-amber-200">
                          Verified Achievement
                        </p>
                        <p className="font-display text-base font-extrabold">
                          {post.achievementCard.label}
                        </p>
                      </div>
                    </div>
                    <Badge variant="glass" className="text-xs font-extrabold">
                      {post.achievementCard.metric}
                    </Badge>
                  </div>
                )}

                {post.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {post.tags.map((t) => (
                      <span
                        key={t}
                        className="rounded-lg bg-brand-50 px-2.5 py-0.5 text-[11px] font-semibold text-brand-600 dark:bg-brand-500/15 dark:text-brand-300"
                      >
                        #{t}
                      </span>
                    ))}
                  </div>
                )}

                {/* Actions */}
                <div className="flex items-center justify-between border-t border-brand-100 dark:border-brand-500/20 pt-3">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => toggleLike(post.id)}
                      className={cn(
                        'flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition-all',
                        post.likedByMe
                          ? 'bg-rose-50 text-rose-600 dark:bg-rose-500/20 dark:text-rose-300'
                          : 'text-slate-600 hover:bg-brand-50 dark:text-slate-300 dark:hover:bg-brand-500/15'
                      )}
                    >
                      <Heart className={cn('h-4 w-4', post.likedByMe && 'fill-rose-500')} />
                      {post.likes}
                    </button>
                    <button
                      onClick={() =>
                        setExpandedComments((prev) => ({ ...prev, [post.id]: !prev[post.id] }))
                      }
                      className="flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-brand-50 dark:text-slate-300 dark:hover:bg-brand-500/15"
                    >
                      <MessageCircle className="h-4 w-4" />
                      {post.comments.length}
                    </button>
                  </div>
                  <button
                    onClick={() => toggleBookmark(post.id)}
                    className={cn(
                      'rounded-xl p-2 transition-colors',
                      post.bookmarked ? 'text-brand-600 bg-brand-50 dark:text-brand-300 dark:bg-brand-500/20' : 'text-slate-400 hover:bg-brand-50 dark:hover:bg-brand-500/15'
                    )}
                    aria-label="Save post"
                  >
                    <Bookmark className={cn('h-4 w-4', post.bookmarked && 'fill-brand-600 dark:fill-brand-300')} />
                  </button>
                </div>

                {/* Comments Thread */}
                {commentsOpen && (
                  <div className="space-y-3 rounded-2xl bg-brand-50/50 p-3.5 border border-brand-100 dark:border-brand-500/20 dark:bg-[#20173D]/60">
                    {post.comments.map((c) => {
                      const cImg =
                        c.avatarImage || (c.author === profile.name ? profile.avatarImage : undefined);
                      return (
                        <div key={c.id} className="flex items-start gap-2.5">
                          {cImg ? (
                            <img
                              src={cImg}
                              alt={c.author}
                              className="h-7 w-7 shrink-0 rounded-full object-cover mt-0.5 ring-1 ring-brand-200 dark:ring-brand-500/30"
                            />
                          ) : (
                            <span className="text-lg leading-none mt-0.5">{c.avatar}</span>
                          )}
                          <div className="flex-1 rounded-xl bg-white px-3 py-2 border border-brand-100/80 dark:border-brand-500/20 dark:bg-[#17102E]">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-bold text-brand-900 dark:text-brand-50">{c.author}</span>
                              <span className="text-[10px] text-muted-foreground">
                                {formatRelativeTime(c.createdAt)}
                              </span>
                            </div>
                            <p className="text-xs text-slate-700 dark:text-slate-300 mt-0.5">{c.content}</p>
                          </div>
                        </div>
                      );
                    })}
                    <div className="flex items-center gap-2 pt-1">
                      <Input
                        value={commentDrafts[post.id] || ''}
                        onChange={(e) =>
                          setCommentDrafts((d) => ({ ...d, [post.id]: e.target.value }))
                        }
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') submitComment(post.id);
                        }}
                        placeholder="Write an encouraging reply..."
                        className="h-9 text-xs"
                      />
                      <Button size="sm" onClick={() => submitComment(post.id)}>
                        <Send className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                )}
              </Card>
            );
          })}
        </div>

        {/* Right Sidebar */}
        <div className="space-y-5">
          <Card className="p-5 space-y-3">
            <h3 className="font-display text-base font-extrabold text-brand-900 dark:text-brand-50 flex items-center gap-2">
              <TrendingUp className="h-4.5 w-4.5 text-brand-600 dark:text-brand-300" /> Trending Topics
            </h3>
            <div className="flex flex-wrap gap-2">
              {['#MathBlaster', '#VisualAlgebra', '#BinarySearch', '#BoardPrep', '#SpeedMath', '#Streak7'].map((tag) => (
                <Badge key={tag} variant="default" className="cursor-pointer hover:bg-brand-200 dark:hover:bg-brand-500/30">
                  {tag}
                </Badge>
              ))}
            </div>
          </Card>

          <Card className="p-5 space-y-3.5">
            <h3 className="font-display text-base font-extrabold text-brand-900 dark:text-brand-50 flex items-center gap-2">
              <Sparkles className="h-4.5 w-4.5 text-amber-500" /> Study Squads
            </h3>
            <div className="space-y-3">
              {STUDY_SQUADS.map((sq) => {
                const joined = joinedSquads.includes(sq.id);
                return (
                  <div
                    key={sq.id}
                    className="flex items-center justify-between gap-2 rounded-2xl border border-brand-100 bg-brand-50/40 p-3 dark:border-brand-500/20 dark:bg-[#20173D]/60"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="text-2xl">{sq.icon}</span>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-brand-900 dark:text-brand-50 truncate">{sq.name}</p>
                        <p className="text-[10px] text-muted-foreground">
                          {sq.members} members • {sq.topic}
                        </p>
                      </div>
                    </div>
                    <Button
                      size="sm"
                      variant={joined ? 'secondary' : 'default'}
                      onClick={() => toggleJoinSquad(sq.id)}
                    >
                      {joined ? 'Joined' : 'Join'}
                    </Button>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      </div>

      {/* Create Post Modal */}
      <Modal open={composerOpen} onClose={() => setComposerOpen(false)}>
        <form onSubmit={handlePublish} className="space-y-4">
          <div>
            <h2 className="font-display text-2xl font-extrabold text-brand-900 dark:text-brand-50">
              Share with QuestLearn
            </h2>
            <p className="text-xs text-muted-foreground">
              Posting earns +25 XP and +10 Quest Coins!
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {(['Study Tip', 'Achievement', 'Q&A', 'Showcase'] as CommunityPost['category'][]).map(
              (c) => (
                <button
                  type="button"
                  key={c}
                  onClick={() => setPostCat(c)}
                  className={cn(
                    'rounded-full px-3 py-1 text-xs font-bold border transition-all',
                    postCat === c
                      ? 'bg-brand-600 border-brand-600 text-white'
                      : 'border-brand-200 text-slate-600 dark:border-brand-500/30 dark:text-slate-300'
                  )}
                >
                  {c}
                </button>
              )
            )}
          </div>

          <Input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Catchy title or question..."
          />
          <Textarea
            required
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Share your insight, strategy, or ask the community for help..."
          />
          <Input
            value={tagsText}
            onChange={(e) => setTagsText(e.target.value)}
            placeholder="Tags separated by commas"
          />
          <label className="flex items-center gap-2 text-xs font-semibold text-brand-800 dark:text-brand-200 cursor-pointer">
            <input
              type="checkbox"
              checked={attachScore}
              onChange={(e) => setAttachScore(e.target.checked)}
              className="rounded accent-brand-600"
            />
            Attach my Math Blaster high score card ({gameHighScores['math-blaster'] || 0} PTS)
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setComposerOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="gold">
              Publish Post (+25 XP)
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
