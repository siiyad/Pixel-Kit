import { MotionConfig } from 'motion/react';
import type { Metadata } from 'next';
import { Inter, JetBrains_Mono, Plus_Jakarta_Sans } from 'next/font/google';
import type { ReactNode } from 'react';
import { PreferencesProvider } from '@/components/PreferencesProvider';
import { SiteChrome } from '@/components/SiteChrome';
import './globals.css';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['500', '600', '700', '800'],
  variable: '--font-plus-jakarta-sans',
});

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-inter',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-jetbrains-mono',
});

export const metadata: Metadata = {
  title: 'Pixel-Kit — Open-Source React Components & Website Marketplace',
  description:
    '100% free MIT open-source animated React components, interactive browser studios, Git-ready standalone websites, and a 4-variant shadcn-compatible AI registry.',
  metadataBase: new URL('https://pixel-kit.pages.dev'),
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <body className="bg-[#060010] text-white antialiased">
        <MotionConfig reducedMotion="user">
          <PreferencesProvider>
            <SiteChrome>{children}</SiteChrome>
          </PreferencesProvider>
        </MotionConfig>
      </body>
    </html>
  );
}
