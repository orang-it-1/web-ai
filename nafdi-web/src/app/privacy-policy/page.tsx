import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen flex flex-col bg-nafdiSurface text-nafdiInk">
      <Navbar />
      <main className="flex-1 max-w-3xl mx-auto px-6 py-16 space-y-4 text-sm text-slate-700 leading-relaxed w-full">
        <h1 className="text-3xl font-bold text-slate-900">Privacy Policy</h1>
        <p>
          PT Nafdi Global Teknologi processes inquiry and SaaS workspace data in accordance with
          Indonesia Law No. 27 of 2022 on Personal Data Protection (UU PDP).
        </p>
        <h2 className="font-bold text-base text-slate-900 pt-2">Data Controller &amp; Processor</h2>
        <p>
          For corporate website inquiries, PT Nafdi Global Teknologi acts as the Data Controller. For
          ClosingAI SaaS workspaces, each business tenant acts as the Data Controller for its end
          customers, while PT Nafdi Global Teknologi acts as the Data Processor under strict tenant
          isolation.
        </p>
      </main>
      <Footer />
    </div>
  );
}
