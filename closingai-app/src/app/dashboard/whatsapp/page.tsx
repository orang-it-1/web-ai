"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Copy, MessageCircle, Send, Trash2 } from "lucide-react";

type WhatsAppAccount = {
  id: string;
  waba_id: string;
  phone_number_id: string;
  display_phone_number: string;
  status: string;
  updated_at: string;
};

export default function WhatsAppChannelsPage() {
  const [accounts, setAccounts] = useState<WhatsAppAccount[]>([]);
  const [webhookUrl, setWebhookUrl] = useState("/api/v1/whatsapp/webhook");
  const [copied, setCopied] = useState(false);

  const [wabaId, setWabaId] = useState("");
  const [phoneNumberId, setPhoneNumberId] = useState("");
  const [displayPhoneNumber, setDisplayPhoneNumber] = useState("+62");
  const [accessToken, setAccessToken] = useState("");
  const [connectMsg, setConnectMsg] = useState<string | null>(null);
  const [connectError, setConnectError] = useState<string | null>(null);

  const [testRecipient, setTestRecipient] = useState("628");
  const [testMsg, setTestMsg] = useState<string | null>(null);
  const [serverReady, setServerReady] = useState<{
    hasEncryptionKey: boolean;
    hasWebhookSecret: boolean;
    hasVerifyToken: boolean;
  } | null>(null);

  useEffect(() => {
    setWebhookUrl(`${window.location.origin}/api/v1/whatsapp/webhook`);
    loadAccounts();
  }, []);

  async function loadAccounts() {
    const res = await fetch("/api/v1/whatsapp/connect");
    if (!res.ok) return;
    const data = await res.json();
    if (data.accounts) setAccounts(data.accounts);
    if (data.serverConfig) setServerReady(data.serverConfig);
  }

  async function handleConnect(e: React.FormEvent) {
    e.preventDefault();
    setConnectMsg(null);
    setConnectError(null);

    const res = await fetch("/api/v1/whatsapp/connect", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        wabaId,
        phoneNumberId,
        displayPhoneNumber,
        accessToken,
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setConnectError(data.error ?? "Gagal menghubungkan WhatsApp.");
      return;
    }

    setConnectMsg(`Berhasil terhubung ke ${data.account.display_phone_number}.`);
    setWabaId("");
    setPhoneNumberId("");
    setAccessToken("");
    loadAccounts();
  }

  async function handleDisconnect(id: string) {
    const res = await fetch(`/api/v1/whatsapp/connect?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setAccounts((prev) => prev.filter((a) => a.id !== id));
    }
  }

  async function handleSendTest(accountId: string) {
    setTestMsg(null);
    const res = await fetch("/api/v1/whatsapp/test", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        accountId,
        recipientPhone: testRecipient,
        message: "Halo! Ini pesan uji coba koneksi Meta WhatsApp Cloud API dari ClosingAI.",
      }),
    });
    const data = await res.json().catch(() => ({}));
    setTestMsg(
      res.ok
        ? `Pesan test terkirim! Message ID: ${data.metaMessageId ?? "OK"}`
        : data.error ?? "Gagal mengirim pesan test."
    );
  }

  function copyWebhook() {
    navigator.clipboard.writeText(webhookUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <MessageCircle className="w-6 h-6 text-growthGreen" />
          WhatsApp Channels (Official Meta Cloud API)
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Sambungkan nomor WhatsApp Business resmi Anda melalui Meta for Developers agar AI bisa
          membalas chat pelanggan secara otomatis.
        </p>
      </div>

      {/* Webhook Info & Env Checklist */}
      <div className="rounded-xl bg-white border border-slate-200 p-5 space-y-4">
        <div>
          <p className="text-xs font-semibold uppercase text-slate-500">
            1. Callback Webhook URL (Masukkan ke Meta App Dashboard)
          </p>
          <div className="mt-2 flex items-center gap-2">
            <code className="flex-1 rounded-lg bg-slate-100 px-3 py-2 text-xs font-mono break-all">
              {webhookUrl}
            </code>
            <button
              type="button"
              onClick={copyWebhook}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold hover:bg-slate-50"
            >
              <Copy className="w-3.5 h-3.5" />
              {copied ? "Tersalin" : "Copy"}
            </button>
          </div>
          <p className="mt-2 text-xs text-slate-500">
            Di Meta Developers → WhatsApp → Configuration, masukkan Callback URL di atas, isi
            Verify Token sesuai <code>WHATSAPP_WEBHOOK_VERIFY_TOKEN</code> di Vercel, lalu subscribe
            field <strong>messages</strong>.
          </p>
        </div>

        {serverReady && (
          <div className="flex flex-wrap gap-3 text-xs pt-2 border-t border-slate-100">
            <span className={serverReady.hasEncryptionKey ? "text-growthGreen font-semibold" : "text-amber-600 font-semibold"}>
              • ENCRYPTION_MASTER_KEY: {serverReady.hasEncryptionKey ? "Siap" : "Belum diisi di Vercel"}
            </span>
            <span className={serverReady.hasWebhookSecret ? "text-growthGreen font-semibold" : "text-amber-600 font-semibold"}>
              • WHATSAPP_APP_SECRET: {serverReady.hasWebhookSecret ? "Siap" : "Belum diisi di Vercel"}
            </span>
            <span className={serverReady.hasVerifyToken ? "text-growthGreen font-semibold" : "text-amber-600 font-semibold"}>
              • WHATSAPP_WEBHOOK_VERIFY_TOKEN: {serverReady.hasVerifyToken ? "Siap" : "Belum diisi di Vercel"}
            </span>
          </div>
        )}
      </div>

      {/* Connected Numbers */}
      <div className="rounded-xl bg-white border border-slate-200 p-5 space-y-4">
        <h2 className="font-bold text-base">2. Nomor WhatsApp Terhubung</h2>
        {accounts.length === 0 ? (
          <p className="text-xs text-slate-500">
            Belum ada nomor WhatsApp terhubung ke workspace ini. Isi formulir di bawah untuk
            menyambungkan.
          </p>
        ) : (
          <div className="space-y-3">
            {accounts.map((acc) => (
              <div
                key={acc.id}
                className="rounded-xl border border-slate-200 p-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-growthGreen" />
                    <span className="font-bold text-sm">{acc.display_phone_number}</span>
                    <span className="rounded-full bg-mintHighlight text-growthGreen px-2 py-0.5 text-[11px] font-semibold uppercase">
                      {acc.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 font-mono mt-1">
                    Phone Number ID: {acc.phone_number_id} · WABA ID: {acc.waba_id}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <input
                    value={testRecipient}
                    onChange={(e) => setTestRecipient(e.target.value)}
                    placeholder="62812xxx"
                    className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-mono w-36"
                  />
                  <button
                    type="button"
                    onClick={() => handleSendTest(acc.id)}
                    className="inline-flex items-center gap-1 rounded-lg bg-growthGreen px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800"
                  >
                    <Send className="w-3.5 h-3.5" />
                    Kirim Test
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDisconnect(acc.id)}
                    className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:text-red-600"
                    title="Putuskan koneksi"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
            {testMsg && <p className="text-xs font-medium text-emeraldDeep">{testMsg}</p>}
          </div>
        )}
      </div>

      {/* Connect Form */}
      <form onSubmit={handleConnect} className="rounded-xl bg-white border border-slate-200 p-6 space-y-4">
        <h2 className="font-bold text-base">3. Sambungkan Nomor WhatsApp Baru</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              WhatsApp Business Account (WABA) ID
            </label>
            <input
              required
              value={wabaId}
              onChange={(e) => setWabaId(e.target.value)}
              placeholder="Contoh: 109876543210123"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Phone Number ID
            </label>
            <input
              required
              value={phoneNumberId}
              onChange={(e) => setPhoneNumberId(e.target.value)}
              placeholder="Contoh: 512345678901234"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Nomor WhatsApp Bisnis (Tampilan)
            </label>
            <input
              required
              value={displayPhoneNumber}
              onChange={(e) => setDisplayPhoneNumber(e.target.value)}
              placeholder="+6281234567890"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Meta System User Access Token
            </label>
            <input
              required
              type="password"
              value={accessToken}
              onChange={(e) => setAccessToken(e.target.value)}
              placeholder="EAA..."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
            />
          </div>
        </div>
        {connectError && <p className="text-xs text-red-600">{connectError}</p>}
        {connectMsg && <p className="text-xs text-growthGreen font-semibold">{connectMsg}</p>}
        <button
          type="submit"
          className="rounded-lg bg-emeraldDeep px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
        >
          Simpan &amp; Sambungkan WhatsApp
        </button>
      </form>
    </div>
  );
}
