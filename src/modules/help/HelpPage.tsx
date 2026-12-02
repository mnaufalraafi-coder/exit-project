"use client";

import React, { useEffect, useState, useMemo, useCallback } from "react";
import Link from "next/link";
import {
  Search,
  BookOpen,
  ShieldCheck,
  ArrowLeftRight,
  CreditCard,
  ChevronDown,
  MessageCircle,
  Mail,
  Phone,
  ArrowLeft,
  AlertCircle,
  RefreshCw,
} from "lucide-react";
import Button from "@/src/shared/components/Button";
import { Skeleton } from "@/src/shared/components/CardSkeleton";
import { helpService, type HelpData } from "@/src/shared/services/helpService";

const CATEGORY_ICONS = [BookOpen, ShieldCheck, ArrowLeftRight, CreditCard];

export default function HelpPage() {
  const [data, setData] = useState<HelpData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const [liveChatOpen, setLiveChatOpen] = useState(false);

  const reloadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await helpService.getHelp();
      setData(res);
    } catch {
      setError("Gagal memuat pusat bantuan. Silakan coba kembali.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    helpService
      .getHelp()
      .then((res) => {
        if (!active) return;
        setData(res);
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setError("Gagal memuat pusat bantuan. Silakan coba kembali.");
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredFaq = useMemo(() => {
    if (!data) return [];
    const q = searchQuery.trim().toLowerCase();
    return data.faq.filter((item) => {
      if (selectedCategory && item.category && item.category !== selectedCategory) {
        return false;
      }
      if (q && !item.q.toLowerCase().includes(q) && !item.a.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [data, searchQuery, selectedCategory]);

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
          Help &amp; Support
        </h1>
        <p className="text-xs sm:text-sm text-text-secondary mt-1">
          Temukan jawaban, panduan, dan bantuan terkait penggunaan EXIT.
        </p>
      </section>

      {/* Search Bar */}
      <section className="relative flex items-center">
        <Search className="w-4 h-4 text-text-secondary absolute left-4 pointer-events-none" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Cari bantuan, misalnya 'cara take-over' atau 'verifikasi akun'"
          aria-label="Cari bantuan"
          className="w-full h-11 pl-11 pr-4 rounded-2xl bg-exit-white border border-border text-sm text-text-primary placeholder:text-text-secondary/60 outline-none focus:border-gold focus:ring-1 focus:ring-gold/30 shadow-xs"
        />
      </section>

      {/* Loading */}
      {loading && (
        <div className="space-y-6" aria-label="Memuat pusat bantuan">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-24 rounded-2xl" />
            ))}
          </div>
          <Skeleton className="h-56 rounded-2xl" />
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

      {/* Default Content */}
      {!loading && !error && data && (
        <>
          {/* 4 Category Cards */}
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {data.categories.map((cat, idx) => {
              const Icon = CATEGORY_ICONS[idx % CATEGORY_ICONS.length];
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(active ? null : cat)}
                  className={`p-4 rounded-2xl border text-left transition-colors flex items-center gap-3.5 ${
                    active
                      ? "bg-navy text-exit-white border-navy"
                      : "bg-exit-white text-navy border-border hover:border-gold"
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                      active ? "bg-gold/20 text-gold" : "bg-gold/15 text-gold-dark"
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-xs sm:text-sm font-bold leading-snug">
                    {cat}
                  </span>
                </button>
              );
            })}
          </section>

          {/* Bottom 2 Columns: FAQ Accordion + Hubungi Tim Support */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* FAQ Accordion */}
            <div className="lg:col-span-7 bg-exit-white border border-border rounded-2xl p-6 shadow-xs space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-bold text-navy">
                  Pertanyaan yang Sering Ditanyakan (FAQ)
                </h2>
                {(selectedCategory || searchQuery) && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCategory(null);
                      setSearchQuery("");
                    }}
                    className="text-xs font-semibold text-gold-dark hover:text-navy"
                  >
                    Tampilkan Semua
                  </button>
                )}
              </div>

              {filteredFaq.length === 0 ? (
                <div className="py-8 text-center">
                  <p className="text-sm font-semibold text-navy">
                    Tidak ada hasil. Coba kata kunci lain.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-border">
                  {filteredFaq.map((item, idx) => {
                    const isOpen = openIndex === idx;
                    return (
                      <div key={item.q} className="py-3">
                        <button
                          type="button"
                          onClick={() => setOpenIndex(isOpen ? null : idx)}
                          aria-expanded={isOpen}
                          className="w-full flex items-center justify-between gap-3 text-left py-1.5"
                        >
                          <span className="text-sm font-semibold text-navy">
                            {item.q}
                          </span>
                          <ChevronDown
                            className={`w-4 h-4 text-text-secondary shrink-0 transition-transform ${
                              isOpen ? "rotate-180 text-navy" : ""
                            }`}
                          />
                        </button>
                        {isOpen && (
                          <p className="text-xs sm:text-sm text-text-secondary leading-relaxed mt-2 pr-4">
                            {item.a}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Hubungi Tim Support */}
            <div className="lg:col-span-5 bg-exit-white border border-border rounded-2xl p-6 shadow-xs space-y-4">
              <div>
                <h2 className="text-base font-bold text-navy">
                  Hubungi Tim Support
                </h2>
                <p className="text-xs text-text-secondary mt-0.5">
                  Tim kami siap membantu pertanyaan terkait akun dan proses take-over.
                </p>
              </div>

              <div className="space-y-3">
                <div className="p-3.5 rounded-xl bg-ivory border border-border flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="w-9 h-9 rounded-lg bg-gold/20 text-gold-dark flex items-center justify-center">
                      <MessageCircle className="w-4 h-4" />
                    </span>
                    <div>
                      <p className="text-xs font-bold text-navy">Live Chat</p>
                      <p className="text-[11px] text-text-secondary">
                        Balasan langsung dari tim support
                      </p>
                    </div>
                  </div>
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    onClick={() => setLiveChatOpen((prev) => !prev)}
                  >
                    {liveChatOpen ? "Tutup" : "Mulai"}
                  </Button>
                </div>

                {liveChatOpen && (
                  <div className="p-3.5 rounded-xl bg-navy text-exit-white text-xs space-y-1.5">
                    <p className="font-bold text-gold">Simulasi Live Chat Support</p>
                    <p className="text-exit-white/80 leading-relaxed">
                      Halo Wiji! Layanan Live Chat simulasi aktif. Silakan kirimkan pertanyaan Anda melalui email atau WhatsApp resmi di bawah ini untuk demonstrasi.
                    </p>
                  </div>
                )}

                <div className="p-3.5 rounded-xl bg-surface-soft border border-border flex items-center gap-3">
                  <span className="w-9 h-9 rounded-lg bg-navy/5 text-navy flex items-center justify-center">
                    <Mail className="w-4 h-4" />
                  </span>
                  <div>
                    <p className="text-xs font-bold text-navy">Email</p>
                    <p className="text-xs text-text-secondary">{data.contact.email}</p>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-surface-soft border border-border flex items-center gap-3">
                  <span className="w-9 h-9 rounded-lg bg-navy/5 text-navy flex items-center justify-center">
                    <Phone className="w-4 h-4" />
                  </span>
                  <div>
                    <p className="text-xs font-bold text-navy">WhatsApp</p>
                    <p className="text-xs text-text-secondary">
                      {data.contact.whatsapp}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
