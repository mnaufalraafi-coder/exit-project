
import requestsRaw from "@/src/db/mock/requests.json";
import type { TransactionStatus } from "@/src/shared/components/StatusBadge";
import {
  readLocalList,
  writeLocalList,
  localDataKeys,
} from "@/src/shared/services/localDataStore";

export type RequestTab = "buy" | "sell";
export type RequestType = "TAKEOVER" | "NEGOTIATION";

export type NegotiationStatus =
  | "belum"
  | "menunggu_penjual"
  | "diterima"
  | "ditolak"
  | "counter";

export type PaymentStatus = "belum_bayar" | "simulasi_berhasil";

export interface RequestItem {
  id: string;
  title: string;
  tenorMonths: number;
  amount: number;
  status: TransactionStatus;
  instrument?: "P2P Lending" | "SCF";
  tab?: RequestTab;

  requestType?: RequestType;
  offerPrice?: number;
  note?: string;
  partner?: string;
  sourceOfferId?: string;
  submittedAt?: string;

  // Data tambahan untuk simulasi take-over
  sellerName?: string;
  sellerPrice?: number;
  buyerOfferPrice?: number;
  sellerCounterPrice?: number;
  agreedPrice?: number;
  negotiationStatus?: NegotiationStatus;
  paymentStatus?: PaymentStatus;
}

export interface RequestsData {
  tabs: RequestTab[];
  items: RequestItem[];
  statusEnum: TransactionStatus[];
}

const seedItems = requestsRaw.items as RequestItem[];

function getStoredItems(): RequestItem[] {
  return readLocalList<RequestItem>(
    localDataKeys.requests,
    seedItems
  );
}

export const requestsService = {
  async getRequests(): Promise<RequestsData> {
    await new Promise((resolve) => setTimeout(resolve, 180));

    return {
      ...requestsRaw,
      items: getStoredItems(),
    } as RequestsData;
  },

  async createRequest(item: RequestItem): Promise<RequestItem> {
    const currentItems = getStoredItems();
    writeLocalList(localDataKeys.requests, [item, ...currentItems]);
    return item;
  },

  async updateRequest(updatedItem: RequestItem): Promise<RequestItem> {
    const currentItems = getStoredItems();

    const nextItems = currentItems.map((item) =>
      item.id === updatedItem.id ? updatedItem : item
    );

    writeLocalList(localDataKeys.requests, nextItems);
    return updatedItem;
  },
};
