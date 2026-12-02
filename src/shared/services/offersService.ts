import offersRaw from "@/src/db/mock/offers.json";
import type { TransactionStatus } from "@/src/shared/components/StatusBadge";

export type OfferTab = "sell" | "follow";

export interface OfferItem {
  id: string;
  title: string;
  tenorMonths: number;
  amount: number;
  deltaPct?: number;
  status: TransactionStatus;
  instrument?: "P2P Lending" | "SCF";
  tab?: OfferTab;
}

export interface OffersData {
  tabs: OfferTab[];
  items: OfferItem[];
  statusEnum: TransactionStatus[];
}

export const offersService = {
  async getOffers(): Promise<OffersData> {
    await new Promise((resolve) => setTimeout(resolve, 180));
    return offersRaw as OffersData;
  },
};
