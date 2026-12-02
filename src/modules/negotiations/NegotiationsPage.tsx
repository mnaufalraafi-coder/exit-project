"use client";

import React, { useEffect, useState, useMemo, useCallback } from "react";
import Link from "next/link";
import {
  Plus,
  MessageSquare,
  ArrowLeft,
  AlertCircle,
  RefreshCw,
  X,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import Button from "@/src/shared/components/Button";
import Input from "@/src/shared/components/Input";
import { Skeleton } from "@/src/shared/components/CardSkeleton";
import { StatusBadge, type TransactionStatus } from "@/src/shared/components/StatusBadge";
import {
  negotiationsService,
  type NegotiationItem,
  type NegotiationTab,
  type OfferHistoryEntry,
} from "@/src/shared/services/negotiationsService";
import { formatCurrencyIDR, formatDateTimeID } from "@/src/modules/_general/util/format";

export default function NegotiationsPage() {
  const [items, setItems] = useState<NegotiationItem[]>([]);
  const [historyMap, setHistoryMap] = useState<Record<string, OfferHistoryEntry[]>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<NegotiationTab>("active");
  const [instrumentFilter, setInstrumentFilter] = useState<string>("ALL");

  // Detail Negotiation Panel
  const [selectedItem, setSelectedItem] = useState<NegotiationItem | null>(null);
  const [counterPrice, setCounterPrice] = useState<string>("73500000");

  // Create Request Modal
  const [createOpen, setCreateOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("Take-over Proyek Baru");
  const [newAmount, setNewAmount] = useState("80000000");
  const [creating, setCreating] = useState(false);

  const reloadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await negotiationsService.getNegotiations();
      setItems(res.items);
      const initialMap: Record<string, OfferHistoryEntry[]> = {};
      res.items.forEach((it) => {
        initialMap[it.id] = [...res.offerHistory];
      });
      setHistoryMap(initialMap);
    } catch {
      setError("Gagal memuat daftar negosiasi. Silakan coba kembali.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    negotiationsService
      .getNegotiations()
      .then((res) => {
        if (!active) return;
        setItems(res.items);
        const initialMap: Record<string, OfferHistoryEntry[]> = {};
        res.items.forEach((it) => {
          initialMap[it.id] = [...res.offerHistory];
        });
        setHistoryMap(initialMap);
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setError("Gagal memuat daftar negosiasi. Silakan coba kembali.");
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const isActiveItem = item.status === "Dalam Negosiasi";
      if (activeTab === "active" && !isActiveItem) return false;
      if (activeTab === "history" && isActiveItem) return false;
      if (instrumentFilter !== "ALL" && item.instrument !== instrumentFilter) {
        return false;
      }
      return true;
    });
  }, [items, activeTab, instrumentFilter]);

  const handleSendCounter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItem) return;
    const numeric = Number(counterPrice.replace(/\D/g, "")) || selectedItem.amount;
    const entry: OfferHistoryEntry = {
      by: "Anda",
      price: numeric,
      at: "2026-12-01T19:15",
    };
    setHistoryMap((prev) => ({
      ...prev,
      [selectedItem.id]: [...(prev[selectedItem.id] ?? []), entry],
    }));
  };

  const handleUpdateStatus = (status: TransactionStatus) => {
    if (!selectedItem) return;
    setItems((prev) =>
      prev.map((it) => (it.id === selectedItem.id ? { ...it, status } : it))
    );
    setSelectedItem((prev) => (prev ? { ...prev, status } : null));
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(newAmount.replace(/\D/g, "")) || 75000000;
    setCreating(true);
    await new Promise((resolve) => setTimeout(resolve, 350));
    const created: NegotiationItem = {
      id: `n_${Date.now()}`,
      title: newTitle.trim() || "Take-over Proyek UMKM",
      tenorMonths: 12,
      amount: numeric,
      status: "Dalam Negosiasi",
      instrument: "P2P Lending",
    };
    setItems((prev) => [created, ...prev]);
    setHistoryMap((prev) => ({
      ...prev,
      [created.id]: [{ by: "Anda", price: numeric, at: "2026-12-01T19:10" }],
    }));
    setCreating(false);
    setCreateOpen(false);
    setActiveTab("active");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <section>
        <Link
          href="/app/overview"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-text-secondary hover:text-navy mb-2 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Kembali ke Overview</span>
        </Link>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-navy tracking-tight">
          Negotiations
        </h1>
        <p className="text-xs sm:text-sm text-text-secondary mt-1">
          Lakukan negosiasi harga dan ketentuan take-over secara aman.
        </p>
      </section>

      {/* Tabs + Filter + CTA */}
      <section className="bg-exit-white border border-border rounded-2xl p-4 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab("active")}
              className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors ${
                activeTab === "active"
                  ? "bg-navy text-exit-white"
                  : "bg-ivory text-text-secondary hover:text-navy border border-border"
              }`}
            >
              Negosiasi Aktif
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("history")}
              className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors ${
                activeTab === "history"
                  ? "bg-navy text-exit-white"
                  : "bg-ivory text-text-secondary hover:text-navy border border-border"
              }`}
            >
              Riwayat Negosiasi
            </button>
          </div>

          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={() => setCreateOpen(true)}
          >
            <Plus className="w-4 h-4" />
            <span>Buat Permintaan Baru</span>
          </Button>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-border">
          <select
            value={instrumentFilter}
            onChange={(e) => setInstrumentFilter(e.target.value)}
            aria-label="Filter instrumen negosiasi"
            className="h-9 px-3 rounded-[10px] bg-surface-soft border border-border text-xs font-semibold text-navy outline-none focus:border-gold"
          >
            <option value="ALL">Semua Instrumen</option>
            <option value="P2P Lending">P2P Lending</option>
            <option value="SCF">SCF</option>
          </select>
        </div>
      </section>

      {/* Loading */}
      {loading && (
        <div className="space-y-3" aria-label="Memuat daftar negosiasi">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div
              key={idx}
              className="p-4 rounded-2xl bg-exit-white border border-border flex items-center justify-between gap-4"
            >
              <div className="space-y-2 flex-1">
                <Skeleton className="h-4 w-48" />
                <Skeleton className="h-3 w-28" />
              </div>
              <Skeleton className="h-6 w-28 rounded-full" />
            </div>
          ))}
        </div>
      )}

      {/* Error */}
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

      {/* Empty */}
      {!loading && !error && filteredItems.length === 0 && (
        <div className="p-10 rounded-2xl bg-exit-white border border-border text-center space-y-4">
          <p className="text-sm font-semibold text-navy">
            Belum ada negosiasi aktif.
          </p>
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={() => setCreateOpen(true)}
          >
            <Plus className="w-4 h-4" />
            <span>Buat Permintaan Baru</span>
          </Button>
        </div>
      )}

      {/* List Rows (clickable -> opens detail panel) */}
      {!loading && !error && filteredItems.length > 0 && (
        <section className="space-y-3">
          {filteredItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setSelectedItem(item);
                setCounterPrice(String(item.amount));
              }}
              className="w-full text-left p-4 sm:p-5 rounded-2xl bg-exit-white border border-border shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-gold transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-warning/15 text-warning flex items-center justify-center shrink-0">
                  <MessageSquare className="w-5 h-5" />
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
                <p className="text-sm font-extrabold text-navy">
                  {formatCurrencyIDR(item.amount)}
                </p>
                <StatusBadge status={item.status} />
              </div>
            </button>
          ))}
        </section>
      )}

      {/* Detail Panel Modal */}
      {selectedItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy/60 backdrop-blur-xs"
          onClick={() => setSelectedItem(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="negotiation-detail-title"
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-exit-white border border-border shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-navy text-exit-white p-5 flex items-start justify-between gap-4">
              <div>
                <p className="text-xs text-gold font-semibold">Detail Negosiasi</p>
                <h2 id="negotiation-detail-title" className="text-lg font-bold mt-0.5">
                  {selectedItem.title}
                </h2>
                <p className="text-xs text-exit-white/75 mt-1">
                  Tenor {selectedItem.tenorMonths} bulan • Nilai awal{" "}
                  {formatCurrencyIDR(selectedItem.amount)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedItem(null)}
                className="p-1.5 rounded-lg text-exit-white/70 hover:text-exit-white"
                aria-label="Tutup detail negosiasi"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-text-secondary">
                  Status Saat Ini
                </span>
                <StatusBadge status={selectedItem.status} />
              </div>

              {/* Offer History */}
              <div className="space-y-2">
                <p className="text-xs font-bold text-navy">Riwayat Tawaran</p>
                <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
                  {(historyMap[selectedItem.id] ?? []).map((entry, idx) => (
                    <div
                      key={`${entry.at}-${idx}`}
                      className="flex items-center justify-between p-3 rounded-xl bg-ivory border border-border text-xs"
                    >
                      <div>
                        <p className="font-bold text-navy">{entry.by}</p>
                        <p className="text-[11px] text-text-secondary">
                          {formatDateTimeID(entry.at)}
                        </p>
                      </div>
                      <span className="font-extrabold text-navy">
                        {formatCurrencyIDR(entry.price)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Counter Offer Input */}
              {selectedItem.status === "Dalam Negosiasi" && (
                <form onSubmit={handleSendCounter} className="flex items-end gap-2">
                  <div className="flex-1">
                    <Input
                      label="Harga Balasan (Rp)"
                      type="number"
                      value={counterPrice}
                      onChange={(e) => setCounterPrice(e.target.value)}
                    />
                  </div>
                  <Button type="submit" variant="secondary" size="md">
                    Balas Harga
                  </Button>
                </form>
              )}

              {/* Mandatory warning text */}
              <p className="text-xs font-medium text-navy bg-gold/15 border border-gold/30 rounded-xl px-3.5 py-2.5">
                Tinjau perubahan harga dan ketentuan sebelum menyetujui penawaran.
              </p>

              {/* Approve / Reject Actions */}
              {selectedItem.status === "Dalam Negosiasi" && (
                <div className="flex items-center justify-end gap-3 pt-1">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => handleUpdateStatus("Dibatalkan")}
                  >
                    <XCircle className="w-4 h-4 text-danger" />
                    <span>Tolak</span>
                  </Button>
                  <Button
                    type="button"
                    variant="primary"
                    onClick={() => handleUpdateStatus("Disepakati")}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Setujui</span>
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal: Buat Permintaan Baru */}
      {createOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy/60 backdrop-blur-xs"
          onClick={() => setCreateOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="create-neg-title"
        >
          <div
            className="w-full max-w-md rounded-2xl bg-exit-white border border-border shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-navy text-exit-white p-5 flex items-center justify-between">
              <h2 id="create-neg-title" className="text-base font-bold">
                Buat Permintaan Negosiasi
              </h2>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="p-1 rounded-lg text-exit-white/70 hover:text-exit-white"
                aria-label="Tutup modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="p-5 space-y-4">
              <Input
                label="Judul Posisi"
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                required
              />
              <Input
                label="Nominal Penawaran Awal (Rp)"
                type="number"
                value={newAmount}
                onChange={(e) => setNewAmount(e.target.value)}
                required
              />
              <div className="flex justify-end gap-3 pt-1">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setCreateOpen(false)}
                >
                  Batal
                </Button>
                <Button type="submit" variant="primary" isLoading={creating}>
                  Ajukan Negosiasi
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
