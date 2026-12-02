
"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";

import AuthLayout from "./AuthLayout";
import Input from "@/src/shared/components/Input";
import Button from "@/src/shared/components/Button";
import { authService } from "@/src/shared/services/authService";

const DEMO_OTP = "123456";

export default function RegisterPage() {
  const router = useRouter();

  // STEP
  const [step, setStep] = useState<1 | 2>(1);

  // STEP 1: DATA DIRI
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");

  // STEP 2: VERIFIKASI DAN KEAMANAN
  const [otp, setOtp] = useState("");
  const [ktp, setKtp] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [agreeTerms, setAgreeTerms] = useState(false);

  // OTP STATES
  const [otpSent, setOtpSent] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);
  const [otpRemaining, setOtpRemaining] = useState(300);
  const [resendCountdown, setResendCountdown] = useState(0);
  const [otpAttempts, setOtpAttempts] = useState(0);
  const [otpMessage, setOtpMessage] = useState("");

  // UI STATES
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // VALIDATION
  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  const phoneNormalized = phone.replace(/[\s-]/g, "");
  const phoneValid = /^\+62\d{9,13}$/.test(phoneNormalized);

  const fullNameValid = fullName.trim().length >= 3;
  const ktpValid = /^\d{16}$/.test(ktp);

  const passwordValid =
    /^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(password);

  const confirmPasswordValid =
    password.length > 0 && confirmPassword === password;

  const stepOneValid =
    fullNameValid && emailValid && phoneValid;

  const stepTwoValid =
    otpVerified &&
    ktpValid &&
    passwordValid &&
    confirmPasswordValid &&
    agreeTerms;

  // OTP COUNTDOWN
  useEffect(() => {
    if (!otpSent) return;

    const timer = window.setInterval(() => {
      setOtpRemaining((prev) => Math.max(0, prev - 1));
      setResendCountdown((prev) => Math.max(0, prev - 1));
    }, 1000);

    return () => window.clearInterval(timer);
  }, [otpSent]);

  // OTP EXPIRED
  useEffect(() => {
    if (otpSent && otpRemaining === 0) {
      setOtpSent(false);
      setOtpVerified(false);
      setOtp("");
      setOtpMessage("OTP kedaluwarsa. Silakan kirim ulang kode.");
    }
  }, [otpSent, otpRemaining]);

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remaining = seconds % 60;

    return `${minutes}:${String(remaining).padStart(2, "0")}`;
  };

  // STEP 1: LANJUTKAN
  const handleNext = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!fullNameValid) {
      setErrorMessage("Nama lengkap wajib diisi minimal 3 karakter.");
      return;
    }

    if (!emailValid) {
      setErrorMessage("Masukkan alamat email dengan format yang valid.");
      return;
    }

    if (!phoneValid) {
      setErrorMessage(
        "Masukkan nomor telepon aktif dengan awalan +62."
      );
      return;
    }

    setStep(2);
    setErrorMessage(null);
  };

  // KEMBALI KE STEP 1
  const handleBack = () => {
    setStep(1);
    setErrorMessage(null);
    setSuccessMessage(null);
  };

  // SEND OTP
  const handleSendOtp = () => {
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!phoneValid) {
      setErrorMessage("Nomor telepon tidak valid.");
      return;
    }

    if (resendCountdown > 0 || otpVerified) return;

    setOtp("");
    setOtpSent(true);
    setOtpVerified(false);
    setOtpRemaining(300);
    setResendCountdown(60);
    setOtpAttempts(0);

    // SIMULASI OTP UNTUK PENGUJIAN LOKAL
    setOtpMessage(
      "Mode demo: gunakan kode 123456 untuk pengujian."
    );
  };

  // VERIFY OTP
  const handleVerifyOtp = () => {
    setErrorMessage(null);

    if (!otpSent) {
      setErrorMessage("Silakan kirim OTP terlebih dahulu.");
      return;
    }

    if (otpRemaining <= 0) {
      setOtpSent(false);
      setOtpMessage("OTP kedaluwarsa. Silakan kirim ulang.");
      return;
    }

    if (!/^\d{6}$/.test(otp)) {
      setErrorMessage("OTP harus terdiri dari 6 digit angka.");
      return;
    }

    if (otpAttempts >= 3) {
      setErrorMessage("Batas percobaan verifikasi telah tercapai.");
      return;
    }

    if (otp === DEMO_OTP) {
      setOtpVerified(true);
      setOtpMessage("Nomor telepon berhasil diverifikasi.");
    } else {
      const attempts = otpAttempts + 1;
      setOtpAttempts(attempts);

      setErrorMessage(
        `OTP salah. Sisa percobaan: ${3 - attempts} kali.`
      );

      if (attempts >= 3) {
        setOtpSent(false);
        setOtpMessage(
          "Maksimal percobaan tercapai. Silakan kirim OTP baru setelah cooldown."
        );
      }
    }
  };

  // SUBMIT REGISTRATION
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setErrorMessage(null);
    setSuccessMessage(null);

    if (!stepTwoValid) {
      setErrorMessage(
        "Pastikan OTP sudah terverifikasi dan seluruh data sudah lengkap."
      );
      return;
    }

    setIsLoading(true);

    try {
      const registrationData = {
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phoneNormalized,
        otp,
        otpVerified,
        ktp,
        password,
        agreeTerms,
      };

      const res = await authService.register(
        registrationData as Parameters<typeof authService.register>[0]
      );

      if (res.success) {
        router.push("/login");
      } else {
        setErrorMessage(
          res.error || "Registrasi gagal. Periksa kembali data Anda."
        );
      }
    } catch {
      setErrorMessage(
        "Terjadi kesalahan sistem saat melakukan registrasi."
      );
    } finally {
      setIsLoading(false);
    }
  };

  // ALERT COMPONENT
  const Alerts = () => (
    <>
      {errorMessage && (
        <div className="flex items-start gap-2.5 p-3.5 rounded-[10px] bg-danger/10 border border-danger/20 text-danger text-xs leading-relaxed">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{errorMessage}</span>
        </div>
      )}

      {successMessage && (
        <div className="flex items-start gap-2.5 p-3.5 rounded-[10px] bg-success/10 border border-success/20 text-success text-xs">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}
    </>
  );

  return (
    <AuthLayout
      title={step === 1 ? "Buat Akun EXIT" : "Verifikasi Akun EXIT"}
      subtitle={
        step === 1
          ? "Mulai perjalanan investasi Anda di EXIT."
          : "Lengkapi verifikasi dan keamanan akun Anda."
      }
    >
      {/* STEP INDICATOR */}
      <div className="mb-6">
        <div className="flex items-center justify-between text-xs mb-2">
          <span className={step === 1 ? "font-bold text-navy" : "text-text-secondary"}>
            1. Data Diri
          </span>
          <span className={step === 2 ? "font-bold text-navy" : "text-text-secondary"}>
            2. Verifikasi & Keamanan
          </span>
        </div>

        <div className="flex gap-2">
          <div className={`h-1.5 flex-1 rounded-full ${step >= 1 ? "bg-gold" : "bg-border"}`} />
          <div className={`h-1.5 flex-1 rounded-full ${step >= 2 ? "bg-gold" : "bg-border"}`} />
        </div>
      </div>

      {step === 1 ? (
        // =================================
        // PAGE 1: DATA DIRI
        // =================================

        <form onSubmit={handleNext} className="space-y-4">
          <Alerts />

          <Input
            label="Nama Lengkap"
            name="fullName"
            placeholder="Masukkan nama lengkap"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            disabled={isLoading}
            required
          />

          {fullName.length > 0 && !fullNameValid && (
            <p className="text-xs text-danger">
              Nama minimal 3 karakter.
            </p>
          )}

          <Input
            label="Email"
            type="email"
            name="email"
            placeholder="Masukkan email aktif"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={isLoading}
            required
          />

          {email.length > 0 && !emailValid && (
            <p className="text-xs text-danger">
              Format email tidak valid.
            </p>
          )}

          <Input
            label="Nomor Telepon"
            type="tel"
            name="phone"
            placeholder="+62 812-3456-7890"
            helperText="Contoh: +62 812-3456-7890"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            disabled={isLoading}
            required
          />

          {phone.length > 0 && !phoneValid && (
            <p className="text-xs text-danger">
              Nomor telepon harus menggunakan awalan +62 dan nomor yang valid.
            </p>
          )}

          <div className="pt-3">
            <Button
              type="submit"
              variant="primary"
              size="lg"
              disabled={!stepOneValid}
              className="w-full"
            >
              Lanjutkan
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>

          <div className="pt-4 text-center border-t border-border mt-6">
            <p className="text-xs text-text-secondary">
              Sudah punya akun?{" "}
              <Link
                href="/login"
                className="font-bold text-navy hover:text-gold ml-1"
              >
                Masuk
              </Link>
            </p>
          </div>
        </form>
      ) : (
        // =================================
        // PAGE 2: VERIFIKASI & KEAMANAN
        // =================================

        <form onSubmit={handleSubmit} className="space-y-4">
          <Alerts />

          {/* INFORMASI NOMOR TELEPON */}

          <div className="p-3 rounded-lg bg-surface-secondary border border-border">
            <p className="text-xs text-text-secondary">
              Verifikasi nomor telepon
            </p>
            <p className="text-sm font-semibold text-navy">
              {phone}
            </p>
          </div>

          {/* OTP */}

          <div className="space-y-2">
            <Input
              label="Kode OTP"
              name="otp"
              placeholder="Masukkan 6 digit kode OTP"
              value={otp}
              onChange={(e) =>
                setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
              }
              disabled={isLoading || !otpSent || otpVerified}
              required
            />

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleSendOtp}
                disabled={
                  isLoading ||
                  resendCountdown > 0 ||
                  otpVerified
                }
                className="px-4 py-2 rounded-lg bg-navy text-white text-xs font-semibold disabled:opacity-40"
              >
                {otpSent && resendCountdown > 0
                  ? `Kirim Ulang (${resendCountdown}s)`
                  : "Kirim OTP"}
              </button>

              <button
                type="button"
                onClick={handleVerifyOtp}
                disabled={
                  isLoading ||
                  !otpSent ||
                  otp.length !== 6 ||
                  otpVerified
                }
                className="px-4 py-2 rounded-lg bg-gold text-navy text-xs font-semibold disabled:opacity-40"
              >
                Verifikasi OTP
              </button>
            </div>

            {otpSent && (
              <p className="text-xs text-text-secondary">
                OTP berlaku selama {formatTime(otpRemaining)}.
              </p>
            )}

            {otpMessage && (
              <p className={`text-xs ${otpVerified ? "text-success" : "text-text-secondary"}`}>
                {otpMessage}
              </p>
            )}

            {otpVerified && (
              <div className="flex items-center gap-1.5 text-success text-xs">
                <ShieldCheck className="w-4 h-4" />
                Nomor telepon berhasil diverifikasi.
              </div>
            )}
          </div>

          {/* KTP / NIK */}

          <Input
            label="Nomor KTP (NIK)"
            name="ktp"
            type="text"
            placeholder="Masukkan 16 digit NIK"
            helperText="Masukkan nomor NIK sesuai KTP."
            value={ktp}
            onChange={(e) =>
              setKtp(e.target.value.replace(/\D/g, "").slice(0, 16))
            }
            disabled={isLoading}
            required
          />

          {ktp.length > 0 && !ktpValid && (
            <p className="text-xs text-danger">
              NIK harus tepat 16 digit angka.
            </p>
          )}

          {/* PASSWORD BARU */}

          <Input
            label="Password Baru"
            name="password"
            type="password"
            placeholder="Buat password baru"
            helperText="Minimal 8 karakter, kombinasi huruf dan angka."
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            showPasswordToggle
            disabled={isLoading}
            required
          />

          {password.length > 0 && !passwordValid && (
            <p className="text-xs text-danger">
              Password minimal 8 karakter dan harus mengandung huruf serta angka.
            </p>
          )}

          {/* KONFIRMASI PASSWORD */}

          <Input
            label="Konfirmasi Password"
            name="confirmPassword"
            type="password"
            placeholder="Masukkan ulang password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            showPasswordToggle
            disabled={isLoading}
            required
          />

          {confirmPassword.length > 0 && !confirmPasswordValid && (
            <p className="text-xs text-danger">
              Konfirmasi password tidak sama.
            </p>
          )}

          {/* TERMS AND CONDITIONS */}

          <div className="pt-1">
            <label className="flex items-start gap-2.5 cursor-pointer text-xs text-text-secondary select-none leading-relaxed">
              <input
                type="checkbox"
                checked={agreeTerms}
                onChange={(e) => setAgreeTerms(e.target.checked)}
                className="w-4 h-4 rounded border-border accent-gold mt-0.5 shrink-0"
                disabled={isLoading}
                required
              />

              <span>
                Saya setuju dengan{" "}
                <Link href="/terms" className="font-semibold text-navy underline">
                  Syarat & Ketentuan
                </Link>{" "}
                dan{" "}
                <Link href="/privacy" className="font-semibold text-navy underline">
                  Kebijakan Privasi
                </Link>{" "}
                EXIT.
              </span>
            </label>
          </div>

          {/* REGISTER BUTTON */}

          <div className="pt-2">
            <Button
              type="submit"
              variant="primary"
              size="lg"
              isLoading={isLoading}
              disabled={!stepTwoValid || isLoading}
              className="w-full"
            >
              Daftar
            </Button>
          </div>

          {/* BACK BUTTON */}

          <button
            type="button"
            onClick={handleBack}
            disabled={isLoading}
            className="w-full flex items-center justify-center gap-2 text-xs font-semibold text-text-secondary hover:text-navy py-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Kembali ke Data Diri
          </button>

        </form>
      )}
    </AuthLayout>
  );
}
