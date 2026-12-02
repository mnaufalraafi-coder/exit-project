import activityRaw from "@/src/db/mock/activity.json";
import type { TransactionStatus } from "@/src/shared/components/StatusBadge";

export interface ActivityItem {
  id: string;
  title: string;
  at: string;
  amount: number;
  status: TransactionStatus;
  instrument?: "P2P Lending" | "SCF";
}

export interface ActivityData {
  items: ActivityItem[];
}

export const activityService = {
  async getActivity(): Promise<ActivityData> {
    await new Promise((resolve) => setTimeout(resolve, 180));
    return activityRaw as ActivityData;
  },
};
