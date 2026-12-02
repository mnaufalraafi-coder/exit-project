"use client";

import React, { useEffect, useState, useMemo, useCallback } from "react";
import Link from "next/link";
import {
  History,
  ArrowLeft,
  AlertCircle,
  RefreshCw,
} from "lucide-react";
import { Skeleton } from "@/src/shared/components/CardSkeleton";
import { StatusBadge } from "@/src/shared/components/StatusBadge";
import {
  activityService,
  type ActivityItem,
} from "@/src/shared/services/activityService";
import { formatCurrencyIDR, formatDateTimeID } from "@/src/modules/_general/util/format";

export default function ActivityPage() {
  const [items, setItems] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [activityFilter, setActivityFilter] = useState<string>("ALL");
  const [instrumentFilter, setInstrumentFilter] = useState<string>("ALL");

  const reloadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await activityService.getActivity();
      setItems(res.items);
    } catch {
      setError("Gagal memuat riwayat aktivitas. Silakan coba kembali.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    activityService
      .getActivity()
      .then((res) => {
        if (!active) return;
        setItems(res.items);
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setError("Gagal memuat riwayat aktivitas. Silakan coba kembali.");
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      if (activityFilter !== "ALL" && item.status !== activityFilter) {
        return false;
      }
      if (instrumentFilter !== "ALL" && item.instrument !== instrumentFilter) {
        return false;
      }
      return true;
    });
  }, [items, activityFilter, instrumentFilter]);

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
          Activity History
        </h1>
        <p className="text-xs sm:text-sm text-text-secondary mt-1">
          Lihat riwayat aktivitas dan transaksi Anda.
        </p>
      </section>

      {/* Filter Bar */}
      <section className="bg-exit-white border border-border rounded-2xl p-4 shadow-xs flex flex-wrap items-center gap-3">
        <select
          value={activityFilter}
          onChange={(e) => setActivityFilter(e.target.value)}
          aria-label="Filter aktivitas"
          className="h-9 px-3 rounded-[10px] bg-surface-soft border border-border text-xs font-semibold text-navy outline-none focus:border-gold"
        >
          <option value="ALL">Semua Aktivitas</option>
          <option value="Selesai">Selesai</option>
          <option value="Dalam Proses">Dalam Proses</option>
          <option value="Dibatalkan">Dibatalkan</option>
        </select>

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
      </section>

      {/* Loading */}
      {loading && (
        <div className="space-y-3" aria-label="Memuat riwayat aktivitas">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div
              key={idx}
              className="p-4 rounded-2xl bg-exit-white border border-border flex items-center justify-between gap-4"
            >
              <div className="space-y-2 flex-1">
                <Skeleton className="h-4 w-44" />
                <Skeleton className="h-3 w-32" />
              </div>
              <Skeleton className="h-6 w-24 rounded-full" />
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
        <div className="p-10 rounded-2xl bg-exit-white border border-border text-center">
          <p className="text-sm font-semibold text-navy">Belum ada aktivitas.</p>
        </div>
      )}

      {/* Default List */}
      {!loading && !error && filteredItems.length > 0 && (
        <section className="space-y-3">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              className="p-4 sm:p-5 rounded-2xl bg-exit-white border border-border shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-gold/15 text-gold-dark flex items-center justify-center shrink-0">
                  <History className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-sm font-bold text-navy truncate">
                    {item.title}
                  </h2>
                  <p className="text-xs text-text-secondary mt-0.5">
                    {formatDateTimeID(item.at)}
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
            </div>
          ))}
        </section>
      )}
    </div>
  );
}
