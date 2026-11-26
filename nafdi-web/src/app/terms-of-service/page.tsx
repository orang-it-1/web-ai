import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";

export default function TermsOfServicePage() {
  return (
    <div className="min-h-screen flex flex-col bg-nafdiSurface text-nafdiInk">
      <Navbar />
      <main className="flex-1 max-w-3xl mx-auto px-6 py-16 space-y-4 text-sm text-slate-700 leading-relaxed w-full">
        <h1 className="text-3xl font-bold text-slate-900">Terms of Service</h1>
        <p>
          Use of PT Nafdi Global Teknologi consulting services and ClosingAI SaaS products is
          subject to lawful business conduct, official Meta WhatsApp Business Messaging Policies, and
          opt-in requirements for automated customer outreach.
        </p>
      </main>
      <Footer />
    </div>
  );
}
