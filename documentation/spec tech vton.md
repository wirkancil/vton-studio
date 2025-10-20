
1. Arsitektur Frontend (Klien)
Frontend akan menjadi aplikasi halaman tunggal (SPA) yang interaktif, dibangun menggunakan Next.js untuk rendering sisi klien dan sisi server yang optimal.
Tumpukan Teknologi (Tech Stack)
Framework: Next.js 14+ (App Router)
Bahasa: TypeScript
Styling: Tailwind CSS
Komponen UI: Shadcn/ui atau Radix UI (untuk komponen headless)
Manajemen State: Zustand atau React Context (karena Supabase menangani data, state global yang kompleks mungkin tidak diperlukan)
Fetch Data: React Query (TanStack Query) untuk caching, mutasi, dan sinkronisasi data dengan Supabase.
Formulir: React Hook Form dengan Zod untuk validasi skema.
Upload Gambar: React Dropzone (untuk antarmuka drag-and-drop).
Komponen & Halaman Utama
/auth (Grup Rute):
Halaman Login, Signup, dan Lupa Password.
Akan berinteraksi langsung dengan Supabase Auth.
/app (Tata Letak Terproteksi):
/app/dashboard (Studio): Antarmuka utama. Pengguna memilih model dan pakaian. Terdapat tombol "Generate" yang memanggil backend.
/app/wardrobe (Lemari): Tampilan grid dari semua item pakaian yang diunggah pengguna. Memiliki fungsionalitas CRUD (Create, Read, Delete).
/app/models (Model): Tampilan grid dari semua model/foto pengguna yang diunggah. Fungsionalitas CRUD.
/app/history (Riwayat): Galeri hasil generasi VTON sebelumnya.

2. Backend (API Proxy & Logika Bisnis)
Peran backend ini bukan untuk memproses AI. Peran utamanya adalah sebagai proxy aman untuk:
Menyembunyikan Pixelcut API Key Anda agar tidak terekspos ke browser.
Menangani logika bisnis (misalnya, memeriksa kredit pengguna sebelum memanggil API).
Berkomunikasi dengan Supabase dari sisi server.
Tumpukan Teknologi (Tech Stack)
Framework: Next.js API Routes (atau Route Handlers di App Router).
Alasan: Ini menyatukan frontend dan backend Anda dalam satu proyek (monorepo), yang sangat menyederhanakan pengembangan dan deployment.
Runtime: Node.js
Klien Supabase: supabase-js (menggunakan service role key untuk admin).
Endpoint API Utama
Semua endpoint ini akan berada di bawah /api/* dalam proyek Next.js Anda.
POST /api/generate-try-on
Tugas: Endpoint inti.
Otentikasi: Memeriksa token JWT pengguna (dari Supabase Auth).
Logika:
Menerima model_image_url dan garment_image_url dari frontend.
(Opsional) Memeriksa apakah pengguna memiliki cukup kredit (jika Anda menerapkan sistem kredit).
Memanggil Pixelcut API (v1/try-on) menggunakan API Key rahasia yang disimpan di environment variables.
Menerima gambar hasil dari Pixelcut.
Mengunggah gambar hasil tersebut ke Supabase Storage.
Menyimpan catatan baru di tabel generations di Supabase DB.
Mengembalikan URL gambar hasil yang baru ke frontend.
POST /api/upload-url
Tugas: Membuat URL yang aman bagi frontend untuk mengunggah gambar langsung ke Supabase Storage (menghindari backend Anda menjadi bottleneck upload).
Logika: Membuat signed upload URL Supabase dan mengirimkannya kembali ke frontend.

3. Supabase (Backend-as-a-Service)
Supabase akan menjadi tulang punggung utama aplikasi Anda, menangani database, otentikasi, dan penyimpanan file.
3.1. Supabase Authentication
Metode: Email/Password, dan (opsional) Google/GitHub OAuth.
Fungsi: Menangani pendaftaran pengguna, login, reset password, dan manajemen sesi (JWT).
Integrasi: Terintegrasi langsung dengan profiles di Database melalui foreign key dan trigger.
3.2. Supabase Database (PostgreSQL)
Ini adalah skema database Anda.
Tabel profiles (Publik)
id (uuid, primary key, foreign key ke auth.users.id)
email (text)
subscription_tier (text, misal: 'free', 'pro')
generation_credits (int, jumlah kredit tersisa)
Tabel wardrobe_items (Item Lemari)
id (uuid, primary key)
user_id (uuid, foreign key ke profiles.id)
name (text, misal: "Kemeja Biru")
image_url (text, URL dari Supabase Storage)
created_at (timestamp)
Tabel user_models (Model Pengguna)
id (uuid, primary key)
user_id (uuid, foreign key ke profiles.id)
name (text, misal: "Foto Berdiri")
image_url (text, URL dari Supabase Storage)
created_at (timestamp)
Tabel generations (Hasil Try-On)
id (uuid, primary key)
user_id (uuid, foreign key ke profiles.id)
model_id (uuid, foreign key ke user_models.id)
garment_id (uuid, foreign key ke wardrobe_items.id)
result_image_url (text, URL hasil dari Supabase Storage)
created_at (timestamp)
3.3. Supabase Storage
Bucket user_images (Pribadi)
Folder: /models (untuk gambar model)
Folder: /garments (untuk gambar pakaian)
Kebijakan RLS (Row Level Security): Pengguna hanya dapat mengunggah dan membaca gambar mereka sendiri.
Bucket results (Publik atau Pribadi)
Folder: /try-on-results
Kebijakan: Menyimpan semua gambar yang dihasilkan oleh Pixelcut. Bisa bersifat publik (jika diakses via URL langsung) atau pribadi (jika diakses melalui aplikasi).

4. Alur Kerja & Data (Workflow)
Mari kita satukan semuanya dalam satu alur kerja utama:
Alur Kerja: Pengguna Membuat Gambar Try-On Baru
Frontend (Klien): Pengguna berada di halaman /app/dashboard. Mereka memilih "Foto Berdiri" (user_models.id_A) dan "Kemeja Biru" (wardrobe_items.id_B).
Frontend (Klien): Pengguna menekan tombol "Generate". Frontend membuat permintaan ke POST /api/generate-try-on dengan data: { modelId: 'id_A', garmentId: 'id_B' }.
Backend (Next.js API Route):
Server menerima permintaan.
Server memverifikasi token JWT pengguna (didapat dari cookie yang diatur Supabase).
Server mengambil URL gambar dari database:
SELECT image_url FROM user_models WHERE id = 'id_A' AND user_id = 'user_jwt_id'
SELECT image_url FROM wardrobe_items WHERE id = 'id_B' AND user_id = 'user_jwt_id'
Backend (Memanggil Pixelcut):
Server kini memiliki model_url dan garment_url.
Server memanggil Pixelcut: fetch('https://api.pixelcut.ai/v1/try-on', { method: 'POST', headers: { 'Authorization': 'Bearer PIXELCUT_SECRET_KEY' }, body: { person_image_url: model_url, garment_image_url: garment_url } })
Backend (Menyimpan Hasil):
Pixelcut mengembalikan gambar hasil.png.
Server Anda mengambil gambar ini dan mengunggahnya ke Supabase Storage di bucket results. Ini menghasilkan new_result_url.
Server menyimpan catatan baru di Supabase DB: INSERT INTO generations (user_id, model_id, garment_id, result_image_url) VALUES (...).
Frontend (Klien):
Backend merespons ke frontend dengan: { success: true, url: new_result_url }.
Frontend menampilkan gambar baru tersebut kepada pengguna.

