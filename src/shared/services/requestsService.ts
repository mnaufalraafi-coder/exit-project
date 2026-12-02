import requestsRaw from "@/src/db/mock/requests.json";
import type { TransactionStatus } from "@/src/shared/components/StatusBadge";

export type RequestTab = "buy" | "sell";

export interface RequestItem {
  id: string;
  title: string;
  tenorMonths: number;
  amount: number;
  status: TransactionStatus;
  instrument?: "P2P Lending" | "SCF";
  tab?: RequestTab;
}

export interface RequestsData {
  tabs: RequestTab[];
  items: RequestItem[];
  statusEnum: TransactionStatus[];
}

export const requestsService = {
  async getRequests(): Promise<RequestsData> {
    await new Promise((resolve) => setTimeout(resolve, 180));
    return requestsRaw as RequestsData;
  },
};
