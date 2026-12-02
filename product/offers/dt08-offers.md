# DT08: Data mock layar My Offers
Simpan sebagai `src/mock/offers.json` (atau gabung per fitur). Semua data dummy.

```json
{
  "tabs": [
    "sell",
    "follow"
  ],
  "items": [
    {
      "id": "of1",
      "title": "Take-over Proyek UMKM",
      "tenorMonths": 12,
      "amount": 75000000,
      "deltaPct": -2.1,
      "status": "Menunggu"
    },
    {
      "id": "of2",
      "title": "Take-over Proyek Logistik",
      "tenorMonths": 18,
      "amount": 100000000,
      "status": "Disetujui"
    },
    {
      "id": "of3",
      "title": "Take-over Produksi",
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
