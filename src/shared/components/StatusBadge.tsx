import React from "react";
import { Clock, CheckCircle2, XCircle, Loader2 } from "lucide-react";
import { Badge } from "./Badge";

export type TransactionStatus =
  | "Menunggu"
  | "Disetujui"
  | "Ditolak"
  | "Dalam Negosiasi"
  | "Disepakati"
  | "Dibatalkan"
  | "Selesai"
  | "Dalam Proses"
  | "Terverifikasi";

const STATUS_CONFIG: Record<
  TransactionStatus,
  { variant: "warning" | "success" | "danger" | "gold"; icon: React.ComponentType<{ className?: string }> }
> = {
  Menunggu: { variant: "warning", icon: Clock },
  "Dalam Negosiasi": { variant: "warning", icon: Clock },
  "Dalam Proses": { variant: "gold", icon: Loader2 },
  Disetujui: { variant: "success", icon: CheckCircle2 },
  Disepakati: { variant: "success", icon: CheckCircle2 },
  Selesai: { variant: "success", icon: CheckCircle2 },
  Terverifikasi: { variant: "success", icon: CheckCircle2 },
  Ditolak: { variant: "danger", icon: XCircle },
  Dibatalkan: { variant: "danger", icon: XCircle },
};

/**
 * Accessible status badge displaying both color and text + icon label.
 */
export function StatusBadge({ status }: { status: TransactionStatus }) {
  const cfg = STATUS_CONFIG[status] ?? STATUS_CONFIG.Menunggu;
  const Icon = cfg.icon;
  return (
    <Badge variant={cfg.variant} className="py-1 px-3 text-xs">
      <Icon className="w-3.5 h-3.5 shrink-0" />
      <span>{status}</span>
    </Badge>
  );
}
