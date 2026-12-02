# WF14: Profile & Settings
Route: `/app/profile` | Mockup: `mo14-profile.png`

Layar ini memakai AppShell: lihat `product/_general/wf-global-appshell.md`.

## Wireframe (ASCII)
```
| Profile & Settings                                     |
| +-Kartu profil--+  Profil Saya            [Edit Profil]  |
| | menu kiri     |  Nama | HP | Email | Alamat            |
| | Profil Saya   |  Verifikasi Akun (3 baris status)      |
| | Keamanan ...  |  Profil Risiko: Moderate (gauge)       |
| | Logout        |                                        |
```

## Spesifikasi
- Sub "Kelola informasi akun, preferensi, dan keamanan Anda di EXIT."
- Kolom kiri menu: Profil Saya (aktif), Keamanan Akun, Profil Risiko, Notifikasi, Preferensi, Dokumen Saya, Logout. Kartu profil: avatar, nama, "Investor", badge "Akun Terverifikasi".
- Profil Saya: Nama Lengkap, Nomor Handphone, Email (badge Terverifikasi), Alamat Domisili. Tombol outline **Edit Profil**.
- Verifikasi Akun: Verifikasi Identitas (KYC), Verifikasi Rekening Bank, Verifikasi Investor, masing-masing berstatus.
- Profil Risiko Investor: "Moderate (Menengah)" + indikator gauge dan teks penjelas.
- Logout -> konfirmasi "Keluar dari akun? Anda perlu masuk lagi untuk melanjutkan." -> /login.
