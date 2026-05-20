import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2, FileQuestion } from 'lucide-react';
import { fetchQuestions, createQuestion, deleteQuestion } from '@/features/questions/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { PageLoader } from '@/components/common/LoadingSpinner';
import { EmptyState } from '@/components/common/EmptyState';
import { toast } from 'sonner';
import type { Question, QuestionType } from '@/types';

export function QuestionsPage() {
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState('');
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['questions', search],
    queryFn: async () => {
      const res = await fetchQuestions({ search, mine: 'true', limit: '50' });
      return res.data;
    },
  });

  const createMut = useMutation({
    mutationFn: createQuestion,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['questions'] });
      toast.success('Question created');
      setShowForm(false);
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const deleteMut = useMutation({
    mutationFn: deleteQuestion,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['questions'] });
      toast.success('Deleted');
    },
  });

  const handleCreate = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const type = fd.get('type') as QuestionType;
    const options =
      type.startsWith('mcq') || type === 'true_false'
        ? type === 'true_false'
          ? [
              { text: 'True', isCorrect: fd.get('correctAnswer') === 'true' },
              { text: 'False', isCorrect: fd.get('correctAnswer') === 'false' },
            ]
          : [
              { text: String(fd.get('opt1')), isCorrect: fd.get('correct') === '1' },
              { text: String(fd.get('opt2')), isCorrect: fd.get('correct') === '2' },
              { text: String(fd.get('opt3')), isCorrect: fd.get('correct') === '3' },
              { text: String(fd.get('opt4')), isCorrect: fd.get('correct') === '4' },
            ]
        : [];

    createMut.mutate({
      text: String(fd.get('text')),
      type,
      options: options as unknown as Question['options'],
      correctAnswer: type === 'short_answer' ? String(fd.get('correctAnswer')) : undefined,
      category: String(fd.get('category')),
      subject: String(fd.get('subject')),
      difficulty: fd.get('difficulty') as Question['difficulty'],
      marks: Number(fd.get('marks')) || 1,
    });
  };

  if (isLoading) return <PageLoader />;
  const questions = data || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-3xl font-bold">Question Bank</h2>
          <p className="text-muted-foreground">Manage exam questions</p>
        </div>
        <Button onClick={() => setShowForm(!showForm)}>
          <Plus className="mr-2 h-4 w-4" /> Add Question
        </Button>
      </div>

      <Input placeholder="Search questions..." value={search} onChange={(e) => setSearch(e.target.value)} className="max-w-md" />

      {showForm && (
        <Card>
          <CardHeader>
            <CardTitle>New Question</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreate} className="grid gap-4 md:grid-cols-2">
              <div className="md:col-span-2 space-y-2">
                <Label>Question Text</Label>
                <Textarea name="text" required />
              </div>
              <div className="space-y-2">
                <Label>Type</Label>
                <select name="type" className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm" defaultValue="mcq_single">
                  <option value="mcq_single">MCQ (Single)</option>
                  <option value="mcq_multiple">MCQ (Multiple)</option>
                  <option value="true_false">True/False</option>
                  <option value="short_answer">Short Answer</option>
                </select>
              </div>
              <div className="space-y-2">
                <Label>Subject</Label>
                <Input name="subject" required placeholder="Mathematics" />
              </div>
              <div className="space-y-2">
                <Label>Category</Label>
                <Input name="category" required placeholder="Algebra" />
              </div>
              <div className="space-y-2">
                <Label>Difficulty</Label>
                <select name="difficulty" className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm" defaultValue="medium">
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                </select>
              </div>
              <div className="space-y-2">
                <Label>Marks</Label>
                <Input name="marks" type="number" defaultValue={1} min={1} />
              </div>
              <div className="md:col-span-2 grid gap-2 sm:grid-cols-2">
                <Input name="opt1" placeholder="Option 1" required />
                <Input name="opt2" placeholder="Option 2" required />
                <Input name="opt3" placeholder="Option 3" required />
                <Input name="opt4" placeholder="Option 4" required />
              </div>
              <div className="space-y-2">
                <Label>Correct Option (1-4)</Label>
                <Input name="correct" placeholder="1" />
              </div>
              <Button type="submit" disabled={createMut.isPending}>Save Question</Button>
            </form>
          </CardContent>
        </Card>
      )}

      {questions.length === 0 ? (
        <EmptyState icon={FileQuestion} title="No questions yet" description="Add your first question to the bank" actionLabel="Add Question" onAction={() => setShowForm(true)} />
      ) : (
        <div className="grid gap-4">
          {questions.map((q: Question) => (
            <Card key={q._id}>
              <CardContent className="flex items-start justify-between gap-4 pt-6">
                <div>
                  <p className="font-medium">{q.text}</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <Badge variant="secondary">{q.subject}</Badge>
                    <Badge variant="outline">{q.type}</Badge>
                    <Badge variant="outline">{q.difficulty}</Badge>
                    <Badge>{q.marks} marks</Badge>
                  </div>
                </div>
                <Button variant="ghost" size="icon" onClick={() => deleteMut.mutate(q._id)}>
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
