import type { Metadata } from 'next';
import { AdminReviewClient } from '@/components/AdminReviewClient';

export const metadata: Metadata = {
  title: 'Admin Review Queue — Pixel-Kit',
  description: 'Private review queue for bot-generated components and website templates.',
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  const enabled =
    process.env.NEXT_PUBLIC_ENABLE_ADMIN === 'true' || process.env.NODE_ENV === 'development';

  return <AdminReviewClient enabled={enabled} defaultRepo={process.env.GITHUB_REPO || 'siiyad/Pixel-Kit'} />;
}
