"use client";

import Image from "next/image";
import QRCode from "qrcode";
import { useEffect, useState } from "react";
import { CheckCircle2, Copy, Download, KeyRound, MessageCircle, QrCode, Send, Trash2 } from "lucide-react";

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

  // Connect form
  const [wabaId, setWabaId] = useState("");
  const [phoneNumberId, setPhoneNumberId] = useState("");
  const [displayPhoneNumber, setDisplayPhoneNumber] = useState("+62");
  const [accessToken, setAccessToken] = useState("");
  const [connectMsg, setConnectMsg] = useState<string | null>(null);
  const [connectError, setConnectError] = useState<string | null>(null);

  // OTP & PIN 2FA verification
  const [selectedAccountId, setSelectedAccountId] = useState("");
  const [otpMethod, setOtpMethod] = useState<"SMS" | "VOICE">("SMS");
  const [otpCode, setOtpCode] = useState("");
  const [pin2fa, setPin2fa] = useState("");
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
    QRCode.toDataURL(waLink, { width: 240, margin: 2 })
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

  async function handleOtpAction(action: "request_code" | "verify_code" | "register_pin") {
    setOtpStatus(null);
    setOtpError(null);
    if (!selectedAccountId) {
      setOtpError("Pilih nomor WhatsApp terhubung terlebih dahulu.");
      return;
    }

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
          Integrasi resmi Meta Cloud API: verifikasi OTP &amp; PIN 2FA, QR Code chat pelanggan,
          dan uji kirim pesan (aman dari banned metode unofficial WhatsApp Web).
        </p>
      </div>

      {/* Webhook Info & Env Checklist */}
      <div className="rounded-xl bg-white border border-slate-200 p-5 space-y-4">
        <div>
          <p className="text-xs font-semibold uppercase text-slate-500">
            1. Callback Webhook URL (Meta App Dashboard)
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

      {/* Grid: Official OTP/PIN Verification + Customer QR Code Generator */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Official Meta OTP + 2FA PIN */}
        <section className="rounded-xl bg-white border border-slate-200 p-6 space-y-4">
          <h2 className="font-bold text-base flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-growthGreen" />
            Verifikasi OTP &amp; PIN 2FA Resmi Meta
          </h2>
          <p className="text-xs text-slate-600">
            Minta kode OTP 6-digit resmi lewat SMS/Telepon dari Meta, verifikasi kepemilikan nomor,
            lalu aktifkan dengan PIN 2FA 6-digit.
          </p>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Pilih Nomor Terhubung
            </label>
            <select
              value={selectedAccountId}
              onChange={(e) => setSelectedAccountId(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
            >
              {accounts.length === 0 ? (
                <option value="">Sambungkan nomor dulu di Langkah 3</option>
              ) : (
                accounts.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.display_phone_number} ({a.phone_number_id})
                  </option>
                ))
              )}
            </select>
          </div>

          <div className="flex gap-2 items-center">
            <select
              value={otpMethod}
              onChange={(e) => setOtpMethod(e.target.value as "SMS" | "VOICE")}
              className="rounded-lg border border-slate-300 px-3 py-2 text-xs bg-white font-semibold"
            >
              <option value="SMS">SMS OTP</option>
              <option value="VOICE">Voice Call OTP</option>
            </select>
            <button
              type="button"
              onClick={() => handleOtpAction("request_code")}
              className="flex-1 rounded-lg border border-emeraldDeep px-3 py-2 text-xs font-semibold text-emeraldDeep hover:bg-slate-50"
            >
              1. Kirim Kode OTP Meta
            </button>
          </div>

          <div className="flex gap-2">
            <input
              maxLength={6}
              value={otpCode}
              onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ""))}
              placeholder="OTP 6 digit"
              className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
            />
            <button
              type="button"
              onClick={() => handleOtpAction("verify_code")}
              className="rounded-lg bg-emeraldDeep px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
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
              className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
            />
            <button
              type="button"
              onClick={() => handleOtpAction("register_pin")}
              className="rounded-lg bg-growthGreen px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
            >
              3. Aktifkan PIN
            </button>
          </div>

          {otpError && <p className="text-xs text-red-600">{otpError}</p>}
          {otpStatus && <p className="text-xs text-growthGreen font-semibold">{otpStatus}</p>}
        </section>

        {/* Customer Click-to-Chat QR Code */}
        <section className="rounded-xl bg-white border border-slate-200 p-6 space-y-4">
          <h2 className="font-bold text-base flex items-center gap-2">
            <QrCode className="w-4 h-4 text-growthGreen" />
            QR Code Chat Pelanggan (wa.me)
          </h2>
          <p className="text-xs text-slate-600">
            Cetak QR ini di kemasan produk, meja kasir, atau bio toko agar pelanggan langsung
            terhubung ke AI Sales Assistant saat memindai.
          </p>

          <div className="grid sm:grid-cols-2 gap-4 items-center">
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Nomor WA Tujuan
                </label>
                <input
                  value={qrPhone}
                  onChange={(e) => setQrPhone(e.target.value)}
                  placeholder="6281234567890"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono"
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
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
              {qrDataUrl && (
                <a
                  href={qrDataUrl}
                  download={`closingai-qr-${qrPhone.replace(/\D/g, "")}.png`}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emeraldDeep px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download QR PNG
                </a>
              )}
            </div>

            <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-softWhite p-4">
              {qrDataUrl ? (
                <Image
                  src={qrDataUrl}
                  alt="WhatsApp Click-to-Chat QR Code"
                  width={176}
                  height={176}
                  unoptimized
                  className="rounded-lg"
                />
              ) : (
                <p className="text-xs text-slate-400">Masukkan nomor WA valid</p>
              )}
            </div>
          </div>
        </section>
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
