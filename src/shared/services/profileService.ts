import profileRaw from "@/src/db/mock/profile.json";
import type { TransactionStatus } from "@/src/shared/components/StatusBadge";

export interface ProfileInfo {
  fullName: string;
  phone: string;
  email: string;
  emailVerified: boolean;
  address: string;
}

export interface VerificationItem {
  label: string;
  status: TransactionStatus;
}

export interface ProfileData {
  profile: ProfileInfo;
  verification: VerificationItem[];
  riskProfile: string;
}

export const profileService = {
  async getProfile(): Promise<ProfileData> {
    await new Promise((resolve) => setTimeout(resolve, 180));
    return profileRaw as ProfileData;
  },
};
