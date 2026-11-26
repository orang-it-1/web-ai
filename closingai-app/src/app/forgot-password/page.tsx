"use client";

import Link from "next/link";
import { useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleReset(e: React.FormEvent) {
    e.preventDefault();
    setStatus(null);
    setError(null);
    try {
      const supabase = createSupabaseBrowserClient();
      const { error: resetErr } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/login`,
      });
      if (resetErr) throw resetErr;
      setStatus("Link reset password telah dikirim ke email Anda.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mengirim email reset.");
    }
  }

  return (
    <div className="min-h-screen bg-softWhite flex items-center justify-center px-6">
      <div className="w-full max-w-md rounded-2xl bg-white border border-slate-200 p-8 shadow-sm">
        <h1 className="text-2xl font-bold text-emeraldDeep">Reset Password</h1>
        <p className="mt-1 text-sm text-slate-600">
          Masukkan email terdaftar untuk menerima tautan pengaturan ulang password.
        </p>
        <form onSubmit={handleReset} className="mt-6 space-y-4">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="owner@tokokamu.com"
            className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm"
          />
          {status && <p className="text-xs text-growthGreen font-medium">{status}</p>}
          {error && <p className="text-xs text-red-600">{error}</p>}
          <button
            type="submit"
            className="w-full rounded-lg bg-growthGreen py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
          >
            Kirim Link Reset
          </button>
        </form>
        <p className="mt-4 text-xs text-center">
          <Link href="/login" className="text-growthGreen font-semibold hover:underline">
            ← Kembali ke Login
          </Link>
        </p>
      </div>
    </div>
  );
}
