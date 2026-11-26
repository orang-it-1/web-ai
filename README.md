# PT Nafdi Global Teknologi & ClosingAI Workspace

Workspace resmi untuk membangun ekosistem **PT Nafdi Global Teknologi** (`nafdi-web`) dan produk SaaS **ClosingAI** (`closingai-app`).

## Struktur Direktori

- `docs/MASTER_DEVELOPMENT_BLUEPRINT.md` — Catatan master arsitektur, bisnis, keamanan, dan roadmap Phase 0–6.
- `nafdi-web/` — Website korporat PT Nafdi Global Teknologi (`nafdiglobal.com`, port `3001`).
- `closingai-app/` — Aplikasi SaaS ClosingAI (`app.closingai.id`, port `3000`), mencakup:
  - `supabase/migrations/` — Skema PostgreSQL multi-tenant + Row Level Security (RLS) + RPC onboarding atomik.
  - `src/lib/` — Validasi env, enkripsi AES-256-GCM token WhatsApp, verifikasi signature webhook Meta, Supabase SSR clients.
  - `src/modules/crm-leads/` — Lead scoring engine transparan (`0–100`).
  - `src/app/` — Marketing page, Login, Dashboard Shell (Deep Emerald), dan 3-Column AI Inbox Simulator.
  - `tests/` — Unit tests (`Vitest`).

## Prasyarat Lokal (Windows)

Jika `node`, `npm`, atau `git` belum terpasang di komputer Anda, jalankan di PowerShell:

```powershell
winget install OpenJS.NodeJS.LTS
winget install Git.Git
```

Setelah instalasi selesai, buka terminal baru lalu jalankan:

### 1. Jalankan ClosingAI SaaS (`http://localhost:3000`)
```powershell
cd closingai-app
Copy-Item .env.example .env.local
npm install
npm test
npm run typecheck
npm run dev
```

### 2. Jalankan Corporate Website NAFDI (`http://localhost:3001`)
```powershell
cd nafdi-web
Copy-Item .env.example .env.local
npm install
npm run typecheck
npm run dev
```
