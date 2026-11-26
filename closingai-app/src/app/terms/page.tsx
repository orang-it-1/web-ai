import { PublicFooter } from "@/components/PublicFooter";
import { PublicNavbar } from "@/components/PublicNavbar";

export default function ClosingAITermsPage() {
  return (
    <div className="min-h-screen flex flex-col bg-softWhite text-emeraldDeep">
      <PublicNavbar />
      <main className="flex-1 max-w-3xl mx-auto px-6 py-16 space-y-4 text-sm text-slate-700 leading-relaxed w-full">
        <h1 className="text-3xl font-bold">Syarat &amp; Ketentuan ClosingAI</h1>
        <p>
          Pengguna ClosingAI wajib mematuhi Meta WhatsApp Business Messaging Policy, larangan
          spamming tanpa opt-in pelanggan, serta hukum yang berlaku di Republik Indonesia.
        </p>
      </main>
      <PublicFooter />
    </div>
  );
}
