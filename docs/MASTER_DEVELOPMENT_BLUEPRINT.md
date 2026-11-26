# MASTER DEVELOPMENT BLUEPRINT — PT NAFDI GLOBAL TEKNOLOGI & CLOSINGAI

> **Tujuan Dokumen:** Panduan utama (*single source of truth*) untuk memahami struktur bisnis, arsitektur teknis, kebutuhan akun/infrastruktur, dan urutan eksekusi pembangunan ekosistem digital **PT Nafdi Global Teknologi** beserta produk SaaS pertamanya, **ClosingAI**.

---

## 1. Struktur Bisnis & Posisi Brand

Agar pesan pemasaran tajam dan tidak membingungkan calon pembeli, bisnis dibagi menjadi **Induk Perusahaan (B2B/Corporate)** dan **Produk SaaS (UMKM/Recurring Revenue)**:

```
┌──────────────────────────────────────────────────────────────────────┐
│                   PT NAFDI GLOBAL TEKNOLOGI (NAFDI)                  │
│                        Parent Company & B2B                          │
│  Domain   : nafdiglobal.com                                          │
│  Fokus    : Kredibilitas perusahaan, AI & IT Consulting, Showcase    │
│  Target   : Klien korporat, mitra bisnis, investor                   │
└──────────────────────────────────┬───────────────────────────────────┘
                                   │ Mengembangkan & menaungi
                                   ▼
┌──────────────────────────────────────────────────────────────────────┐
│                       CLOSINGAI (by NAFDI)                           │
│                     Flagship SaaS Product                            │
│  Domain   : closingai.id  /  app.closingai.id                        │
│  Tagline  : "Turn conversations into customers."                     │
│  Fokus    : AI Sales Assistant & WhatsApp CRM berlangganan           │
│  Target   : UMKM & toko online (20–500 chat/hari)                    │
│  Niche    : 1) Skincare & Beauty  2) Fashion  3) F&B                 │
└──────────────────────────────────────────────────────────────────────┘
```

### Mengapa Harus Dipisah?
1. **Beda Pembeli, Beda Bahasa:** Pemilik toko skincare (beli paket Rp99.000/bulan) butuh solusi instan dan bahasa yang membumi. Klien consulting B2B butuh profil PT yang formal dan profesional.
2. **Keamanan & Stabilitas:** Website perusahaan (`nafdiglobal.com`) bersifat statis/ringan, sedangkan aplikasi SaaS (`app.closingai.id`) mengelola data transaksi dan chat real-time yang terisolasi ketat.
3. **Nilai Aset:** Di masa depan, *ClosingAI* mudah dipasarkan sebagai brand mandiri maupun di-scale tanpa terikat dengan bisnis jasa konsultasi.

---

## 2. Peta Ruang Lingkup: Apa yang Dibangun Sekarang vs Ditunda

Prinsip utama: **Rilis versi pertama yang benar-benar bisa dipakai dan dibayar dalam 6–8 minggu**, bukan membangun semua fitur sekaligus selama 4–6 bulan.

### A. Corporate Website (`nafdiglobal.com`) — Target: 3–5 Hari
- **Halaman wajib:** Home, About NAFDI, Technology & AI, Consulting Services, Products (mengarah ke ClosingAI), Insights/Blog (MDX), Contact (Form Inquiry + WhatsApp), Legal (Privacy Policy, Terms, Cookies).
- **Bahasa:** English (default) & Indonesia (opsional switch).
- **Aturan integritas:** Dilarang memasang testimoni, logo klien, atau angka hasil palsu sebelum benar-benar ada proyek nyata.
- **Tanpa over-engineering:** Tidak perlu membuat custom CMS atau sistem lamaran kerja (ATS) di database SaaS. Artikel cukup memakai file MDX di Git, dan form Contact langsung mengirim notifikasi ke email bisnis + menyimpan inquiry ringan.

