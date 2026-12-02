# WF02: Register
Route: `/register` | Mockup: `mo02-register.png`

## Wireframe (ASCII)

```text
+---------------------+----------------------------------+
|                     |  [LOGO EXIT]                      |
|                     |                                  |
| BIDANG NAVY         |  Buat Akun EXIT                  |
|                     |  Mulai perjalanan investasi      |
| + SWEEP GOLD        |  Anda di EXIT.                   |
|                     |                                  |
|                     |  [Nama Lengkap                 ] |
|                     |                                  |
|                     |  [Email                        ] |
|                     |                                  |
|                     |  [Nomor Telepon (+62)          ] |
|                     |  Contoh: 812-3456-7890          |
|                     |                                  |
|                     |  [Kode OTP                     ] |
|                     |  [Kirim OTP] [Verifikasi OTP]    |
|                     |                                  |
|                     |  [Nomor KTP / NIK              ] |
|                     |  Masukkan 16 digit NIK          |
|                     |                                  |
|                     |  [Password                  (o)] |
|                     |  Minimal 8 karakter, kombinasi  |
|                     |  huruf dan angka                |
|                     |                                  |
|                     |  [x] Saya setuju dengan S&K dan  |
|                     |      Kebijakan Privasi EXIT.     |
|                     |                                  |
|                     |  [          Daftar (GOLD)       ] |
|                     |                                  |
|                     |  Sudah punya akun? Masuk         |
|                     |                                  |
+---------------------+----------------------------------+
```

## 1. Informasi Halaman

- Route: `/register`
- Nama halaman: Register
- H1: "Buat Akun EXIT"
- Subtitle: "Mulai perjalanan investasi Anda di EXIT."
- Layout: Two-column.
- Panel kiri: Bidang navy dengan aksen sweep gold.
- Panel kanan: Logo EXIT dan formulir registrasi.
- Responsive: Desktop menggunakan dua kolom, mobile menggunakan satu kolom.

## 2. Field Registrasi

Seluruh field ditampilkan dengan urutan berikut:

### 1. Nama Lengkap
- Label: Nama Lengkap
- Type: Text
- Placeholder: Masukkan nama lengkap
- Required: Yes
- Validasi: Wajib diisi, minimal 3 karakter.

### 2. Email
- Label: Email
- Type: Email
- Placeholder: Masukkan email aktif
- Required: Yes
- Validasi: Format email harus valid.

### 3. Nomor Telepon
- Label: Nomor Telepon
- Type: Tel
- Prefix: +62
- Placeholder: 812-3456-7890
- Helper: "Contoh: 812-3456-7890"
- Required: Yes
- Validasi: Nomor telepon aktif, 9–13 digit setelah prefix +62.

### 4. OTP
- Label: Kode OTP
- Type: Numeric
- Placeholder: Masukkan 6 digit kode OTP
- Required: Yes
- Helper: "Masukkan kode OTP yang dikirim ke nomor telepon Anda."
- Panjang kode: 6 digit.
- Metode pengiriman: Nomor telepon.
- Masa berlaku OTP: 300 detik (5 menit).
- Resend OTP: Dapat dilakukan setelah 60 detik.
- Maksimal percobaan: 3 kali.
- Validasi: OTP wajib berhasil diverifikasi sebelum registrasi dilanjutkan.
- Sediakan tombol Kirim OTP dan Verifikasi OTP.

### 5. Nomor KTP (NIK)
- Label: Nomor KTP (NIK)
- Type: Text
- Placeholder: Masukkan 16 digit NIK
- Required: Yes
- Input: Numeric.
- Maksimal karakter: 16 digit.
- Helper: "Masukkan nomor NIK sesuai KTP."
- Validasi: Harus tepat 16 digit angka.

### 6. Password
- Label: Password
- Type: Password.
- Placeholder: Masukkan password.
- Helper: "Minimal 8 karakter, kombinasi huruf dan angka."
- Required: Yes.
- Sediakan tombol Show/Hide Password.
- Validasi:
  - Minimal 8 karakter.
  - Mengandung huruf.
  - Mengandung angka.

## 3. Validasi Form

