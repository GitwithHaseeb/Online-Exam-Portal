import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { startExam } from '@/features/exams/api';
import { ExamPortal } from '@/components/exam/ExamPortal';
import { PageLoader } from '@/components/common/LoadingSpinner';
import type { Exam, ExamAttempt, Question } from '@/types';

export function ExamTakePage() {
  const { examId } = useParams<{ examId: string }>();

  const { data, isLoading, error } = useQuery({
    queryKey: ['exam-attempt', examId],
    queryFn: async () => {
      if (!examId) throw new Error('Invalid exam');
      const res = await startExam(examId);
      return res.data;
    },
    retry: false,
  });

  if (isLoading) return <PageLoader />;
  if (error || !data) {
    return (
      <div className="flex min-h-screen items-center justify-center p-4">
        <p className="text-destructive">{error instanceof Error ? error.message : 'Cannot start exam'}</p>
      </div>
    );
  }

  return (
    <ExamPortal
      examId={examId!}
      exam={data.exam as Exam & { questions: Question[] }}
      attempt={data.attempt as ExamAttempt}
    />
  );
}
