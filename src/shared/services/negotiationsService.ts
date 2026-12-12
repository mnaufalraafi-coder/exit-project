
import negotiationsRaw from "@/src/db/mock/negotiations.json";
import type { TransactionStatus } from "@/src/shared/components/StatusBadge";
import {
  readLocalList,
  writeLocalList,
} from "@/src/shared/services/localDataStore";

export type NegotiationTab = "active" | "history";

export interface NegotiationItem {
  id: string;
  requestId?: string;
  title: string;
  tenorMonths: number;
  amount: number;
  status: TransactionStatus;
  instrument?: "P2P Lending" | "SCF";
}

export interface OfferHistoryEntry {
  by: string;
  price: number;
  at: string;
}

export interface StoredOffer extends OfferHistoryEntry {
  negotiationId: string;
}

export interface NegotiationMessage {
  id: string;
  negotiationId: string;
  sender: string;
  message: string;
  at: string;
  offerPrice?: number;
}

export interface NegotiationsData {
  tabs: NegotiationTab[];
  items: NegotiationItem[];
  statusEnum: TransactionStatus[];
  offerHistory: OfferHistoryEntry[];
}

const NEGOTIATIONS_KEY = "exit_negotiations_v1";
const OFFERS_KEY = "exit_negotiation_offers_v1";
const MESSAGES_KEY = "exit_negotiation_messages_v1";

const initialItems = negotiationsRaw.items as NegotiationItem[];

const initialOffers: StoredOffer[] = (
  negotiationsRaw.offerHistory as OfferHistoryEntry[]
).map((offer) => ({
  ...offer,
  negotiationId: "n1",
}));

const getItems = () =>
  readLocalList<NegotiationItem>(
    NEGOTIATIONS_KEY,
    initialItems
  );

const getOffers = () =>
  readLocalList<StoredOffer>(
    OFFERS_KEY,
    initialOffers
  );

const getMessages = () =>
  readLocalList<NegotiationMessage>(
    MESSAGES_KEY,
    []
  );

const saveItems = (items: NegotiationItem[]) =>
  writeLocalList(NEGOTIATIONS_KEY, items);

const saveOffers = (offers: StoredOffer[]) =>
  writeLocalList(OFFERS_KEY, offers);

const saveMessages = (messages: NegotiationMessage[]) =>
  writeLocalList(MESSAGES_KEY, messages);

export const negotiationsService = {
  async getNegotiations(): Promise<NegotiationsData> {
    return {
      tabs: ["active", "history"],
      items: getItems(),
      statusEnum: negotiationsRaw.statusEnum as TransactionStatus[],
      offerHistory: getOffers(),
    };
  },

  getOfferHistory(negotiationId: string): OfferHistoryEntry[] {
    return getOffers()
      .filter(
        (offer) => offer.negotiationId === negotiationId
      )
      .map(({ negotiationId: _id, ...offer }) => offer);
  },

  getNegotiationByRequestId(
    requestId: string
  ): NegotiationItem | undefined {
    return getItems().find(
      (item) => item.requestId === requestId
    );
  },

  createFromRequest(data: {
    requestId: string;
    title: string;
    amount: number;
    tenorMonths: number;
    instrument?: "P2P Lending" | "SCF";
  }): NegotiationItem {
    if (!data.requestId) {
      throw new Error("ID permintaan tidak ditemukan.");
    }

    if (
      !Number.isFinite(data.amount) ||
      data.amount <= 0
    ) {
      throw new Error("Harga penawaran tidak valid.");
    }

    const existing = this.getNegotiationByRequestId(
      data.requestId
    );

    if (existing) {
      const updated: NegotiationItem = {
        ...existing,
        amount: data.amount,
        status: "Dalam Negosiasi",
      };

      saveItems(
        getItems().map((item) =>
          item.id === existing.id ? updated : item
        )
      );

      this.addCounterOffer(existing.id, data.amount);

      return updated;
    }

    const created: NegotiationItem = {
      id: `n_req_${data.requestId}`,
      requestId: data.requestId,
      title: data.title,
      tenorMonths: data.tenorMonths,
      amount: data.amount,
      status: "Dalam Negosiasi",
      instrument: data.instrument ?? "P2P Lending",
    };

    saveItems([created, ...getItems()]);

    const firstOffer: StoredOffer = {
      negotiationId: created.id,
      by: "Anda",
      price: data.amount,
      at: new Date().toISOString(),
    };

    saveOffers([...getOffers(), firstOffer]);

    return created;
  },

  addCounterOffer(
    negotiationId: string,
    price: number,
    by = "Anda"
  ): void {
    const item = getItems().find(
      (entry) => entry.id === negotiationId
    );

    if (!item || item.status !== "Dalam Negosiasi") {
      throw new Error(
        "Negosiasi tidak tersedia untuk penawaran."
      );
    }

    if (
      !Number.isFinite(price) ||
      price <= 0
    ) {
      throw new Error("Harga penawaran tidak valid.");
    }

    const offer: StoredOffer = {
      negotiationId,
      by,
      price,
      at: new Date().toISOString(),
    };

    saveOffers([...getOffers(), offer]);

    saveItems(
      getItems().map((entry) =>
        entry.id === negotiationId
          ? { ...entry, amount: price }
          : entry
      )
    );
  },

  updateStatus(
    negotiationId: string,
    status: TransactionStatus
  ): void {
    const updated = getItems().map((item) =>
      item.id === negotiationId
        ? { ...item, status }
        : item
    );

    saveItems(updated);
  },

  createNegotiation(data: {
    title: string;
    amount: number;
    tenorMonths?: number;
    instrument?: "P2P Lending" | "SCF";
  }): NegotiationItem {
    if (
      !data.title.trim() ||
      !Number.isFinite(data.amount) ||
      data.amount <= 0
    ) {
      throw new Error(
        "Data permintaan negosiasi tidak valid."
      );
    }

    const created: NegotiationItem = {
      id: `n_${Date.now()}`,
      title: data.title.trim(),
      tenorMonths: data.tenorMonths ?? 12,
      amount: data.amount,
      status: "Dalam Negosiasi",
      instrument: data.instrument ?? "P2P Lending",
    };

    saveItems([created, ...getItems()]);

    this.addCounterOffer(
      created.id,
      created.amount
    );

    return created;
  },

  getMessages(
    negotiationId: string
  ): NegotiationMessage[] {
    return getMessages().filter(
      (message) =>
        message.negotiationId === negotiationId
    );
  },

  addMessage(
    negotiationId: string,
    sender: string,
    message: string,
    offerPrice?: number
  ): NegotiationMessage {
    if (!message.trim() && !offerPrice) {
      throw new Error("Pesan tidak boleh kosong.");
    }

    const created: NegotiationMessage = {
      id: `msg_${Date.now()}_${Math.random()
        .toString(36)
        .slice(2, 8)}`,
      negotiationId,
      sender,
      message: message.trim(),
      at: new Date().toISOString(),
      ...(offerPrice ? { offerPrice } : {}),
    };

    saveMessages([...getMessages(), created]);

    return created;
  },
};
