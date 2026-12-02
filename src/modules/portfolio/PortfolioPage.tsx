"use client";

import React, { useEffect, useState, useMemo, useCallback } from "react";
import Link from "next/link";
import {
  Wallet,
  TrendingUp,
  Percent,
  ArrowLeft,
  ArrowRight,
  AlertCircle,
  RefreshCw,
} from "lucide-react";
import { StatCard } from "@/src/shared/components/StatCard";
import { PerformanceChart } from "@/src/shared/components/PerformanceChart";
import { Skeleton } from "@/src/shared/components/CardSkeleton";
import {
  portfolioService,
  type PortfolioViewData,
} from "@/src/shared/services/portfolioService";
import { formatCurrencyIDR, formatPercentID } from "@/src/modules/_general/util/format";

type PortfolioPeriod = "1m" | "3m" | "6m" | "12m";

export default function PortfolioPage() {
  const [data, setData] = useState<PortfolioViewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [period, setPeriod] = useState<PortfolioPeriod>("6m");

  const reloadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await portfolioService.getPortfolio();
      setData(res);
    } catch {
      setError("Gagal memuat data portofolio. Silakan coba kembali.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    portfolioService
      .getPortfolio()
      .then((res) => {
        if (!active) return;
        setData(res);
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setError("Gagal memuat data portofolio. Silakan coba kembali.");
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const chartSlice = useMemo(() => {
    if (!data) return { months: [], value: [] };
    if (period === "1m") {
      return {
        months: data.performance.months.slice(-2),
        value: data.performance.value.slice(-2),
      };
    }
    if (period === "3m") {
      return {
        months: data.performance.months.slice(-3),
        value: data.performance.value.slice(-3),
      };
    }
    return {
      months: data.performance.months,
      value: data.performance.value,
    };
  }, [data, period]);

  // Donut SVG geometry for P2P Lending (gold) & SCF (navy)
  const donutSegments = useMemo(() => {
    if (!data?.composition?.length) return [];
    const radius = 58;
    const circumference = 2 * Math.PI * radius;
    let offsetAcc = 0;

    return data.composition.map((item, idx) => {
      const dashLength = (item.pct / 100) * circumference;
      const seg = {
        label: item.label,
        pct: item.pct,
        strokeColor: idx === 0 ? "var(--gold)" : "var(--navy)",
        dotClass: idx === 0 ? "bg-gold" : "bg-navy",
        strokeDasharray: `${dashLength} ${circumference - dashLength}`,
        strokeDashoffset: -offsetAcc,
      };
      offsetAcc += dashLength;
      return seg;
    });
  }, [data]);

  return (
    <div className="space-y-6">
      {/* Header + Back link to Overview */}
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <Link
            href="/app/overview"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-text-secondary hover:text-navy mb-2 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Kembali ke Overview</span>
          </Link>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-navy tracking-tight">
            Portfolio
          </h1>
          <p className="text-xs sm:text-sm text-text-secondary mt-1">
            Pantau seluruh investasi Anda di EXIT.
          </p>
        </div>

        <Link
          href="/app/marketplace"
          className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-[10px] bg-gold hover:bg-gold-dark text-navy text-xs font-semibold transition-colors shrink-0 shadow-xs"
        >
          <span>Jelajahi Marketplace</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </section>

      {/* Loading State */}
      {loading && (
        <div className="space-y-6" aria-label="Memuat data Portfolio">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="p-6 rounded-2xl bg-exit-white border border-border space-y-3"
              >
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-8 w-40" />
              </div>
            ))}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 p-6 rounded-2xl bg-exit-white border border-border">
              <Skeleton className="h-56 w-full" />
            </div>
            <div className="lg:col-span-7 p-6 rounded-2xl bg-exit-white border border-border">
              <Skeleton className="h-56 w-full" />
            </div>
          </div>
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
            className="inline-flex items-center gap-2 px-4 py-2 rounded-[10px] bg-navy text-exit-white text-xs font-semibold hover:bg-navy/90 transition-colors shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Muat Ulang</span>
          </button>
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && (!data || data.stats.total <= 0) && (
        <div className="p-10 rounded-2xl bg-exit-white border border-border text-center space-y-4">
          <p className="text-sm font-semibold text-navy">
            Portofolio Anda masih kosong.
          </p>
          <Link
            href="/app/marketplace"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[10px] bg-gold hover:bg-gold-dark text-navy text-sm font-semibold transition-colors"
          >
            <span>Mulai di Marketplace</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      )}

      {/* Default State */}
      {!loading && !error && data && data.stats.total > 0 && (
        <>
          {/* 3 StatCards (WF07 + DT07 + MO07) */}
          <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <StatCard
              title="Total Portofolio"
              value={formatCurrencyIDR(data.stats.total)}
              variant="navy"
              icon={<Wallet className="w-4 h-4" />}
            />
            <StatCard
              title="Total Imbal Hasil"
              value={formatCurrencyIDR(data.stats.totalReturn)}
              subtitle="Akumulasi imbal hasil bersih"
              icon={<TrendingUp className="w-4 h-4" />}
            />
            <StatCard
              title="Rata-rata Return"
              value={`${formatPercentID(data.stats.avgReturnPct)} p.a.`}
              subtitleTone="success"
              subtitle="Berdasarkan posisi aktif"
              icon={<Percent className="w-4 h-4" />}
            />
          </section>

          {/* Komposisi Portofolio + Performa Portofolio */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Komposisi Portofolio (Donut + Legend) */}
            <div className="lg:col-span-5 bg-exit-white border border-border rounded-2xl p-6 shadow-xs flex flex-col justify-between">
              <div>
                <h2 className="text-base font-bold text-navy mb-1">
                  Komposisi Portofolio
                </h2>
                <p className="text-xs text-text-secondary mb-6">
                  Distribusi aset berdasarkan jenis instrumen investasi.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row items-center justify-center gap-6 my-auto py-2">
                {/* Donut SVG */}
                <div className="relative w-40 h-40 shrink-0">
                  <svg viewBox="0 0 160 160" className="w-full h-full -rotate-90">
                    <circle
                      cx="80"
                      cy="80"
                      r="58"
                      fill="none"
                      stroke="var(--border)"
                      strokeWidth="22"
                    />
                    {donutSegments.map((seg) => (
                      <circle
                        key={seg.label}
                        cx="80"
                        cy="80"
                        r="58"
                        fill="none"
                        stroke={seg.strokeColor}
                        strokeWidth="22"
                        strokeDasharray={seg.strokeDasharray}
                        strokeDashoffset={seg.strokeDashoffset}
                      />
                    ))}
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
                    <span className="text-[11px] font-medium text-text-secondary">
                      Total
                    </span>
                    <span className="text-sm font-extrabold text-navy">100%</span>
                  </div>
                </div>

                {/* Legend */}
                <div className="space-y-3 w-full max-w-[200px]">
                  {donutSegments.map((seg) => (
                    <div
                      key={seg.label}
                      className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-surface-soft border border-border/70"
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className={`w-3 h-3 rounded-full shrink-0 ${seg.dotClass}`}
                        />
                        <span className="text-xs font-semibold text-navy">
                          {seg.label}
                        </span>
                      </div>
                      <span className="text-xs font-bold text-navy">
                        {seg.pct}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Performa Portofolio */}
            <div className="lg:col-span-7 bg-exit-white border border-border rounded-2xl p-6 shadow-xs flex flex-col justify-between">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div>
                  <h2 className="text-base font-bold text-navy">
                    Performa Portofolio
                  </h2>
                  <p className="text-xs text-text-secondary">
                    Pertumbuhan portofolio pada periode terpilih
                  </p>
                </div>

                <div className="flex items-center gap-2.5">
                  <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-success/10 text-success text-xs font-bold">
                    +{formatPercentID(data.performance.growthPct)}
                  </span>
                  <select
                    value={period}
                    onChange={(e) => setPeriod(e.target.value as PortfolioPeriod)}
                    aria-label="Pilih periode performa portofolio"
                    className="h-9 px-3 rounded-[10px] bg-surface-soft border border-border text-xs font-semibold text-navy outline-none focus:border-gold"
                  >
                    <option value="1m">1 Bulan</option>
                    <option value="3m">3 Bulan</option>
                    <option value="6m">6 Bulan</option>
                    <option value="12m">12 Bulan</option>
                  </select>
                </div>
              </div>

              <div className="w-full">
                <PerformanceChart
                  months={chartSlice.months}
                  values={chartSlice.value}
                  unit={data.performance.unit}
                />
              </div>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
