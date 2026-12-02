# WF10: Negotiations
Route: `/app/negotiations` | Mockup: `mo10-negotiations.png`

Layar ini memakai AppShell: lihat `product/_general/wf-global-appshell.md`.

## Wireframe (ASCII)
```
| Negotiations                                           |
| (Negosiasi Aktif)(Riwayat Negosiasi) [+ Buat Permintaan Baru]|
| [Instrumen v]                                          |
| [ikon] Judul/Tenor   Nominal   [Dalam Negosiasi]       |
| (klik baris -> panel detail: riwayat tawaran, balas harga)|
```

## Spesifikasi
- Sub "Lakukan negosiasi harga dan ketentuan take-over secara aman."
- Tab: Negosiasi Aktif | Riwayat Negosiasi. Tombol gold **Buat Permintaan Baru**.
- Baris: judul, tenor, nominal, status: Dalam Negosiasi, Disepakati, Dibatalkan.
- Klik baris -> panel detail: riwayat tawaran, input harga balasan, tombol Setujui / Tolak. Teks "Tinjau perubahan harga dan ketentuan sebelum menyetujui penawaran."
- Empty: "Belum ada negosiasi aktif."
