
"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Plus,
  MessageSquare,
  Clock3,
  Handshake,
  Hourglass,
  Send,
  X,
  Check,
  XCircle,
  RefreshCw,
  BriefcaseBusiness,
  Wallet,
  FileText,
} from "lucide-react";

import {
  negotiationsService,
  type NegotiationItem,
  type OfferHistoryEntry,
  type NegotiationMessage,
} from "@/src/shared/services/negotiationsService";

import {
  requestsService,
  type RequestItem,
} from "@/src/shared/services/requestsService";

import { StatusBadge } from "@/src/shared/components/StatusBadge";

import {
  formatCurrencyIDR,
  formatDateTimeID,
} from "@/src/modules/_general/util/format";

type FilterTab = "all" | "active" | "history";

type TimelineEntry =
  | { kind: "message"; data: NegotiationMessage }
  | { kind: "offer"; data: OfferHistoryEntry };

export default function NegotiationsPage() {
  const [items, setItems] = useState<NegotiationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [activeTab, setActiveTab] = useState<FilterTab>("active");
  const [instrumentFilter, setInstrumentFilter] = useState("ALL");

  const [selectedId, setSelectedId] = useState<string | null>(null);

  const [offers, setOffers] = useState<OfferHistoryEntry[]>([]);
  const [messages, setMessages] = useState<NegotiationMessage[]>([]);

  const [messageText, setMessageText] = useState("");
  const [counterPrice, setCounterPrice] = useState("");
  const [newTitle, setNewTitle] = useState("");
  const [newAmount, setNewAmount] = useState("");
  const [newTenor, setNewTenor] = useState("12");
  const [newInstrument, setNewInstrument] = useState<
    "P2P Lending" | "SCF"
  >("P2P Lending");

  const [createOpen, setCreateOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [notice, setNotice] = useState("");

  const selectedItem =
    items.find((item) => item.id === selectedId) ?? null;

  const loadData = useCallback(async () => {
    try {
      setError("");

      const result = await negotiationsService.getNegotiations();

      setItems(result.items);
    } catch {
      setError("Gagal memuat data negosiasi.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const loadDetail = useCallback(
    (id: string) => {
      setSelectedId(id);
      setMessageText("");

      const item = items.find((entry) => entry.id === id);

      setCounterPrice(String(item?.amount ?? ""));
      setOffers(negotiationsService.getOfferHistory(id));
      setMessages(negotiationsService.getMessages(id));
    },
    [items]
  );

  // Otomatis membuka negosiasi dari URL:
  // /app/negotiations?negotiationId=...
  useEffect(() => {
    if (!items.length) return;

    const params = new URLSearchParams(window.location.search);
    const negotiationId = params.get("negotiationId");

    if (!negotiationId || selectedId === negotiationId) return;

    const exists = items.some(
      (item) => item.id === negotiationId
    );

    if (exists) {
      loadDetail(negotiationId);
    }
  }, [items, selectedId, loadDetail]);

  const refreshDetail = useCallback(async () => {
    await loadData();

    if (selectedId) {
      setOffers(
        negotiationsService.getOfferHistory(selectedId)
      );

      setMessages(
        negotiationsService.getMessages(selectedId)
      );
    }
  }, [loadData, selectedId]);

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      if (
        activeTab === "active" &&
        item.status !== "Dalam Negosiasi"
      ) {
        return false;
      }

      if (
        activeTab === "history" &&
        item.status === "Dalam Negosiasi"
      ) {
        return false;
      }

      if (
        instrumentFilter !== "ALL" &&
        item.instrument !== instrumentFilter
      ) {
        return false;
      }

      return true;
    });
  }, [items, activeTab, instrumentFilter]);

  const activeCount = items.filter(
    (item) => item.status === "Dalam Negosiasi"
  ).length;

  const completedCount = items.filter(
    (item) => item.status === "Disepakati"
  ).length;

  const cancelledCount = items.filter(
    (item) => item.status === "Dibatalkan"
  ).length;

  const timeline: TimelineEntry[] = useMemo(() => {
    const combined: TimelineEntry[] = [
      ...offers.map((data) => ({
        kind: "offer" as const,
        data,
      })),
      ...messages.map((data) => ({
        kind: "message" as const,
        data,
      })),
    ];

    return combined.sort(
      (a, b) =>
        new Date(a.data.at).getTime() -
        new Date(b.data.at).getTime()
    );
  }, [offers, messages]);

  const latestOffer = offers.length
    ? offers[offers.length - 1]
    : null;

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedItem || !messageText.trim()) return;

    try {
      negotiationsService.addMessage(
        selectedItem.id,
        "Anda",
        messageText.trim()
      );

      setMessages(
        negotiationsService.getMessages(selectedItem.id)
      );

      setMessageText("");
    } catch {
      setNotice("Pesan gagal dikirim.");
    }
  };

  const handleCounterOffer = (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedItem || actionLoading) return;

    const price = Number(counterPrice);

    if (!Number.isFinite(price) || price <= 0) {
      setNotice("Masukkan nominal penawaran yang valid.");
      return;
    }

    try {
      setActionLoading(true);

      negotiationsService.addCounterOffer(
        selectedItem.id,
        price,
        "Anda"
      );

      negotiationsService.addMessage(
        selectedItem.id,
        "Anda",
        "Mengajukan penawaran harga baru.",
        price
      );

      setOffers(
        negotiationsService.getOfferHistory(selectedItem.id)
      );

      setMessages(
        negotiationsService.getMessages(selectedItem.id)
      );

      setNotice("Counter-offer berhasil diajukan.");
    } catch (error) {
      console.error(error);
      setNotice("Counter-offer gagal diajukan.");
    } finally {
      setActionLoading(false);
    }
  };

  // =====================================================
  // SINKRONISASI STATUS NEGOSIASI KE MY REQUESTS
  // =====================================================
  const handleStatus = async (
    status: "Disepakati" | "Dibatalkan"
  ) => {
    if (!selectedItem || actionLoading) return;

    const confirmation =
      status === "Disepakati"
        ? "Apakah Anda yakin ingin menerima kesepakatan ini?"
        : "Apakah Anda yakin ingin menolak negosiasi ini?";

    if (!window.confirm(confirmation)) return;

    try {
      setActionLoading(true);
      setNotice("");

      // Ambil data penawaran terbaru langsung dari service.
      const currentOffers =
        negotiationsService.getOfferHistory(selectedItem.id);

      const finalOffer =
        currentOffers.length > 0
          ? currentOffers[currentOffers.length - 1]
          : null;

      // Harga terakhir menjadi harga kesepakatan.
      const agreedPrice =
        finalOffer?.price ?? selectedItem.amount;

      // Jika negosiasi berasal dari My Requests,
      // perbarui RequestItem yang terhubung.
      if (selectedItem.requestId) {
        const requestData =
          await requestsService.getRequests();

        const linkedRequest = requestData.items.find(
          (request) => request.id === selectedItem.requestId
        );

        if (!linkedRequest) {
          throw new Error(
            "Data permintaan yang terhubung dengan negosiasi tidak ditemukan."
          );
        }

        let updatedRequest: RequestItem;

        if (status === "Disepakati") {
          updatedRequest = {
            ...linkedRequest,
            status: "Disetujui",
            negotiationStatus: "diterima",
            agreedPrice,
            paymentStatus:
              linkedRequest.paymentStatus ?? "belum_bayar",
          };
        } else {
          updatedRequest = {
            ...linkedRequest,
            status: "Ditolak",
            negotiationStatus: "ditolak",
            agreedPrice: undefined,
          };
        }

        // Simpan perubahan ke localStorage melalui service.
        await requestsService.updateRequest(updatedRequest);
      }

      // Setelah RequestItem berhasil disinkronkan,
      // ubah status data negosiasinya.
      negotiationsService.updateStatus(
        selectedItem.id,
        status
      );

      setItems((previous) =>
        previous.map((item) =>
          item.id === selectedItem.id
            ? { ...item, status }
            : item
        )
      );

      setNotice(
        status === "Disepakati"
          ? "Negosiasi berhasil disepakati. Status My Requests dan harga kesepakatan sudah diperbarui. Silakan kembali ke My Requests untuk melanjutkan Escrow."
          : "Negosiasi ditolak. Status My Requests juga sudah diperbarui."
      );
    } catch (error) {
      console.error(
        "Gagal menyinkronkan status negosiasi:",
        error
      );

      setNotice(
        error instanceof Error
          ? error.message
          : "Status negosiasi gagal diperbarui. Silakan coba lagi."
      );
    } finally {
      setActionLoading(false);
    }
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();

    if (creating) return;

    try {
      setCreating(true);

      const created =
        negotiationsService.createNegotiation({
          title: newTitle,
          amount: Number(newAmount),
          tenorMonths: Number(newTenor),
          instrument: newInstrument,
        });

      setItems((previous) => [created, ...previous]);

      setCreateOpen(false);
      setActiveTab("active");
      setInstrumentFilter("ALL");

      setNewTitle("");
      setNewAmount("");
      setNewTenor("12");

      setNotice("Permintaan negosiasi berhasil dibuat.");

      loadDetail(created.id);
    } catch (err) {
      setNotice(
        err instanceof Error
          ? err.message
          : "Gagal membuat permintaan negosiasi."
      );
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="space-y-6 pb-10">

      {/* HEADER */}
      <section>
        {selectedItem ? (
          <button
            type="button"
            onClick={() => {
              setSelectedId(null);
              setNotice("");
              loadData();
            }}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#B58B38] hover:text-[#102743] mb-4"
          >
            <ArrowLeft className="w-4 h-4" />
            Kembali ke Negotiations
          </button>
        ) : (
          <Link
            href="/app/overview"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#B58B38] hover:text-[#102743] mb-3"
          >
            <ArrowLeft className="w-4 h-4" />
            Kembali ke Overview
          </Link>
        )}

        <div className="flex flex-wrap justify-between items-center gap-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#102743]">
              {selectedItem ? "Ruang Negosiasi" : "Negotiations"}
            </h1>

            <p className="text-sm text-gray-500 mt-1">
              {selectedItem
                ? "Diskusikan harga dan ketentuan take-over secara langsung."
                : "Negosiasikan harga take-over secara langsung dengan pihak lain."}
            </p>
          </div>

          {!selectedItem && (
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-[#D3A94F] hover:bg-[#BD933A] text-[#102743] font-bold text-sm px-5 py-3 shadow-sm transition"
            >
              <Plus className="w-4 h-4" />
              Buat Permintaan Baru
            </button>
          )}
        </div>
      </section>

      {/* NOTICE */}
      {notice && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-[#D3A94F]/40 bg-[#D3A94F]/10 px-4 py-3 text-sm text-[#102743]">
          <span>{notice}</span>

          <button
            type="button"
            onClick={() => setNotice("")}
            aria-label="Tutup notifikasi"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* ERROR */}
      {error && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}

          <button
            type="button"
            onClick={loadData}
            className="inline-flex items-center gap-2 font-bold"
          >
            <RefreshCw className="w-4 h-4" />
            Coba Lagi
          </button>
        </div>
      )}

      {/* DASHBOARD */}
      {!selectedItem && (
        <>
          <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <SummaryCard
              icon={<MessageSquare />}
              title="Negosiasi Aktif"
              value={activeCount}
              description="Sedang berlangsung"
            />

            <SummaryCard
              icon={<Hourglass />}
              title="Menunggu Respons"
              value={activeCount}
              description="Masih dalam negosiasi"
            />

            <SummaryCard
              icon={<Handshake />}
              title="Selesai"
              value={completedCount + cancelledCount}
              description={`${completedCount} disepakati • ${cancelledCount} dibatalkan`}
            />
          </section>

          {/* FILTER */}
          <section className="bg-white border border-[#E8E4D9] rounded-2xl p-4 shadow-sm">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="flex flex-wrap gap-2">
                {([
                  ["active", "Aktif"],
                  ["all", "Semua"],
                  ["history", "Selesai"],
                ] as const).map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setActiveTab(value)}
                    className={`px-5 py-2.5 rounded-full text-sm font-semibold transition ${activeTab === value
                        ? "bg-[#102743] text-white"
                        : "bg-[#F8F6EF] text-gray-600 border border-[#E8E4D9] hover:border-[#D3A94F]"
                      }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <select
                value={instrumentFilter}
                onChange={(e) =>
                  setInstrumentFilter(e.target.value)
                }
                className="h-11 rounded-xl border border-[#E8E4D9] bg-[#FBFAF6] px-4 text-sm text-[#102743] outline-none focus:border-[#D3A94F]"
                aria-label="Filter instrumen"
              >
                <option value="ALL">Semua Instrumen</option>
                <option value="P2P Lending">P2P Lending</option>
                <option value="SCF">SCF</option>
              </select>
            </div>
          </section>

          {/* NEGOTIATION LIST */}
          <section className="space-y-3">
            {loading ? (
              <div className="bg-white border border-[#E8E4D9] rounded-2xl p-10 text-center text-gray-500">
                Memuat data negosiasi...
              </div>
            ) : filteredItems.length === 0 ? (
              <div className="bg-white border border-[#E8E4D9] rounded-2xl p-12 text-center">
                <div className="mx-auto w-14 h-14 rounded-2xl bg-[#F6F0DF] text-[#B58B38] flex items-center justify-center mb-4">
                  <MessageSquare className="w-7 h-7" />
                </div>

                <h3 className="font-bold text-[#102743]">
                  Belum ada negosiasi
                </h3>

                <p className="text-sm text-gray-500 mt-1">
                  Permintaan negosiasi akan muncul di sini.
                </p>

                <button
                  type="button"
                  onClick={() => setCreateOpen(true)}
                  className="mt-5 rounded-xl bg-[#D3A94F] px-5 py-2.5 text-sm font-bold text-[#102743]"
                >
                  Buat Permintaan Baru
                </button>
              </div>
            ) : (
              filteredItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => loadDetail(item.id)}
                  className="group w-full flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-[#E8E4D9] bg-white p-5 text-left shadow-sm transition hover:border-[#D3A94F] hover:shadow-md"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#F8F0DE] text-[#B58B38]">
                      <MessageSquare className="w-6 h-6" />
                    </div>

                    <div className="min-w-0">
                      <h2 className="font-bold text-[#102743] truncate">
                        {item.title}
                      </h2>

                      <p className="mt-1 text-xs text-gray-500">
                        Tenor {item.tenorMonths} bulan
                        {item.instrument
                          ? ` • ${item.instrument}`
                          : ""}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-4">
                    <span className="font-extrabold text-[#102743]">
                      {formatCurrencyIDR(item.amount)}
                    </span>

                    <StatusBadge status={item.status} />

                    <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-[#B58B38]" />
                  </div>
                </button>
              ))
            )}
          </section>
        </>
      )}

      {/* DETAIL / CHAT ROOM */}
      {selectedItem && (
        <section className="grid grid-cols-1 xl:grid-cols-[minmax(0,1.7fr)_minmax(300px,1fr)] gap-5 items-start">

          {/* CHAT */}
          <div className="overflow-hidden rounded-2xl border border-[#E8E4D9] bg-white shadow-sm">
            <div className="flex items-center justify-between gap-3 border-b border-[#E8E4D9] p-5">
              <div className="min-w-0">
                <div className="flex items-center gap-2 mb-2">
                  <span className="rounded-md bg-[#31547C] px-2 py-1 text-[10px] font-bold text-white">
                    {selectedItem.instrument ?? "EXIT"}
                  </span>

                  <StatusBadge status={selectedItem.status} />
                </div>

                <h2 className="font-bold text-[#102743]">
                  {selectedItem.title}
                </h2>

                <p className="text-xs text-gray-500 mt-1">
                  Tenor {selectedItem.tenorMonths} bulan
                </p>
              </div>

              <button
                type="button"
                onClick={refreshDetail}
                className="rounded-xl border border-[#E8E4D9] p-2 text-gray-500 hover:text-[#B58B38]"
                aria-label="Refresh percakapan"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>

            <div className="min-h-[390px] max-h-[520px] overflow-y-auto bg-[#FCFBF6] p-4 sm:p-6 space-y-5">
              <div className="mx-auto w-fit rounded-full bg-[#F2E8CF] px-4 py-2 text-center text-[11px] text-[#8B713E]">
                Ruang negosiasi • {selectedItem.title}
              </div>

              {timeline.length === 0 && (
                <div className="py-12 text-center">
                  <MessageSquare className="mx-auto mb-3 h-9 w-9 text-[#C9AC69]" />

                  <p className="text-sm font-semibold text-[#102743]">
                    Belum ada percakapan
                  </p>

                  <p className="mt-1 text-xs text-gray-500">
                    Mulai diskusi mengenai harga dan ketentuan take-over.
                  </p>
                </div>
              )}

              {timeline.map((entry, index) => {
                const isOffer = entry.kind === "offer";

                const isMine = isOffer
                  ? entry.data.by === "Anda"
                  : entry.data.sender === "Anda";

                return (
                  <div
                    key={`${entry.kind}-${entry.data.at}-${index}`}
                    className={`flex ${isMine ? "justify-end" : "justify-start"
                      }`}
                  >
                    <div
                      className={`max-w-[88%] sm:max-w-[80%] rounded-2xl border p-4 shadow-sm ${isMine
                          ? "bg-[#F4E8CD] border-[#EAD9B5] rounded-tr-sm"
                          : "bg-white border-[#E8E4D9] rounded-tl-sm"
                        }`}
                    >
                      {isOffer ? (
                        <>
                          <p className="mb-2 flex items-center gap-2 text-[11px] font-bold uppercase tracking-wide text-[#A17B35]">
                            <Wallet className="h-3.5 w-3.5" />
                            Usulan Harga
                          </p>

                          <p className="text-lg font-extrabold text-[#102743]">
                            {formatCurrencyIDR(entry.data.price)}
                          </p>

                          <p className="mt-1 text-xs text-gray-500">
                            Diajukan oleh {entry.data.by}
                          </p>
                        </>
                      ) : (
                        <>
                          <p className="mb-1 text-[11px] font-bold text-[#A17B35]">
                            {entry.data.sender}
                          </p>

                          <p className="whitespace-pre-wrap break-words text-sm text-[#344256]">
                            {entry.data.message}
                          </p>

                          {entry.data.offerPrice !== undefined && (
                            <p className="mt-2 font-extrabold text-[#102743]">
                              {formatCurrencyIDR(
                                entry.data.offerPrice
                              )}
                            </p>
                          )}
                        </>
                      )}

                      <p className="mt-3 text-right text-[10px] text-gray-400">
                        {formatDateTimeID(entry.data.at)}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* MESSAGE INPUT */}
            {selectedItem.status === "Dalam Negosiasi" ? (
              <form
                onSubmit={handleSendMessage}
                className="flex items-center gap-2 border-t border-[#E8E4D9] bg-white p-4"
              >
                <input
                  type="text"
                  value={messageText}
                  onChange={(e) =>
                    setMessageText(e.target.value)
                  }
                  placeholder="Tulis pesan negosiasi..."
                  className="h-12 min-w-0 flex-1 rounded-xl border border-[#E8E4D9] bg-[#FBFAF6] px-4 text-sm text-[#102743] outline-none focus:border-[#D3A94F]"
                />

                <button
                  type="submit"
                  disabled={!messageText.trim()}
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#102743] text-white transition hover:bg-[#1B3C61] disabled:cursor-not-allowed disabled:opacity-40"
                  aria-label="Kirim pesan"
                >
                  <Send className="w-5 h-5" />
                </button>
              </form>
            ) : (
              <div className="border-t border-[#E8E4D9] bg-[#F8F6EF] p-4 text-center text-sm text-gray-500">
                Negosiasi ini sudah tidak menerima pesan baru.
              </div>
            )}
          </div>

          {/* PRICE PANEL */}
          <aside className="space-y-4">
            <div className="rounded-2xl border border-[#E8E4D9] bg-white p-5 shadow-sm">
              <h3 className="text-base font-extrabold text-[#102743]">
                Posisi Harga
              </h3>

              <div className="mt-5 space-y-4">
                <PriceInfo
                  label="Harga awal"
                  value={formatCurrencyIDR(selectedItem.amount)}
                />

                <PriceInfo
                  label="Usulan terakhir"
                  value={
                    latestOffer
                      ? formatCurrencyIDR(latestOffer.price)
                      : "Belum ada penawaran"
                  }
                  gold
                />

                <div className="border-t border-[#E8E4D9] pt-4">
                  <PriceInfo
                    label="Jumlah penawaran"
                    value={`${offers.length} penawaran`}
                  />
                </div>
              </div>

              {selectedItem.status === "Dalam Negosiasi" && (
                <div className="mt-6 space-y-3 border-t border-[#E8E4D9] pt-5">

                  {/* ACCEPT */}
                  <button
                    type="button"
                    disabled={actionLoading}
                    onClick={() => handleStatus("Disepakati")}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#D3A94F] px-4 py-3 text-sm font-bold text-[#102743] transition hover:bg-[#BD933A] disabled:opacity-50"
                  >
                    <Check className="w-4 h-4" />
                    {actionLoading
                      ? "Memproses..."
                      : "Terima Kesepakatan"}
                  </button>

                  {/* COUNTER OFFER */}
                  <form
                    onSubmit={handleCounterOffer}
                    className="space-y-3"
                  >
                    <label className="block text-xs font-bold text-[#102743]">
                      Harga Counter-Offer
                    </label>

                    <div className="flex items-center overflow-hidden rounded-xl border border-[#E8E4D9] bg-[#FBFAF6] focus-within:border-[#D3A94F]">
                      <span className="pl-3 text-sm font-semibold text-gray-500">
                        Rp
                      </span>

                      <input
                        type="number"
                        min="1"
                        value={counterPrice}
                        onChange={(e) =>
                          setCounterPrice(e.target.value)
                        }
                        placeholder="Masukkan harga"
                        className="h-12 w-full bg-transparent px-3 text-sm text-[#102743] outline-none"
                        required
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={actionLoading}
                      className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#D3A94F] px-4 py-3 text-sm font-bold text-[#A17B35] transition hover:bg-[#FBF5E8] disabled:opacity-50"
                    >
                      <BriefcaseBusiness className="w-4 h-4" />
                      Ajukan Counter-Offer
                    </button>
                  </form>

                  {/* REJECT */}
                  <button
                    type="button"
                    disabled={actionLoading}
                    onClick={() => handleStatus("Dibatalkan")}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 px-4 py-3 text-sm font-bold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                  >
                    <XCircle className="w-4 h-4" />
                    Tolak Negosiasi
                  </button>
                </div>
              )}

              {selectedItem.status !== "Dalam Negosiasi" && (
                <div className="mt-6 rounded-xl bg-[#F8F6EF] p-4 text-center text-sm text-gray-500">
                  Negosiasi telah berakhir dengan status{" "}
                  <strong className="text-[#102743]">
                    {selectedItem.status}
                  </strong>.
                </div>
              )}
            </div>

            {/* INFORMATION */}
            <div className="rounded-2xl border border-[#E8E4D9] bg-white p-5 shadow-sm">
              <h3 className="font-bold text-[#102743]">
                Informasi Negosiasi
              </h3>

              <div className="mt-4 space-y-4">
                <InfoRow
                  icon={<FileText />}
                  label="Instrumen"
                  value={selectedItem.instrument ?? "-"}
                />

                <InfoRow
                  icon={<Clock3 />}
                  label="Tenor"
                  value={`${selectedItem.tenorMonths} bulan`}
                />

                <InfoRow
                  icon={<Wallet />}
                  label="Nilai transaksi"
                  value={formatCurrencyIDR(selectedItem.amount)}
                />
              </div>
            </div>

            <div className="rounded-xl border border-[#D3A94F]/40 bg-[#F9F3E5] p-4 text-xs leading-relaxed text-[#725A2E]">
              Tinjau setiap perubahan harga dan ketentuan sebelum menyetujui
              penawaran. Pastikan seluruh kesepakatan dipahami oleh pihak
              yang terlibat.
            </div>
          </aside>
        </section>
      )}

      {/* CREATE REQUEST MODAL */}
      {createOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#102743]/60 p-4 backdrop-blur-sm"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              setCreateOpen(false);
            }
          }}
        >
          <div className="w-full max-w-md overflow-hidden rounded-2xl border border-[#E8E4D9] bg-white shadow-2xl">
            <div className="flex items-center justify-between bg-[#102743] p-5 text-white">
              <div>
                <h2 className="font-bold">
                  Buat Permintaan Baru
                </h2>

                <p className="mt-1 text-xs text-white/70">
                  Isi informasi negosiasi kamu.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                aria-label="Tutup"
                className="rounded-lg p-2 hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={handleCreate}
              className="space-y-4 p-5"
            >
              <div>
                <label className="mb-2 block text-xs font-bold text-[#102743]">
                  Judul Posisi
                </label>

                <input
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  required
                  placeholder="Contoh: Take-over Proyek UMKM"
                  className="h-12 w-full rounded-xl border border-[#E8E4D9] bg-[#FBFAF6] px-4 text-sm outline-none focus:border-[#D3A94F]"
                />
              </div>

              <div>
                <label className="mb-2 block text-xs font-bold text-[#102743]">
                  Nominal Penawaran Awal (Rp)
                </label>

                <input
                  type="number"
                  min="1"
                  value={newAmount}
                  onChange={(e) => setNewAmount(e.target.value)}
                  required
                  placeholder="80000000"
                  className="h-12 w-full rounded-xl border border-[#E8E4D9] bg-[#FBFAF6] px-4 text-sm outline-none focus:border-[#D3A94F]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-2 block text-xs font-bold text-[#102743]">
                    Tenor (bulan)
                  </label>

                  <input
                    type="number"
                    min="1"
                    value={newTenor}
                    onChange={(e) => setNewTenor(e.target.value)}
                    required
                    className="h-12 w-full rounded-xl border border-[#E8E4D9] bg-[#FBFAF6] px-3 text-sm outline-none focus:border-[#D3A94F]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-xs font-bold text-[#102743]">
                    Instrumen
                  </label>

                  <select
                    value={newInstrument}
                    onChange={(e) =>
                      setNewInstrument(
                        e.target.value as "P2P Lending" | "SCF"
                      )
                    }
                    className="h-12 w-full rounded-xl border border-[#E8E4D9] bg-[#FBFAF6] px-3 text-sm outline-none focus:border-[#D3A94F]"
                  >
                    <option value="P2P Lending">
                      P2P Lending
                    </option>
                    <option value="SCF">SCF</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-3 border-t border-[#E8E4D9] pt-4">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="rounded-xl border border-[#E8E4D9] px-5 py-3 text-sm font-semibold text-gray-600"
                >
                  Batal
                </button>

                <button
                  type="submit"
                  disabled={creating}
                  className="rounded-xl bg-[#D3A94F] px-5 py-3 text-sm font-bold text-[#102743] disabled:opacity-50"
                >
                  {creating
                    ? "Menyimpan..."
                    : "Ajukan Negosiasi"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function SummaryCard({
  icon,
  title,
  value,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  value: number;
  description: string;
}) {
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-[#E8E4D9] bg-white p-5 shadow-sm">
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#F7F0DF] text-[#B58B38]">
        {React.cloneElement(
          icon as React.ReactElement<{ className?: string }>,
          { className: "w-6 h-6" }
        )}
      </div>

      <div>
        <p className="text-sm text-gray-500">{title}</p>
        <p className="text-2xl font-extrabold text-[#102743]">
          {value}
        </p>
        <p className="text-xs text-gray-400">{description}</p>
      </div>
    </div>
  );
}

function PriceInfo({
  label,
  value,
  gold = false,
}: {
  label: string;
  value: string;
  gold?: boolean;
}) {
  return (
    <div>
      <p className="text-xs text-gray-500">{label}</p>

      <p
        className={`mt-1 text-base font-extrabold ${gold ? "text-[#B58B38]" : "text-[#102743]"
          }`}
      >
        {value}
      </p>
    </div>
  );
}

function InfoRow({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F7F0DF] text-[#B58B38]">
        {React.cloneElement(
          icon as React.ReactElement<{ className?: string }>,
          { className: "w-4 h-4" }
        )}
      </div>

      <div className="min-w-0">
        <p className="text-[11px] text-gray-500">{label}</p>
        <p className="break-words text-sm font-bold text-[#102743]">
          {value}
        </p>
      </div>
    </div>
  );
}
