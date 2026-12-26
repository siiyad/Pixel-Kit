import { MotionConfig } from 'motion/react';
import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import type { ReactNode } from 'react';
import { PreferencesProvider } from '@/components/PreferencesProvider';
import { SiteChrome } from '@/components/SiteChrome';
import { ToastProvider } from '@/components/Toast';
import './globals.css';

const geist = Geist({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-geist',
});

const geistMono = Geist_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-geist-mono',
});

export const metadata: Metadata = {
  title: 'Pixel-Kit — Animated React Components & Open-Source Websites',
  description:
    'Free, MIT open-source animated React components, interactive browser studios, Git-ready standalone websites, and a 4-variant shadcn-compatible registry.',
  metadataBase: new URL('https://pixel-kit.pages.dev'),
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${geist.variable} ${geistMono.variable}`} suppressHydrationWarning>
      <body className="bg-[var(--bg-body)] text-[var(--text-primary)] antialiased">
        <MotionConfig reducedMotion="user">
          <PreferencesProvider>
            <ToastProvider>
              <SiteChrome>{children}</SiteChrome>
            </ToastProvider>
          </PreferencesProvider>
        </MotionConfig>
      </body>
    </html>
  );
}
