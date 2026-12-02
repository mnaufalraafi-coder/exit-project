# WF08: My Offers
Route: `/app/offers` | Mockup: `mo08-offers.png`

Layar ini memakai AppShell: lihat `product/_general/wf-global-appshell.md`.

## Wireframe (ASCII)
```
| My Offers                                              |
| (Penawaran Saya - Jual)(Yang Saya Ikuti - Beli) [+ Buat Penawaran Baru]|
| [Instrumen v] [Status v]                               |
| [ikon] Judul/Tenor   Nominal  selisih  [Badge status]  |
| [ikon] Judul/Tenor   Nominal  selisih  [Badge status]  |
```

## Spesifikasi
- Judul "My Offers", sub "Kelola penawaran yang Anda buat maupun penawaran yang Anda ikuti."
- Tab: Penawaran Saya (Jual) | Penawaran yang Saya Ikuti (Beli). Tombol gold **Buat Penawaran Baru**. Filter: Semua Instrumen, Semua Status.
- Baris: ikon, judul "Take-over Proyek UMKM", tenor, nominal, selisih harga (mis. -2,1%), status badge. Status: Menunggu, Disetujui, Ditolak.
- Buat Penawaran Baru -> modal form: pilih posisi, harga penawaran, catatan. Tombol "Ajukan Penawaran".
- Empty: "Belum ada penawaran. Buat penawaran pertama Anda."
