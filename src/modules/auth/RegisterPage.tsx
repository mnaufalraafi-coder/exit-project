
"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "../../shared/services/supabase";
import {
  AlertCircle,
  CheckCircle2,
  User,
  Mail,
  Phone,
  Lock,
  Eye,
  EyeOff,
  ArrowLeft,
  ArrowRight,
  Upload,
  Camera,
  Check,
  X,
} from "lucide-react";

import AuthLayout from "./AuthLayout";
import { authService } from "@/src/shared/services/authService";

type Step = 1 | 2 | 3;
type OtpMethod = "email" | "sms";

const inputClass =
  "w-full rounded-xl border border-[#E7DDCB] bg-[#FCFAF7] px-4 py-3 text-[#0B2A4A] outline-none transition focus:border-[#C9A348] focus:ring-2 focus:ring-[#C9A348]/20 disabled:opacity-60";

const labelClass =
  "mb-2 block text-sm font-semibold text-[#0B2A4A]";

const occupations = [
  "Pelajar/Mahasiswa",
  "Karyawan Swasta",
  "Pegawai Negeri",
  "Wiraswasta",
  "Profesional",
  "Ibu Rumah Tangga",
  "Lainnya",
];

export default function RegisterPage() {
  const router = useRouter();

  // STEP
  const [step, setStep] = useState<Step>(1);

  // STEP 1 - DATA AKUN
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");

  // STEP 2 - OTP
  const [otpMethod, setOtpMethod] = useState<OtpMethod>("email");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);
  const [otpCountdown, setOtpCountdown] = useState(0);

  // STEP 2 - PASSWORD
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // STEP 3 - KYC
  const [ktp, setKtp] = useState("");
  const [ktpPhoto, setKtpPhoto] = useState<File | null>(null);
  const [selfie, setSelfie] = useState<File | null>(null);

  // PREVIEW FOTO
  const [ktpPreview, setKtpPreview] = useState<string | null>(null);
  const [selfiePreview, setSelfiePreview] = useState<string | null>(null);

  const [birthPlace, setBirthPlace] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [occupation, setOccupation] = useState("");
  const [agreeTerms, setAgreeTerms] = useState(false);

  // UI
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // OTP COUNTDOWN
  useEffect(() => {
    if (otpCountdown <= 0) return;

    const timer = window.setTimeout(() => {
      setOtpCountdown((previous) => previous - 1);
    }, 1000);

    return () => window.clearTimeout(timer);
  }, [otpCountdown]);

  // CLEANUP PREVIEW
  useEffect(() => {
    return () => {
      if (ktpPreview) {
        URL.revokeObjectURL(ktpPreview);
      }

      if (selfiePreview) {
        URL.revokeObjectURL(selfiePreview);
      }
    };
  }, [ktpPreview, selfiePreview]);

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remaining = seconds % 60;

    return `${minutes}:${String(remaining).padStart(2, "0")}`;
  };

  // VALIDASI STEP 1
  const validateStep1 = () => {
    if (fullName.trim().length < 3) {
      return "Nama lengkap wajib diisi minimal 3 karakter.";
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
      return "Format email tidak valid.";
    }

    const phoneDigits = phone.replace(/\D/g, "");

    if (
      !phone.startsWith("+62") ||
      phoneDigits.length < 10 ||
      phoneDigits.length > 15
    ) {
      return "Nomor telepon harus menggunakan awalan +62 dan nomor yang valid.";
    }

    return "";
  };

  // VALIDASI PASSWORD
  const passwordValid =
    password.length >= 8 &&
    /[A-Za-z]/.test(password) &&
    /\d/.test(password);

  // KIRIM OTP
  const handleSendOtp = () => {
    setErrorMessage("");

    const validation = validateStep1();

    if (validation) {
      setErrorMessage(validation);
      setStep(1);
      return;
    }

    if (otpCountdown > 0) return;

    // MODE DEMO
    setOtpSent(true);
    setOtpVerified(false);
    setOtp("");
    setOtpCountdown(60);

    setSuccessMessage(
      `Kode OTP demo telah disiapkan untuk ${otpMethod === "email" ? email : phone
      }.`
    );
  };

  // VERIFIKASI OTP
  const handleVerifyOtp = () => {
    setErrorMessage("");
    setSuccessMessage("");

    if (!otpSent) {
      setErrorMessage("Silakan kirim kode OTP terlebih dahulu.");
      return;
    }

    if (!/^\d{6}$/.test(otp)) {
      setErrorMessage("Kode OTP harus terdiri dari 6 digit angka.");
      return;
    }

    // MODE DEMO
    setOtpVerified(true);
    setSuccessMessage("Kode OTP berhasil diverifikasi.");
  };

  // VALIDASI STEP 2
  const validateStep2 = () => {
    if (!otpVerified) {
      return "Silakan verifikasi OTP terlebih dahulu.";
    }

    if (!passwordValid) {
      return "Password minimal 8 karakter dan harus mengandung huruf serta angka.";
    }

    if (password !== confirmPassword) {
      return "Konfirmasi password tidak sama.";
    }

    return "";
  };

  // VALIDASI FILE
  const validateFile = (file: File | null) => {
    if (!file) return false;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    return (
      allowedTypes.includes(file.type) &&
      file.size <= 5 * 1024 * 1024
    );
  };

  // UPLOAD FOTO KTP
  const handleKtpChange = (file: File | null) => {
    if (!file) return;

    if (!validateFile(file)) {
      setErrorMessage(
        "Foto KTP harus JPG, PNG, atau WebP dengan ukuran maksimal 5 MB."
      );
      return;
    }

    setErrorMessage("");
    setSuccessMessage("");

    setKtpPhoto(file);
    setKtpPreview(URL.createObjectURL(file));
  };

  // UPLOAD FOTO SELFIE
  const handleSelfieChange = (file: File | null) => {
    if (!file) return;

    if (!validateFile(file)) {
      setErrorMessage(
        "Foto selfie harus JPG, PNG, atau WebP dengan ukuran maksimal 5 MB."
      );
      return;
    }

    setErrorMessage("");
    setSuccessMessage("");

    setSelfie(file);
    setSelfiePreview(URL.createObjectURL(file));
  };

  // HAPUS FOTO KTP
  const removeKtpPhoto = () => {
    setKtpPhoto(null);
    setKtpPreview(null);
    setErrorMessage("");
  };

  // HAPUS FOTO SELFIE
  const removeSelfiePhoto = () => {
    setSelfie(null);
    setSelfiePreview(null);
    setErrorMessage("");
  };

  // VALIDASI STEP 3
  const validateStep3 = () => {
    if (!/^\d{16}$/.test(ktp)) {
      return "NIK harus terdiri dari tepat 16 digit angka.";
    }

    if (!validateFile(ktpPhoto)) {
      return "Foto KTP wajib diunggah dalam format JPG, PNG, atau WebP maksimal 5 MB.";
    }

    if (!validateFile(selfie)) {
      return "Foto selfie wajib diunggah dalam format JPG, PNG, atau WebP maksimal 5 MB.";
    }

    if (!birthPlace.trim()) {
      return "Tempat lahir wajib diisi.";
    }

    if (
      !birthDate ||
      new Date(birthDate) >= new Date(new Date().toDateString())
    ) {
      return "Tanggal lahir tidak valid.";
    }

    if (!occupation) {
      return "Silakan pilih pekerjaan.";
    }

    if (!agreeTerms) {
      return "Anda harus menyetujui Syarat dan Ketentuan serta Kebijakan Privasi EXIT.";
    }

    return "";
  };

  // LANJUT STEP 1
  const handleStep1 = () => {
    setErrorMessage("");
    setSuccessMessage("");

    const validation = validateStep1();

    if (validation) {
      setErrorMessage(validation);
      return;
    }

    setStep(2);
  };

  // LANJUT STEP 2
  const handleStep2 = () => {
    setErrorMessage("");
    setSuccessMessage("");

    const validation = validateStep2();

    if (validation) {
      setErrorMessage(validation);
      return;
    }

    setStep(3);
  };

  // SELESAIKAN REGISTRASI
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setErrorMessage("");
    setSuccessMessage("");

    const validation = validateStep3();

    if (validation) {
      setErrorMessage(validation);
      return;
    }

    setIsLoading(true);

    try {
      // 1. Daftarkan akun (email & password) ke Supabase Auth
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: email.trim(),
        password: password,
        options: {
          data: {
            full_name: fullName.trim(),
            phone: phone.trim(),
            nik: ktp,
            birth_place: birthPlace.trim(),
            birth_date: birthDate,
            occupation: occupation,
          },
        },
      });

      if (authError) {
        setErrorMessage("Gagal mendaftar: " + authError.message);
        return;
      }

      // 2. Simpan detail data KYC ke tabel 'profiles' di Supabase (jika tabel sudah dibuat)
      if (authData.user) {
        const { error: profileError } = await supabase.from("profiles").insert([
          {
            id: authData.user.id,
            full_name: fullName.trim(),
            email: email.trim(),
            phone: phone.trim(),
            nik: ktp,
            birth_place: birthPlace.trim(),
            birth_date: birthDate,
            occupation: occupation,
          },
        ]);

        if (profileError) {
          console.warn("Info simpan ke tabel profiles:", profileError.message);
        }
      }

      alert(
        "Registrasi berhasil! Silakan login menggunakan akun Anda."
      );

      router.push("/login");
    } catch (error) {
      console.error("Register error:", error);

      setErrorMessage(
        "Terjadi kesalahan sistem saat mendaftar. Silakan coba kembali."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const renderFileName = (file: File | null) => {
    if (!file) return "Belum ada file dipilih";
    return file.name;
  };

  return (
    <AuthLayout
      title="Buat Akun EXIT"
      subtitle={`Tahap ${step} dari 3 — ${step === 1
        ? "Data Akun"
        : step === 2
          ? "Verifikasi OTP"
          : "Identitas & KYC"
        }`}
    >
      <form
        onSubmit={handleSubmit}
        className="space-y-6"
        noValidate
      >
        {/* PROGRESS INDICATOR */}
        <div className="flex items-start justify-between gap-2">
          {[
            { id: 1, name: "Data Akun" },
            { id: 2, name: "Verifikasi OTP" },
            { id: 3, name: "Identitas & KYC" },
          ].map((item) => {
            const completed = step > item.id;
            const active = step === item.id;

            return (
              <div
                key={item.id}
                className="flex flex-1 flex-col items-center text-center"
              >
                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-full border-2 font-bold ${completed
                    ? "border-green-600 bg-green-600 text-white"
                    : active
                      ? "border-[#C9A348] bg-[#C9A348] text-[#0B2A4A]"
                      : "border-[#E7DDCB] bg-[#FCFAF7] text-gray-500"
                    }`}
                >
                  {completed ? <Check size={20} /> : item.id}
                </div>

                <span
                  className={`mt-2 text-xs font-semibold sm:text-sm ${active || completed
                    ? "text-[#0B2A4A]"
                    : "text-gray-500"
                    }`}
                >
                  {item.name}
                </span>
              </div>
            );
          })}
        </div>

        {/* ALERT ERROR */}
        {errorMessage && (
          <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600">
            <AlertCircle size={18} className="mt-0.5 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* ALERT SUCCESS */}
        {successMessage && (
          <div className="flex items-start gap-2 rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-700">
            <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
            <span>{successMessage}</span>
          </div>
        )}

        {/* STEP 1 - DATA AKUN */}
        {step === 1 && (
          <div className="space-y-5">
            <div>
              <label className={labelClass}>Nama Lengkap *</label>

              <div className="relative">
                <User
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
                  size={19}
                />

                <input
                  className={`${inputClass} pl-11`}
                  placeholder="Masukkan nama lengkap sesuai KTP"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                />
              </div>
            </div>

            <div>
              <label className={labelClass}>Email *</label>

              <div className="relative">
                <Mail
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
                  size={19}
                />

                <input
                  type="email"
                  className={`${inputClass} pl-11`}
                  placeholder="nama@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div>
              <label className={labelClass}>Nomor Telepon *</label>

              <div className="relative">
                <Phone
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
                  size={19}
                />

                <input
                  type="tel"
                  className={`${inputClass} pl-11`}
                  placeholder="+62 812-3456-7890"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                />
              </div>

              <p className="mt-2 text-xs text-gray-500">
                Contoh: +62 812-3456-7890
              </p>
            </div>

            <button
              type="button"
              onClick={handleStep1}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#C9A348] px-5 py-4 font-bold text-[#0B2A4A] transition hover:bg-[#B68E36]"
            >
              Lanjutkan <ArrowRight size={19} />
            </button>

            <p className="text-center text-sm text-gray-500">
              Sudah punya akun?{" "}
              <Link
                href="/login"
                className="font-bold text-[#0B2A4A] hover:text-[#C9A348]"
              >
                Masuk
              </Link>
            </p>
          </div>
        )}

        {/* STEP 2 - VERIFIKASI OTP */}
        {step === 2 && (
          <div className="space-y-5">
            <div>
              <label className={labelClass}>
                Pilih Metode Pengiriman OTP
              </label>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => {
                    setOtpMethod("email");
                    setOtpSent(false);
                    setOtpVerified(false);
                    setOtp("");
                    setSuccessMessage("");
                  }}
                  className={`rounded-xl border p-4 text-left transition ${otpMethod === "email"
                    ? "border-[#C9A348] bg-[#F4E9D2]"
                    : "border-[#E7DDCB] bg-white"
                    }`}
                >
                  <Mail className="mb-2" size={20} />
                  <span className="block font-bold">Email</span>
                  <span className="break-all text-xs text-gray-500">
                    {email}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setOtpMethod("sms");
                    setOtpSent(false);
                    setOtpVerified(false);
                    setOtp("");
                    setSuccessMessage("");
                  }}
                  className={`rounded-xl border p-4 text-left transition ${otpMethod === "sms"
                    ? "border-[#C9A348] bg-[#F4E9D2]"
                    : "border-[#E7DDCB] bg-white"
                    }`}
                >
                  <Phone className="mb-2" size={20} />
                  <span className="block font-bold">No. HP / SMS</span>
                  <span className="text-xs text-gray-500">
                    {phone}
                  </span>
                </button>
              </div>
            </div>

            <div className="rounded-xl border border-[#E7DDCB] bg-[#F8F1E3] p-4 text-sm text-[#0B2A4A]">
              <strong>Mode Demo:</strong> Masukkan 6 digit angka
              apa saja untuk menguji verifikasi OTP.
            </div>

            <div>
              <label className={labelClass}>
                Masukkan 6 Digit Kode Verifikasi *
              </label>

              <input
                inputMode="numeric"
                maxLength={6}
                className={`${inputClass} text-center text-xl tracking-[0.5em]`}
                placeholder="000000"
                value={otp}
                disabled={!otpSent || otpVerified}
                onChange={(e) =>
                  setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
                }
              />

              <div className="mt-3 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleSendOtp}
                  disabled={otpCountdown > 0}
                  className="rounded-xl bg-[#0B2A4A] px-5 py-3 text-sm font-bold text-white disabled:opacity-50"
                >
                  {otpCountdown > 0
                    ? `Kirim Ulang (${otpCountdown}s)`
                    : otpSent
                      ? "Kirim Ulang OTP"
                      : "Kirim OTP"}
                </button>

                <button
                  type="button"
                  onClick={handleVerifyOtp}
                  disabled={!otpSent || otpVerified || otp.length !== 6}
                  className="rounded-xl bg-[#C9A348] px-5 py-3 text-sm font-bold text-[#0B2A4A] disabled:opacity-50"
                >
                  {otpVerified ? "Terverifikasi" : "Verifikasi OTP"}
                </button>
              </div>

              {otpSent && (
                <p className="mt-3 text-xs text-gray-500">
                  {otpVerified
                    ? "OTP berhasil diverifikasi."
                    : "OTP berlaku selama 5 menit. Pengiriman ulang mengikuti countdown."}
                </p>
              )}
            </div>

            <div className="border-t border-[#E7DDCB] pt-5">
              <h3 className="mb-4 font-bold text-[#0B2A4A]">
                Buat Password Baru
              </h3>

              <label className={labelClass}>Password Baru *</label>

              <div className="relative mb-4">
                <Lock
                  size={19}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
                />

                <input
                  type={showPassword ? "text" : "password"}
                  className={`${inputClass} pl-11 pr-12`}
                  placeholder="Minimal 8 karakter"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500"
                  aria-label="Tampilkan password"
                >
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>

              <p className="mb-4 text-xs text-gray-500">
                Minimal 8 karakter, kombinasi huruf dan angka.
              </p>

              <label className={labelClass}>
                Konfirmasi Password *
              </label>

              <div className="relative">
                <Lock
                  size={19}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
                />

                <input
                  type={showConfirmPassword ? "text" : "password"}
                  className={`${inputClass} pl-11 pr-12`}
                  placeholder="Ulangi password baru"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowConfirmPassword(!showConfirmPassword)
                  }
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500"
                  aria-label="Tampilkan konfirmasi password"
                >
                  {showConfirmPassword ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}
                </button>
              </div>

              {confirmPassword && (
                <p
                  className={`mt-2 text-xs ${password === confirmPassword
                    ? "text-green-600"
                    : "text-red-600"
                    }`}
                >
                  {password === confirmPassword
                    ? "Password cocok."
                    : "Konfirmasi password belum cocok."}
                </p>
              )}
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => {
                  setErrorMessage("");
                  setSuccessMessage("");
                  setStep(1);
                }}
                className="flex items-center justify-center gap-2 rounded-xl border border-[#E7DDCB] px-5 py-4 font-semibold text-[#0B2A4A]"
              >
                <ArrowLeft size={18} /> Kembali
              </button>

              <button
                type="button"
                onClick={handleStep2}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#C9A348] px-5 py-4 font-bold text-[#0B2A4A]"
              >
                Lanjutkan <ArrowRight size={19} />
              </button>
            </div>
          </div>
        )}

        {/* STEP 3 - IDENTITAS & KYC */}
        {step === 3 && (
          <div className="space-y-5">
            {/* NIK */}
            <div>
              <div className="mb-2 flex items-center justify-between">
                <label className={labelClass + " mb-0"}>
                  NIK (16 Digit Angka) *
                </label>

                <span className="text-xs text-gray-500">
                  {ktp.length}/16 digit
                </span>
              </div>

              <input
                inputMode="numeric"
                maxLength={16}
                className={inputClass}
                placeholder="Masukkan 16 digit NIK sesuai KTP"
                value={ktp}
                onChange={(e) =>
                  setKtp(e.target.value.replace(/\D/g, "").slice(0, 16))
                }
              />
            </div>

            {/* FOTO KTP */}
            <div>
              <label className={labelClass}>
                Foto KTP (Maks. 5 MB) *
              </label>

              <div className="rounded-xl border-2 border-dashed border-[#E7DDCB] bg-[#FCFAF7] p-5 text-center">
                {ktpPreview ? (
                  <div className="space-y-4">
                    <div className="overflow-hidden rounded-lg bg-white p-2">
                      <img
                        src={ktpPreview}
                        alt="Preview Foto KTP"
                        className="mx-auto max-h-64 w-full rounded-lg object-contain"
                      />
                    </div>

                    <div className="flex items-center justify-center gap-2 text-sm text-green-600">
                      <CheckCircle2 size={17} />
                      Foto KTP berhasil dipilih
                    </div>

                    <p className="break-all text-xs text-gray-500">
                      {renderFileName(ktpPhoto)}
                    </p>

                    <div className="flex flex-wrap justify-center gap-3">
                      <label className="cursor-pointer rounded-xl bg-[#C9A348] px-4 py-3 text-sm font-bold text-[#0B2A4A]">
                        Ganti Foto

                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          className="hidden"
                          onChange={(e) => {
                            handleKtpChange(e.target.files?.[0] || null);
                            e.target.value = "";
                          }}
                        />
                      </label>

                      <button
                        type="button"
                        onClick={removeKtpPhoto}
                        className="rounded-xl border border-red-300 px-4 py-3 text-sm font-semibold text-red-600 hover:bg-red-50"
                      >
                        <span className="inline-flex items-center gap-2">
                          <X size={16} /> Hapus Foto
                        </span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <label className="flex cursor-pointer flex-col items-center justify-center p-5">
                    <Upload
                      size={30}
                      className="mb-3 text-[#C9A348]"
                    />

                    <span className="font-bold text-[#0B2A4A]">
                      Unggah Foto KTP
                    </span>

                    <span className="mt-2 text-xs text-gray-500">
                      JPG, PNG, WebP maksimal 5 MB
                    </span>

                    <span className="mt-3 rounded-lg bg-[#F4E9D2] px-4 py-2 text-sm font-semibold text-[#0B2A4A]">
                      Pilih Foto
                    </span>

                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={(e) => {
                        handleKtpChange(e.target.files?.[0] || null);
                        e.target.value = "";
                      }}
                    />
                  </label>
                )}
              </div>
            </div>

            {/* SELFIE */}
            <div>
              <label className={labelClass}>
                Verifikasi Wajah / Selfie *
              </label>

              <div className="rounded-xl border border-dashed border-[#E7DDCB] bg-[#FCFAF7] p-5 text-center">
                {selfiePreview ? (
                  <div className="space-y-4">
                    <div className="overflow-hidden rounded-lg bg-white p-2">
                      <img
                        src={selfiePreview}
                        alt="Preview Foto Selfie"
                        className="mx-auto max-h-64 w-full rounded-lg object-contain"
                      />
                    </div>

                    <div className="flex items-center justify-center gap-2 text-sm text-green-600">
                      <CheckCircle2 size={17} />
                      Foto selfie berhasil dipilih
                    </div>

                    <p className="break-all text-xs text-gray-500">
                      {renderFileName(selfie)}
                    </p>

                    <div className="flex flex-wrap justify-center gap-3">
                      <label className="cursor-pointer rounded-xl bg-[#C9A348] px-4 py-3 text-sm font-bold text-[#0B2A4A]">
                        Ganti Foto

                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          capture="user"
                          className="hidden"
                          onChange={(e) => {
                            handleSelfieChange(e.target.files?.[0] || null);
                            e.target.value = "";
                          }}
                        />
                      </label>

                      <button
                        type="button"
                        onClick={removeSelfiePhoto}
                        className="rounded-xl border border-red-300 px-4 py-3 text-sm font-semibold text-red-600 hover:bg-red-50"
                      >
                        <span className="inline-flex items-center gap-2">
                          <X size={16} /> Hapus Foto
                        </span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <Camera
                      size={32}
                      className="mx-auto mb-3 text-[#C9A348]"
                    />

                    <p className="font-bold text-[#0B2A4A]">
                      Ambil Foto Wajah
                    </p>

                    <p className="mb-4 mt-2 text-xs text-gray-500">
                      Pastikan pencahayaan cukup dan hadap lurus ke kamera depan.
                    </p>

                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#C9A348] px-4 py-3 text-sm font-bold text-[#0B2A4A] hover:bg-[#B68E36]">
                      <Camera size={17} />
                      Buka Kamera / Unggah Selfie

                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        capture="user"
                        className="hidden"
                        onChange={(e) => {
                          handleSelfieChange(e.target.files?.[0] || null);
                          e.target.value = "";
                        }}
                      />
                    </label>
                  </>
                )}
              </div>
            </div>

            {/* TEMPAT DAN TANGGAL LAHIR */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className={labelClass}>
                  Tempat Lahir *
                </label>

                <input
                  className={inputClass}
                  placeholder="Contoh: Jakarta"
                  value={birthPlace}
                  onChange={(e) => setBirthPlace(e.target.value)}
                />
              </div>

              <div>
                <label className={labelClass}>
                  Tanggal Lahir *
                </label>

                <input
                  type="date"
                  max={new Date().toISOString().split("T")[0]}
                  className={inputClass}
                  value={birthDate}
                  onChange={(e) => setBirthDate(e.target.value)}
                />
              </div>
            </div>

            {/* PEKERJAAN */}
            <div>
              <label className={labelClass}>
                Pekerjaan *
              </label>

              <select
                className={inputClass}
                value={occupation}
                onChange={(e) => setOccupation(e.target.value)}
              >
                <option value="">Pilih pekerjaan</option>

                {occupations.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            {/* PERSETUJUAN */}
            <div className="rounded-xl border border-[#E7DDCB] bg-[#FCFAF7] p-4">
              <label className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-[#0B2A4A]">
                <input
                  type="checkbox"
                  checked={agreeTerms}
                  onChange={(e) => setAgreeTerms(e.target.checked)}
                  className="mt-1 h-4 w-4 accent-[#C9A348]"
                />

                <span>
                  Saya menyetujui{" "}
                  <Link
                    href="/terms"
                    target="_blank"
                    className="font-bold underline"
                  >
                    Syarat dan Ketentuan
                  </Link>{" "}
                  serta{" "}
                  <Link
                    href="/privacy"
                    target="_blank"
                    className="font-bold underline"
                  >
                    Kebijakan Privasi
                  </Link>{" "}
                  EXIT.
                </span>
              </label>
            </div>

            {/* BUTTON */}
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => {
                  setErrorMessage("");
                  setSuccessMessage("");
                  setStep(2);
                }}
                disabled={isLoading}
                className="flex items-center justify-center gap-2 rounded-xl border border-[#E7DDCB] px-5 py-4 font-semibold text-[#0B2A4A]"
              >
                <ArrowLeft size={18} /> Kembali
              </button>

              <button
                type="submit"
                disabled={isLoading}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#C9A348] px-4 py-4 font-bold text-[#0B2A4A] transition hover:bg-[#B68E36] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isLoading
                  ? "Memproses..."
                  : "Selesaikan Pendaftaran"}

                {!isLoading && <ArrowRight size={19} />}
              </button>
            </div>
          </div>
        )}
      </form>
    </AuthLayout>
  );
}
