import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { GraduationCap, Play } from 'lucide-react';
import { fetchStudentExams } from '@/features/exams/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { PageLoader } from '@/components/common/LoadingSpinner';
import { EmptyState } from '@/components/common/EmptyState';
import { formatDate, formatDuration } from '@/lib/utils';
import type { Exam } from '@/types';

export function MyExamsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['student-exams'],
    queryFn: async () => (await fetchStudentExams()).data,
  });

  if (isLoading) return <PageLoader />;

  const upcoming = data?.upcoming || [];
  const past = data?.past || [];

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold">My Exams</h2>
        <p className="text-muted-foreground">Upcoming and completed examinations</p>
      </div>

      <section>
        <h3 className="mb-4 text-lg font-semibold">Upcoming</h3>
        {upcoming.length === 0 ? (
          <EmptyState icon={GraduationCap} title="No upcoming exams" description="Check back later for scheduled exams" />
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {(upcoming as Exam[]).map((exam) => {
              const now = Date.now();
              const start = new Date(exam.startTime).getTime();
              const end = new Date(exam.endTime).getTime();
              const canStart = now >= start && now <= end;
              return (
                <Card key={exam._id}>
                  <CardHeader>
                    <CardTitle>{exam.title}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <p className="text-sm text-muted-foreground">{exam.description}</p>
                    <div className="flex flex-wrap gap-2">
                      <Badge variant="secondary">{formatDuration(exam.duration)}</Badge>
                      <Badge variant="outline">{formatDate(exam.startTime)}</Badge>
                    </div>
                    {canStart ? (
                      <Button asChild className="w-full">
                        <Link to={`/exam/${exam._id}/take`}>
                          <Play className="mr-2 h-4 w-4" /> Start Exam
                        </Link>
                      </Button>
                    ) : (
                      <Badge variant="warning">Not yet available</Badge>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </section>

      {past.length > 0 && (
        <section>
          <h3 className="mb-4 text-lg font-semibold">Past Exams</h3>
          <div className="grid gap-4 md:grid-cols-2">
            {(past as Exam[]).map((exam) => (
              <Card key={exam._id}>
                <CardContent className="pt-6">
                  <p className="font-medium">{exam.title}</p>
                  <p className="text-sm text-muted-foreground">Ended {formatDate(exam.endTime)}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
