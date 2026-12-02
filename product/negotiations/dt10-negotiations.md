# DT10: Data mock layar Negotiations
Simpan sebagai `src/mock/negotiations.json` (atau gabung per fitur). Semua data dummy.

```json
{
  "tabs": [
    "active",
    "history"
  ],
  "items": [
    {
      "id": "n1",
      "title": "Take-over Proyek UMKM",
      "tenorMonths": 12,
      "amount": 75000000,
      "status": "Dalam Negosiasi"
    },
    {
      "id": "n2",
      "title": "Take-over Proyek Logistik",
      "tenorMonths": 18,
      "amount": 100000000,
      "status": "Disepakati"
    },
    {
      "id": "n3",
      "title": "Take-over Produksi",
      "tenorMonths": 9,
      "amount": 50000000,
      "status": "Dibatalkan"
    }
  ],
  "statusEnum": [
    "Dalam Negosiasi",
    "Disepakati",
    "Dibatalkan"
  ],
  "offerHistory": [
    {
      "by": "Anda",
      "price": 72000000,
      "at": "2026-11-08T10:15"
    },
    {
      "by": "Pihak lain",
      "price": 74000000,
      "at": "2026-11-09T09:40"
    }
  ]
}
```
