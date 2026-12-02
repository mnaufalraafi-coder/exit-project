# DT09: Data mock layar My Requests
Simpan sebagai `src/mock/requests.json` (atau gabung per fitur). Semua data dummy.

```json
{
  "tabs": [
    "buy",
    "sell"
  ],
  "items": [
    {
      "id": "r1",
      "title": "Ambil Alih Posisi UMKM",
      "tenorMonths": 12,
      "amount": 75000000,
      "status": "Menunggu"
    },
    {
      "id": "r2",
      "title": "Ambil Alih Proyek Infrastruktur",
      "tenorMonths": 18,
      "amount": 120000000,
      "status": "Disetujui"
    },
    {
      "id": "r3",
      "title": "Ambil Alih Modal Kerja",
      "tenorMonths": 9,
      "amount": 50000000,
      "status": "Ditolak"
    }
  ],
  "statusEnum": [
    "Menunggu",
    "Disetujui",
    "Ditolak"
  ]
}
```
