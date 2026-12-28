import { Outlet } from 'react-router-dom';
import { Navbar } from '@/components/layout/Navbar';
import { ToastContainer } from '@/components/shared/ToastContainer';
import { ConfettiBurst } from '@/components/shared/ConfettiBurst';

export function AppLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8FF] dark:bg-[#0E0920] transition-colors duration-200">
      <Navbar />
      <main className="flex-1 pb-20 lg:pb-12">
        <Outlet />
      </main>
      <footer className="hidden lg:block border-t border-brand-100 bg-white/80 dark:border-brand-500/20 dark:bg-[#140E29]/85 py-6">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 text-xs text-muted-foreground">
          <p className="font-medium">
            © {new Date().getFullYear()} <span className="font-bold text-brand-700 dark:text-brand-300">QuestLearn</span> — Interactive Learning • Phaser 2D Arcade • Community Platform
          </p>
          <p>Built with React • TypeScript • Vite • Tailwind • Zustand • TanStack Query • Phaser</p>
        </div>
      </footer>
      <ToastContainer />
      <ConfettiBurst />
    </div>
  );
}
