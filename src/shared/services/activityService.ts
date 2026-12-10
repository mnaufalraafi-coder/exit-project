
import activityRaw from "@/src/db/mock/activity.json";
import type { TransactionStatus } from "@/src/shared/components/StatusBadge";
import {
  readLocalList,
  writeLocalList,
  localDataKeys,
} from "@/src/shared/services/localDataStore";

export interface ActivityItem {
  id: string;
  title: string;
  at: string;
  amount: number;
  status: TransactionStatus;
  instrument?: "P2P Lending" | "SCF";

  requestType?: "TAKEOVER" | "NEGOTIATION";
  note?: string;
  partner?: string;
  sourceOfferId?: string;
}

export interface ActivityData {
  items: ActivityItem[];
}

const seedItems = activityRaw.items as ActivityItem[];

export const activityService = {
  async getActivity(): Promise<ActivityData> {
    await new Promise((resolve) => setTimeout(resolve, 180));

    return {
      items: readLocalList<ActivityItem>(
        localDataKeys.activity,
        seedItems
      ),
    };
  },

  async addActivity(item: ActivityItem): Promise<ActivityItem> {
    const currentItems = readLocalList<ActivityItem>(
      localDataKeys.activity,
      seedItems
    );

    // Mencegah transaksi yang sama tercatat dua kali.
    const alreadyExists = currentItems.some(
      (activity) => activity.id === item.id
    );

    if (alreadyExists) {
      return item;
    }

    // Simpan transaksi baru di urutan paling atas.
    writeLocalList<ActivityItem>(
      localDataKeys.activity,
      [item, ...currentItems]
    );

    return item;
  },
};
