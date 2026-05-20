import { useQuery } from '@tanstack/react-query';
import {
  Users,
  ClipboardList,
  FileQuestion,
  TrendingUp,
  Award,
  Calendar,
} from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { fetchDashboard } from '@/features/dashboard/api';
import { StatCard } from '@/components/common/StatCard';
import { PageLoader } from '@/components/common/LoadingSpinner';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
} from 'recharts';
import { formatDate } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';

export function DashboardPage() {
  const user = useAuthStore((s) => s.user);
  const role = user?.role || 'student';

  const { data, isLoading } = useQuery({
    queryKey: ['dashboard', role],
    queryFn: async () => {
      const res = await fetchDashboard(role);
      return res.data;
    },
  });

  if (isLoading) return <PageLoader />;

  if (role === 'admin') {
    const stats = (data as { stats?: Record<string, number> })?.stats || {};
    const usersByRole = (data as { usersByRole?: { role: string; count: number }[] })?.usersByRole || [];
    return (
      <div className="space-y-8">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Admin Dashboard</h2>
          <p className="text-muted-foreground">System-wide overview</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard title="Total Users" value={stats.totalUsers ?? 0} icon={Users} />
          <StatCard title="Total Exams" value={stats.totalExams ?? 0} icon={ClipboardList} />
          <StatCard title="Questions" value={stats.totalQuestions ?? 0} icon={FileQuestion} />
          <StatCard title="Pass Rate" value={`${stats.passRate ?? 0}%`} icon={TrendingUp} />
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Users by Role</CardTitle>
            </CardHeader>
            <CardContent className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={usersByRole}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="role" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="count" fill="hsl(217, 91%, 50%)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (role === 'instructor') {
    const stats = (data as { stats?: Record<string, number> })?.stats || {};
    const performance = (data as { performanceByExam?: { title: string; avgScore: number; attempts: number }[] })?.performanceByExam || [];
    return (
      <div className="space-y-8">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Instructor Dashboard</h2>
          <p className="text-muted-foreground">Welcome back, {user?.name}</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard title="My Exams" value={stats.exams ?? 0} icon={ClipboardList} />
          <StatCard title="Questions" value={stats.questions ?? 0} icon={FileQuestion} />
          <StatCard title="Batches" value={stats.batches ?? 0} icon={Users} />
          <StatCard title="Submissions" value={stats.totalAttempts ?? 0} icon={Award} />
        </div>
        <Card>
          <CardHeader>
            <CardTitle>Class Performance</CardTitle>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={performance}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="title" tick={{ fontSize: 11 }} />
                <YAxis />
                <Tooltip />
                <Bar dataKey="avgScore" name="Avg %" fill="hsl(217, 91%, 50%)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    );
  }

  const stats = (data as { stats?: Record<string, number> })?.stats || {};
  const upcoming = (data as { upcomingExams?: { title: string; startTime: string; duration: number }[] })?.upcomingExams || [];
  const trend = (data as { performanceTrend?: { name: string; score: number }[] })?.performanceTrend || [];

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Student Dashboard</h2>
        <p className="text-muted-foreground">Track your exams and performance</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard title="Exams Taken" value={stats.examsTaken ?? 0} icon={ClipboardList} />
        <StatCard title="Average Score" value={`${stats.avgScore ?? 0}%`} icon={TrendingUp} />
        <StatCard title="Passed" value={stats.passed ?? 0} icon={Award} />
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" /> Upcoming Exams
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {upcoming.length === 0 ? (
              <p className="text-sm text-muted-foreground">No upcoming exams</p>
            ) : (
              upcoming.map((e, i) => (
                <div key={i} className="flex items-center justify-between rounded-lg border p-3">
                  <span className="font-medium">{e.title}</span>
                  <Badge variant="secondary">{formatDate(e.startTime)}</Badge>
                </div>
              ))
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Performance Trend</CardTitle>
          </CardHeader>
          <CardContent className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trend}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis domain={[0, 100]} />
                <Tooltip />
                <Line type="monotone" dataKey="score" stroke="hsl(217, 91%, 50%)" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

