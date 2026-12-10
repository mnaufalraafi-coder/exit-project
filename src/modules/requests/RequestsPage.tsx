
"use client";

import React, { useEffect, useState, useMemo, useCallback } from "react";
import Link from "next/link";
import {
  Plus,
  ArrowLeftRight,
  ArrowLeft,
  AlertCircle,
  RefreshCw,
  X,
  MessageCircle,
} from "lucide-react";

import Button from "@/src/shared/components/Button";
import Input from "@/src/shared/components/Input";
import { Skeleton } from "@/src/shared/components/CardSkeleton";
import {
  StatusBadge,
  type TransactionStatus,
} from "@/src/shared/components/StatusBadge";

import {
  requestsService,
  type RequestItem,
  type RequestTab,
} from "@/src/shared/services/requestsService";

import { formatCurrencyIDR } from "@/src/modules/_general/util/format";
import AIChatModal from "./AIChatModal";
import TakeoverDetailModal from "./TakeoverDetailModal";

export default function RequestsPage() {
  const [items, setItems] = useState<RequestItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<RequestTab>("buy");
  const [instrumentFilter, setInstrumentFilter] = useState<string>("ALL");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");

  // State AI Chatbox
  const [selectedRequest, setSelectedRequest] =
    useState<RequestItem | null>(null);

  // State Detail Take-over
  const [detailRequest, setDetailRequest] =
    useState<RequestItem | null>(null);

  // Modal Create Request
  const [modalOpen, setModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("Ambil Alih Posisi UMKM");
  const [newAmount, setNewAmount] = useState("75000000");
  const [newTenor, setNewTenor] = useState("12");
  const [submitting, setSubmitting] = useState(false);

  const reloadData = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const res = await requestsService.getRequests();
      setItems(res.items);
    } catch {
      setError("Gagal memuat daftar permintaan. Silakan coba kembali.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    requestsService
      .getRequests()
      .then((res) => {
        if (!active) return;
        setItems(res.items);
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setError("Gagal memuat daftar permintaan. Silakan coba kembali.");
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const itemTab = item.tab ?? "buy";

      if (itemTab !== activeTab) return false;

      if (
        instrumentFilter !== "ALL" &&
        item.instrument !== instrumentFilter
      ) {
        return false;
      }

      if (statusFilter !== "ALL" && item.status !== statusFilter) {
        return false;
      }

      return true;
    });
  }, [items, activeTab, instrumentFilter, statusFilter]);

  const handleCreateRequest = async (e: React.FormEvent) => {
    e.preventDefault();

    const numericAmount =
      Number(newAmount.replace(/\D/g, "")) || 50000000;

    const numericTenor = Number(newTenor) || 12;

    setSubmitting(true);

    try {
      const created: RequestItem = {
        id: `r_${Date.now()}`,
        title: newTitle.trim() || "Ambil Alih Posisi UMKM",
        tenorMonths: numericTenor,
        amount: numericAmount,
        status: "Menunggu" as TransactionStatus,
        instrument: "P2P Lending",
        tab: activeTab,
        sellerPrice: numericAmount,
        negotiationStatus: "belum",
        paymentStatus: "belum_bayar",
      };

      await requestsService.createRequest(created);
      setItems((prev) => [created, ...prev]);
      setModalOpen(false);
    } catch {
      setError("Gagal membuat permintaan. Silakan coba kembali.");
    } finally {
      setSubmitting(false);
    }
  };

  // Update data kartu setelah perubahan pada Detail Take-over
  const handleDetailUpdated = (updatedItem: RequestItem) => {
    setItems((previousItems) =>
      previousItems.map((item) =>
        item.id === updatedItem.id ? updatedItem : item
      )
    );

    setDetailRequest(updatedItem);
  };

  return (
    <div className="space-y-6">

      {/* HEADER */}
      <section>
        <Link
          href="/app/overview"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-text-secondary hover:text-navy mb-2 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Kembali ke Overview</span>
        </Link>

        <h1 className="text-2xl sm:text-3xl font-extrabold text-navy tracking-tight">
          My Requests
        </h1>

        <p className="text-xs sm:text-sm text-text-secondary mt-1">
          Kelola permintaan take-over yang Anda ajukan.
        </p>
      </section>

      {/* TABS + CREATE REQUEST */}
      <section className="bg-exit-white border border-border rounded-2xl p-4 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab("buy")}
              className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors ${activeTab === "buy"
                  ? "bg-navy text-exit-white"
                  : "bg-ivory text-text-secondary hover:text-navy border border-border"
                }`}
            >
              Permintaan Saya (Beli)
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("sell")}
              className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors ${activeTab === "sell"
                  ? "bg-navy text-exit-white"
                  : "bg-ivory text-text-secondary hover:text-navy border border-border"
                }`}
            >
              Permintaan Saya (Jual)
            </button>
          </div>

          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={() => setModalOpen(true)}
          >
            <Plus className="w-4 h-4" />
            <span>Buat Permintaan Baru</span>
          </Button>
        </div>

        {/* FILTERS */}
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
            aria-label="Filter status permintaan"
            className="h-9 px-3 rounded-[10px] bg-surface-soft border border-border text-xs font-semibold text-navy outline-none focus:border-gold"
          >
            <option value="ALL">Semua Status</option>
            <option value="Menunggu">Menunggu</option>
            <option value="Disetujui">Disetujui</option>
            <option value="Ditolak">Ditolak</option>
          </select>
        </div>
      </section>

      {/* LOADING STATE */}
      {loading && (
        <div className="space-y-3" aria-label="Memuat permintaan">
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

      {/* ERROR STATE */}
      {!loading && error && (
        <div className="p-6 rounded-2xl bg-danger/10 border border-danger/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-danger shrink-0 mt-0.5" />

            <div>
              <p className="text-sm font-semibold text-navy">
                Terjadi Kendala
              </p>

              <p className="text-xs text-text-secondary mt-0.5">
                {error}
              </p>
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

      {/* EMPTY STATE */}
      {!loading && !error && filteredItems.length === 0 && (
        <div className="p-10 rounded-2xl bg-exit-white border border-border text-center space-y-4">
          <p className="text-sm font-semibold text-navy">
            Belum ada permintaan take-over.
          </p>

          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={() => setModalOpen(true)}
          >
            <Plus className="w-4 h-4" />
            <span>Buat Permintaan Baru</span>
          </Button>
        </div>
      )}

      {/* REQUEST LIST */}
      {!loading && !error && filteredItems.length > 0 && (
        <section className="space-y-3">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              className="p-4 sm:p-5 rounded-2xl bg-exit-white border border-border shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-gold/60 transition-colors"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-navy/5 text-navy flex items-center justify-center shrink-0">
                  <ArrowLeftRight className="w-5 h-5" />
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

              {/* NOMINAL, STATUS, DETAIL, DAN CHAT AI */}
              <div className="flex flex-wrap items-center justify-between sm:justify-end gap-3 sm:gap-4">
                <p className="text-sm font-extrabold text-navy">
                  {formatCurrencyIDR(item.amount)}
                </p>

                <StatusBadge status={item.status} />

                {/* TOMBOL DETAIL */}
                <button
                  type="button"
                  onClick={() => setDetailRequest(item)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-gold text-navy text-xs font-semibold hover:bg-ivory transition-colors"
                >
                  Detail
                </button>

                {/* TOMBOL CHAT AI */}
                <button
                  type="button"
                  onClick={() => setSelectedRequest(item)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-navy text-white text-xs font-semibold hover:bg-navy/90 transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  Chat AI
                </button>
              </div>
            </div>
          ))}
        </section>
      )}

      {/* AI CHATBOX MODAL */}
      {selectedRequest && (
        <AIChatModal
          open={true}
          onClose={() => setSelectedRequest(null)}
          requestTitle={selectedRequest.title}
          requestAmount={selectedRequest.amount}
          requestId={selectedRequest.id}
        />
      )}

      {/* DETAIL TAKEOVER MODAL */}
      {detailRequest && (
        <TakeoverDetailModal
          item={detailRequest}
          onClose={() => setDetailRequest(null)}
          onUpdated={handleDetailUpdated}
        />
      )}

      {/* MODAL CREATE REQUEST */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy/60 backdrop-blur-xs"
          onClick={() => setModalOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="create-request-title"
        >
          <div
            className="w-full max-w-md rounded-2xl bg-exit-white border border-border shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-navy text-exit-white p-5 flex items-center justify-between">
              <h2
                id="create-request-title"
                className="text-base font-bold"
              >
                Buat Permintaan Baru
              </h2>

              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1 rounded-lg text-exit-white/70 hover:text-exit-white"
                aria-label="Tutup modal permintaan"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateRequest} className="p-5 space-y-4">
              <Input
                label="Judul Permintaan Take-over"
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                required
              />

              <Input
                label="Nominal (Rp)"
                type="number"
                value={newAmount}
                onChange={(e) => setNewAmount(e.target.value)}
                required
              />

              <Input
                label="Tenor (Bulan)"
                type="number"
                value={newTenor}
                onChange={(e) => setNewTenor(e.target.value)}
                required
              />

              <div className="flex items-center justify-end gap-3 pt-1">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setModalOpen(false)}
                >
                  Batal
                </Button>

                <Button
                  type="submit"
                  variant="primary"
                  isLoading={submitting}
                >
                  Ajukan Permintaan
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
