"use client";

import { useEffect, useState } from "react";

export default function SettingsPage() {
  // AI Settings State
  const [aiName, setAiName] = useState("Asisten Toko");
  const [greeting, setGreeting] = useState("Halo Kak! Ada yang bisa aku bantu hari ini?");
  const [tone, setTone] = useState("friendly");
  const [language, setLanguage] = useState("id");
  const [responseStyle, setResponseStyle] = useState("balanced");
  const [sellingStyle, setSellingStyle] = useState("consultative");
  const [defaultMode, setDefaultMode] = useState("auto");
  const [customInstructions, setCustomInstructions] = useState("");
  const [aiSavedMsg, setAiSavedMsg] = useState<string | null>(null);

  // WhatsApp State
  const [wabaId, setWabaId] = useState("");
  const [phoneNumberId, setPhoneNumberId] = useState("");
  const [displayPhone, setDisplayPhone] = useState("");
  const [accessToken, setAccessToken] = useState("");
  const [waStatus, setWaStatus] = useState<string | null>(null);

  // Billing State
  const [billingMsg, setBillingMsg] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/v1/ai/settings")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.settings) {
          setAiName(d.settings.ai_name);
          setGreeting(d.settings.greeting);
          setTone(d.settings.tone);
          setLanguage(d.settings.language);
          setResponseStyle(d.settings.response_style);
          setSellingStyle(d.settings.selling_style);
          setDefaultMode(d.settings.default_mode);
          setCustomInstructions(d.settings.custom_instructions ?? "");
        }
      })
      .catch(() => {});
  }, []);

  async function handleSaveAISettings(e: React.FormEvent) {
    e.preventDefault();
    setAiSavedMsg(null);
    const res = await fetch("/api/v1/ai/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ai_name: aiName,
        greeting,
        tone,
        language,
        response_style: responseStyle,
        selling_style: sellingStyle,
        default_mode: defaultMode,
        custom_instructions: customInstructions || null,
      }),
    });
    const data = await res.json().catch(() => ({}));
    setAiSavedMsg(res.ok ? "Pengaturan AI tersimpan." : data.error ?? "Gagal menyimpan pengaturan AI.");
  }

  async function handleConnectWhatsApp(e: React.FormEvent) {
    e.preventDefault();
    setWaStatus(null);
    const res = await fetch("/api/v1/whatsapp/connect", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        wabaId,
        phoneNumberId,
        displayPhoneNumber: displayPhone,
        accessToken,
      }),
    });
    const data = await res.json().catch(() => ({}));
    setWaStatus(
      res.ok
        ? `WhatsApp terhubung (${data.account?.display_phone_number}). Token terenkripsi.`
        : data.error ?? "Gagal menghubungkan WhatsApp."
    );
  }

  async function handleUpgrade(planId: "starter" | "pro" | "business") {
    setBillingMsg(null);
    const res = await fetch("/api/v1/billing/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ planId }),
    });
    const data = await res.json().catch(() => ({}));
    setBillingMsg(
      res.ok
        ? data.redirectUrl
          ? `Checkout siap: ${data.redirectUrl}`
          : `Order ${data.orderId} dicatat (${data.message ?? "Midtrans siap"}).`
        : data.error ?? "Gagal memproses upgrade."
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Workspace Settings</h1>
        <p className="text-sm text-slate-600">
          Atur persona AI Sales Assistant, koneksi Meta WhatsApp Cloud API, dan paket Midtrans.
        </p>
      </div>

      {/* AI Personality & Mode */}
      <section className="rounded-xl bg-white border border-slate-200 p-6 space-y-4">
        <h2 className="font-bold text-lg">AI Personality &amp; Behavior</h2>
        <form onSubmit={handleSaveAISettings} className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Nama AI</label>
            <input
              value={aiName}
              onChange={(e) => setAiName(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Mode Default</label>
            <select
              value={defaultMode}
              onChange={(e) => setDefaultMode(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
            >
              <option value="auto">Auto Reply</option>
              <option value="copilot">Copilot (Admin Review)</option>
              <option value="manual">Manual Only</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Tone</label>
            <select
              value={tone}
              onChange={(e) => setTone(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
            >
              <option value="friendly">Friendly</option>
              <option value="professional">Professional</option>
              <option value="casual">Casual</option>
              <option value="persuasive">Persuasive</option>
              <option value="premium">Premium</option>
              <option value="soft_selling">Soft Selling</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Gaya Jualan</label>
            <select
              value={sellingStyle}
              onChange={(e) => setSellingStyle(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
            >
              <option value="consultative">Consultative</option>
              <option value="soft_selling">Soft Selling</option>
              <option value="direct">Direct Selling</option>
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-600 mb-1">Greeting Awal</label>
            <input
              value={greeting}
              onChange={(e) => setGreeting(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Instruksi Tambahan Toko
            </label>
            <textarea
              rows={3}
              value={customInstructions}
              onChange={(e) => setCustomInstructions(e.target.value)}
              placeholder="Contoh: Selalu sapa dengan Kak, jangan menjanjikan promo di luar katalog."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <button
            type="submit"
            className="sm:col-span-2 rounded-lg bg-growthGreen py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
          >
            Simpan Pengaturan AI
          </button>
        </form>
        {aiSavedMsg && <p className="text-xs font-medium text-growthGreen">{aiSavedMsg}</p>}
      </section>

      {/* WhatsApp Cloud API Connect */}
      <section className="rounded-xl bg-white border border-slate-200 p-6 space-y-4">
        <h2 className="font-bold text-lg">Meta WhatsApp Cloud API</h2>
        <p className="text-xs text-slate-600">
          Token akses dienkripsi dengan AES-256-GCM di server. Webhook URL:{" "}
          <code className="bg-slate-100 px-1.5 py-0.5 rounded">/api/v1/whatsapp/webhook</code>
        </p>
        <form onSubmit={handleConnectWhatsApp} className="grid sm:grid-cols-2 gap-3">
          <input
            required
            value={wabaId}
            onChange={(e) => setWabaId(e.target.value)}
            placeholder="WABA ID"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            required
            value={phoneNumberId}
            onChange={(e) => setPhoneNumberId(e.target.value)}
            placeholder="Phone Number ID"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            required
            value={displayPhone}
            onChange={(e) => setDisplayPhone(e.target.value)}
            placeholder="Display Phone (+62812...)"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            required
            type="password"
            value={accessToken}
            onChange={(e) => setAccessToken(e.target.value)}
            placeholder="Permanent System User Access Token"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <button
            type="submit"
            className="sm:col-span-2 rounded-lg bg-emeraldDeep py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
          >
            Simpan &amp; Enkripsi Koneksi WhatsApp
          </button>
        </form>
        {waStatus && <p className="text-xs font-medium text-growthGreen">{waStatus}</p>}
      </section>

      {/* Billing & Upgrade */}
      <section className="rounded-xl bg-white border border-slate-200 p-6 space-y-4">
        <h2 className="font-bold text-lg">Subscription &amp; Billing (Midtrans IDR)</h2>
        <p className="text-xs text-slate-600">
          Catatan: Biaya percakapan/template Meta WhatsApp ditagihkan langsung oleh Meta ke akun
          WABA bisnis Anda.
        </p>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => handleUpgrade("starter")}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold hover:bg-slate-50"
          >
            Upgrade Starter (Rp99.000)
          </button>
          <button
            type="button"
            onClick={() => handleUpgrade("pro")}
            className="rounded-lg bg-growthGreen px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
          >
            Upgrade Pro (Rp249.000)
          </button>
          <button
            type="button"
            onClick={() => handleUpgrade("business")}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold hover:bg-slate-50"
          >
            Upgrade Business (Rp499.000)
          </button>
        </div>
        {billingMsg && <p className="text-xs font-medium text-emeraldDeep">{billingMsg}</p>}
      </section>
    </div>
  );
}
