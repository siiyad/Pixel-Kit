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
  title: 'Pixel-Kit — Animated React Components, Studios & AI Registry',
  description:
    'A dark-glass animated React component library, live browser studios, website templates, and 4-variant shadcn-compatible registry built for humans and AI agents.',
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
