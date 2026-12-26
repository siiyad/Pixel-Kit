import type { Metadata } from 'next';
import { Inter, JetBrains_Mono, Plus_Jakarta_Sans } from 'next/font/google';
import type { ReactNode } from 'react';
import './globals.css';

const display = Plus_Jakarta_Sans({ subsets: ['latin'], variable: '--font-display' });
const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const mono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-mono' });

export const metadata: Metadata = {
  title: 'Velvet Grid — Monochrome DevTools Starter',
  description: 'Monochrome DevTools SaaS landing template built with Pixel-Kit.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${inter.variable} ${mono.variable}`}>
      <body className="min-h-screen bg-[#09090b] text-[#fafafa] antialiased">{children}</body>
    </html>
  );
}
