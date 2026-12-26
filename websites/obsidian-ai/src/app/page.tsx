import { Bento } from '@/components/Bento';
import { Footer } from '@/components/Footer';
import { Hero } from '@/components/Hero';
import { Navbar } from '@/components/Navbar';
import { Pricing } from '@/components/Pricing';
import { Workflow } from '@/components/Workflow';

export default function HomePage() {
  return (
    <main className="min-h-screen bg-[#060010] text-white">
      <Navbar />
      <Hero />
      <Bento />
      <Workflow />
      <Pricing />
      <Footer />
    </main>
  );
}
