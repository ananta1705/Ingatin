'use client';

import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus, Trash2, X } from 'lucide-react';
import { z } from 'zod';
import { CustomDateTimePicker } from '@/components/ui/CustomDateTimePicker';
import { CustomSelect } from '@/components/ui/CustomSelect';
import { toLocalDateInputValue } from '@/lib/date-utils';
import type { Category, RepeatRule, Task, TaskPriority } from '@/lib/types';

const taskSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Judul tugas wajib diisi')
    .max(120, 'Judul tugas maksimal 120 karakter'),
  description: z
    .string()
    .max(2000, 'Deskripsi maksimal 2000 karakter')
    .optional(),
  dueAt: z.string().min(1, 'Tanggal & jam deadline wajib diisi'),
  categoryId: z.string().optional(),
  priority: z.enum(['low', 'medium', 'high']),
  link: z
    .string()
    .trim()
    .refine(
      (val) => {
        if (!val) return true;
        try {
          const parsed = new URL(val);
          return parsed.protocol === 'http:' || parsed.protocol === 'https:';
        } catch {
          return false;
        }
      },
      { message: 'Link harus diawali http:// atau https://' },
    )
    .optional(),
  repeatRule: z.enum(['none', 'daily', 'weekdays', 'weekly', 'monthly']),
});

type TaskFormValues = z.infer<typeof taskSchema>;

export interface TaskFormSubmitPayload {
  title: string;
  description: string | null;
  dueAt: string;
  categoryId: string | null;
  priority: TaskPriority;
  link: string | null;
  repeatRule: RepeatRule;
  reminderOffsets: number[];
  subtasks: Array<{ title: string }>;
}

interface TaskFormSheetProps {
  open: boolean;
  initialTask?: Task | null;
  defaultDateIso?: string;
  categories: Category[];
  isSubmitting?: boolean;
  onClose: () => void;
  onSubmit: (payload: TaskFormSubmitPayload) => Promise<void>;
}

const REMINDER_PRESETS = [
  { label: '15 mnt', minutes: 15 },
  { label: '1 jam', minutes: 60 },
  { label: '3 jam', minutes: 180 },
  { label: '1 hari', minutes: 1440 },
];

