'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff, LogIn, Sparkles } from 'lucide-react';
import { z } from 'zod';
import { MiniMascotBadge } from '@/components/illustrations/IngatinArtwork';
import { ApiError } from '@/lib/api';
import { useAuth } from '@/providers/AuthProvider';
import { useToast } from '@/providers/ToastProvider';

const loginSchema = z.object({
  email: z.string().trim().email('Masukkan alamat email yang valid'),
  password: z.string().min(1, 'Password wajib diisi'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

function LoginCard() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, isLoading, login } = useAuth();
  const { showToast } = useToast();

  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const redirectTarget = searchParams.get('redirect');
  const safeRedirect =
    redirectTarget && redirectTarget.startsWith('/') ? redirectTarget : '/';

  useEffect(() => {
    if (!isLoading && user) {
      router.replace(safeRedirect);
    }
  }, [isLoading, user, router, safeRedirect]);

  const onSubmit = async (values: LoginFormValues) => {
    setServerError(null);
    try {
      await login(values.email, values.password);
      showToast('Berhasil masuk. Selamat datang kembali!', 'success');
      router.replace(safeRedirect);
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.status === 429) {
          setServerError(
            'Terlalu banyak percobaan login. Silakan tunggu 1 menit lalu coba lagi.',
          );
        } else {
          setServerError(error.message);
        }
      } else {
        setServerError('Gagal terhubung ke server. Periksa koneksi backend.');
      }
    }
  };

  const fillDemoAccount = () => {
    setValue('email', 'demo@ingatin.test', { shouldValidate: true });
    setValue('password', 'Demo12345', { shouldValidate: true });
  };

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-8">
      <div className="w-full max-w-md overflow-hidden rounded-[28px] border border-[var(--border-warm)] bg-[var(--surface-card)] ingatin-shadow animate-fade-up">
        <div className="ingatin-hero-gradient relative px-6 pt-6 pb-7 text-white">
          <div className="flex items-center gap-3">
            <MiniMascotBadge />
            <div>
              <p className="text-xs font-bold tracking-wider uppercase text-white/80">
                Selamat Datang di
              </p>
              <h1 className="font-display text-2xl font-semibold">Ingatin</h1>
            </div>
          </div>
          <p className="mt-3 text-sm text-white/90">
            Semua deadline dan rutinitasmu, satu tempat, tidak ada yang terlewat.
          </p>
        </div>

        <div className="p-6">
          <h2 className="font-display text-xl font-semibold text-[var(--text-primary)]">
            Masuk ke Akun
          </h2>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Lanjutkan streak dan kelola jadwalmu hari ini.
          </p>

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
                htmlFor="login-email"
                className="block text-sm font-bold text-[var(--text-primary)]"
              >
                Email
              </label>
              <input
                id="login-email"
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
                htmlFor="login-password"
                className="block text-sm font-bold text-[var(--text-primary)]"
              >
                Password
              </label>
              <div className="relative mt-1.5">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Minimal 8 karakter"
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
              <LogIn className="h-4 w-4" />
              <span>{isSubmitting ? 'Memeriksa...' : 'Masuk'}</span>
            </button>
          </form>

          <button
            type="button"
            onClick={fillDemoAccount}
            className="mt-3 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border border-[var(--border-warm)] bg-[var(--pastel-peach)]/70 px-4 text-xs font-extrabold text-[var(--text-primary)] transition active:scale-95 hover:bg-[var(--pastel-peach)]"
          >
            <Sparkles className="h-4 w-4 text-[#C26A00]" />
            <span>Isi Akun Demo (demo@ingatin.test)</span>
          </button>

          <p className="mt-5 text-center text-sm text-[var(--text-secondary)]">
            Belum punya akun?{' '}
            <Link
              href="/register"
              className="font-extrabold text-[#1F6FD1] hover:underline dark:text-[#7CC0FF]"
            >
              Daftar sekarang
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center text-sm font-semibold text-[var(--text-secondary)]">
          Memuat halaman masuk...
        </div>
      }
    >
      <LoginCard />
    </Suspense>
  );
}
