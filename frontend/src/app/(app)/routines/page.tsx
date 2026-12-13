'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Check, Repeat, Sparkles, X } from 'lucide-react';
import { CustomTimePicker } from '@/components/ui/CustomTimePicker';
import { TaskListSkeleton } from '@/components/ui/Skeletons';
import { apiRequest } from '@/lib/api';
import { getRepeatRuleLabel } from '@/lib/date-utils';
import type { RoutineTemplate } from '@/lib/types';
import { useToast } from '@/providers/ToastProvider';

interface SelectedItemState {
  checked: boolean;
  time: string;
}

export default function RoutinesPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const [activeTemplate, setActiveTemplate] = useState<RoutineTemplate | null>(
    null,
  );
  const [itemStates, setItemStates] = useState<
    Record<string, SelectedItemState>
  >({});

  const templatesQuery = useQuery({
    queryKey: ['templates'],
    queryFn: () => apiRequest<RoutineTemplate[]>('/templates'),
  });

  const applyMutation = useMutation({
    mutationFn: ({
      key,
      items,
    }: {
      key: string;
      items: Array<{ id: string; time: string }>;
    }) =>
      apiRequest<{ createdCount: number }>(`/templates/${key}/apply`, {
        method: 'POST',
        body: { items },
      }),
    onSuccess: (res) => {
      setActiveTemplate(null);
      showToast(
        `${res.createdCount} rutinitas berhasil ditambahkan ke daftar tugas!`,
        'success',
      );
      void queryClient.invalidateQueries({ queryKey: ['tasks'] });
      router.push('/tasks');
    },
    onError: (err: Error) => showToast(err.message, 'error'),
  });

  const openApplyDialog = (template: RoutineTemplate) => {
    const initial: Record<string, SelectedItemState> = {};
    for (const item of template.items) {
      initial[item.id] = { checked: true, time: item.defaultTime };
    }
    setItemStates(initial);
    setActiveTemplate(template);
  };

  const handleConfirmApply = () => {
    if (!activeTemplate) return;
    const selectedItems = activeTemplate.items
      .filter((item) => itemStates[item.id]?.checked)
      .map((item) => ({
        id: item.id,
        time: itemStates[item.id]?.time || item.defaultTime,
      }));

    if (selectedItems.length === 0) {
      showToast('Pilih minimal satu item rutinitas.', 'error');
      return;
    }

    applyMutation.mutate({
      key: activeTemplate.key,
      items: selectedItems,
    });
  };

  return (
    <div className="space-y-5">
      <header>
        <h1 className="font-display text-2xl font-semibold text-[var(--text-primary)]">
          Template Rutinitas
        </h1>
        <p className="text-sm font-semibold text-[var(--text-secondary)]">
          Mulai kebiasaan harian dalam satu klik sesuai peranmu. Jam dan item bisa disesuaikan.
        </p>
      </header>

      {templatesQuery.isLoading ? (
        <TaskListSkeleton count={3} />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {(templatesQuery.data ?? []).map((template) => (
            <article
              key={template.key}
              className="flex flex-col justify-between rounded-[24px] border border-[var(--border-warm)] bg-[var(--surface-card)] p-5 ingatin-shadow"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    style={{ backgroundColor: `${template.accentColor}20` }}
                    className="rounded-full px-3 py-1 text-xs font-extrabold text-[var(--text-primary)]"
                  >
                    {template.roleLabel}
                  </span>
                  <span
                    style={{ backgroundColor: template.accentColor }}
                    className="flex h-9 w-9 items-center justify-center rounded-2xl text-white"
                  >
                    <Sparkles className="h-4 w-4" />
                  </span>
                </div>

                <h2 className="mt-3 font-display text-xl font-semibold text-[var(--text-primary)]">
                  {template.name}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {template.description}
                </p>

                <ul className="mt-4 space-y-2 border-t border-[var(--border-warm)] pt-3">
                  {template.items.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-start justify-between gap-2 text-xs"
                    >
                      <span className="font-bold text-[var(--text-primary)]">
                        {item.title}
                      </span>
                      <span className="shrink-0 rounded-full bg-[var(--surface-warm)] px-2 py-0.5 font-extrabold text-[var(--text-secondary)]">
                        {item.defaultTime}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => openApplyDialog(template)}
                className="mt-5 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[#1F6FD1] px-5 text-sm font-extrabold text-white transition active:scale-95 hover:bg-[#195db0]"
              >
                <Repeat className="h-4 w-4" />
                <span>Pakai Template</span>
              </button>
            </article>
          ))}
        </div>
      )}

      {/* Dialog pemilihan item dan penyesuaian jam */}
      {activeTemplate ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="template-dialog-title"
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-0 sm:items-center sm:p-4"
        >
          <div className="max-h-[88vh] w-full overflow-y-auto rounded-t-[28px] border border-[var(--border-warm)] bg-[var(--surface-card)] p-5 ingatin-shadow animate-fade-up sm:max-w-lg sm:rounded-[28px] sm:p-6">
            <div className="flex items-center justify-between gap-2 border-b border-[var(--border-warm)] pb-3">
              <div>
                <h2
                  id="template-dialog-title"
                  className="font-display text-xl font-semibold text-[var(--text-primary)]"
                >
                  {activeTemplate.name}
                </h2>
                <p className="text-xs font-semibold text-[var(--text-secondary)]">
                  Pilih rutinitas yang ingin disalin dan atur jam pengingatnya.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTemplate(null)}
                aria-label="Tutup dialog template"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border-warm)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-3">
              {activeTemplate.items.map((item) => {
                const state = itemStates[item.id] ?? {
                  checked: true,
                  time: item.defaultTime,
                };
                return (
                  <div
                    key={item.id}
                    className="flex flex-col gap-2 rounded-2xl border border-[var(--border-warm)] bg-[var(--surface-warm)] p-3 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setItemStates((prev) => ({
                          ...prev,
                          [item.id]: { ...state, checked: !state.checked },
                        }))
                      }
                      className="flex min-h-[44px] flex-1 items-start gap-3 text-left"
                    >
                      <span
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                          state.checked
                            ? 'border-[#1F6FD1] bg-[#1F6FD1] text-white'
                            : 'border-[var(--border-warm)] bg-[var(--surface-card)]'
                        }`}
                      >
                        {state.checked ? <Check className="h-3.5 w-3.5" /> : null}
                      </span>
                      <div>
                        <p className="text-sm font-extrabold text-[var(--text-primary)]">
                          {item.title}
                        </p>
                        <p className="text-xs font-semibold text-[var(--text-secondary)]">
                          {getRepeatRuleLabel(item.repeatRule)}
                        </p>
                      </div>
                    </button>

                    <div className="self-end sm:self-center">
                      <CustomTimePicker
                        ariaLabel={`Atur jam ${item.title}`}
                        inlinePanel
                        value={state.time}
                        disabled={!state.checked}
                        onChange={(nextTime) =>
                          setItemStates((prev) => ({
                            ...prev,
                            [item.id]: { ...state, time: nextTime },
                          }))
                        }
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setActiveTemplate(null)}
                className="min-h-[44px] rounded-full border border-[var(--border-warm)] px-5 text-sm font-bold"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={applyMutation.isPending}
                onClick={handleConfirmApply}
                className="min-h-[44px] rounded-full bg-[#3FA34D] px-6 text-sm font-extrabold text-white transition active:scale-95 disabled:opacity-60"
              >
                {applyMutation.isPending
                  ? 'Menerapkan...'
                  : 'Terapkan Rutinitas'}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
