
"use client";

import { useState } from "react";
import {
    X,
    ArrowLeftRight,
    Handshake,
    Wallet,
    CheckCircle2,
    AlertCircle,
} from "lucide-react";
import {
    requestsService,
    type RequestItem,
} from "@/src/shared/services/requestsService";
import { activityService } from "@/src/shared/services/activityService";
import { formatCurrencyIDR } from "@/src/modules/_general/util/format";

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
    const [counterInput, setCounterInput] = useState(
        String(item.sellerCounterPrice ?? item.sellerPrice ?? item.amount)
    );
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");

    const sellerPrice = current.sellerPrice ?? current.amount;
    const negotiationStatus = current.negotiationStatus ?? "belum";
    const paymentStatus = current.paymentStatus ?? "belum_bayar";

    const saveItem = async (updated: RequestItem) => {
        setSaving(true);
        setMessage("");

        try {
            const saved = await requestsService.updateRequest(updated);
            setCurrent(saved);
            onUpdated(saved);
            return true;
        } catch {
            setMessage("Gagal menyimpan perubahan. Silakan coba lagi.");
            return false;
        } finally {
            setSaving(false);
        }
    };

    const submitBuyerOffer = async () => {
        const price = Number(offerInput.replace(/\D/g, ""));

        if (!price || price <= 0) {
            setMessage("Masukkan penawaran harga yang valid.");
            return;
        }

        const updated: RequestItem = {
            ...current,
            buyerOfferPrice: price,
            agreedPrice: undefined,
            sellerCounterPrice: undefined,
            negotiationStatus: "menunggu_penjual",
            paymentStatus: "belum_bayar",
        };

        const ok = await saveItem(updated);
        if (ok) {
            setMessage("Penawaran berhasil disimpan. Menunggu keputusan penjual.");
        }
    };

    const sellerAccept = async () => {
        if (!current.buyerOfferPrice) {
            setMessage("Belum ada penawaran dari pembeli.");
            return;
        }

        const updated: RequestItem = {
            ...current,
            agreedPrice: current.buyerOfferPrice,
            negotiationStatus: "diterima",
            paymentStatus: "belum_bayar",
        };

        await saveItem(updated);
    };

    const sellerReject = async () => {
        const updated: RequestItem = {
            ...current,
            agreedPrice: undefined,
            negotiationStatus: "ditolak",
            paymentStatus: "belum_bayar",
        };

        await saveItem(updated);
    };

    const sellerCounter = async () => {
        const price = Number(counterInput.replace(/\D/g, ""));

        if (!price || price <= 0) {
            setMessage("Masukkan harga tandingan yang valid.");
            return;
        }

        const updated: RequestItem = {
            ...current,
            sellerCounterPrice: price,
            agreedPrice: undefined,
            negotiationStatus: "counter",
            paymentStatus: "belum_bayar",
        };

        await saveItem(updated);
    };

    const buyerAcceptCounter = async () => {
        if (!current.sellerCounterPrice) return;

        const updated: RequestItem = {
            ...current,
            agreedPrice: current.sellerCounterPrice,
            negotiationStatus: "diterima",
            paymentStatus: "belum_bayar",
        };

        await saveItem(updated);
    };

    // Pembayaran simulasi sekaligus mencatat transaksi ke Activity History.
    const simulatePayment = async () => {
        if (!current.agreedPrice || negotiationStatus !== "diterima") {
            setMessage("Pembayaran hanya tersedia setelah harga disepakati.");
            return;
        }

        if (paymentStatus === "simulasi_berhasil") {
            setMessage("Pembayaran simulasi sudah tercatat.");
            return;
        }

        const confirmed = window.confirm(
            `Simulasikan pembayaran escrow sebesar ${formatCurrencyIDR(current.agreedPrice)}? Ini bukan pembayaran sungguhan.`
        );

        if (!confirmed) return;

        const updated: RequestItem = {
            ...current,
            paymentStatus: "simulasi_berhasil",
        };

        const ok = await saveItem(updated);

        if (!ok) return;

        try {
            await activityService.addActivity({
                id: `payment-${current.id}`,
                title: `Pembayaran Simulasi - ${current.title}`,
                at: new Date().toISOString(),
                amount: current.agreedPrice,
                status: "Selesai",
                instrument: current.instrument,
                requestType: current.requestType,
                note: "Pembayaran escrow simulasi berhasil. Tidak ada uang sungguhan yang dipindahkan.",
                partner: current.sellerName ?? current.partner,
                sourceOfferId: current.sourceOfferId,
            });

            setMessage(
                "Simulasi pembayaran berhasil dan transaksi sudah dicatat di Activity History. Tidak ada uang yang dipindahkan."
            );
        } catch {
            setMessage(
                "Status pembayaran sudah tersimpan, tetapi pencatatan Activity History gagal. Silakan periksa kembali."
            );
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
                onClick={(event) => event.stopPropagation()}
            >
                <div className="sticky top-0 z-10 flex items-center justify-between bg-navy text-white p-5">
                    <div>
                        <p className="text-xs text-white/60">
                            DETAIL PERMINTAAN TAKE-OVER
                        </p>
                        <h2 id="takeover-detail-title" className="text-lg font-bold">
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
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="rounded-xl bg-surface-soft p-4">
                            <p className="text-xs text-text-secondary">Instrumen</p>
                            <p className="font-bold text-navy mt-1">
                                {current.instrument ?? "-"}
                            </p>
                        </div>
                        <div className="rounded-xl bg-surface-soft p-4">
                            <p className="text-xs text-text-secondary">Tenor</p>
                            <p className="font-bold text-navy mt-1">
                                {current.tenorMonths} bulan
                            </p>
                        </div>
                        <div className="rounded-xl bg-surface-soft p-4">
                            <p className="text-xs text-text-secondary">Penjual</p>
                            <p className="font-bold text-navy mt-1">
                                {current.sellerName ?? current.partner ?? "Penjual belum ditentukan"}
                            </p>
                        </div>
                    </div>

                    <section className="rounded-2xl border border-border overflow-hidden">
                        <div className="bg-ivory px-4 py-3 flex items-center gap-2">
                            <ArrowLeftRight className="w-4 h-4 text-navy" />
                            <h3 className="font-bold text-navy">Ringkasan Harga</h3>
                        </div>
                        <div className="p-4 space-y-3">
                            <div className="flex justify-between gap-3 text-sm">
                                <span className="text-text-secondary">Harga diminta penjual</span>
                                <strong className="text-navy">
                                    {formatCurrencyIDR(sellerPrice)}
                                </strong>
                            </div>
                            <div className="flex justify-between gap-3 text-sm">
                                <span className="text-text-secondary">Harga penawaran pembeli</span>
                                <strong className="text-navy">
                                    {current.buyerOfferPrice
                                        ? formatCurrencyIDR(current.buyerOfferPrice)
                                        : "Belum ada"}
                                </strong>
                            </div>
                            <div className="flex justify-between gap-3 text-sm">
                                <span className="text-text-secondary">Harga tandingan penjual</span>
                                <strong className="text-navy">
                                    {current.sellerCounterPrice
                                        ? formatCurrencyIDR(current.sellerCounterPrice)
                                        : "Belum ada"}
                                </strong>
                            </div>
                            <div className="border-t border-border pt-3 flex justify-between gap-3">
                                <span className="font-bold text-navy">Harga disepakati</span>
                                <strong className="text-gold text-lg">
                                    {current.agreedPrice
                                        ? formatCurrencyIDR(current.agreedPrice)
                                        : "Belum disepakati"}
                                </strong>
                            </div>
                        </div>
                    </section>

                    <section className="rounded-2xl border border-border p-4 space-y-3">
                        <div className="flex items-center gap-2">
                            <Handshake className="w-5 h-5 text-gold" />
                            <h3 className="font-bold text-navy">Simulasi Negosiasi</h3>
                        </div>

                        <p className="text-xs text-text-secondary">
                            Ajukan harga sebagai pembeli. Panel respons penjual di bawah
                            hanya untuk menguji alur pada prototipe ini.
                        </p>

                        <label className="block text-xs font-semibold text-navy">
                            Penawaran harga pembeli (Rp)
                        </label>
                        <input
                            type="number"
                            min="1"
                            value={offerInput}
                            onChange={(event) => setOfferInput(event.target.value)}
                            placeholder="Contoh: 55000000"
                            className="w-full h-11 px-3 rounded-xl border border-border bg-white text-sm text-navy outline-none focus:border-gold"
                        />
                        <button
                            type="button"
                            disabled={saving || paymentStatus === "simulasi_berhasil"}
                            onClick={submitBuyerOffer}
                            className="w-full rounded-xl bg-navy text-white py-3 text-sm font-semibold disabled:opacity-50"
                        >
                            Kirim Penawaran Pembeli
                        </button>

                        <div className="border-t border-dashed border-border pt-4 space-y-3">
                            <div>
                                <p className="text-sm font-bold text-navy">
                                    Respons penjual (simulasi)
                                </p>
                                <p className="text-xs text-text-secondary mt-1">
                                    Penjual yang menentukan apakah penawaran diterima, ditolak,
                                    atau diberi harga tandingan.
                                </p>
                            </div>

                            {current.buyerOfferPrice ? (
                                <div className="rounded-xl bg-surface-soft p-3 text-sm">
                                    Penawaran pembeli:{" "}
                                    <strong>
                                        {formatCurrencyIDR(current.buyerOfferPrice)}
                                    </strong>
                                </div>
                            ) : (
                                <p className="text-xs text-text-secondary">
                                    Belum ada penawaran pembeli.
                                </p>
                            )}

                            <label className="block text-xs font-semibold text-navy">
                                Harga tandingan penjual (Rp)
                            </label>
                            <input
                                type="number"
                                min="1"
                                value={counterInput}
                                onChange={(event) => setCounterInput(event.target.value)}
                                className="w-full h-11 px-3 rounded-xl border border-border bg-white text-sm text-navy outline-none focus:border-gold"
                            />

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                                <button
                                    type="button"
                                    disabled={saving || !current.buyerOfferPrice || paymentStatus === "simulasi_berhasil"}
                                    onClick={sellerAccept}
                                    className="rounded-xl bg-emerald-700 text-white py-2.5 text-xs font-semibold disabled:opacity-40"
                                >
                                    Terima Penawaran
                                </button>
                                <button
                                    type="button"
                                    disabled={saving || !current.buyerOfferPrice || paymentStatus === "simulasi_berhasil"}
                                    onClick={sellerCounter}
                                    className="rounded-xl border border-gold text-navy py-2.5 text-xs font-semibold disabled:opacity-40"
                                >
                                    Ajukan Harga Tandingan
                                </button>
                                <button
                                    type="button"
                                    disabled={saving || !current.buyerOfferPrice || paymentStatus === "simulasi_berhasil"}
                                    onClick={sellerReject}
                                    className="rounded-xl border border-danger/40 text-danger py-2.5 text-xs font-semibold disabled:opacity-40"
                                >
                                    Tolak Penawaran
                                </button>
                            </div>

                            {negotiationStatus === "counter" && current.sellerCounterPrice && (
                                <div className="rounded-xl border border-gold/50 bg-ivory p-3 space-y-2">
                                    <p className="text-sm text-navy">
                                        Penjual mengajukan harga{" "}
                                        <strong>
                                            {formatCurrencyIDR(current.sellerCounterPrice)}
                                        </strong>.
                                    </p>
                                    <button
                                        type="button"
                                        disabled={saving || paymentStatus === "simulasi_berhasil"}
                                        onClick={buyerAcceptCounter}
                                        className="w-full rounded-xl bg-navy text-white py-2.5 text-xs font-semibold disabled:opacity-50"
                                    >
                                        Pembeli Setuju dengan Harga Tandingan
                                    </button>
                                </div>
                            )}

                            {negotiationStatus === "diterima" && (
                                <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 flex gap-2 text-sm text-emerald-800">
                                    <CheckCircle2 className="w-5 h-5 shrink-0" />
                                    Harga sudah disepakati dalam simulasi ini.
                                </div>
                            )}

                            {negotiationStatus === "ditolak" && (
                                <div className="rounded-xl bg-red-50 border border-red-200 p-3 flex gap-2 text-sm text-red-700">
                                    <AlertCircle className="w-5 h-5 shrink-0" />
                                    Penjual menolak penawaran. Pembeli dapat mengajukan harga baru.
                                </div>
                            )}

                            {negotiationStatus === "menunggu_penjual" && (
                                <p className="text-xs text-amber-700">
                                    Menunggu keputusan penjual.
                                </p>
                            )}
                        </div>
                    </section>

                    <section className="rounded-2xl border border-border p-4 space-y-3">
                        <div className="flex items-center gap-2">
                            <Wallet className="w-5 h-5 text-gold" />
                            <h3 className="font-bold text-navy">Proses Escrow</h3>
                        </div>

                        {paymentStatus === "simulasi_berhasil" ? (
                            <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4">
                                <p className="font-bold text-emerald-800 flex items-center gap-2">
                                    <CheckCircle2 className="w-5 h-5" />
                                    Pembayaran Disimulasikan
                                </p>
                                <p className="text-xs text-emerald-700 mt-1">
                                    Simulasi berhasil. Tidak ada uang sungguhan yang dipindahkan.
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
                                        ? ` — ${formatCurrencyIDR(current.agreedPrice)}`
                                        : ""}
                                </button>
                            </>
                        )}
                    </section>

                    {message && (
                        <p className="rounded-lg bg-surface-soft p-3 text-xs text-text-secondary">
                            {message}
                        </p>
                    )}

                    <p className="text-[11px] text-text-secondary">
                        Mode prototipe: semua perubahan disimpan di browser ini saja.
                        Fitur ini belum terhubung dengan penjual sungguhan, rekening escrow,
                        atau payment gateway.
                    </p>
                </div>
            </div>
        </div>
    );
}