function TaskFormDialogInner({
  initialTask,
  defaultDateIso,
  categories,
  isSubmitting = false,
  onClose,
  onSubmit,
}: Omit<TaskFormSheetProps, 'open'>) {
  const [selectedOffsets, setSelectedOffsets] = useState<number[]>(() =>
    initialTask && initialTask.reminderOffsets.length > 0
      ? initialTask.reminderOffsets
      : [60],
  );
  const [subtaskDrafts, setSubtaskDrafts] = useState<string[]>([]);
  const [newSubtaskText, setNewSubtaskText] = useState('');

  const [defaultDueAt] = useState<string>(() =>
    initialTask
      ? toLocalDateInputValue(initialTask.dueAt)
      : toLocalDateInputValue(
          defaultDateIso
            ? new Date(defaultDateIso)
            : new Date(Date.now() + 2 * 60 * 60 * 1000),
        ),
  );

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<TaskFormValues>({
    resolver: zodResolver(taskSchema),
    defaultValues: initialTask
      ? {
          title: initialTask.title,
          description: initialTask.description ?? '',
          dueAt: defaultDueAt,
          categoryId: initialTask.categoryId ?? '',
          priority: initialTask.priority,
          link: initialTask.link ?? '',
          repeatRule: initialTask.repeatRule,
        }
      : {
          title: '',
          description: '',
          dueAt: defaultDueAt,
          categoryId: categories[0]?.id ?? '',
          priority: 'medium',
          link: '',
          repeatRule: 'none',
        },
  });

  const toggleOffset = (minutes: number) => {
    setSelectedOffsets((prev) =>
      prev.includes(minutes)
        ? prev.filter((item) => item !== minutes)
        : [...prev, minutes],
    );
  };

  const addSubtaskDraft = () => {
    const trimmed = newSubtaskText.trim();
    if (!trimmed) return;
    setSubtaskDrafts((prev) => [...prev, trimmed.slice(0, 120)]);
    setNewSubtaskText('');
  };

  const handleFormSubmit = async (values: TaskFormValues) => {
    await onSubmit({
      title: values.title.trim(),
      description: values.description?.trim() ? values.description.trim() : null,
      dueAt: new Date(values.dueAt).toISOString(),
      categoryId: values.categoryId ? values.categoryId : null,
      priority: values.priority,
      link: values.link?.trim() ? values.link.trim() : null,
      repeatRule: values.repeatRule,
      reminderOffsets: selectedOffsets,
      subtasks: subtaskDrafts.map((title) => ({ title })),
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-form-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 backdrop-blur-[2px] sm:items-center sm:p-4"
    >
      <div className="max-h-[90vh] w-full overflow-y-auto rounded-t-[28px] border border-[var(--border-warm)] bg-[var(--surface-card)] p-5 ingatin-shadow animate-fade-up sm:max-w-lg sm:rounded-[28px] sm:p-6">
        <div className="flex items-center justify-between gap-3 border-b border-[var(--border-warm)] pb-3">
          <h2
            id="task-form-title"
            className="font-display text-xl font-semibold text-[var(--text-primary)]"
          >
            {initialTask ? 'Ubah Tugas' : 'Tambah Tugas Baru'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup form tugas"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border-warm)] text-[var(--text-primary)] hover:bg-[var(--surface-warm)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit(handleFormSubmit)} className="mt-4 space-y-4">
          <div>
            <label
              htmlFor="task-title"
              className="block text-sm font-bold text-[var(--text-primary)]"
            >
              Judul Tugas <span className="text-[#E5484D]">*</span>
            </label>
            <input
              id="task-title"
              type="text"
              placeholder="Contoh: Kumpulkan laporan praktikum"
              {...register('title')}
              className="mt-1.5 min-h-[44px] w-full rounded-2xl border border-[var(--border-warm)] bg-[var(--surface-warm)] px-4 text-sm text-[var(--text-primary)] outline-none focus:border-[#1F6FD1]"
            />
            {errors.title ? (
              <p className="mt-1 text-xs font-semibold text-[#C82E33]">
                {errors.title.message}
              </p>
            ) : null}
          </div>

          <div>
            <label
              htmlFor="task-due"
              className="block text-sm font-bold text-[var(--text-primary)]"
            >
              Deadline <span className="text-[#E5484D]">*</span>
            </label>
            <div className="mt-1.5">
              <Controller
                control={control}
                name="dueAt"
                render={({ field }) => (
                  <CustomDateTimePicker
                    id="task-due"
                    value={field.value}
                    onChange={field.onChange}
                  />
                )}
              />
            </div>
            {errors.dueAt ? (
              <p className="mt-1 text-xs font-semibold text-[#C82E33]">
                {errors.dueAt.message}
              </p>
            ) : null}
          </div>

          <div>
            <label
              htmlFor="task-category"
              className="block text-sm font-bold text-[var(--text-primary)]"
            >
              Kategori
            </label>
            <div className="mt-1.5">
              <Controller
                control={control}
                name="categoryId"
                render={({ field }) => (
                  <CustomSelect
                    id="task-category"
                    inlineMenu
                    value={field.value ?? ''}
                    onChange={field.onChange}
                    options={[
                      { value: '', label: 'Tanpa kategori' },
                      ...categories.map((cat) => ({
                        value: cat.id,
                        label: cat.name,
                        dotColor: cat.color,
                      })),
                    ]}
                  />
                )}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="task-priority"
                className="block text-sm font-bold text-[var(--text-primary)]"
              >
                Prioritas
              </label>
              <div className="mt-1.5">
                <Controller
                  control={control}
                  name="priority"
                  render={({ field }) => (
                    <CustomSelect
                      id="task-priority"
                      inlineMenu
                      value={field.value}
                      onChange={field.onChange}
                      options={[
                        { value: 'low', label: 'Rendah', dotColor: '#8A7B6B' },
                        { value: 'medium', label: 'Sedang', dotColor: '#F5A524' },
                        { value: 'high', label: 'Tinggi', dotColor: '#E5484D' },
                      ]}
                    />
                  )}
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="task-repeat"
                className="block text-sm font-bold text-[var(--text-primary)]"
              >
                Pengulangan
              </label>
              <div className="mt-1.5">
                <Controller
                  control={control}
                  name="repeatRule"
                  render={({ field }) => (
                    <CustomSelect
                      id="task-repeat"
                      inlineMenu
                      value={field.value}
                      onChange={field.onChange}
                      options={[
                        { value: 'none', label: 'Sekali saja' },
                        { value: 'daily', label: 'Setiap hari' },
                        { value: 'weekdays', label: 'Hari kerja (Sen–Jum)' },
                        { value: 'weekly', label: 'Mingguan' },
                        { value: 'monthly', label: 'Bulanan' },
                      ]}
                    />
                  )}
                />
              </div>
            </div>
          </div>

          <div>
            <label
              htmlFor="task-description"
              className="block text-sm font-bold text-[var(--text-primary)]"
            >
              Catatan / Deskripsi
            </label>
            <textarea
              id="task-description"
              rows={2}
              placeholder="Detail singkat atau langkah pengerjaan..."
              {...register('description')}
              className="mt-1.5 w-full rounded-2xl border border-[var(--border-warm)] bg-[var(--surface-warm)] p-3 text-sm text-[var(--text-primary)] outline-none focus:border-[#1F6FD1]"
            />
          </div>

          <div>
            <label
              htmlFor="task-link"
              className="block text-sm font-bold text-[var(--text-primary)]"
            >
              Link Terkait (opsional)
            </label>
            <input
              id="task-link"
              type="url"
              placeholder="https://github.com/..."
              {...register('link')}
              className="mt-1.5 min-h-[44px] w-full rounded-2xl border border-[var(--border-warm)] bg-[var(--surface-warm)] px-4 text-sm text-[var(--text-primary)] outline-none focus:border-[#1F6FD1]"
            />
            {errors.link ? (
              <p className="mt-1 text-xs font-semibold text-[#C82E33]">
                {errors.link.message}
              </p>
            ) : null}
          </div>

          <div>
            <span className="block text-sm font-bold text-[var(--text-primary)]">
              Pengingat Sebelum Deadline
            </span>
            <div className="mt-2 flex flex-wrap gap-2">
              {REMINDER_PRESETS.map((preset) => {
                const active = selectedOffsets.includes(preset.minutes);
                return (
                  <button
                    key={preset.minutes}
                    type="button"
                    onClick={() => toggleOffset(preset.minutes)}
                    className={`min-h-[44px] rounded-full border px-4 text-xs font-bold transition active:scale-95 ${
                      active
                        ? 'border-[#1F6FD1] bg-[#1F6FD1] text-white'
                        : 'border-[var(--border-warm)] bg-[var(--surface-warm)] text-[var(--text-primary)]'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
          </div>

          {!initialTask ? (
            <div>
              <span className="block text-sm font-bold text-[var(--text-primary)]">
                Checklist Subtugas (opsional)
              </span>
              <div className="mt-2 flex gap-2">
                <input
                  type="text"
                  value={newSubtaskText}
                  onChange={(e) => setNewSubtaskText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addSubtaskDraft();
                    }
                  }}
                  placeholder="Tambah langkah kecil..."
                  className="min-h-[44px] flex-1 rounded-2xl border border-[var(--border-warm)] bg-[var(--surface-warm)] px-4 text-sm text-[var(--text-primary)] outline-none focus:border-[#1F6FD1]"
                />
                <button
                  type="button"
                  onClick={addSubtaskDraft}
                  aria-label="Tambah subtugas"
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#F5A524] text-white transition active:scale-95"
                >
                  <Plus className="h-5 w-5" />
                </button>
              </div>
              {subtaskDrafts.length > 0 ? (
                <ul className="mt-2 space-y-1.5">
                  {subtaskDrafts.map((item, idx) => (
                    <li
                      key={`${item}-${idx}`}
                      className="flex items-center justify-between rounded-xl bg-[var(--surface-warm)] px-3 py-2 text-sm"
                    >
                      <span>{item}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setSubtaskDrafts((prev) =>
                            prev.filter((_, i) => i !== idx),
                          )
                        }
                        aria-label={`Hapus subtugas ${item}`}
                        className="flex h-8 w-8 items-center justify-center rounded-full text-[#C82E33] hover:bg-[#FFE2E2]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          ) : null}

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] rounded-full border border-[var(--border-warm)] px-5 text-sm font-bold text-[var(--text-primary)] transition active:scale-95"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="min-h-[44px] rounded-full bg-[#1F6FD1] px-6 text-sm font-bold text-white transition active:scale-95 hover:bg-[#195db0] disabled:opacity-60"
            >
              {isSubmitting
                ? 'Menyimpan...'
                : initialTask
                  ? 'Simpan Perubahan'
                  : 'Simpan Tugas'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function TaskFormSheet({
  open,
  initialTask,
  defaultDateIso,
  ...rest
}: TaskFormSheetProps) {
  if (!open) return null;
  const formKey = initialTask?.id ?? defaultDateIso ?? 'new-task';
  return (
    <TaskFormDialogInner
      key={formKey}
      initialTask={initialTask}
      defaultDateIso={defaultDateIso}
      {...rest}
    />
  );
}
