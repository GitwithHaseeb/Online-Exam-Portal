import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { BookOpen, Plus } from 'lucide-react';
import { api } from '@/lib/api';
import type { ApiResponse, Batch } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PageLoader } from '@/components/common/LoadingSpinner';
import { EmptyState } from '@/components/common/EmptyState';
import { toast } from 'sonner';

export function BatchesPage() {
  const [showForm, setShowForm] = useState(false);
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['batches'],
    queryFn: async () => (await api.get<ApiResponse<Batch[]>>('/batches')).data,
  });

  const createMut = useMutation({
    mutationFn: (body: Record<string, string>) => api.post('/batches', body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['batches'] });
      toast.success('Batch created');
      setShowForm(false);
    },
    onError: (e: Error) => toast.error(e.message),
  });

  if (isLoading) return <PageLoader />;
  const batches = data || [];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold">Batches / Classes</h2>
          <p className="text-muted-foreground">Organize students into groups</p>
        </div>
        <Button onClick={() => setShowForm(!showForm)}>
          <Plus className="mr-2 h-4 w-4" /> New Batch
        </Button>
      </div>

      {showForm && (
        <Card>
          <CardHeader><CardTitle>Create Batch</CardTitle></CardHeader>
          <CardContent>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const fd = new FormData(e.currentTarget);
                createMut.mutate({
                  name: String(fd.get('name')),
                  code: String(fd.get('code')),
                  description: String(fd.get('description') || ''),
                });
              }}
              className="grid gap-4 sm:grid-cols-2"
            >
              <div className="space-y-2">
                <Label>Name</Label>
                <Input name="name" required />
              </div>
              <div className="space-y-2">
                <Label>Code</Label>
                <Input name="code" required placeholder="CS101-A" />
              </div>
              <div className="sm:col-span-2 space-y-2">
                <Label>Description</Label>
                <Input name="description" />
              </div>
              <Button type="submit">Create</Button>
            </form>
          </CardContent>
        </Card>
      )}

      {batches.length === 0 ? (
        <EmptyState icon={BookOpen} title="No batches" actionLabel="Create Batch" onAction={() => setShowForm(true)} />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {batches.map((b: Batch) => (
            <Card key={b._id}>
              <CardHeader>
                <CardTitle>{b.name}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">Code: {b.code}</p>
                <p className="text-sm">Students: {b.students?.length ?? 0}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
