export function formatCurrency(amount: number | undefined | null): string {
  if (!amount && amount !== 0) return "Rp 0"

  const formatted = new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)

  return formatted
}
