import { HashRouter, Route, Routes, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AppLayout } from '@/components/layout/AppLayout';
import { DashboardPage } from '@/pages/DashboardPage';
import { LearnHubPage } from '@/pages/LearnHubPage';
import { LessonPlayerPage } from '@/pages/LessonPlayerPage';
import { GameArcadePage } from '@/pages/GameArcadePage';
import { GamePlayPage } from '@/pages/GamePlayPage';
import { CompetePage } from '@/pages/CompetePage';
import { CommunityPage } from '@/pages/CommunityPage';
import { RewardsPage } from '@/pages/RewardsPage';
import { ProfilePage } from '@/pages/ProfilePage';
import { PracticePage } from '@/pages/PracticePage';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,
      refetchOnWindowFocus: false,
    },
  },
});

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <HashRouter>
        <Routes>
          <Route element={<AppLayout />}>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/login" element={<Navigate to="/dashboard" replace />} />
            <Route path="/signup" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/learn" element={<LearnHubPage />} />
            <Route path="/learn/:courseId" element={<LessonPlayerPage />} />
            <Route path="/practice" element={<PracticePage />} />
            <Route path="/games" element={<GameArcadePage />} />
            <Route path="/games/:gameId" element={<GamePlayPage />} />
            <Route path="/compete" element={<CompetePage />} />
            <Route path="/community" element={<CommunityPage />} />
            <Route path="/rewards" element={<RewardsPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Route>
        </Routes>
      </HashRouter>
    </QueryClientProvider>
  );
}

export default App;
