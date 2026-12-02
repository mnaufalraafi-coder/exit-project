import helpRaw from "@/src/db/mock/help.json";

export interface HelpFaqItem {
  q: string;
  a: string;
  category?: string;
}

export interface HelpContactInfo {
  email: string;
  whatsapp: string;
  liveChat: boolean;
  catatan?: string;
}

export interface HelpData {
  categories: string[];
  faq: HelpFaqItem[];
  contact: HelpContactInfo;
}

export const helpService = {
  async getHelp(): Promise<HelpData> {
    await new Promise((resolve) => setTimeout(resolve, 180));
    return helpRaw as HelpData;
  },
};