### B. ClosingAI SaaS Platform (`app.closingai.id`) — Target: Minggu 1–8 (P0 MVP)
| Modul | Fitur P0 (Wajib Rilis) |
| :--- | :--- |
| **Auth & Workspace** | Register, Login, Reset Password, Buat Workspace, Onboarding Checklist, Setup Role (`Owner`, `Admin`, `Sales`, `Support`, `Analyst`). |
| **Product Catalog** | CRUD Produk, SKU, Harga normal & promo, Variasi produk, Stok real-time, Foto produk, Status aktif/nonaktif. |
| **CRM & Contacts** | Database kontak otomatis dari chat, Tags, Pipeline Lead (`NEW`, `INTERESTED`, `HOT LEAD`, `FOLLOW-UP`, `WON`, `LOST`), Lead Score `0–100` beserta alasan skornya. |
| **AI Knowledge Base** | Input FAQ, aturan toko, kebijakan ongkir, retur, jam operasional, metode bayar, dan dokumen PDF/teks. |
| **AI Engine & Playground** | Persona & tone toko, deteksi intent, rekomendasi produk dari katalog, *tool calling* ke DB untuk harga/stok, *confidence threshold*, tombol tes simulasi (**AI Playground**) sebelum connect WA. |
| **Live Inbox (3-Kolom)** | List chat + search/filter, ruang chat real-time, panel info customer & lead, mode **Auto Reply / Copilot / Manual**, tombol **Take Over (Human Handoff)** agar AI langsung berhenti saat admin membalas. |
| **WhatsApp Official** | Integrasi resmi **Meta WhatsApp Cloud API**, verifikasi webhook, deduplikasi `wamid`, pengiriman/penerimaan teks & media, status *sent/delivered/read*, aturan 24-hour window. |
| **Usage & Billing** | Trial 7 hari (limit 100 AI replies), counter kuota per workspace, integrasi **Midtrans** (QRIS, VA, e-Wallet) untuk upgrade ke paket berbayar. |
| **Internal Ops (`/ops`)** | Route khusus superadmin (dilindungi allowlist + MFA + Audit Log) untuk memantau tenant, error webhook, dan penggunaan token AI. |

### C. Fitur yang Sengaja Ditunda (P1 / P2)
Jangan dikerjakan sebelum minimal ada **10 pelanggan berbayar aktif**:
- Aplikasi Admin terpisah (`apps/admin`) dan worker server terpisah (`apps/worker`).
- Consulting ERP (`proposals`, `contracts`, `project_tasks`, `consulting_invoices` — gunakan Notion/Google Workspace dulu).
- Visual drag-and-drop workflow builder yang rumit.
- Omnichannel (Instagram DM, TikTok, Web Chat).
- Mobile app native (cukup web responsif mobile-first).

---

## 3. Arsitektur Teknis & Tech Stack Final

Arsitektur menggunakan **Modular Monolith** (satu aplikasi utama dengan modul domain yang rapi, belum memakai microservices).

### Tech Stack Resmi
| Komponen | Teknologi Pilihan | Alasan Pemilihan |
| :--- | :--- | :--- |
| **Framework & Bahasa** | **Next.js (App Router) + TypeScript** | Full-stack cepat, server-side rendering untuk SEO, API routes terpadu. |
| **Styling & UI** | **Tailwind CSS + shadcn/ui** | Komponen konsisten, cepat dibangun, responsif desktop & mobile. |
| **Database, Auth, Storage, Realtime** | **Supabase (PostgreSQL)** — Region **`ap-southeast-1` (Singapore)** | Latensi rendah ke Indonesia, Row Level Security (RLS) bawaan, Realtime WebSocket untuk Live Inbox, `pgvector` untuk RAG Knowledge Base. |
| **AI Abstraction Layer** | **Vercel AI SDK** | Memudahkan ganti/kombinasi model AI tanpa ubah logika bisnis. |
| **LLM Provider (Resmi)** | **OpenAI API** (`gpt-4o-mini` / `gpt-4.1-mini`) & **Google Gemini API** (Flash) | Resmi, stabil untuk *tool calling* JSON, biaya sangat murah (*pay-as-you-go*), punya Free Tier dev, aman secara hukum & privasi data. |
| **Background Queue & Jobs** | **Inngest** | Berjalan serverless langsung di Vercel (`/api/inngest`), mendukung retry otomatis, deduplikasi, dan scheduled follow-up tanpa sewa server worker terpisah. |
| **WhatsApp Messaging** | **Meta WhatsApp Cloud API** | Jalur resmi Meta (bukan scraper/WhatsApp Web ilegal). |
| **Payment Gateway** | **Midtrans** | Mendukung QRIS, Virtual Account bank Indonesia, e-Wallet (IDR). |
| **Hosting & CI/CD** | **Vercel + GitHub** | Zero-config deployment, preview environment otomatis per PR. |
| **Email & Monitoring** | **Resend** (Email) + **Sentry** (Error) + **PostHog** (Analytics) | Ringan, ada free tier untuk validasi awal. |
| **Testing** | **Vitest** (Unit & RLS test) + **Playwright** (E2E) | Memastikan keamanan isolasi data antar toko otomatis teruji. |

