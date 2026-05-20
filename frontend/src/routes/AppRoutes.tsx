import { Routes, Route, Navigate } from 'react-router-dom';
import { ProtectedRoute } from './ProtectedRoute';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { LoginPage } from '@/pages/LoginPage';
import { RegisterPage } from '@/pages/RegisterPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { QuestionsPage } from '@/pages/QuestionsPage';
import { ExamsPage } from '@/pages/ExamsPage';
import { MyExamsPage } from '@/pages/MyExamsPage';
import { ExamTakePage } from '@/pages/ExamTakePage';
import { ResultsPage, ResultDetailPage } from '@/pages/ResultsPage';
import { ProfilePage } from '@/pages/ProfilePage';
import { UsersPage } from '@/pages/UsersPage';
import { BatchesPage } from '@/pages/BatchesPage';
import { useAuthStore } from '@/store/authStore';

function HomeRedirect() {
  const token = useAuthStore((s) => s.token);
  return <Navigate to={token ? '/dashboard' : '/login'} replace />;
}

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomeRedirect />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      <Route
        path="/exam/:examId/take"
        element={
          <ProtectedRoute roles={['student']}>
            <ExamTakePage />
          </ProtectedRoute>
        }
      />

      <Route
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/profile" element={<ProfilePage />} />

        <Route
          path="/questions"
          element={
            <ProtectedRoute roles={['instructor', 'admin']}>
              <QuestionsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/exams"
          element={
            <ProtectedRoute roles={['instructor', 'admin']}>
              <ExamsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/batches"
          element={
            <ProtectedRoute roles={['instructor', 'admin']}>
              <BatchesPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/users"
          element={
            <ProtectedRoute roles={['admin']}>
              <UsersPage />
            </ProtectedRoute>
          }
        />
        <Route path="/my-exams" element={<ProtectedRoute roles={['student']}><MyExamsPage /></ProtectedRoute>} />
        <Route path="/results" element={<ResultsPage />} />
        <Route path="/results/:attemptId" element={<ResultDetailPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
