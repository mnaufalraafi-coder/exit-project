import negotiationsRaw from "@/src/db/mock/negotiations.json";
import type { TransactionStatus } from "@/src/shared/components/StatusBadge";

export type NegotiationTab = "active" | "history";

export interface NegotiationItem {
  id: string;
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

export interface NegotiationsData {
  tabs: NegotiationTab[];
  items: NegotiationItem[];
  statusEnum: TransactionStatus[];
  offerHistory: OfferHistoryEntry[];
}

export const negotiationsService = {
  async getNegotiations(): Promise<NegotiationsData> {
    await new Promise((resolve) => setTimeout(resolve, 180));
    return negotiationsRaw as NegotiationsData;
  },
};