### Alur Kerja Sistem (WhatsApp → Queue → AI → Realtime Inbox)

```
Customer WA ──► Meta Cloud API ──► POST /api/v1/whatsapp/webhook
                                       │
                                       ├─► 1. Verifikasi X-Hub-Signature-256
                                       ├─► 2. Cek duplikat wamid (Idempotency)
                                       ├─► 3. Simpan pesan masuk ke Supabase
                                       ├─► 4. Push event ke Inngest Queue
                                       └─► 5. Balas 200 OK cepat (<1 detik)
                                                   │
                                                   ▼
                                     [ Inngest Background Worker ]
                                       ├─► Jika ada media: download dari Meta ──► Private Supabase Storage
                                       ├─► Cek status AI chat: jika Human Takeover = STOP AI
                                       ├─► Cek kuota workspace & 24h WA window
                                       ├─► AI Engine:
                                       │     • Intent & Lead Score (Model ringan)
                                       │     • Tool Calling DB (Harga/Stok PASTI dari PostgreSQL)
                                       │     • RAG pgvector (FAQ & Kebijakan Toko)
                                       │     • Guardrails & Confidence check (jika ragu -> Handoff ke Admin)
                                       ├─► Kirim balasan via Meta Cloud API (jika Auto Reply)
                                       │   atau simpan sebagai Draft Saran (jika Copilot Mode)
                                       └─► Simpan ke DB ──► Supabase Realtime push ke UI Inbox
```

### Aturan Kritis AI Engine (Anti-Halusinasi)
1. **Fakta Terstruktur dari Database, Bukan RAG:** Harga, diskon aktif, variasi, dan stok **wajib** diambil via *tool calling* (`search_products`, `get_product_price`, `check_product_stock`) ke PostgreSQL. AI dilarang menebak harga/stok.
2. **Knowledge Base (`pgvector`) untuk Konteks Teks:** Hanya digunakan untuk FAQ panjang, cara pemakaian produk, aturan pengiriman, dan kebijakan retur.
3. **Perlindungan Prompt Injection:** Semua pesan customer dan teks dokumen diperlakukan murni sebagai *data*, bukan instruksi yang boleh menimpa aturan sistem.

---

## 4. Struktur Folder Project

Untuk menjaga kecepatan development di tahap awal, gunakan **dua project terpisah yang sangat bersih** (tidak perlu Turborepo 4 aplikasi sebelum tim membesar):

```text
ai-automation-workspace/
├── docs/
│   └── MASTER_DEVELOPMENT_BLUEPRINT.md    # Dokumen master ini
│
├── nafdi-web/                             # Project 1: Corporate Website (nafdiglobal.com)
│   ├── src/
│   │   ├── app/                           # Home, About, Services, Products, Insights, Contact
│   │   ├── content/blog/                  # Artikel MDX (tanpa perlu custom CMS DB)
│   │   └── components/
│   └── package.json
│
└── closingai-app/                         # Project 2: SaaS ClosingAI (app.closingai.id)
    ├── src/
    │   ├── app/
    │   │   ├── (marketing)/               # Landing page ClosingAI, Pricing, Demo
    │   │   ├── (auth)/                    # Login, Register, Forgot Password
    │   │   ├── (dashboard)/               # Overview, Inbox, Products, Contacts, Leads, AI, Settings
    │   │   ├── (ops)/ops/                 # Internal Admin Ops (protected superadmin route)
    │   │   └── api/
    │   │       ├── inngest/               # Background job endpoint
    │   │       └── v1/                    # Modular REST/Route handlers
    │   ├── modules/                       # Modular Monolith Domain Logic
    │   │   ├── auth-workspace/
    │   │   ├── crm-leads/
    │   │   ├── products/
    │   │   ├── inbox-messaging/
    │   │   ├── ai-engine/
    │   │   ├── knowledge-base/
    │   │   ├── whatsapp/
    │   │   ├── billing-usage/
    │   │   └── ops-audit/
    │   ├── lib/                           # Supabase clients, crypto, env validation, logger
    │   └── components/                    # Design System (Deep Emerald UI)
    ├── supabase/
    │   ├── migrations/                    # SQL Schema + RLS Policies
    │   └── seed/
    └── tests/                             # Vitest (unit + RLS isolation) & Playwright (E2E)
```

---

