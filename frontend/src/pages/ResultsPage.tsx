import { useSearchParams, Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { BarChart3, Download } from 'lucide-react';
import { fetchMyAttempts, getAttempt, downloadGradeSheet, fetchExamAttempts } from '@/features/results/api';
import { useAuthStore } from '@/store/authStore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { PageLoader } from '@/components/common/LoadingSpinner';
import { EmptyState } from '@/components/common/EmptyState';
import { formatDate } from '@/lib/utils';
import { toast } from 'sonner';
import type { ExamAttempt, Exam } from '@/types';

export function ResultsPage() {
  const user = useAuthStore((s) => s.user);
  const [params] = useSearchParams();
  const examFilter = params.get('exam');

  const { data, isLoading } = useQuery({
    queryKey: ['attempts', user?.role, examFilter],
    queryFn: async () => {
      if (user?.role === 'student') {
        return (await fetchMyAttempts()).data;
      }
      if (examFilter) {
        return (await fetchExamAttempts(examFilter)).data;
      }
      return [];
    },
  });

  const handleDownload = async (id: string) => {
    try {
      await downloadGradeSheet(id);
      toast.success('Download started');
    } catch {
      toast.error('Download failed');
    }
  };

  if (isLoading) return <PageLoader />;
  const attempts = (data as ExamAttempt[]) || [];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold">Results</h2>
        <p className="text-muted-foreground">
          {user?.role === 'student' ? 'Your exam results' : 'Student submissions'}
        </p>
      </div>

      {attempts.length === 0 ? (
        <EmptyState icon={BarChart3} title="No results yet" description="Complete an exam to see results here" />
      ) : (
        <div className="grid gap-4">
          {attempts.map((a) => {
            const exam = a.exam as Exam;
            const title = typeof exam === 'object' ? exam.title : 'Exam';
            return (
              <Card key={a._id}>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle className="text-lg">{title}</CardTitle>
                  <Badge variant={a.passed ? 'success' : 'destructive'}>
                    {a.passed ? 'Passed' : 'Failed'}
                  </Badge>
                </CardHeader>
                <CardContent className="flex flex-wrap items-center justify-between gap-4">
                  <div className="text-sm text-muted-foreground space-y-1">
                    <p>Score: {a.score} ({a.percentage}%)</p>
                    <p>Submitted: {a.submittedAt ? formatDate(a.submittedAt) : 'In progress'}</p>
                    <p>Status: {a.status}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" asChild>
                      <Link to={`/results/${a._id}`}>View Details</Link>
                    </Button>
                    {a.status === 'graded' && (
                      <Button variant="secondary" onClick={() => handleDownload(a._id)}>
                        <Download className="mr-2 h-4 w-4" /> PDF
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function ResultDetailPage() {
  const { attemptId: id } = useParams<{ attemptId: string }>();
  const { data, isLoading } = useQuery({
    queryKey: ['attempt', id],
    queryFn: async () => (await getAttempt(id!)).data,
    enabled: !!id,
  });

  if (isLoading) return <PageLoader />;
  if (!data) return <p>Not found</p>;

  const attempt = data as ExamAttempt & { detailedAnswers?: { question?: { text: string; marks: number }; isCorrect?: boolean; marksAwarded?: number }[] };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h2 className="text-3xl font-bold">Result Details</h2>
        <p className="text-muted-foreground">
          Score: {attempt.score} — {attempt.percentage}% — {attempt.passed ? 'Passed' : 'Failed'}
        </p>
      </div>
      <div className="space-y-3">
        {(attempt.detailedAnswers || []).map((a, i) => (
          <Card key={i}>
            <CardContent className="pt-4">
              <p className="font-medium">{a.question?.text}</p>
              <div className="mt-2 flex gap-2">
                <Badge variant={a.isCorrect ? 'success' : 'destructive'}>
                  {a.isCorrect ? 'Correct' : 'Incorrect'}
                </Badge>
                <Badge variant="outline">{a.marksAwarded ?? 0}/{a.question?.marks} marks</Badge>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
