import partnersRaw from "@/src/db/mock/partners.json";

export interface PartnerItem {
  id: string;
  name: string;
  type: "P2P Lending" | "SCF";
  badge: string;
  description?: string;
}

export interface PartnersData {
  items: PartnerItem[];
  catatan?: string;
}

export const partnersService = {
  async getPartners(): Promise<PartnersData> {
    await new Promise((resolve) => setTimeout(resolve, 180));
    return partnersRaw as PartnersData;
  },
};
