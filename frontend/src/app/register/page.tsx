'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff, UserPlus } from 'lucide-react';
import { z } from 'zod';
import { MiniMascotBadge } from '@/components/illustrations/IngatinArtwork';
import { ApiError } from '@/lib/api';
import { useAuth } from '@/providers/AuthProvider';
import { useToast } from '@/providers/ToastProvider';

const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Nama minimal 2 karakter')
    .max(60, 'Nama maksimal 60 karakter'),
  email: z.string().trim().email('Masukkan alamat email yang valid'),
  password: z
    .string()
    .min(8, 'Password minimal 8 karakter')
    .regex(
      /^(?=.*[A-Za-z])(?=.*\d).+$/,
      'Password harus mengandung minimal 1 huruf dan 1 angka',
    ),
});

type RegisterFormValues = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const router = useRouter();
  const { user, isLoading, register: registerAccount } = useAuth();
  const { showToast } = useToast();

  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: '', email: '', password: '' },
  });

  useEffect(() => {
    if (!isLoading && user) {
      router.replace('/');
    }
  }, [isLoading, user, router]);

  const onSubmit = async (values: RegisterFormValues) => {
    setServerError(null);
    try {
      await registerAccount(values.name, values.email, values.password);
      showToast('Akun berhasil dibuat! Selamat datang di Ingatin.', 'success');
      router.replace('/');
    } catch (error) {
      if (error instanceof ApiError) {
        setServerError(error.message);
      } else {
        setServerError('Gagal terhubung ke server. Periksa koneksi backend.');
      }
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-8">
      <div className="w-full max-w-md overflow-hidden rounded-[28px] border border-[var(--border-warm)] bg-[var(--surface-card)] ingatin-shadow animate-fade-up">
        <div className="ingatin-hero-gradient relative px-6 pt-6 pb-7 text-white">
          <div className="flex items-center gap-3">
            <MiniMascotBadge />
            <div>
              <p className="text-xs font-bold tracking-wider uppercase text-white/80">
                Mulai Gratis
              </p>
              <h1 className="font-display text-2xl font-semibold">
                Gabung Ingatin
              </h1>
            </div>
          </div>
          <p className="mt-3 text-sm text-white/90">
            Atur deadline kuliah, kerjaan, dan rutinitas harian dengan lebih tenang.
          </p>
        </div>

        <div className="p-6">
          <h2 className="font-display text-xl font-semibold text-[var(--text-primary)]">
            Buat Akun Baru
          </h2>

          {serverError ? (
            <div
              role="alert"
              className="mt-4 rounded-2xl border border-[#E5484D]/30 bg-[#FFE2E2] px-4 py-3 text-sm font-semibold text-[#8A1C20]"
            >
              {serverError}
            </div>
          ) : null}

          <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="reg-name"
                className="block text-sm font-bold text-[var(--text-primary)]"
              >
                Nama Lengkap
              </label>
              <input
                id="reg-name"
                type="text"
                autoComplete="name"
                placeholder="Contoh: Dina Putri"
                {...register('name')}
                className="mt-1.5 min-h-[44px] w-full rounded-2xl border border-[var(--border-warm)] bg-[var(--surface-warm)] px-4 text-sm text-[var(--text-primary)] outline-none focus:border-[#1F6FD1]"
              />
              {errors.name ? (
                <p className="mt-1 text-xs font-semibold text-[#C82E33]">
                  {errors.name.message}
                </p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="reg-email"
                className="block text-sm font-bold text-[var(--text-primary)]"
              >
                Email
              </label>
              <input
                id="reg-email"
                type="email"
                autoComplete="email"
                placeholder="nama@email.com"
                {...register('email')}
                className="mt-1.5 min-h-[44px] w-full rounded-2xl border border-[var(--border-warm)] bg-[var(--surface-warm)] px-4 text-sm text-[var(--text-primary)] outline-none focus:border-[#1F6FD1]"
              />
              {errors.email ? (
                <p className="mt-1 text-xs font-semibold text-[#C82E33]">
                  {errors.email.message}
                </p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="reg-password"
                className="block text-sm font-bold text-[var(--text-primary)]"
              >
                Password
              </label>
              <div className="relative mt-1.5">
                <input
                  id="reg-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="Min. 8 karakter (huruf & angka)"
                  {...register('password')}
                  className="min-h-[44px] w-full rounded-2xl border border-[var(--border-warm)] bg-[var(--surface-warm)] pr-12 pl-4 text-sm text-[var(--text-primary)] outline-none focus:border-[#1F6FD1]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={
                    showPassword ? 'Sembunyikan password' : 'Tampilkan password'
                  }
                  className="absolute top-0 right-1 flex h-11 w-11 items-center justify-center rounded-full text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5" />
                  ) : (
                    <Eye className="h-5 w-5" />
                  )}
                </button>
              </div>
              {errors.password ? (
                <p className="mt-1 text-xs font-semibold text-[#C82E33]">
                  {errors.password.message}
                </p>
              ) : null}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[#1F6FD1] px-6 text-sm font-extrabold text-white transition active:scale-95 hover:bg-[#195db0] disabled:opacity-60"
            >
              <UserPlus className="h-4 w-4" />
              <span>{isSubmitting ? 'Mendaftarkan...' : 'Daftar'}</span>
            </button>
          </form>

          <p className="mt-5 text-center text-sm text-[var(--text-secondary)]">
            Sudah punya akun?{' '}
            <Link
              href="/login"
              className="font-extrabold text-[#1F6FD1] hover:underline dark:text-[#7CC0FF]"
            >
              Masuk di sini
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
