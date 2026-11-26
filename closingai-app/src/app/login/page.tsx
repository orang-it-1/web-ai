"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const supabase = createSupabaseBrowserClient();
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (signInError) throw signInError;
      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Login gagal. Pastikan Supabase env sudah terisi."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-softWhite flex items-center justify-center px-6">
      <div className="w-full max-w-md rounded-2xl bg-white border border-slate-200 p-8 shadow-sm">
        <Link href="/" className="flex items-center gap-2 font-bold text-lg text-emeraldDeep">
          <span className="h-8 w-8 rounded-lg bg-emeraldDeep text-mintHighlight flex items-center justify-center text-sm">
            C
          </span>
          <span>ClosingAI</span>
        </Link>
        <h1 className="mt-6 text-2xl font-bold text-emeraldDeep">Masuk ke Workspace</h1>
        <p className="mt-1 text-sm text-slate-600">
          Kelola chat WhatsApp, katalog produk, dan AI Sales Assistant Anda.
        </p>

        <form onSubmit={handleLogin} className="mt-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="owner@tokokamu.com"
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-growthGreen"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-growthGreen"
            />
          </div>
          {error && <p className="text-xs text-red-600">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-growthGreen py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60 transition"
          >
            {loading ? "Memproses..." : "Masuk"}
          </button>
        </form>

        <div className="mt-5 flex items-center justify-between text-xs text-slate-600">
          <Link href="/register" className="text-growthGreen font-semibold hover:underline">
            Belum punya akun? Daftar
          </Link>
          <Link href="/dashboard" className="hover:underline">
            Buka UI Preview →
          </Link>
        </div>
      </div>
    </div>
  );
}
