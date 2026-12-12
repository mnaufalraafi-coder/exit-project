
"use client";

import { useState } from "react";
import {
    X,
    ArrowLeftRight,
    Handshake,
    Wallet,
    CheckCircle2,
} from "lucide-react";

import {
    requestsService,
    type RequestItem,
} from "@/src/shared/services/requestsService";

import {
    negotiationsService,
} from "@/src/shared/services/negotiationsService";

import {
    activityService,
} from "@/src/shared/services/activityService";

import {
    formatCurrencyIDR,
} from "@/src/modules/_general/util/format";

interface TakeoverDetailModalProps {
    item: RequestItem;
    onClose: () => void;
    onUpdated: (item: RequestItem) => void;
}

export default function TakeoverDetailModal({
    item,
    onClose,
    onUpdated,
}: TakeoverDetailModalProps) {
    const [current, setCurrent] = useState<RequestItem>(item);

    const [offerInput, setOfferInput] = useState(
        String(item.buyerOfferPrice ?? "")
    );

    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");

    const sellerPrice = current.sellerPrice;

    const negotiationStatus =
        current.negotiationStatus ?? "belum";

    const paymentStatus =
        current.paymentStatus ?? "belum_bayar";

    const saveItem = async (
        updated: RequestItem
    ) => {
        setSaving(true);
        setMessage("");

        try {
            const saved =
                await requestsService.updateRequest(updated);

            setCurrent(saved);
            onUpdated(saved);

            return true;
        } catch (error) {
            console.error(error);

            setMessage(
                "Gagal menyimpan perubahan. Silakan coba lagi."
            );

            return false;
        } finally {
            setSaving(false);
        }
    };

    // Mengirim penawaran lanjutan dan membuat negosiasi.
    const submitBuyerOffer = async () => {
        const price = Number(
            offerInput.replace(/\D/g, "")
        );

        if (!price || price <= 0) {
            setMessage(
                "Masukkan penawaran harga yang valid."
            );
            return;
        }

        if (
            paymentStatus === "simulasi_berhasil"
        ) {
            setMessage(
                "Permintaan ini sudah menyelesaikan pembayaran."
            );
            return;
        }

        setSaving(true);
        setMessage("");

        try {
            // Buat negosiasi yang terhubung dengan ID permintaan.
            const negotiation =
                negotiationsService.createFromRequest({
                    requestId: current.id,
                    title: current.title,
                    amount: price,
                    tenorMonths: current.tenorMonths,
                    instrument: current.instrument,
                });

            // Perbarui data permintaan.
            const updated: RequestItem = {
                ...current,
                status: "Dalam Negosiasi",
                buyerOfferPrice: price,
                agreedPrice: undefined,
                sellerCounterPrice: undefined,
                negotiationStatus: "menunggu_penjual",
                paymentStatus: "belum_bayar",
            };

            const saved =
                await requestsService.updateRequest(updated);

            setCurrent(saved);
            onUpdated(saved);

            // Arahkan pengguna ke halaman negosiasi.
            window.location.href =
                `/app/negotiations?negotiationId=${encodeURIComponent(
                    negotiation.id
                )}`;
        } catch (error) {
            console.error(
                "Gagal mengirim penawaran:",
                error
            );

            setMessage(
                "Penawaran gagal diproses. Silakan coba lagi."
            );
        } finally {
            setSaving(false);
        }
    };

    // Pembayaran simulasi sekaligus pencatatan Activity History.
    const simulatePayment = async () => {
        if (
            !current.agreedPrice ||
            negotiationStatus !== "diterima"
        ) {
            setMessage(
                "Pembayaran hanya tersedia setelah harga disepakati."
            );
            return;
        }

        const confirmed = window.confirm(
            `Simulasikan pembayaran escrow sebesar ${formatCurrencyIDR(
                current.agreedPrice
            )}? Ini bukan pembayaran sungguhan.`
        );

        if (!confirmed) return;

        setSaving(true);
        setMessage("");

        try {
            // Activity memakai ID tetap agar tidak tercatat ganda.
            await activityService.addActivity({
                id: `payment-${current.id}`,
                title: `Pembayaran Simulasi - ${current.title}`,
                at: new Date().toISOString(),
                amount: current.agreedPrice,
                status: "Selesai",
                instrument: current.instrument,
                requestType: current.requestType,
                note:
                    "Pembayaran escrow simulasi berhasil. Tidak ada uang sungguhan yang dipindahkan.",
                partner:
                    current.sellerName ?? current.partner,
                sourceOfferId: current.sourceOfferId,
            });

            const updated: RequestItem = {
                ...current,
                paymentStatus: "simulasi_berhasil",
            };

            const saved =
                await requestsService.updateRequest(updated);

            setCurrent(saved);
            onUpdated(saved);

            setMessage(
                "Simulasi pembayaran berhasil dan transaksi sudah dicatat di Activity History. Tidak ada uang yang dipindahkan."
            );
        } catch (error) {
            console.error(
                "Gagal memproses pembayaran:",
                error
            );

            setMessage(
                "Pembayaran atau pencatatan Activity History gagal. Silakan periksa kembali."
            );
        } finally {
            setSaving(false);
        }
    };

    const isAgreed =
        negotiationStatus === "diterima" &&
        Boolean(current.agreedPrice);

    return (
        <div
            className="fixed inset-0 z-[60] flex items-center justify-center bg-navy/60 backdrop-blur-sm p-3 sm:p-5"
            onClick={onClose}
            role="dialog"
            aria-modal="true"
            aria-labelledby="takeover-detail-title"
        >
            <div
                className="w-full max-w-3xl max-h-[92vh] overflow-y-auto rounded-2xl bg-exit-white border border-border shadow-2xl"
                onClick={(event) =>
                    event.stopPropagation()
                }
            >
                {/* HEADER */}
                <div className="sticky top-0 z-10 flex items-center justify-between bg-navy text-white p-5">
                    <div>
                        <p className="text-xs text-white/60">
                            DETAIL PERMINTAAN TAKE-OVER
                        </p>

                        <h2
                            id="takeover-detail-title"
                            className="text-lg font-bold"
                        >
                            {current.title}
                        </h2>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        className="p-2 rounded-lg hover:bg-white/10"
                        aria-label="Tutup detail"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <div className="p-5 space-y-5">
                    {/* INFORMASI PERMINTAAN */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="rounded-xl bg-surface-soft p-4">
                            <p className="text-xs text-text-secondary">
                                Instrumen
                            </p>

                            <p className="font-bold text-navy mt-1">
                                {current.instrument ?? "-"}
                            </p>
                        </div>

                        <div className="rounded-xl bg-surface-soft p-4">
                            <p className="text-xs text-text-secondary">
                                Tenor
                            </p>

                            <p className="font-bold text-navy mt-1">
                                {current.tenorMonths} bulan
                            </p>
                        </div>

                        <div className="rounded-xl bg-surface-soft p-4">
                            <p className="text-xs text-text-secondary">
                                Penjual
                            </p>

                            <p className="font-bold text-navy mt-1">
                                {current.sellerName ??
                                    current.partner ??
                                    "Penjual belum ditentukan"}
                            </p>
                        </div>
                    </div>

                    {/* RINGKASAN HARGA */}
                    <section className="rounded-2xl border border-border overflow-hidden">
                        <div className="bg-ivory px-4 py-3 flex items-center gap-2">
                            <ArrowLeftRight className="w-4 h-4 text-navy" />

                            <h3 className="font-bold text-navy">
                                Ringkasan Harga
                            </h3>
                        </div>

                        <div className="p-4 space-y-3">
                            <div className="flex justify-between gap-3 text-sm">
                                <span className="text-text-secondary">
                                    Harga diminta penjual
                                </span>

                                <strong className="text-navy">
                                    {sellerPrice
                                        ? formatCurrencyIDR(sellerPrice)
                                        : "Belum ditentukan"}
                                </strong>
                            </div>

                            <div className="flex justify-between gap-3 text-sm">
                                <span className="text-text-secondary">
                                    Harga penawaran pembeli
                                </span>

                                <strong className="text-navy">
                                    {current.buyerOfferPrice
                                        ? formatCurrencyIDR(
                                            current.buyerOfferPrice
                                        )
                                        : "Belum ada"}
                                </strong>
                            </div>

                            <div className="flex justify-between gap-3 text-sm">
                                <span className="text-text-secondary">
                                    Harga tandingan penjual
                                </span>

                                <strong className="text-navy">
                                    {current.sellerCounterPrice
                                        ? formatCurrencyIDR(
                                            current.sellerCounterPrice
                                        )
                                        : "Belum ada"}
                                </strong>
                            </div>

                            <div className="border-t border-border pt-3 flex justify-between gap-3">
                                <span className="font-bold text-navy">
                                    Harga disepakati
                                </span>

                                <strong className="text-gold text-lg">
                                    {current.agreedPrice
                                        ? formatCurrencyIDR(
                                            current.agreedPrice
                                        )
                                        : "Belum disepakati"}
                                </strong>
                            </div>
                        </div>
                    </section>

                    {/* FORM PENAWARAN PEMBELI */}
                    <section className="rounded-2xl border border-border p-4 space-y-3">
                        <div className="flex items-center gap-2">
                            <Handshake className="w-5 h-5 text-gold" />

                            <h3 className="font-bold text-navy">
                                Ajukan Penawaran
                            </h3>
                        </div>

                        <p className="text-xs text-text-secondary">
                            Masukkan nominal penawaran harga yang ingin
                            kamu ajukan kepada penjual.
                        </p>

                        <label className="block text-xs font-semibold text-navy">
                            Penawaran Harga Pembeli (Rp)
                        </label>

                        <input
                            type="number"
                            min="1"
                            value={offerInput}
                            onChange={(event) =>
                                setOfferInput(event.target.value)
                            }
                            placeholder="Contoh: 55000000"
                            className="w-full h-11 px-3 rounded-xl border border-border bg-white text-sm text-navy outline-none focus:border-gold"
                        />

                        <button
                            type="button"
                            disabled={
                                saving ||
                                paymentStatus === "simulasi_berhasil"
                            }
                            onClick={submitBuyerOffer}
                            className="w-full rounded-xl bg-navy text-white py-3 text-sm font-semibold hover:bg-navy/90 disabled:opacity-50 transition"
                        >
                            {saving
                                ? "Mengirim Penawaran..."
                                : "Kirim Penawaran ke Penjual"}
                        </button>

                        {negotiationStatus === "menunggu_penjual" && (
                            <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-sm text-amber-800">
                                Penawaran telah disimpan dan sedang
                                menunggu keputusan penjual.
                            </div>
                        )}

                        {negotiationStatus === "diterima" && (
                            <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 flex gap-2 text-sm text-emerald-800">
                                <CheckCircle2 className="w-5 h-5 shrink-0" />
                                Penawaran telah disetujui.
                            </div>
                        )}
                    </section>

                    {/* PROSES ESCROW */}
                    <section className="rounded-2xl border border-border p-4 space-y-3">
                        <div className="flex items-center gap-2">
                            <Wallet className="w-5 h-5 text-gold" />

                            <h3 className="font-bold text-navy">
                                Proses Escrow
                            </h3>
                        </div>

                        {paymentStatus === "simulasi_berhasil" ? (
                            <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4">
                                <p className="font-bold text-emerald-800 flex items-center gap-2">
                                    <CheckCircle2 className="w-5 h-5" />
                                    Pembayaran Disimulasikan
                                </p>

                                <p className="text-xs text-emerald-700 mt-1">
                                    Simulasi berhasil. Tidak ada uang
                                    sungguhan yang dipindahkan.
                                </p>
                            </div>
                        ) : (
                            <>
                                <p className="text-sm text-text-secondary">
                                    {isAgreed
                                        ? "Harga telah disepakati. Kamu dapat menjalankan simulasi pembayaran escrow."
                                        : "Pembayaran belum tersedia. Selesaikan persetujuan harga terlebih dahulu."}
                                </p>

                                <button
                                    type="button"
                                    disabled={!isAgreed || saving}
                                    onClick={simulatePayment}
                                    className="w-full rounded-xl bg-gold text-navy py-3 text-sm font-bold disabled:opacity-40 disabled:cursor-not-allowed"
                                >
                                    Bayar ke Escrow (Simulasi)

                                    {current.agreedPrice
                                        ? ` — ${formatCurrencyIDR(
                                            current.agreedPrice
                                        )}`
                                        : ""}
                                </button>
                            </>
                        )}
                    </section>

                    {/* NOTIFIKASI */}
                    {message && (
                        <p className="rounded-lg bg-surface-soft p-3 text-xs text-text-secondary">
                            {message}
                        </p>
                    )}

                    <p className="text-[11px] text-text-secondary">
                        Mode prototipe: semua perubahan disimpan di browser
                        ini saja. Fitur ini belum terhubung dengan penjual
                        sungguhan, rekening escrow, atau payment gateway.
                    </p>
                </div>
            </div>
        </div>
    );
}
