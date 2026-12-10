
# WF02: Register EXIT

Route: /register

## Deskripsi
Registrasi pengguna EXIT terdiri dari 3 tahap:

1. Data Akun
2. Verifikasi OTP
3. Identitas & KYC

---

## STEP 1 – DATA AKUN

Judul: Buat Akun EXIT
Subtitle: Tahap 1 dari 3 — Data Akun

Progress:
- 1 aktif: Data Akun
- 2: Verifikasi OTP
- 3: Identitas & KYC

Fields:
1. Nama Lengkap
2. Email
3. Nomor Telepon (+62)

Validasi:
- Nama minimal 3 karakter.
- Format email harus valid.
- Email tidak boleh sudah terdaftar.
- Nomor telepon harus menggunakan awalan +62.
- Nomor telepon harus valid dan belum terdaftar.

Action:
- Lanjutkan → Step 2
- Masuk → /login

---

## STEP 2 – VERIFIKASI OTP

Judul: Buat Akun EXIT
Subtitle: Tahap 2 dari 3 — Verifikasi OTP

Progress:
- 1 selesai: Data Akun
- 2 aktif: Verifikasi OTP
- 3: Identitas & KYC

Pilihan metode:
- Email
- No. HP / SMS

Fields:
1. Kode OTP (6 digit)
2. Password Baru
3. Konfirmasi Password

OTP:
- Masa berlaku 5 menit.
- Pengiriman ulang 60 detik.
- Maksimal 3 percobaan.
- OTP wajib diverifikasi.
- Mode demo menerima sembarang 6 digit angka.

Validasi:
- OTP tepat 6 digit.
- Password minimal 8 karakter.
- Password mengandung huruf dan angka.
- Konfirmasi password harus sama.

Action:
- Kembali → Step 1
- Lanjutkan → Step 3

---

## STEP 3 – IDENTITAS & KYC

Judul: Identitas & KYC
Subtitle: Tahap 3 dari 3 — Lengkapi identitas Anda.

Progress:
- 1 selesai: Data Akun
- 2 selesai: Verifikasi OTP
- 3 aktif: Identitas & KYC

Fields:

1. NIK
   - Tepat 16 digit angka.
   - Wajib diisi.
   - Menampilkan penghitung digit.

2. Foto KTP
   - Wajib diunggah.
   - JPG, JPEG, PNG, WebP.
   - Maksimal 5 MB.
   - Menampilkan preview.

3. Verifikasi Wajah
   - Wajib selfie.
   - Menggunakan kamera depan atau upload.
   - Menampilkan preview.

4. Tempat Lahir
   - Wajib diisi.

5. Tanggal Lahir
   - Wajib diisi.
   - Tidak boleh tanggal masa depan.

6. Pekerjaan
   - Wajib dipilih.
   - Pelajar/Mahasiswa.
   - Karyawan Swasta.
   - Pegawai Negeri.
   - Wiraswasta.
   - Profesional.
   - Ibu Rumah Tangga.
   - Lainnya.

7. Persetujuan
   - Syarat dan Ketentuan.
   - Kebijakan Privasi.
   - Wajib dicentang.

Action:
- Kembali → Step 2
- Selesaikan Pendaftaran → Submit.

---

## VALIDASI UMUM

- Validasi langsung per field.
- Pesan error ditampilkan di bawah input.
- Border merah untuk input tidak valid.
- Data tahap sebelumnya tidak boleh hilang.
- Tombol lanjutkan hanya dapat digunakan jika validasi tahap berhasil.
- Submit hanya dapat dilakukan jika seluruh data wajib lengkap.
- Validasi frontend dan backend.

## SUCCESS

Setelah registrasi berhasil:
- Simpan data akun.
- Simpan data identitas dan KYC.
- Upload dokumen KTP dan selfie ke penyimpanan privat.
- Arahkan pengguna ke /login.

Pesan:
"Registrasi berhasil! Silakan login menggunakan akun Anda."

## DESIGN

- Navy: #0B2A4A
- Gold: #C9A348
- Blue: #2563EB
- Background putih dan cream.
- Progress indicator 1/3, 2/3, 3/3.
- Pertahankan desain EXIT.
- Responsive desktop dan mobile.
