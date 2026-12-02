"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  User,
  Shield,
  Gauge,
  Bell,
  Sliders,
  FileText,
  LogOut,
  Edit3,
  ArrowLeft,
  AlertCircle,
  RefreshCw,
  CheckCircle2,
} from "lucide-react";
import Button from "@/src/shared/components/Button";
import Input from "@/src/shared/components/Input";
import { Skeleton } from "@/src/shared/components/CardSkeleton";
import { StatusBadge } from "@/src/shared/components/StatusBadge";
import { authService } from "@/src/shared/services/authService";
import { profileService, type ProfileData } from "@/src/shared/services/profileService";

type ProfileMenuKey =
  | "profil"
  | "keamanan"
  | "risiko"
  | "notifikasi"
  | "preferensi"
  | "dokumen";

const SETTINGS_MENU: {
  key: ProfileMenuKey;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { key: "profil", label: "Profil Saya", icon: User },
  { key: "keamanan", label: "Keamanan Akun", icon: Shield },
  { key: "risiko", label: "Profil Risiko", icon: Gauge },
  { key: "notifikasi", label: "Notifikasi", icon: Bell },
  { key: "preferensi", label: "Preferensi", icon: Sliders },
  { key: "dokumen", label: "Dokumen Saya", icon: FileText },
];