## 5. Desain Identitas Visual (Design System)

| Project | Arah Desain | Palet Warna Utama |
| :--- | :--- | :--- |
| **NAFDI Corporate** (`nafdiglobal.com`) | Minimalis global, korporat modern, editorial, bersih | Dominan putih/slate netral + aksen Navy/Slate gelap profesional |
| **ClosingAI SaaS** (`closingai.id`) | Premium SaaS, fokus operasional cepat, kontras tinggi | Primary: Deep Emerald (`#0B1511`), Accent: Growth Green (`#166534`), Highlight: Mint (`#D1FAE5`), Background: Soft White (`#F8FAFC`) |

---

## 6. Database Inti & Keamanan (Multi-Tenant + UU PDP)

### Daftar Tabel Inti ClosingAI (`closingai-app`)
1. **Identity & Tenant:** `users`, `workspaces`, `workspace_members`, `invitations`
2. **CRM:** `contacts`, `contact_tags`, `leads`, `lead_events`, `notes`
3. **Commerce:** `products`, `product_variants`, `orders`, `order_items`
4. **Messaging:** `whatsapp_accounts` *(token terenkripsi)*, `conversations` *(flag `ai_mode`, `assigned_to`)*, `messages` *(idempotent `external_message_id`)*, `message_attachments`
5. **AI & Knowledge:** `ai_settings`, `knowledge_sources`, `knowledge_chunks` *(pgvector)*, `ai_runs` *(token, cost, latency, confidence)*, `ai_feedback`
6. **Automation (P1):** `automations`, `automation_runs`, `follow_up_tasks`
7. **Billing & Security:** `plans`, `subscriptions`, `invoices`, `usage_logs`, `payment_events`, `webhook_events`, `audit_logs`

### Aturan Keamanan Wajib (Non-Negotiable)
- **Strict Tenant Isolation:** Semua tabel milik toko wajib memiliki kolom `workspace_id` dengan **Row Level Security (RLS)** aktif di PostgreSQL. Validasi hak akses juga wajib dicek di server (API/Server Actions).
- **Enkripsi Kredensial:** `access_token` WhatsApp milik tenant wajib dienkripsi di database (misal AES-256-GCM dengan key di environment variable server / Supabase Vault).
- **Webhook Security:** Validasi `X-Hub-Signature-256` pada webhook Meta dan *Signature Key* pada webhook Midtrans.
- **Kepatuhan UU PDP Indonesia (UU No. 27/2022):**
  - **UMKM/Tenant** = Pengendali Data (*Data Controller*).
  - **PT Nafdi Global Teknologi** = Prosesor Data (*Data Processor*).
  - Sediakan Terms & Data Processing Addendum (DPA), mekanisme opt-out customer, serta fitur hapus/ekspor data workspace.

---

## 7. Model Bisnis, Pricing, & Pengendalian Biaya (Unit Economics)

### Draft Paket Subscription ClosingAI
| Paket | Harga / Bulan | Batas Utama | Target Pengguna |
| :--- | :--- | :--- | :--- |
| **Free Trial** | Gratis (7 hari) | 100 AI replies, 1 channel, AI Playground | Validasi nilai produk |
| **Starter** | **Rp99.000** | 1 WA channel, 500 AI replies, Basic CRM & Inbox | Toko baru / solopreneur |
| **Pro** *(Fokus)* | **Rp249.000** | 1 WA channel, 2.500 AI replies, Smart Leads, Follow-up, Analytics | Toko online aktif |
| **Business** | **Rp499.000** | 3 WA channels, 10.000 AI replies, Team Inbox, Advanced Automation | Tim CS kecil |
| **Enterprise** | Custom | Custom usage, multi-workspace, dedicated support | Klien B2B NAFDI |

### Aturan Penting agar Margin Tidak Minus!
1. **Biaya Percakapan Meta WhatsApp:** Di jalur resmi Meta Cloud API, **biaya percakapan/template WhatsApp ditagihkan langsung oleh Meta ke kartu/billing akun WABA pemilik bisnis**, **BUKAN** dipotong dari uang subscription Rp99.000–Rp499.000. Jelaskan ini secara transparan di halaman Pricing & Onboarding.
2. **Biaya AI Server (LLM):**
   - **Jangan** memakai provider API *uncensored* / pihak ketiga tidak resmi.
   - Dengan API resmi **GPT-4o-mini** (\$0.15/1M input, \$0.60/1M output) atau **Gemini Flash**, 1.000 percakapan pendek rata-rata hanya memakan biaya AI belasan ribu rupiah—sehingga margin paket Rp99.000–Rp249.000 tetap sangat sehat.
   - Terapkan **hard limit kuota per workspace** (berdasarkan jumlah balasan + batas token wajar per request) agar satu toko tidak menghabiskan biaya API secara tidak wajar.

