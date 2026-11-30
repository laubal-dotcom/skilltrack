# SkillTrack

SkillTrack adalah aplikasi **Student Skill Development & Digital Portfolio** berbasis React, Vite, Tailwind CSS, dan Supabase. Aplikasi ini membantu siswa mencatat skill, target belajar, proyek, sertifikat, serta pengalaman organisasi/PKL dan menerbitkan portofolio publik.

## Fitur utama

- Registrasi dan login menggunakan Supabase Auth
- Dashboard perkembangan skill dengan visualisasi Recharts
- Manajemen skill per kategori dengan penilaian Pemula, Menengah, dan Mahir
- Target belajar dan progress tracker
- Dokumentasi proyek, sertifikat, pengalaman organisasi, dan PKL
- Portofolio publik dengan slug URL khusus
- Direktori pencarian portofolio untuk visitor/perusahaan
- QR code menuju URL portofolio
- Generator CV dan unduhan PDF dari data asli
- Role Admin untuk mengelola pengguna
- Upload avatar dan sertifikat dengan validasi tipe/ukuran
- Row Level Security untuk melindungi data pengguna

## Stack

- React 19 + Vite
- Tailwind CSS 4
- React Router 7
- Supabase PostgreSQL, Auth, dan Storage
- Recharts
- QRCode.react
- jsPDF

## Menjalankan lokal

```bash
npm install
copy .env.example .env
npm run dev
```

Isi `.env` dengan URL project dan anon key Supabase Anda.

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-public-key
VITE_APP_URL=http://localhost:5173
```

## Setup Supabase

1. Buat project Supabase baru.
2. Buka **SQL Editor** dan jalankan isi `supabase/migrations/20261130000000_initial_schema.sql`.
3. Aktifkan **Email** provider pada Authentication > Providers.
4. Tambahkan URL deploy Anda pada Authentication > URL Configuration.
5. Jalankan `supabase/seed.sql` hanya jika Anda telah membuat auth user demo melalui dashboard atau script aman. File seed tidak boleh dijalankan sebelum user auth terkait tersedia.
6. Buat bucket Storage `avatars` dan `certificates` telah dibuat otomatis oleh migration.

### Membuat administrator

Setelah akun admin terdaftar dan profile-nya dibuat, jalankan query berikut di SQL Editor setelah mengganti UUID:

```sql
update public.profiles
set role = 'admin'
where id = 'USER_UUID_ANDA';
```

Role admin hanya dapat diberikan melalui database oleh operator yang dipercaya.

## Deployment

**Production**: https://skilltrack-gold.vercel.app

Project Vercel: `laubal/skilltrack` — sudah live dengan environment variables `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, dan `VITE_APP_URL` terkonfigurasi.

### GitHub

```bash
git init
git add .
git commit -m "Initial SkillTrack application"
git branch -M main
git remote add origin https://github.com/USERNAME/skilltrack.git
git push -u origin main
```

### Vercel

1. Import repository GitHub ke Vercel.
2. Framework preset: **Vite**.
3. Build command: `npm run build`.
4. Output directory: `dist`.
5. Tambahkan environment variables:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `VITE_APP_URL` (URL production Vercel)
6. Deploy.

File `vercel.json` juga menyediakan fallback SPA untuk React Router.

## Model data

Migration membuat tabel berikut:

- `profiles`
- `skill_categories`
- `skills`
- `skill_assessments`
- `learning_goals`
- `projects`
- `certificates`
- `experiences`
- `portfolio_settings`
- View `skill_progress` dan `published_portfolios`

Semua tabel memiliki RLS. Siswa hanya dapat mengubah data miliknya sendiri (`auth.uid() = user_id`). Visitor hanya dapat membaca profil yang `is_published = true`, sedangkan data non-publik tetap terlindungi oleh policy.

## Keamanan

- Jangan pernah menaruh Supabase service role key di frontend.
- Hanya gunakan `VITE_SUPABASE_ANON_KEY`.
- File sertifikat disimpan pada bucket private dan diakses melalui signed URL.
- Avatar menggunakan bucket publik tetapi hanya dapat diunggah oleh pemilik folder user.
- Validasi tipe dan ukuran dilakukan di frontend serta batas bucket/RLS di database.
- URL input dibatasi dengan atribut `type="url"` dan data disimpan apa adanya; selalu validasi URL eksternal secara server-side jika nanti ditambahkan backend.

## Verifikasi

```bash
npm run lint
npm run build
```

Untuk development:

```bash
npm run dev
```