export default function ProfilePage() {
  const router = useRouter();
  const [data, setData] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [activeMenu, setActiveMenu] = useState<ProfileMenuKey>("profil");
  const [editing, setEditing] = useState(false);
  const [editPhone, setEditPhone] = useState("");
  const [editAddress, setEditAddress] = useState("");
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);

  const reloadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await profileService.getProfile();
      setData(res);
      setEditPhone(res.profile.phone);
      setEditAddress(res.profile.address);
    } catch {
      setError("Gagal memuat data profil. Silakan coba kembali.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    profileService
      .getProfile()
      .then((res) => {
        if (!active) return;
        setData(res);
        setEditPhone(res.profile.phone);
        setEditAddress(res.profile.address);
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setError("Gagal memuat data profil. Silakan coba kembali.");
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!data) return;
    setData({
      ...data,
      profile: {
        ...data.profile,
        phone: editPhone.trim() || data.profile.phone,
        address: editAddress.trim() || data.profile.address,
      },
    });
    setEditing(false);
    setSaveFeedback("Perubahan profil simulasi berhasil disimpan.");
  };

  const handleConfirmLogout = () => {
    authService.logout();
    router.push("/login");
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
          Profile &amp; Settings
        </h1>
        <p className="text-xs sm:text-sm text-text-secondary mt-1">
          Kelola informasi akun, preferensi, dan keamanan Anda di EXIT.
        </p>
      </section>

      {/* Loading */}
      {loading && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4">
            <Skeleton className="h-80 rounded-2xl" />
          </div>
          <div className="lg:col-span-8 space-y-5">
            <Skeleton className="h-52 rounded-2xl" />
            <Skeleton className="h-44 rounded-2xl" />
          </div>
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
      {!loading && !error && !data && (
        <div className="p-10 rounded-2xl bg-exit-white border border-border text-center">
          <p className="text-sm font-semibold text-navy">
            Data profil tidak ditemukan.
          </p>
        </div>
      )}

      {/* Default Content */}
      {!loading && !error && data && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Identity Card + Menu */}
          <aside className="lg:col-span-4 space-y-4">
            <div className="bg-exit-white border border-border rounded-2xl p-5 shadow-xs flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-navy text-gold font-extrabold text-lg flex items-center justify-center shrink-0">
                WS
              </div>
              <div className="min-w-0 space-y-1">
                <h2 className="text-sm font-bold text-navy truncate">
                  {data.profile.fullName}
                </h2>
                <p className="text-xs text-text-secondary">Investor</p>
                <StatusBadge status="Terverifikasi" />
              </div>
            </div>

            <nav
              aria-label="Menu Profil dan Pengaturan"
              className="bg-exit-white border border-border rounded-2xl p-3 shadow-xs space-y-1"
            >
              {SETTINGS_MENU.map((item) => {
                const Icon = item.icon;
                const active = activeMenu === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => {
                      setActiveMenu(item.key);
                      setSaveFeedback(null);
                    }}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-[10px] text-xs font-semibold transition-colors text-left ${
                      active
                        ? "bg-gold text-navy"
                        : "text-text-secondary hover:bg-ivory hover:text-navy"
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}

              <div className="pt-2 mt-2 border-t border-border">
                <button
                  type="button"
                  onClick={() => setLogoutConfirmOpen(true)}
                  className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-[10px] text-xs font-semibold text-danger hover:bg-danger/10 transition-colors text-left"
                >
                  <LogOut className="w-4 h-4 shrink-0" />
                  <span>Logout</span>
                </button>
              </div>
            </nav>
          </aside>

          {/* Right Column */}
          <div className="lg:col-span-8 space-y-6">
            {/* Profil Saya Card */}
            <div className="bg-exit-white border border-border rounded-2xl p-6 shadow-xs space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-border">
                <div>
                  <h2 className="text-base font-bold text-navy">Profil Saya</h2>
                  <p className="text-xs text-text-secondary">
                    Kelola dan perbarui informasi data pribadi Anda.
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setEditing((prev) => !prev);
                    setSaveFeedback(null);
                  }}
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>{editing ? "Batal Edit" : "Edit Profil"}</span>
                </Button>
              </div>

              {saveFeedback && (
                <div className="p-3 rounded-xl bg-success/10 border border-success/20 text-success text-xs font-semibold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{saveFeedback}</span>
                </div>
              )}

              {editing ? (
                <form onSubmit={handleSaveProfile} className="space-y-4">
                  <Input
                    label="Nomor Handphone"
                    type="text"
                    value={editPhone}
                    onChange={(e) => setEditPhone(e.target.value)}
                    required
                  />
                  <Input
                    label="Alamat Domisili"
                    type="text"
                    value={editAddress}
                    onChange={(e) => setEditAddress(e.target.value)}
                    required
                  />
                  <div className="flex justify-end gap-3">
                    <Button type="submit" variant="primary" size="sm">
                      Simpan Perubahan
                    </Button>
                  </div>
                </form>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div className="p-3.5 rounded-xl bg-surface-soft border border-border/70">
                    <p className="text-text-secondary">Nama Lengkap</p>
                    <p className="text-sm font-bold text-navy mt-1">
                      {data.profile.fullName}
                    </p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-surface-soft border border-border/70">
                    <p className="text-text-secondary">Nomor Handphone</p>
                    <p className="text-sm font-bold text-navy mt-1">
                      {data.profile.phone}
                    </p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-surface-soft border border-border/70">
                    <p className="text-text-secondary">Email</p>
                    <div className="flex flex-wrap items-center gap-2 mt-1">
                      <p className="text-sm font-bold text-navy">
                        {data.profile.email}
                      </p>
                      {data.profile.emailVerified && (
                        <StatusBadge status="Terverifikasi" />
                      )}
                    </div>
                  </div>
                  <div className="p-3.5 rounded-xl bg-surface-soft border border-border/70">
                    <p className="text-text-secondary">Alamat Domisili</p>
                    <p className="text-sm font-bold text-navy mt-1">
                      {data.profile.address}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Bottom 2 Cards: Verifikasi Akun + Profil Risiko Investor */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Verifikasi Akun */}
              <div className="bg-exit-white border border-border rounded-2xl p-6 shadow-xs space-y-4">
                <h2 className="text-base font-bold text-navy">
                  Verifikasi Akun
                </h2>
                <div className="space-y-3">
                  {data.verification.map((item) => (
                    <div
                      key={item.label}
                      className="flex items-center justify-between gap-2 py-2 border-b border-border/60 last:border-0"
                    >
                      <span className="text-xs font-semibold text-navy">
                        {item.label}
                      </span>
                      <StatusBadge status={item.status} />
                    </div>
                  ))}
                </div>
              </div>

              {/* Profil Risiko Investor */}
              <div className="bg-exit-white border border-border rounded-2xl p-6 shadow-xs space-y-4">
                <div>
                  <h2 className="text-base font-bold text-navy">
                    Profil Risiko Investor
                  </h2>
                  <p className="text-xs text-text-secondary mt-0.5">
                    Tingkat toleransi risiko investasi Anda
                  </p>
                </div>

                {/* Semi-circle Gauge SVG */}
                <div className="flex flex-col items-center justify-center py-2">
                  <svg viewBox="0 0 180 100" className="w-44 h-24">
                    <path
                      d="M 20 85 A 70 70 0 0 1 160 85"
                      fill="none"
                      stroke="var(--border)"
                      strokeWidth="14"
                      strokeLinecap="round"
                    />
                    <path
                      d="M 20 85 A 70 70 0 0 1 115 20"
                      fill="none"
                      stroke="var(--gold)"
                      strokeWidth="14"
                      strokeLinecap="round"
                    />
                    <circle cx="115" cy="20" r="6" fill="var(--navy)" />
                  </svg>
                  <p className="text-sm font-extrabold text-navy -mt-1">
                    {data.riskProfile}
                  </p>
                  <p className="text-[11px] text-text-secondary text-center mt-1 leading-relaxed">
                    Cocok untuk instrumen P2P Lending dan SCF berimbang dengan pengelolaan risiko terukur.
                  </p>
                </div>
              </div>
            </div>

            {activeMenu !== "profil" && (
              <div className="p-4 rounded-2xl bg-ivory border border-border text-xs text-text-secondary">
                Bagian pengaturan{" "}
                <strong className="text-navy">
                  {SETTINGS_MENU.find((m) => m.key === activeMenu)?.label}
                </strong>{" "}
                menampilkan ringkasan simulasi akun investor EXIT.
              </div>
            )}
          </div>
        </section>
      )}

      {/* Logout Confirmation Modal */}
      {logoutConfirmOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy/60 backdrop-blur-xs"
          onClick={() => setLogoutConfirmOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="logout-confirm-title"
        >
          <div
            className="w-full max-w-sm rounded-2xl bg-exit-white border border-border shadow-2xl p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 id="logout-confirm-title" className="text-base font-bold text-navy">
              Konfirmasi Keluar
            </h2>
            <p className="text-xs sm:text-sm text-text-secondary leading-relaxed">
              Keluar dari akun? Anda perlu masuk lagi untuk melanjutkan.
            </p>
            <div className="flex items-center justify-end gap-3 pt-1">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setLogoutConfirmOpen(false)}
              >
                Batal
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={handleConfirmLogout}
              >
                Keluar
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
