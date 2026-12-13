'use client';

import { useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { TaskListSkeleton } from '@/components/ui/Skeletons';
import { apiRequest } from '@/lib/api';
import type { Category } from '@/lib/types';
import { useToast } from '@/providers/ToastProvider';

const COLOR_SWATCHES = [
  '#3B82F6',
  '#F5A524',
  '#3FA34D',
  '#8B5CF6',
  '#E5484D',
  '#0EA5E9',
  '#EC4899',
  '#64748B',
];

export default function CategoriesPage() {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const [name, setName] = useState('');
  const [color, setColor] = useState('#3B82F6');
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [deletingCategory, setDeletingCategory] = useState<Category | null>(
    null,
  );

  const categoriesQuery = useQuery({
    queryKey: ['categories'],
    queryFn: () => apiRequest<Category[]>('/categories'),
  });

  const invalidateAll = () => {
    void queryClient.invalidateQueries({ queryKey: ['categories'] });
    void queryClient.invalidateQueries({ queryKey: ['tasks'] });
  };

  const createMutation = useMutation({
    mutationFn: (payload: { name: string; color: string }) =>
      apiRequest<Category>('/categories', { method: 'POST', body: payload }),
    onSuccess: () => {
      setName('');
      showToast('Kategori baru ditambahkan.', 'success');
      invalidateAll();
    },
    onError: (err: Error) => showToast(err.message, 'error'),
  });

  const updateMutation = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: { name: string; color: string };
    }) =>
      apiRequest<Category>(`/categories/${id}`, {
        method: 'PATCH',
        body: payload,
      }),
    onSuccess: () => {
      setEditingCategory(null);
      setName('');
      showToast('Kategori diperbarui.', 'success');
      invalidateAll();
    },
    onError: (err: Error) => showToast(err.message, 'error'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) =>
      apiRequest<{ deleted: true }>(`/categories/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      setDeletingCategory(null);
      showToast('Kategori dihapus. Tugas terkait tetap tersimpan.', 'info');
      invalidateAll();
    },
    onError: (err: Error) => showToast(err.message, 'error'),
  });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      showToast('Nama kategori wajib diisi.', 'error');
      return;
    }
    if (editingCategory) {
      updateMutation.mutate({
        id: editingCategory.id,
        payload: { name: trimmed, color },
      });
    } else {
      createMutation.mutate({ name: trimmed, color });
    }
  };

  return (
    <div className="space-y-5">
      <header>
        <h1 className="font-display text-2xl font-semibold text-[var(--text-primary)]">
          Kategori Tugas
        </h1>
        <p className="text-sm font-semibold text-[var(--text-secondary)]">
          Kelompokkan tugas dengan warna khusus agar mudah dipantau di kalender.
        </p>
      </header>

      {/* Form Tambah / Edit Kategori */}
      <form
        onSubmit={handleSubmit}
        className="rounded-[24px] border border-[var(--border-warm)] bg-[var(--surface-card)] p-5 ingatin-shadow"
      >
        <h2 className="font-display text-base font-semibold text-[var(--text-primary)]">
          {editingCategory ? `Ubah Kategori: ${editingCategory.name}` : 'Tambah Kategori'}
        </h2>

        <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex-1">
            <label
              htmlFor="cat-name"
              className="block text-xs font-bold text-[var(--text-secondary)]"
            >
              Nama Kategori
            </label>
            <input
              id="cat-name"
              type="text"
              maxLength={50}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: Organisasi, Riset"
              className="mt-1 min-h-[44px] w-full rounded-2xl border border-[var(--border-warm)] bg-[var(--surface-warm)] px-4 text-sm text-[var(--text-primary)] outline-none focus:border-[#1F6FD1]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {COLOR_SWATCHES.map((swatch) => (
              <button
                key={swatch}
                type="button"
                onClick={() => setColor(swatch)}
                aria-label={`Pilih warna ${swatch}`}
                style={{ backgroundColor: swatch }}
                className={`h-9 w-9 rounded-full border-2 transition active:scale-95 ${
                  color.toUpperCase() === swatch
                    ? 'scale-110 border-[#3B2F25] ring-2 ring-[#1F6FD1]/40'
                    : 'border-white'
                }`}
              />
            ))}
          </div>

          <div className="flex gap-2">
            {editingCategory ? (
              <button
                type="button"
                onClick={() => {
                  setEditingCategory(null);
                  setName('');
                }}
                className="min-h-[44px] rounded-full border border-[var(--border-warm)] px-4 text-sm font-bold"
              >
                Batal
              </button>
            ) : null}
            <button
              type="submit"
              disabled={createMutation.isPending || updateMutation.isPending}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-[#1F6FD1] px-5 text-sm font-extrabold text-white transition active:scale-95"
            >
              <Plus className="h-4 w-4" />
              <span>{editingCategory ? 'Simpan' : 'Tambah'}</span>
            </button>
          </div>
        </div>
      </form>

      {/* Daftar Kategori */}
      {categoriesQuery.isLoading ? (
        <TaskListSkeleton count={3} />
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {(categoriesQuery.data ?? []).map((cat) => (
            <div
              key={cat.id}
              className="flex items-center justify-between gap-3 rounded-[24px] border border-[var(--border-warm)] bg-[var(--surface-card)] p-4 ingatin-shadow"
            >
              <div className="flex items-center gap-3">
                <span
                  style={{ backgroundColor: cat.color }}
                  className="h-10 w-10 shrink-0 rounded-2xl shadow-xs"
                />
                <div>
                  <p className="text-base font-extrabold text-[var(--text-primary)]">
                    {cat.name}
                  </p>
                  <p className="text-xs font-semibold text-[var(--text-secondary)]">
                    {cat.color}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => {
                    setEditingCategory(cat);
                    setName(cat.name);
                    setColor(cat.color);
                  }}
                  aria-label={`Ubah kategori ${cat.name}`}
                  className="flex h-11 w-11 items-center justify-center rounded-full text-[var(--text-secondary)] hover:bg-[var(--surface-warm)] hover:text-[var(--text-primary)]"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeletingCategory(cat)}
                  aria-label={`Hapus kategori ${cat.name}`}
                  className="flex h-11 w-11 items-center justify-center rounded-full text-[#C82E33] hover:bg-[#FFE2E2]"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deletingCategory)}
        title="Hapus Kategori?"
        description={`Menghapus kategori "${deletingCategory?.name ?? ''}" tidak akan menghapus tugas di dalamnya (kategori tugas akan menjadi kosong).`}
        isLoading={deleteMutation.isPending}
        onCancel={() => setDeletingCategory(null)}
        onConfirm={() => {
          if (deletingCategory) deleteMutation.mutate(deletingCategory.id);
        }}
      />
    </div>
  );
}
