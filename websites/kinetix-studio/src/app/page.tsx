import { ContactBand } from '@/components/ContactBand';
import { Disciplines } from '@/components/Disciplines';
import { Footer } from '@/components/Footer';
import { Hero } from '@/components/Hero';
import { Navbar } from '@/components/Navbar';
import { Work } from '@/components/Work';

export default function HomePage() {
  return (
    <main className="min-h-screen bg-[#060010] text-white">
      <Navbar />
      <Hero />
      <Work />
      <Disciplines />
      <ContactBand />
      <Footer />
    </main>
  );
}
