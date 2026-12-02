export function formatCurrencyIDR(amount: number): string {
  return (
    "Rp" +
    new Intl.NumberFormat("id-ID", {
      maximumFractionDigits: 0,
    }).format(amount)
  );
}

export function formatPercentID(value: number): string {
  return `${value.toString().replace(".", ",")}%`;
}

const MONTHS_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];

export function formatDateTimeID(isoLike: string): string {
  const [datePart, timePart] = isoLike.split("T");
  if (!datePart) return isoLike;
  const [y, m, d] = datePart.split("-").map(Number);
  if (!y || !m || !d) return isoLike;
  const monthName = MONTHS_SHORT[m - 1] ?? String(m);
  const timeStr = timePart ? timePart.slice(0, 5) : "";
  return timeStr ? `${d} ${monthName} ${y}, ${timeStr}` : `${d} ${monthName} ${y}`;
}
