'use client';

import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { endOfMonth, endOfWeek, format, isSameDay, startOfMonth, startOfWeek } from 'date-fns';
import { id as idLocale } from 'date-fns/locale';
import { Plus, X } from 'lucide-react';
import { MonthlyCalendarGrid } from '@/components/calendar/MonthlyCalendarGrid';
import { TaskCard } from '@/components/tasks/TaskCard';
import {
  TaskFormSheet,
  type TaskFormSubmitPayload,
} from '@/components/tasks/TaskFormSheet';
import { ConfettiBurst } from '@/components/ui/ConfettiBurst';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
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

export default function CalendarPage() {
  const queryClient = useQueryClient();
  const { setUser } = useAuth();
  const { showToast } = useToast();

  const [currentMonth, setCurrentMonth] = useState<Date>(() => new Date());
  const [selectedDate, setSelectedDate] = useState<Date>(() => new Date());
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [deletingTask, setDeletingTask] = useState<Task | null>(null);
  const [celebrationXp, setCelebrationXp] = useState<number | null>(null);

  const range = useMemo(() => {
    const start = startOfWeek(startOfMonth(currentMonth), { weekStartsOn: 1 });
    const end = endOfWeek(endOfMonth(currentMonth), { weekStartsOn: 1 });
    return {
      from: start.toISOString(),
      to: end.toISOString(),
    };
  }, [currentMonth]);

  const tasksQuery = useQuery({
    queryKey: ['tasks', 'calendar', range.from, range.to],
    queryFn: () =>
      apiRequest<TaskListResult>(
        `/tasks?from=${encodeURIComponent(range.from)}&to=${encodeURIComponent(range.to)}&limit=100`,
      ),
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
      showToast('Tugas baru berhasil dijadwalkan.', 'success');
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
      showToast('Tugas diperbarui.', 'success');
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
      showToast(`Tugas selesai! +${res.xpEarned} XP`, 'success');
      invalidateTasks();
    },
    onError: (err: Error) => showToast(err.message, 'error'),
  });

  const snoozeMutation = useMutation({
    mutationFn: (taskId: string) =>
      apiRequest<Task>(`/tasks/${taskId}/snooze`, { method: 'PATCH' }),
    onSuccess: () => {
      showToast('Deadline ditunda 1 hari.', 'info');
      invalidateTasks();
    },
    onError: (err: Error) => showToast(err.message, 'error'),
  });

  const deleteMutation = useMutation({
    mutationFn: (taskId: string) =>
      apiRequest<{ deleted: true }>(`/tasks/${taskId}`, { method: 'DELETE' }),
    onSuccess: () => {
      setDeletingTask(null);
      showToast('Tugas dihapus.', 'success');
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

  const selectedDayTasks = useMemo(() => {
    const items = tasksQuery.data?.items ?? [];
    return items.filter((task) => isSameDay(new Date(task.dueAt), selectedDate));
  }, [tasksQuery.data, selectedDate]);

  const defaultDateIso = useMemo(() => {
    const date = new Date(selectedDate);
    date.setHours(9, 0, 0, 0);
    return date.toISOString();
  }, [selectedDate]);

  const selectedLabel = format(selectedDate, 'EEEE, d MMMM yyyy', {
    locale: idLocale,
  });

  const dayListContent = (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-lg font-semibold capitalize text-[var(--text-primary)]">
            {selectedLabel}
          </h2>
          <p className="text-xs font-semibold text-[var(--text-secondary)]">
            {selectedDayTasks.length} tugas pada tanggal ini
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditingTask(null);
            setIsFormOpen(true);
          }}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-[#1F6FD1] px-4 text-xs font-extrabold text-white transition active:scale-95"
        >
          <Plus className="h-4 w-4" />
          <span>Tambah</span>
        </button>
      </div>

      {tasksQuery.isLoading ? (
        <TaskListSkeleton count={2} />
      ) : selectedDayTasks.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--border-warm)] bg-[var(--surface-warm)] p-6 text-center text-sm font-semibold text-[var(--text-secondary)]">
          Tidak ada deadline di tanggal ini.
        </div>
      ) : (
        <div className="space-y-3">
          {selectedDayTasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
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
    </div>
  );

  return (
    <div className="space-y-5">
      <ConfettiBurst
        visible={celebrationXp !== null}
        xpAmount={celebrationXp}
      />

      <header>
        <h1 className="font-display text-2xl font-semibold text-[var(--text-primary)]">
          Kalender Bulanan
        </h1>
        <p className="text-sm font-semibold text-[var(--text-secondary)]">
          Klik tanggal untuk melihat detail jadwal atau menambah tugas baru.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-7">
          <MonthlyCalendarGrid
            currentMonth={currentMonth}
            selectedDate={selectedDate}
            tasks={tasksQuery.data?.items ?? []}
            onMonthChange={setCurrentMonth}
            onSelectDate={(date) => {
              setSelectedDate(date);
              setMobileSheetOpen(true);
            }}
          />
        </div>

        {/* Panel kanan di Desktop */}
        <section className="hidden rounded-[24px] border border-[var(--border-warm)] bg-[var(--surface-card)] p-4 ingatin-shadow md:block lg:col-span-5">
          {dayListContent}
        </section>
      </div>

      {/* Bottom Sheet di HP */}
      {mobileSheetOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Detail tugas tanggal terpilih"
          className="fixed inset-0 z-50 flex items-end bg-black/45 md:hidden"
        >
          <div className="max-h-[82vh] w-full overflow-y-auto rounded-t-[28px] border-t border-[var(--border-warm)] bg-[var(--surface-card)] p-5 animate-fade-up">
            <div className="mb-3 flex justify-end">
              <button
                type="button"
                onClick={() => setMobileSheetOpen(false)}
                aria-label="Tutup panel tanggal"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border-warm)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {dayListContent}
          </div>
        </div>
      ) : null}

      <TaskFormSheet
        open={isFormOpen}
        initialTask={editingTask}
        defaultDateIso={defaultDateIso}
        categories={categoriesQuery.data ?? []}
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
        description={`Tugas "${deletingTask?.title ?? ''}" akan dihapus permanen.`}
        isLoading={deleteMutation.isPending}
        onCancel={() => setDeletingTask(null)}
        onConfirm={() => {
          if (deletingTask) deleteMutation.mutate(deletingTask.id);
        }}
      />
    </div>
  );
}