- Validasi dilakukan langsung ketika pengguna mengetik (onChange).
- Validasi tambahan ketika pengguna keluar dari field (onBlur).
- Tampilkan pesan error pada masing-masing field.
- Tampilkan indikator sukses jika input sudah valid.
- Seluruh field wajib diisi.
- OTP harus berhasil diverifikasi.
- NIK harus terdiri dari 16 digit angka.
- Password harus memenuhi ketentuan.
- Checkbox persetujuan wajib dicentang.
- Tombol Daftar dalam kondisi disabled apabila persyaratan belum terpenuhi.
- Tampilkan loading ketika proses registrasi berlangsung.

## 4. Checkbox Persetujuan

Label:

"Saya setuju dengan Syarat & Ketentuan dan Kebijakan Privasi EXIT."

Ketentuan:
- Checkbox wajib dicentang.
- Teks Syarat & Ketentuan memiliki tautan ke `/terms`.
- Teks Kebijakan Privasi memiliki tautan ke `/privacy`.
- Default checkbox: false.

## 5. Tombol dan Navigasi

### Aksi Utama
- Label tombol: Daftar.
- Warna: Gold (`#F5B800`).
- Lebar: Full width.
- Type: Submit.
- Disabled sampai seluruh field valid, OTP terverifikasi, dan checkbox dicentang.
- Loading label: "Memproses..."

### Footer
Tampilkan:

"Sudah punya akun? Masuk"

- Teks Masuk diarahkan ke `/login`.

### Navigasi Setelah Registrasi

**Sukses:**
- Redirect ke `/login`.
- Pesan: "Registrasi berhasil! Silakan login menggunakan akun Anda."

**Gagal:**
- Tetap berada di `/register`.
- Pesan: "Registrasi gagal. Silakan periksa kembali data Anda."

## 6. Konfigurasi OTP

```json
{
  "length": 6,
  "type": "numeric",
  "expiresIn": 300,
  "resendCooldown": 60,
  "maxAttempts": 3,
  "verificationRequired": true,
  "deliveryMethod": "phone",
  "resendEnabled": true
}
```

## 7. Desain UI/UX

Gunakan identitas visual EXIT yang konsisten dengan halaman Login.

Palet warna:
- Navy: `#0B2A4A`
- Blue: `#2563EB`
- Gold: `#F5B800`
- White: `#FFFFFF`
- Gray: `#F3F4F6`
- Error: `#EF4444`
- Success: `#14B8A6`

Ketentuan desain:
- Gunakan font dan komponen yang konsisten dengan halaman Login.
- Input memiliki border dan radius yang seragam.
- Field password memiliki tombol show/hide.
- Pesan validasi ditampilkan secara jelas.
- Tombol Daftar menggunakan warna gold.
- Tampilan responsif pada desktop dan mobile.
- Pertahankan logo EXIT dan panel navy dengan aksen sweep gold.

## 8. Alur Registrasi

1. Pengguna membuka halaman `/register`.
2. Pengguna mengisi nama lengkap, email, dan nomor telepon.
3. Sistem mengirimkan OTP ke nomor telepon.
4. Pengguna memasukkan dan memverifikasi OTP.
5. Pengguna mengisi nomor KTP/NIK.
6. Pengguna membuat password.
7. Pengguna mencentang persetujuan Syarat & Ketentuan dan Kebijakan Privasi.
8. Sistem memvalidasi seluruh data.
9. Pengguna menekan tombol Daftar.
10. Jika registrasi berhasil, pengguna diarahkan kembali ke halaman `/login`.
11. Pengguna login menggunakan akun yang baru dibuat.

## 9. File dan Implementasi

- Mock data: `src/mock/register.json`
- Route halaman: `/register`
- Integrasi: `registerService` jika sudah tersedia.
- Gunakan komponen Input, Button, Checkbox, dan validasi yang sudah ada.
- Jangan membuat service atau komponen duplikat.
- Jangan merusak fitur Login, Onboarding, Dashboard, Marketplace, dan Portfolio.
- Gunakan mock data untuk pengujian jika backend belum tersedia.
- Pengiriman OTP, verifikasi OTP, dan validasi NIK harus dihubungkan ke backend ketika sudah tersedia.
- Jangan menyimpan OTP atau NIK asli dalam file mock maupun repository.

**Catatan akhir:** WF02 ini menjadi acuan terbaru untuk halaman Register EXIT dan menggantikan spesifikasi WF02 sebelumnya.