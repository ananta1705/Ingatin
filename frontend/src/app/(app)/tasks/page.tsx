'use client';

import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Search } from 'lucide-react';
import { EmptyStateArtwork } from '@/components/illustrations/IngatinArtwork';
import { TaskCard } from '@/components/tasks/TaskCard';
import {
  TaskFormSheet,
  type TaskFormSubmitPayload,
} from '@/components/tasks/TaskFormSheet';
import { ConfettiBurst } from '@/components/ui/ConfettiBurst';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { CustomSelect } from '@/components/ui/CustomSelect';
import { TaskListSkeleton } from '@/components/ui/Skeletons';
import { apiRequest } from '@/lib/api';
import type {
  Category,
  CompleteTaskResult,
  Task,
  TaskListResult,
} from '@/lib/types';
import { useAuth } from '@/providers/AuthProvider';
import { useToast } from '@/providers/ToastProvider';

export default function TasksPage() {
  const queryClient = useQueryClient();
  const { setUser } = useAuth();
  const { showToast } = useToast();

  const [searchText, setSearchText] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [deletingTask, setDeletingTask] = useState<Task | null>(null);
  const [celebrationXp, setCelebrationXp] = useState<number | null>(null);

  const queryString = useMemo(() => {
    const params = new URLSearchParams();
    params.set('limit', '100');
    if (searchText.trim()) params.set('q', searchText.trim());
    if (categoryFilter) params.set('categoryId', categoryFilter);
    if (statusFilter) params.set('status', statusFilter);
    if (priorityFilter) params.set('priority', priorityFilter);
    return params.toString();
  }, [searchText, categoryFilter, statusFilter, priorityFilter]);

  const tasksQuery = useQuery({
    queryKey: ['tasks', 'list', queryString],
    queryFn: () => apiRequest<TaskListResult>(`/tasks?${queryString}`),
  });

  const categoriesQuery = useQuery({
    queryKey: ['categories'],
    queryFn: () => apiRequest<Category[]>('/categories'),
  });

  const invalidateTasks = () => {
    void queryClient.invalidateQueries({ queryKey: ['tasks'] });
  };

  const createMutation = useMutation({
    mutationFn: (payload: TaskFormSubmitPayload) =>
      apiRequest<Task>('/tasks', { method: 'POST', body: payload }),
    onSuccess: () => {
      setIsFormOpen(false);
      showToast('Tugas baru berhasil dibuat.', 'success');
      invalidateTasks();
    },
    onError: (err: Error) => showToast(err.message, 'error'),
  });

  const updateMutation = useMutation({
    mutationFn: ({
      taskId,
      payload,
    }: {
      taskId: string;
      payload: TaskFormSubmitPayload;
    }) =>
      apiRequest<Task>(`/tasks/${taskId}`, {
        method: 'PATCH',
        body: {
          title: payload.title,
          description: payload.description,
          dueAt: payload.dueAt,
          categoryId: payload.categoryId,
          priority: payload.priority,
          link: payload.link,
          repeatRule: payload.repeatRule,
          reminderOffsets: payload.reminderOffsets,
        },
      }),
    onSuccess: () => {
      setEditingTask(null);
      setIsFormOpen(false);
      showToast('Perubahan tugas disimpan.', 'success');
      invalidateTasks();
    },
    onError: (err: Error) => showToast(err.message, 'error'),
  });

  const completeMutation = useMutation({
    mutationFn: (taskId: string) =>
      apiRequest<CompleteTaskResult>(`/tasks/${taskId}/complete`, {
        method: 'PATCH',
      }),
    onSuccess: (res) => {
      setUser(res.user);
      setCelebrationXp(res.xpEarned);
      window.setTimeout(() => setCelebrationXp(null), 1200);
      showToast(
        res.bonusXp > 0
          ? `Tugas selesai! +${res.xpEarned} XP (+${res.bonusXp} bonus harian)`
          : `Tugas selesai! +${res.xpEarned} XP`,
        'success',
      );
      invalidateTasks();
    },
    onError: (err: Error) => showToast(err.message, 'error'),
  });

  const snoozeMutation = useMutation({
    mutationFn: (taskId: string) =>
      apiRequest<Task>(`/tasks/${taskId}/snooze`, { method: 'PATCH' }),
    onSuccess: () => {
      showToast('Deadline tugas ditunda 1 hari.', 'info');
      invalidateTasks();
    },
    onError: (err: Error) => showToast(err.message, 'error'),
  });

  const deleteMutation = useMutation({
    mutationFn: (taskId: string) =>
      apiRequest<{ deleted: true }>(`/tasks/${taskId}`, { method: 'DELETE' }),
    onSuccess: () => {
      setDeletingTask(null);
      showToast('Tugas berhasil dihapus.', 'success');
      invalidateTasks();
    },
    onError: (err: Error) => showToast(err.message, 'error'),
  });

  const toggleSubtaskMutation = useMutation({
    mutationFn: ({
      taskId,
      subtaskId,
      isDone,
    }: {
      taskId: string;
      subtaskId: string;
      isDone: boolean;
    }) =>
      apiRequest(`/tasks/${taskId}/subtasks/${subtaskId}`, {
        method: 'PATCH',
        body: { isDone },
      }),
    onSuccess: () => invalidateTasks(),
    onError: (err: Error) => showToast(err.message, 'error'),
  });

  const tasks = tasksQuery.data?.items ?? [];
  const categories = categoriesQuery.data ?? [];

  return (
    <div className="space-y-5">
      <ConfettiBurst
        visible={celebrationXp !== null}
        xpAmount={celebrationXp}
      />

      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-semibold text-[var(--text-primary)]">
            Daftar Tugas
          </h1>
          <p className="text-sm font-semibold text-[var(--text-secondary)]">
            Kelola semua deadline, prioritas, dan checklist tugasmu.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingTask(null);
            setIsFormOpen(true);
          }}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#1F6FD1] px-5 text-sm font-extrabold text-white shadow-sm transition active:scale-95 hover:bg-[#195db0]"
        >
          <Plus className="h-4 w-4" />
          <span>Tambah Tugas</span>
        </button>
      </header>

      {/* Filter & Pencarian */}
      <section className="rounded-[24px] border border-[var(--border-warm)] bg-[var(--surface-card)] p-4 ingatin-shadow">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="relative">
            <Search className="pointer-events-none absolute top-3.5 left-3.5 h-4 w-4 text-[var(--text-secondary)]" />
            <input
              type="search"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Cari judul tugas..."
              aria-label="Cari judul tugas"
              className="min-h-[44px] w-full rounded-2xl border border-[var(--border-warm)] bg-[var(--surface-warm)] pr-4 pl-10 text-sm text-[var(--text-primary)] outline-none focus:border-[#1F6FD1]"
            />
          </div>

          <CustomSelect
            ariaLabel="Filter kategori"
            value={categoryFilter}
            onChange={setCategoryFilter}
            options={[
              { value: '', label: 'Semua Kategori' },
              ...categories.map((cat) => ({
                value: cat.id,
                label: cat.name,
                dotColor: cat.color,
              })),
            ]}
          />

          <CustomSelect
            ariaLabel="Filter status"
            value={statusFilter}
            onChange={setStatusFilter}
            options={[
              { value: '', label: 'Semua Status' },
              { value: 'todo', label: 'Belum Selesai', dotColor: '#F5A524' },
              { value: 'done', label: 'Selesai', dotColor: '#3FA34D' },
            ]}
          />

          <CustomSelect
            ariaLabel="Filter prioritas"
            value={priorityFilter}
            onChange={setPriorityFilter}
            options={[
              { value: '', label: 'Semua Prioritas' },
              { value: 'high', label: 'Tinggi', dotColor: '#E5484D' },
              { value: 'medium', label: 'Sedang', dotColor: '#F5A524' },
              { value: 'low', label: 'Rendah', dotColor: '#8A7B6B' },
            ]}
          />
        </div>
      </section>

      {/* Daftar Tugas */}
      {tasksQuery.isLoading ? (
        <TaskListSkeleton />
      ) : tasks.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-[24px] border border-[var(--border-warm)] bg-[var(--surface-card)] px-6 py-12 text-center ingatin-shadow">
          <EmptyStateArtwork />
          <h2 className="mt-3 font-display text-lg font-semibold text-[var(--text-primary)]">
            Belum ada tugas ditemukan
          </h2>
          <p className="mt-1 max-w-sm text-sm text-[var(--text-secondary)]">
            Buat tugas baru atau ubah filter pencarianmu untuk melihat daftar tugas lainnya.
          </p>
          <button
            type="button"
            onClick={() => {
              setEditingTask(null);
              setIsFormOpen(true);
            }}
            className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#1F6FD1] px-6 text-sm font-extrabold text-white transition active:scale-95"
          >
            <Plus className="h-4 w-4" />
            <span>Buat Tugas Pertama</span>
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              isBusy={
                completeMutation.isPending ||
                snoozeMutation.isPending ||
                deleteMutation.isPending
              }
              onComplete={(t) => completeMutation.mutate(t.id)}
              onSnooze={(t) => snoozeMutation.mutate(t.id)}
              onEdit={(t) => {
                setEditingTask(t);
                setIsFormOpen(true);
              }}
              onDelete={(t) => setDeletingTask(t)}
              onToggleSubtask={(taskId, subtaskId, isDone) =>
                toggleSubtaskMutation.mutate({ taskId, subtaskId, isDone })
              }
            />
          ))}
        </div>
      )}

      <TaskFormSheet
        open={isFormOpen}
        initialTask={editingTask}
        categories={categories}
        isSubmitting={createMutation.isPending || updateMutation.isPending}
        onClose={() => {
          setIsFormOpen(false);
          setEditingTask(null);
        }}
        onSubmit={async (payload) => {
          if (editingTask) {
            await updateMutation.mutateAsync({
              taskId: editingTask.id,
              payload,
            });
          } else {
            await createMutation.mutateAsync(payload);
          }
        }}
      />

      <ConfirmDialog
        open={Boolean(deletingTask)}
        title="Hapus Tugas?"
        description={`Tugas "${deletingTask?.title ?? ''}" akan dihapus permanen beserta subtugasnya.`}
        confirmLabel="Ya, Hapus"
        isLoading={deleteMutation.isPending}
        onCancel={() => setDeletingTask(null)}
        onConfirm={() => {
          if (deletingTask) {
            deleteMutation.mutate(deletingTask.id);
          }
        }}
      />
    </div>
  );
}
