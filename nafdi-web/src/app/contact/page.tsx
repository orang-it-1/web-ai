"use client";

import { useState } from "react";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";

export default function ContactPage() {
  const [status, setStatus] = useState<"idle" | "submitting" | "sent" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("submitting");
    setErrorMsg("");

    const formData = new FormData(e.currentTarget);
    const payload = {
      name: String(formData.get("name") ?? ""),
      email: String(formData.get("email") ?? ""),
      company: String(formData.get("company") ?? ""),
      topic: String(formData.get("topic") ?? "consulting"),
      message: String(formData.get("message") ?? ""),
    };

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? "Failed to submit inquiry");
      }
      setStatus("sent");
      e.currentTarget.reset();
    } catch (err) {
      setStatus("error");
      setErrorMsg(err instanceof Error ? err.message : "Unexpected error");
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-nafdiSurface text-nafdiInk">
      <Navbar />
      <main className="flex-1 py-16 px-6 w-full">
        <div className="max-w-xl mx-auto bg-white rounded-2xl border border-slate-200 p-8 shadow-sm">
          <h1 className="text-2xl font-bold">Contact PT Nafdi Global Teknologi</h1>
          <p className="mt-2 text-sm text-slate-600">
            Tell us about your project, consulting needs, or partnership inquiry.
          </p>

          {status === "sent" ? (
            <div className="mt-6 rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-sm text-emerald-900">
              Thank you! Your inquiry has been received. Our team will respond shortly.
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Full Name</label>
                <input
                  name="name"
                  required
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-nafdiAccent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Business Email</label>
                <input
                  name="email"
                  type="email"
                  required
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-nafdiAccent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Company (Optional)</label>
                <input
                  name="company"
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-nafdiAccent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Topic</label>
                <select
                  name="topic"
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm bg-white"
                >
                  <option value="consulting">AI &amp; Technology Consulting</option>
                  <option value="closingai">ClosingAI Enterprise</option>
                  <option value="partnership">Partnership</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Message</label>
                <textarea
                  name="message"
                  rows={4}
                  required
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-nafdiAccent"
                />
              </div>
              {status === "error" && <p className="text-sm text-red-600">{errorMsg}</p>}
              <button
                type="submit"
                disabled={status === "submitting"}
                className="w-full rounded-lg bg-nafdiInk py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60 transition"
              >
                {status === "submitting" ? "Sending..." : "Send Inquiry"}
              </button>
            </form>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
