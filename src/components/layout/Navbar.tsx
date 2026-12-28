import { useState, useRef, useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  Bell,
  BookOpen,
  Coins,
  Compass,
  Flame,
  Gamepad2,
  Gift,
  LayoutDashboard,
  Sparkles,
  Trophy,
  Users,
  Brain,
} from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { cn, formatRelativeTime, getLevelFromXp } from '@/lib/utils';
import { AvatarWithFrame } from '@/components/shared/AvatarWithFrame';
import { ThemeToggle } from '@/components/shared/ThemeToggle';
import { Button } from '@/components/ui/button';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/learn', label: 'Learn', icon: BookOpen },
  { to: '/practice', label: 'Practice', icon: Brain },
  { to: '/games', label: 'Arcade', icon: Gamepad2 },
  { to: '/compete', label: 'Compete', icon: Trophy },
  { to: '/community', label: 'Community', icon: Users },
  { to: '/rewards', label: 'Rewards', icon: Gift },
];

export function Navbar() {
  const location = useLocation();
  const profile = useAppStore((s) => s.profile);
  const notifications = useAppStore((s) => s.notifications);
  const markAllRead = useAppStore((s) => s.markAllNotificationsRead);
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement | null>(null);

  const unreadCount = notifications.filter((n) => !n.read).length;
  const levelInfo = getLevelFromXp(profile.xp);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-brand-100/80 dark:border-brand-500/20 glass-panel">
        <div className="mx-auto flex min-h-16 flex-wrap py-2 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 group shrink-0">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-600 via-brand-500 to-fuchsia-600 text-white shadow-glow transition-transform group-hover:scale-105 group-hover:-rotate-3">
              <Sparkles className="h-5 w-5" />
            </div>
            <div className="leading-none">
              <span className="font-display text-lg font-extrabold tracking-tight text-brand-900 dark:text-white">
                Quest<span className="text-brand-600 dark:text-brand-400">Learn</span>
              </span>
              <span className="hidden sm:block text-[10px] font-semibold uppercase tracking-widest text-brand-500 dark:text-brand-300">
                Play • Learn • Rank
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex order-last w-full justify-center items-center gap-1">
            {NAV_ITEMS.map(({ to, label, icon: Icon }) => {
              const isActive = location.pathname.startsWith(to);
              return (
                <NavLink
                  key={to}
                  to={to}
                  title={label}
                  className={cn(
                    'flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-semibold transition-all duration-150',
                    isActive
                      ? 'bg-brand-100 text-brand-800 shadow-sm dark:bg-brand-500/25 dark:text-brand-100'
                      : 'text-slate-600 hover:bg-brand-50 hover:text-brand-700 dark:text-slate-300 dark:hover:bg-brand-500/15 dark:hover:text-brand-200'
                  )}
                >
                  <Icon className={cn('h-4 w-4', isActive ? 'text-brand-600 dark:text-brand-300' : 'text-slate-400 dark:text-slate-400')} />
                  {label}
                </NavLink>
              );
            })}
          </nav>

          {/* Right Status & Profile */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            {/* Streak Pill */}
            <div
              title={`${profile.streak}-day learning streak • ${profile.streakFreezes} freeze shields`}
              className="hidden sm:flex items-center gap-1 rounded-full border border-orange-200 bg-orange-50 px-2.5 py-1 text-xs font-bold text-orange-700 dark:border-orange-500/30 dark:bg-orange-500/15 dark:text-orange-300"
            >
              <Flame className="h-3.5 w-3.5 fill-orange-500 text-orange-500" />
              {profile.streak}
            </div>

            {/* Coins Pill */}
            <Link
              to="/rewards"
              className="flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-800 hover:bg-amber-100 transition-colors dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300 dark:hover:bg-amber-500/25"
            >
              <Coins className="h-3.5 w-3.5 text-amber-500" />
              {profile.coins}
            </Link>

            {/* Level / XP pill */}
            <Link
              to="/profile"
              className="hidden xl:flex items-center gap-2 rounded-full border border-brand-200 bg-brand-50 px-3 py-1 hover:bg-brand-100 transition-colors dark:border-brand-500/30 dark:bg-brand-500/15 dark:hover:bg-brand-500/25"
            >
              <span className="text-xs font-extrabold text-brand-700 dark:text-brand-200">LV {levelInfo.level}</span>
              <div className="h-1.5 w-14 overflow-hidden rounded-full bg-brand-200 dark:bg-brand-500/30">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-brand-600 to-fuchsia-500 transition-all duration-500"
                  style={{ width: `${levelInfo.progress}%` }}
                />
              </div>
              <span className="text-[11px] font-semibold text-brand-600 dark:text-brand-300">{profile.xp} XP</span>
            </Link>

            {/* Light / Dark Mode Toggle */}
            <ThemeToggle />

            {/* Notification Bell */}
            <div className="relative" ref={notifRef}>
              <button
                onClick={() => {
                  setNotifOpen((prev) => !prev);
                }}
                className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-brand-100 bg-white text-slate-600 hover:bg-brand-50 hover:text-brand-700 transition-colors dark:border-brand-500/30 dark:bg-[#20173D] dark:text-slate-200 dark:hover:bg-[#2D2252]"
                aria-label="Notifications"
              >
                <Bell className="h-4.5 w-4.5" />
                {unreadCount > 0 && (
                  <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white ring-2 ring-white dark:ring-[#20173D]">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 overflow-hidden rounded-2xl border border-brand-100 bg-white shadow-2xl animate-pop-in dark:border-brand-500/25 dark:bg-[#17102E]">
                  <div className="flex items-center justify-between border-b border-brand-100 dark:border-brand-500/20 px-4 py-3">
                    <h4 className="text-sm font-bold text-brand-900 dark:text-brand-50">Notifications</h4>
                    {unreadCount > 0 && (
                      <button
                        onClick={markAllRead}
                        className="text-xs font-semibold text-brand-600 dark:text-brand-300 hover:underline"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="max-h-80 overflow-y-auto divide-y divide-brand-50 dark:divide-brand-500/15">
                    {notifications.map((n) => (
                      <div
                        key={n.id}
                        className={cn(
                          'flex items-start gap-3 px-4 py-3 transition-colors',
                          !n.read ? 'bg-brand-50/60 dark:bg-brand-500/10' : 'bg-white dark:bg-[#17102E]'
                        )}
                      >
                        <span className="text-xl leading-none mt-0.5">{n.icon}</span>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-bold text-foreground">{n.title}</p>
                          <p className="text-xs text-muted-foreground mt-0.5 leading-snug">
                            {n.message}
                          </p>
                          <p className="text-[10px] text-muted-foreground/70 mt-1">
                            {formatRelativeTime(n.time)}
                          </p>
                        </div>
                        {!n.read && <span className="h-2 w-2 rounded-full bg-brand-600 mt-1.5" />}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Avatar Link */}
            <Link to="/profile" className="transition-transform hover:scale-105">
              <AvatarWithFrame
                avatar={profile.avatar}
                image={profile.avatarImage}
                alt={profile.name}
                frame={profile.avatarFrame}
                size="sm"
              />
            </Link>

            {location.pathname === '/' && (
              <Link to="/dashboard" className="hidden md:block">
                <Button size="sm" variant="default">
                  Start Quest
                </Button>
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 border-t border-brand-100 dark:border-brand-500/20 glass-panel lg:hidden">
        <div className="grid grid-cols-6 px-1 py-1.5">
          {[
            { to: '/', label: 'Home', icon: Compass },
            { to: '/dashboard', label: 'Dash', icon: LayoutDashboard },
            { to: '/learn', label: 'Learn', icon: BookOpen },
            { to: '/practice', label: 'Practice', icon: Brain },
            { to: '/practice', label: 'Quiz', icon: Brain },
            { to: '/games', label: 'Play', icon: Gamepad2 },
            { to: '/compete', label: 'Rank', icon: Trophy },
            { to: '/community', label: 'Squad', icon: Users },
          ].map(({ to, label, icon: Icon }) => {
            const active = to === '/' ? location.pathname === '/' : location.pathname.startsWith(to);
            return (
              <Link
                key={to}
                to={to}
                className={cn(
                  'flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[10px] font-semibold transition-colors',
                  active ? 'text-brand-700 bg-brand-50 dark:text-brand-200 dark:bg-brand-500/20' : 'text-slate-500 dark:text-slate-400'
                )}
              >
                <Icon className="h-4.5 w-4.5" />
                <span>{label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
