import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import PricingSection from '@/components/features/PricingSection';

export default function PricingPage() {
  return (
    <main className="min-h-screen bg-slate-950">
      <Navbar />
      <div className="pt-24">
        <PricingSection />
      </div>
      <Footer />
    </main>
  );
}