---

## 8. Checklist Persiapan Akun & Infrastruktur (Yang Harus Disiapkan)

Sebelum dan selama pembangunan, ini daftar kebutuhan nyata yang perlu kamu siapkan secara bertahap:

### Tahap Awal (Gratis / Fase Build)
- [ ] **GitHub Account** — menyimpan source code & CI/CD.
- [ ] **Supabase Account** — buat project di region **Singapore (`ap-southeast-1`)**.
- [ ] **Vercel Account** — hosting Next.js (connect ke GitHub).
- [ ] **Google AI Studio / OpenAI Platform** — buat API Key resmi (bisa mulai dari Gemini Free Tier untuk coding & testing).
- [ ] **Inngest Account** — free tier untuk background queue & retry.
- [ ] **Resend & Sentry** — free tier untuk email verifikasi & pelacakan error.

### Tahap Koneksi & Monetisasi (Fase Beta / Menjelang Launch)
- [ ] **Domain Resmi:** `nafdiglobal.com` dan `closingai.id` (atau subdomain).
- [ ] **Akun Midtrans:** Daftar & aktivasi sebagai badan usaha (PT Nafdi Global Teknologi) untuk QRIS/VA.
- [ ] **Meta Business Portfolio & Developer App:** Buat aplikasi WhatsApp Business Cloud API di Meta Developers + siapkan nomor WA khusus testing (*sandbox number* Meta gratis untuk development).
- [ ] **Dokumen Legal Website:** Privacy Policy, Terms of Service, dan Data Processing Addendum (sesuai UU PDP).

---

## 9. Roadmap Eksekusi Langkah Demi Langkah (Target 8 Minggu ke Beta)

| Fase | Waktu | Fokus Pengerjaan | Kriteria Selesai (*Definition of Done*) |
| :--- | :--- | :--- | :--- |
| **Phase 0** | Hari 1–2 | **Database & Architecture Lock** | Skema SQL + RLS selesai, repo terbentuk, env variables siap. |
| **Phase 1** | Minggu 1 | **Corporate Web `nafdiglobal.com` + SaaS Shell** | Website PT NAFDI live (statis + MDX + form kontak). Skeleton ClosingAI + Auth + Workspace onboarding siap. |
| **Phase 2** | Minggu 2 | **Product Catalog, CRM & Inbox UI** | CRUD Produk/Varian/Stok, Contacts, Lead Pipeline, dan UI Inbox 3-kolom berfungsi dengan data DB + **Chat Simulator lokal**. |
| **Phase 3** | Minggu 3 | **AI Sales Engine & Playground** | Vercel AI SDK terhubung ke katalog (tool calling) & Knowledge Base (pgvector), Intent + Lead Scoring jalan, **AI Playground** bisa diuji seller. |
| **Phase 4** | Minggu 4–5 | **WhatsApp Cloud API & Inngest Queue** | Webhook Meta terverifikasi, antrean Inngest jalan, media WA tersimpan aman, auto-reply + *Copilot* + **Human Takeover** real-time via Supabase Realtime. |
| **Phase 5** | Minggu 6 | **Usage Tracking, Billing & Analytics** | Penghitung kuota AI replies aktif, Midtrans checkout & webhook terverifikasi, dashboard KPI & funnel dasar tampil dari data asli. |
| **Phase 6** | Minggu 7–8 | **Security QA & Beta Launch** | Automated RLS test lulus (0 kebocoran antar toko), uji anti-prompt-injection lulus, error monitoring aktif, onboarding **5–10 beta seller UMKM** pertama. |

---

## 10. Langkah Selanjutnya (Saat Mulai Coding)

Urutan eksekusi paling aman dimulai dari **Phase 0**:
1. Finalisasi skema database SQL (`supabase/migrations/0001_initial_schema.sql`) lengkap dengan RLS policy.
2. Inisialisasi project **Corporate Website (`nafdi-web`)** agar PT Nafdi Global Teknologi segera punya wajah online dalam hitungan hari.
3. Inisialisasi project **ClosingAI (`closingai-app`)** dengan Design System Deep Emerald dan modul auth/workspace.
