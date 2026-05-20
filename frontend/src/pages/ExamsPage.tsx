import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Plus, ClipboardList } from 'lucide-react';
import { fetchExams, createExam } from '@/features/exams/api';
import { fetchQuestions } from '@/features/questions/api';
import { api } from '@/lib/api';
import type { ApiResponse, Batch } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { PageLoader } from '@/components/common/LoadingSpinner';
import { EmptyState } from '@/components/common/EmptyState';
import { formatDate, formatDuration } from '@/lib/utils';
import { toast } from 'sonner';
import type { Exam } from '@/types';

export function ExamsPage() {
  const [showForm, setShowForm] = useState(false);
  const [selectedQuestions, setSelectedQuestions] = useState<string[]>([]);
  const qc = useQueryClient();

  const { data: exams, isLoading } = useQuery({
    queryKey: ['exams'],
    queryFn: async () => (await fetchExams()).data,
  });

  const { data: questions } = useQuery({
    queryKey: ['questions-all'],
    queryFn: async () => (await fetchQuestions({ limit: '100', mine: 'true' })).data,
    enabled: showForm,
  });

  const { data: batches } = useQuery({
    queryKey: ['batches'],
    queryFn: async () => {
      const res = await api.get<ApiResponse<Batch[]>>('/batches');
      return res.data;
    },
    enabled: showForm,
  });

  const createMut = useMutation({
    mutationFn: createExam,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['exams'] });
      toast.success('Exam created');
      setShowForm(false);
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const handleCreate = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const batchIds = fd.getAll('batchIds') as string[];
    if (selectedQuestions.length === 0) {
      toast.error('Select at least one question');
      return;
    }
    createMut.mutate({
      title: String(fd.get('title')),
      description: String(fd.get('description')),
      duration: Number(fd.get('duration')),
      passingMarks: Number(fd.get('passingMarks')),
      startTime: new Date(String(fd.get('startTime'))).toISOString(),
      endTime: new Date(String(fd.get('endTime'))).toISOString(),
      questionIds: selectedQuestions,
      batchIds,
      status: 'scheduled',
    });
  };

  if (isLoading) return <PageLoader />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-3xl font-bold">Exams</h2>
          <p className="text-muted-foreground">Create and manage examinations</p>
        </div>
        <Button onClick={() => setShowForm(!showForm)}>
          <Plus className="mr-2 h-4 w-4" /> Create Exam
        </Button>
      </div>

      {showForm && (
        <Card>
          <CardHeader><CardTitle>New Exam</CardTitle></CardHeader>
          <CardContent>
            <form onSubmit={handleCreate} className="grid gap-4 md:grid-cols-2">
              <div className="md:col-span-2 space-y-2">
                <Label>Title</Label>
                <Input name="title" required />
              </div>
              <div className="md:col-span-2 space-y-2">
                <Label>Description</Label>
                <Textarea name="description" />
              </div>
              <div className="space-y-2">
                <Label>Duration (minutes)</Label>
                <Input name="duration" type="number" min={1} required />
              </div>
              <div className="space-y-2">
                <Label>Passing Marks</Label>
                <Input name="passingMarks" type="number" min={0} required />
              </div>
              <div className="space-y-2">
                <Label>Start Time</Label>
                <Input name="startTime" type="datetime-local" required />
              </div>
              <div className="space-y-2">
                <Label>End Time</Label>
                <Input name="endTime" type="datetime-local" required />
              </div>
              <div className="md:col-span-2 space-y-2">
                <Label>Batches</Label>
                <select name="batchIds" multiple className="min-h-[80px] w-full rounded-md border p-2 text-sm">
                  {(batches || []).map((b: Batch) => (
                    <option key={b._id} value={b._id}>{b.name} ({b.code})</option>
                  ))}
                </select>
              </div>
              <div className="md:col-span-2 space-y-2">
                <Label>Select Questions ({selectedQuestions.length})</Label>
                <div className="max-h-48 overflow-y-auto rounded-md border p-2 space-y-1">
                  {(questions || []).map((q: { _id: string; text: string; marks: number }) => (
                    <label key={q._id} className="flex items-center gap-2 text-sm cursor-pointer hover:bg-muted p-1 rounded">
                      <input
                        type="checkbox"
                        checked={selectedQuestions.includes(q._id)}
                        onChange={(e) => {
                          if (e.target.checked) setSelectedQuestions([...selectedQuestions, q._id]);
                          else setSelectedQuestions(selectedQuestions.filter((id) => id !== q._id));
                        }}
                      />
                      <span className="line-clamp-1">{q.text} ({q.marks}m)</span>
                    </label>
                  ))}
                </div>
              </div>
              <Button type="submit" disabled={createMut.isPending}>Create Exam</Button>
            </form>
          </CardContent>
        </Card>
      )}

      {!exams?.length ? (
        <EmptyState icon={ClipboardList} title="No exams" description="Create your first exam" actionLabel="Create Exam" onAction={() => setShowForm(true)} />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {(exams as Exam[]).map((exam) => (
            <Card key={exam._id}>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <CardTitle className="text-lg">{exam.title}</CardTitle>
                  <Badge>{exam.status}</Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-2 text-sm text-muted-foreground">
                <p>Duration: {formatDuration(exam.duration)}</p>
                <p>Start: {formatDate(exam.startTime)}</p>
                <p>Total marks: {exam.totalMarks}</p>
                <Link to={`/results?exam=${exam._id}`} className="text-primary text-sm font-medium hover:underline">
                  View submissions →
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
