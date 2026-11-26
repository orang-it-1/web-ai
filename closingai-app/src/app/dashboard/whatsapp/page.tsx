"use client";

import Image from "next/image";
import QRCode from "qrcode";
import { useEffect, useState } from "react";
import {
  CheckCircle2,
  Copy,
  Download,
  KeyRound,
  MessageCircle,
  QrCode,
  Send,
  ShieldCheck,
  Trash2,
} from "lucide-react";

type WhatsAppAccount = {
  id: string;
  waba_id: string;
  phone_number_id: string;
  display_phone_number: string;
  status: string;
  updated_at: string;
};

type ActiveTab = "connect" | "otp" | "qr";

export default function WhatsAppChannelsPage() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("connect");
  const [accounts, setAccounts] = useState<WhatsAppAccount[]>([]);
  const [webhookUrl, setWebhookUrl] = useState("/api/v1/whatsapp/webhook");
  const [copied, setCopied] = useState(false);

  // Connect form
  const [wabaId, setWabaId] = useState("");
  const [phoneNumberId, setPhoneNumberId] = useState("");
  const [displayPhoneNumber, setDisplayPhoneNumber] = useState("+62");
  const [accessToken, setAccessToken] = useState("");
  const [connectBusy, setConnectBusy] = useState(false);
  const [connectMsg, setConnectMsg] = useState<string | null>(null);
  const [connectError, setConnectError] = useState<string | null>(null);

  // OTP & PIN 2FA verification
  const [selectedAccountId, setSelectedAccountId] = useState("");
  const [otpMethod, setOtpMethod] = useState<"SMS" | "VOICE">("SMS");
  const [otpCode, setOtpCode] = useState("");
  const [pin2fa, setPin2fa] = useState("");
  const [otpBusy, setOtpBusy] = useState(false);
  const [otpStatus, setOtpStatus] = useState<string | null>(null);
  const [otpError, setOtpError] = useState<string | null>(null);

  // Customer Entry QR Code
  const [qrPhone, setQrPhone] = useState("6281234567890");
  const [qrPrefill, setQrPrefill] = useState("Halo Kak, saya mau tanya produk yang ada di katalog");
  const [qrDataUrl, setQrDataUrl] = useState<string>("");

  // Test message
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

  useEffect(() => {
    const cleanPhone = qrPhone.replace(/\D/g, "");
    if (!cleanPhone) {
      setQrDataUrl("");
      return;
    }
    const waLink = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(qrPrefill)}`;
    QRCode.toDataURL(waLink, { width: 260, margin: 2 })
      .then((url) => setQrDataUrl(url))
      .catch(() => setQrDataUrl(""));
  }, [qrPhone, qrPrefill]);

  async function loadAccounts() {
    const res = await fetch("/api/v1/whatsapp/connect");
    if (!res.ok) return;
    const data = await res.json();
    if (data.accounts) {
      setAccounts(data.accounts);
      if (data.accounts[0]) {
        setSelectedAccountId(data.accounts[0].id);
        setQrPhone(data.accounts[0].display_phone_number.replace(/\D/g, ""));
      }
    }
    if (data.serverConfig) setServerReady(data.serverConfig);
  }

  async function handleConnect(e: React.FormEvent) {
    e.preventDefault();
    setConnectMsg(null);
    setConnectError(null);
    setConnectBusy(true);

    try {
      const res = await fetch("/api/v1/whatsapp/connect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ wabaId, phoneNumberId, displayPhoneNumber, accessToken }),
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
    } finally {
      setConnectBusy(false);
    }
  }

  async function handleOtpAction(action: "request_code" | "verify_code" | "register_pin") {
    setOtpStatus(null);
    setOtpError(null);
    if (!selectedAccountId) {
      setOtpError("Pilih nomor WhatsApp terhubung terlebih dahulu.");
      return;
    }
    setOtpBusy(true);

    try {
      const payload =
        action === "request_code"
          ? { action, accountId: selectedAccountId, codeMethod: otpMethod, language: "id" }
          : action === "verify_code"
            ? { action, accountId: selectedAccountId, code: otpCode }
            : { action, accountId: selectedAccountId, pin: pin2fa };

      const res = await fetch("/api/v1/whatsapp/otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setOtpError(data.error ?? "Gagal memproses OTP/PIN Meta.");
        return;
      }
      setOtpStatus(data.message);
    } finally {
      setOtpBusy(false);
    }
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
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2.5">
            <span className="h-9 w-9 rounded-xl bg-mintHighlight text-growthGreen flex items-center justify-center">
              <MessageCircle className="w-5 h-5" />
            </span>
            WhatsApp Channels
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Hubungkan Meta WhatsApp Cloud API resmi, verifikasi OTP + PIN 2FA, dan buat QR Code
            toko untuk pelanggan.
          </p>
        </div>

        <div className="inline-flex items-center gap-1.5 rounded-full bg-white border border-slate-200 px-3.5 py-1.5 text-xs font-semibold text-emeraldDeep shadow-sm">
          <ShieldCheck className="w-4 h-4 text-growthGreen" />
          Official Meta Cloud API
        </div>
      </div>

      {/* Webhook & Server Status Card */}
      <div className="rounded-2xl bg-white border border-slate-200/90 p-5 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Callback Webhook URL (Meta App Dashboard)
            </p>
            <code className="mt-1 block rounded-lg bg-slate-100 px-3 py-2 text-xs font-mono text-emeraldDeep break-all">
              {webhookUrl}
            </code>
          </div>
          <button
            type="button"
            onClick={copyWebhook}
            className="shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-emeraldDeep px-4 py-2.5 text-xs font-semibold text-white hover:bg-slate-800 transition"
          >
            <Copy className="w-3.5 h-3.5" />
            {copied ? "Tersalin!" : "Copy URL"}
          </button>
        </div>

        {serverReady && (
          <div className="flex flex-wrap gap-2 pt-3 border-t border-slate-100 text-[11px]">
            {[
              { label: "ENCRYPTION_MASTER_KEY", ok: serverReady.hasEncryptionKey },
              { label: "WHATSAPP_APP_SECRET", ok: serverReady.hasWebhookSecret },
              { label: "WHATSAPP_WEBHOOK_VERIFY_TOKEN", ok: serverReady.hasVerifyToken },
            ].map((item) => (
              <span
                key={item.label}
                className={`rounded-full px-2.5 py-1 font-semibold ${
                  item.ok
                    ? "bg-mintHighlight/70 text-growthGreen"
                    : "bg-amber-50 text-amber-700 border border-amber-200"
                }`}
              >
                {item.ok ? "✓" : "!"} {item.label}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Connected Numbers */}
      <div className="rounded-2xl bg-white border border-slate-200/90 p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-base">Nomor WhatsApp Terhubung</h2>
          <span className="text-xs text-slate-500">{accounts.length} channel aktif</span>
        </div>

        {accounts.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 bg-softWhite p-6 text-center text-xs text-slate-500">
            Belum ada nomor WhatsApp terhubung. Gunakan tab <strong>Sambungkan Nomor</strong> di
            bawah untuk memulai.
          </div>
        ) : (
          <div className="space-y-3">
            {accounts.map((acc) => (
              <div
                key={acc.id}
                className="rounded-xl border border-slate-200 p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:border-growthGreen/40 transition"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-growthGreen" />
                    <span className="font-bold text-sm">{acc.display_phone_number}</span>
                    <span className="rounded-full bg-mintHighlight text-growthGreen px-2.5 py-0.5 text-[10px] font-bold uppercase">
                      {acc.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 font-mono mt-1">
                    Phone ID: {acc.phone_number_id} · WABA: {acc.waba_id}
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

      {/* Segmented Tabs */}
      <div className="rounded-2xl bg-white border border-slate-200/90 shadow-sm overflow-hidden">
        <div className="border-b border-slate-200 bg-slate-50/70 px-4 pt-3 flex flex-wrap gap-2">
          {[
            { id: "connect" as const, label: "1. Sambungkan Nomor", icon: MessageCircle },
            { id: "otp" as const, label: "2. Verifikasi OTP & PIN", icon: KeyRound },
            { id: "qr" as const, label: "3. QR Code Toko", icon: QrCode },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-t-xl border-b-2 transition ${
                activeTab === tab.id
                  ? "bg-white text-emeraldDeep border-growthGreen shadow-sm"
                  : "text-slate-500 border-transparent hover:text-emeraldDeep"
              }`}
            >
              <tab.icon className="w-4 h-4 text-growthGreen" />
              {tab.label}
            </button>
          ))}
        </div>

        <div className="p-6">
          {activeTab === "connect" && (
            <form onSubmit={handleConnect} className="space-y-4">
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
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-mono focus:ring-2 focus:ring-growthGreen focus:outline-none"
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
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-mono focus:ring-2 focus:ring-growthGreen focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Nomor WhatsApp Bisnis
                  </label>
                  <input
                    required
                    value={displayPhoneNumber}
                    onChange={(e) => setDisplayPhoneNumber(e.target.value)}
                    placeholder="+6281234567890"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-mono focus:ring-2 focus:ring-growthGreen focus:outline-none"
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
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-mono focus:ring-2 focus:ring-growthGreen focus:outline-none"
                  />
                </div>
              </div>
              {connectError && <p className="text-xs text-red-600 font-medium">{connectError}</p>}
              {connectMsg && <p className="text-xs text-growthGreen font-semibold">{connectMsg}</p>}
              <button
                type="submit"
                disabled={connectBusy}
                className="rounded-xl bg-emeraldDeep px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60 transition"
              >
                {connectBusy ? "Menyimpan..." : "Simpan & Sambungkan WhatsApp"}
              </button>
            </form>
          )}

          {activeTab === "otp" && (
            <div className="space-y-4 max-w-xl">
              <p className="text-xs text-slate-600">
                Gunakan alur resmi Meta Cloud API: kirim OTP 6-digit lewat SMS/Telepon, verifikasi
                kepemilikan nomor, lalu daftarkan PIN 2FA 6-digit.
              </p>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Pilih Nomor Terhubung
                </label>
                <select
                  value={selectedAccountId}
                  onChange={(e) => setSelectedAccountId(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                >
                  {accounts.length === 0 ? (
                    <option value="">Sambungkan nomor dulu di Tab 1</option>
                  ) : (
                    accounts.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.display_phone_number} ({a.phone_number_id})
                      </option>
                    ))
                  )}
                </select>
              </div>
              <div className="flex gap-2">
                <select
                  value={otpMethod}
                  onChange={(e) => setOtpMethod(e.target.value as "SMS" | "VOICE")}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-xs bg-white font-semibold"
                >
                  <option value="SMS">SMS OTP</option>
                  <option value="VOICE">Voice Call OTP</option>
                </select>
                <button
                  type="button"
                  disabled={otpBusy}
                  onClick={() => handleOtpAction("request_code")}
                  className="flex-1 rounded-xl border border-emeraldDeep px-4 py-2 text-xs font-semibold text-emeraldDeep hover:bg-slate-50 disabled:opacity-60"
                >
                  1. Kirim Kode OTP Meta
                </button>
              </div>
              <div className="flex gap-2">
                <input
                  maxLength={6}
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ""))}
                  placeholder="Kode OTP 6 digit"
                  className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-mono"
                />
                <button
                  type="button"
                  disabled={otpBusy}
                  onClick={() => handleOtpAction("verify_code")}
                  className="rounded-xl bg-emeraldDeep px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
                >
                  2. Verifikasi OTP
                </button>
              </div>
              <div className="flex gap-2">
                <input
                  maxLength={6}
                  type="password"
                  value={pin2fa}
                  onChange={(e) => setPin2fa(e.target.value.replace(/\D/g, ""))}
                  placeholder="PIN 2FA 6 digit"
                  className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-mono"
                />
                <button
                  type="button"
                  disabled={otpBusy}
                  onClick={() => handleOtpAction("register_pin")}
                  className="rounded-xl bg-growthGreen px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
                >
                  3. Aktifkan PIN
                </button>
              </div>
              {otpError && <p className="text-xs text-red-600 font-medium">{otpError}</p>}
              {otpStatus && <p className="text-xs text-growthGreen font-semibold">{otpStatus}</p>}
            </div>
          )}

          {activeTab === "qr" && (
            <div className="grid md:grid-cols-2 gap-8 items-center">
              <div className="space-y-4">
                <p className="text-xs text-slate-600">
                  Cetak QR Code ini pada kemasan produk, meja kasir, atau bio media sosial agar
                  pembeli langsung terhubung ke AI Sales Assistant Anda.
                </p>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Nomor WA Tujuan
                  </label>
                  <input
                    value={qrPhone}
                    onChange={(e) => setQrPhone(e.target.value)}
                    placeholder="6281234567890"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Pesan Pembuka Otomatis
                  </label>
                  <textarea
                    rows={3}
                    value={qrPrefill}
                    onChange={(e) => setQrPrefill(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                  />
                </div>
                {qrDataUrl && (
                  <a
                    href={qrDataUrl}
                    download={`closingai-qr-${qrPhone.replace(/\D/g, "")}.png`}
                    className="inline-flex items-center gap-2 rounded-xl bg-emeraldDeep px-4 py-2.5 text-xs font-semibold text-white hover:bg-slate-800"
                  >
                    <Download className="w-4 h-4" />
                    Download QR PNG
                  </a>
                )}
              </div>

              <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-softWhite p-6">
                {qrDataUrl ? (
                  <>
                    <Image
                      src={qrDataUrl}
                      alt="WhatsApp Click-to-Chat QR Code"
                      width={200}
                      height={200}
                      unoptimized
                      className="rounded-xl shadow-sm bg-white p-2"
                    />
                    <p className="mt-3 text-[11px] font-medium text-slate-500">
                      Scan untuk mulai chat WhatsApp
                    </p>
                  </>
                ) : (
                  <p className="text-xs text-slate-400">Masukkan nomor WA valid</p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
