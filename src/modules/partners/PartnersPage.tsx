"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  Building2,
  ArrowLeft,
  AlertCircle,
  RefreshCw,
  X,
  ArrowRight,
} from "lucide-react";
import Button from "@/src/shared/components/Button";
import { Badge } from "@/src/shared/components/Badge";
import { Skeleton } from "@/src/shared/components/CardSkeleton";
import {
  partnersService,
  type PartnerItem,
} from "@/src/shared/services/partnersService";

export default function PartnersPage() {
  const [items, setItems] = useState<PartnerItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedPartner, setSelectedPartner] = useState<PartnerItem | null>(null);

  const reloadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await partnersService.getPartners();
      setItems(res.items);
    } catch {
      setError("Gagal memuat daftar mitra. Silakan coba kembali.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    partnersService
      .getPartners()
      .then((res) => {
        if (!active) return;
        setItems(res.items);
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setError("Gagal memuat daftar mitra. Silakan coba kembali.");
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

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
          Our Partners
        </h1>
        <p className="text-xs sm:text-sm text-text-secondary mt-1">
          Mitra platform investasi yang terintegrasi dengan EXIT.
        </p>
      </section>

      {/* Loading */}
      {loading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              className="p-5 rounded-2xl bg-exit-white border border-border space-y-4"
            >
              <Skeleton className="h-14 w-14 rounded-xl mx-auto" />
              <Skeleton className="h-5 w-28 mx-auto" />
              <Skeleton className="h-5 w-24 mx-auto rounded-full" />
              <Skeleton className="h-9 w-full rounded-[10px]" />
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
      {!loading && !error && items.length === 0 && (
        <div className="p-10 rounded-2xl bg-exit-white border border-border text-center">
          <p className="text-sm font-semibold text-navy">
            Belum ada data mitra tersedia.
          </p>
        </div>
      )}

      {/* 4-Column Partner Grid (Placeholder names & badges per WF12) */}
      {!loading && !error && items.length > 0 && (
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {items.map((partner) => (
            <article
              key={partner.id}
              className="p-5 rounded-2xl bg-exit-white border border-border shadow-xs flex flex-col items-center text-center justify-between gap-4 hover:border-gold/60 transition-colors"
            >
              <div className="space-y-3 w-full flex flex-col items-center">
                {/* Placeholder Logo Emblem */}
                <div className="w-16 h-16 rounded-2xl bg-ivory border border-border flex items-center justify-center text-navy">
                  <Building2 className="w-7 h-7 text-gold-dark" />
                </div>

                <h2 className="text-base font-bold text-navy">{partner.name}</h2>

                <div className="flex flex-wrap items-center justify-center gap-1.5">
                  <Badge variant="default">{partner.type}</Badge>
                  <Badge variant="outline">{partner.badge}</Badge>
                </div>
              </div>

              <Button
                type="button"
                variant="outline"
                size="sm"
                className="w-full"
                onClick={() => setSelectedPartner(partner)}
              >
                <span>Lihat Detail</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </article>
          ))}
        </section>
      )}

      {/* Modal Detail Mitra */}
      {selectedPartner && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy/60 backdrop-blur-xs"
          onClick={() => setSelectedPartner(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="partner-detail-title"
        >
          <div
            className="w-full max-w-md rounded-2xl bg-exit-white border border-border shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-navy text-exit-white p-5 flex items-center justify-between">
              <div>
                <h2 id="partner-detail-title" className="text-lg font-bold">
                  {selectedPartner.name}
                </h2>
                <p className="text-xs text-exit-white/75 mt-0.5">
                  Instrumen: {selectedPartner.type}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPartner(null)}
                className="p-1.5 rounded-lg text-exit-white/70 hover:text-exit-white"
                aria-label="Tutup detail mitra"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div className="flex items-center gap-2">
                <Badge variant="gold">{selectedPartner.type}</Badge>
                <Badge variant="outline">{selectedPartner.badge}</Badge>
              </div>
              <p className="text-xs sm:text-sm text-text-secondary leading-relaxed">
                {selectedPartner.description ||
                  "Informasi mitra placeholder untuk keperluan simulasi prototipe EXIT."}
              </p>
              <p className="text-[11px] text-text-secondary bg-ivory border border-border rounded-xl p-3">
                Catatan: Profil ini menggunakan identitas placeholder untuk simulasi integrasi mitra platform.
              </p>
              <div className="flex items-center justify-end gap-3">
                <Link
                  href="/app/marketplace"
                  className="inline-flex items-center justify-center gap-1.5 h-9 px-4 rounded-[10px] bg-gold hover:bg-gold-dark text-navy text-xs font-semibold transition-colors"
                >
                  <span>Lihat Penawaran di Marketplace</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
