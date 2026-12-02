"use client";

import React, { useEffect, useState, useMemo, useCallback } from "react";
import Link from "next/link";
import {
  Plus,
  Tag,
  ArrowLeft,
  AlertCircle,
  RefreshCw,
  X,
} from "lucide-react";
import Button from "@/src/shared/components/Button";
import Input from "@/src/shared/components/Input";
import { Skeleton } from "@/src/shared/components/CardSkeleton";
import { StatusBadge, type TransactionStatus } from "@/src/shared/components/StatusBadge";
import {
  offersService,
  type OfferItem,
  type OfferTab,
} from "@/src/shared/services/offersService";
import { formatCurrencyIDR, formatPercentID } from "@/src/modules/_general/util/format";

export default function OffersPage() {
  const [items, setItems] = useState<OfferItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<OfferTab>("sell");
  const [instrumentFilter, setInstrumentFilter] = useState<string>("ALL");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");

  // Modal Create Offer
  const [modalOpen, setModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("Take-over Proyek UMKM");
  const [newAmount, setNewAmount] = useState("75000000");
  const [newNote, setNewNote] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const reloadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await offersService.getOffers();
      setItems(res.items);
    } catch {
      setError("Gagal memuat daftar penawaran. Silakan coba kembali.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    offersService
      .getOffers()
      .then((res) => {
        if (!active) return;
        setItems(res.items);
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setError("Gagal memuat daftar penawaran. Silakan coba kembali.");
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const itemTab = item.tab ?? "sell";
      if (itemTab !== activeTab) return false;
      if (instrumentFilter !== "ALL" && item.instrument !== instrumentFilter) {
        return false;
      }
      if (statusFilter !== "ALL" && item.status !== statusFilter) {
        return false;
      }
      return true;
    });
  }, [items, activeTab, instrumentFilter, statusFilter]);

  const handleCreateOffer = async (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = Number(newAmount.replace(/\D/g, "")) || 50000000;
    setSubmitting(true);
    await new Promise((resolve) => setTimeout(resolve, 350));

    const created: OfferItem = {
      id: `of_${Date.now()}`,
      title: newTitle,
      tenorMonths: 12,
      amount: numericAmount,
      deltaPct: -1.5,
      status: "Menunggu" as TransactionStatus,
      instrument: "P2P Lending",
      tab: activeTab,
    };

    setItems((prev) => [created, ...prev]);
    setSubmitting(false);
    setNewNote("");
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header + Back link to Overview */}
      <section>
        <Link
          href="/app/overview"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-text-secondary hover:text-navy mb-2 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Kembali ke Overview</span>
        </Link>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-navy tracking-tight">
          My Offers
        </h1>
        <p className="text-xs sm:text-sm text-text-secondary mt-1">
          Kelola penawaran yang Anda buat maupun penawaran yang Anda ikuti.
        </p>
      </section>

      {/* Tabs + Create Offer Button */}
      <section className="bg-exit-white border border-border rounded-2xl p-4 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab("sell")}
              className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors ${
                activeTab === "sell"
                  ? "bg-navy text-exit-white"
                  : "bg-ivory text-text-secondary hover:text-navy border border-border"
              }`}
            >
              Penawaran Saya (Jual)
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("follow")}
              className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors ${
                activeTab === "follow"
                  ? "bg-navy text-exit-white"
                  : "bg-ivory text-text-secondary hover:text-navy border border-border"
              }`}
            >
              Penawaran yang Saya Ikuti (Beli)
            </button>
          </div>

          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={() => setModalOpen(true)}
          >
            <Plus className="w-4 h-4" />
            <span>Buat Penawaran Baru</span>
          </Button>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-border">
          <select
            value={instrumentFilter}
            onChange={(e) => setInstrumentFilter(e.target.value)}
            aria-label="Filter instrumen"
            className="h-9 px-3 rounded-[10px] bg-surface-soft border border-border text-xs font-semibold text-navy outline-none focus:border-gold"
          >
            <option value="ALL">Semua Instrumen</option>
            <option value="P2P Lending">P2P Lending</option>
            <option value="SCF">SCF</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter status penawaran"
            className="h-9 px-3 rounded-[10px] bg-surface-soft border border-border text-xs font-semibold text-navy outline-none focus:border-gold"
          >
            <option value="ALL">Semua Status</option>
            <option value="Menunggu">Menunggu</option>
            <option value="Disetujui">Disetujui</option>
            <option value="Ditolak">Ditolak</option>
          </select>
        </div>
      </section>

      {/* Loading State */}
      {loading && (
        <div className="space-y-3" aria-label="Memuat penawaran">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div
              key={idx}
              className="p-4 rounded-2xl bg-exit-white border border-border flex items-center justify-between gap-4"
            >
              <div className="space-y-2 flex-1">
                <Skeleton className="h-4 w-48" />
                <Skeleton className="h-3 w-32" />
              </div>
              <Skeleton className="h-6 w-24 rounded-full" />
            </div>
          ))}
        </div>
      )}

      {/* Error State */}
      {!loading && error && (
        <div className="p-6 rounded-2xl bg-danger/10 border border-danger/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-danger shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-navy">Terjadi Kendala</p>
              <p className="text-xs text-text-secondary mt-0.5">{error}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={reloadData}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-[10px] bg-navy text-exit-white text-xs font-semibold hover:bg-navy/90"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Muat Ulang</span>
          </button>
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && filteredItems.length === 0 && (
        <div className="p-10 rounded-2xl bg-exit-white border border-border text-center space-y-4">
          <p className="text-sm font-semibold text-navy">
            Belum ada penawaran. Buat penawaran pertama Anda.
          </p>
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={() => setModalOpen(true)}
          >
            <Plus className="w-4 h-4" />
            <span>Buat Penawaran Baru</span>
          </Button>
        </div>
      )}

      {/* Default List Rows */}
      {!loading && !error && filteredItems.length > 0 && (
        <section className="space-y-3">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              className="p-4 sm:p-5 rounded-2xl bg-exit-white border border-border shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-gold/60 transition-colors"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-gold/15 text-gold-dark flex items-center justify-center shrink-0">
                  <Tag className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-sm font-bold text-navy truncate">
                    {item.title}
                  </h2>
                  <p className="text-xs text-text-secondary mt-0.5">
                    Tenor {item.tenorMonths} bulan
                    {item.instrument ? ` • ${item.instrument}` : ""}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between sm:justify-end gap-4 sm:gap-6">
                <div className="text-left sm:text-right">
                  <p className="text-sm font-extrabold text-navy">
                    {formatCurrencyIDR(item.amount)}
                  </p>
                  {typeof item.deltaPct === "number" && (
                    <p className="text-xs font-semibold text-danger">
                      {formatPercentID(item.deltaPct)}
                    </p>
                  )}
                </div>
                <StatusBadge status={item.status} />
              </div>
            </div>
          ))}
        </section>
      )}

      {/* Modal: Buat Penawaran Baru */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy/60 backdrop-blur-xs"
          onClick={() => setModalOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="create-offer-title"
        >
          <div
            className="w-full max-w-md rounded-2xl bg-exit-white border border-border shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-navy text-exit-white p-5 flex items-center justify-between">
              <h2 id="create-offer-title" className="text-base font-bold">
                Buat Penawaran Baru
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1 rounded-lg text-exit-white/70 hover:text-exit-white"
                aria-label="Tutup modal penawaran"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateOffer} className="p-5 space-y-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-text-primary">
                  Pilih Posisi
                </label>
                <select
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="h-11 px-3.5 rounded-[10px] bg-surface-soft border border-border text-sm text-navy outline-none focus:border-gold"
                >
                  <option value="Take-over Proyek UMKM">
                    Take-over Proyek UMKM
                  </option>
                  <option value="Take-over Proyek Logistik">
                    Take-over Proyek Logistik
                  </option>
                  <option value="Take-over Produksi">
                    Take-over Produksi
                  </option>
                </select>
              </div>

              <Input
                label="Harga Penawaran (Rp)"
                type="number"
                value={newAmount}
                onChange={(e) => setNewAmount(e.target.value)}
                required
              />

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-text-primary">
                  Catatan
                </label>
                <textarea
                  rows={3}
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                  placeholder="Tambahkan catatan ketentuan penawaran (opsional)"
                  className="p-3 rounded-[10px] bg-surface-soft border border-border text-sm text-text-primary outline-none focus:border-gold"
                />
              </div>

              <p className="text-xs text-navy bg-gold/15 border border-gold/30 rounded-xl px-3.5 py-2">
                Periksa kembali informasi posisi sebelum mengajukan penawaran.
              </p>

              <div className="flex items-center justify-end gap-3 pt-1">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setModalOpen(false)}
                >
                  Batal
                </Button>
                <Button type="submit" variant="primary" isLoading={submitting}>
                  Ajukan Penawaran
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
