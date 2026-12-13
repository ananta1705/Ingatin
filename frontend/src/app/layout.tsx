import type { Metadata, Viewport } from 'next';
import { Fredoka, Nunito } from 'next/font/google';
import { AppProviders } from '@/providers/AppProviders';
import './globals.css';

const nunito = Nunito({
  variable: '--font-nunito',
  subsets: ['latin'],
  weight: ['400', '600', '700', '800'],
});

const fredoka = Fredoka({
  variable: '--font-fredoka',
  subsets: ['latin'],
  weight: ['500', '600', '700'],
});

export const metadata: Metadata = {
  title: 'Ingatin — Kalender, To-Do & Pengingat Harian',
  description:
    'Semua deadline dan rutinitasmu, satu tempat, tidak ada yang terlewat.',
  manifest: '/manifest.json',
};

export const viewport: Viewport = {
  themeColor: '#FBF3E0',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html
      lang="id"
      suppressHydrationWarning
      className={`${nunito.variable} ${fredoka.variable} h-full antialiased`}
    >
      <body className="ingatin-grid-bg min-h-full text-[var(--text-primary)]">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
