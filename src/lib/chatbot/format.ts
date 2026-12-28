export function formatPrice(amount: number, type?: "Satılık" | "Kiralık"): string {
  const formatted = new Intl.NumberFormat("tr-TR", {
    maximumFractionDigits: 0,
  }).format(amount);
  return type === "Kiralık" ? `${formatted} TL / ay` : `${formatted} TL`;
}

export function formatCompactTRY(amount: number): string {
  if (amount >= 1_000_000) {
    return `${(amount / 1_000_000).toFixed(1).replace(".0", "")}M TL`;
  }
  if (amount >= 1_000) {
    return `${Math.round(amount / 1_000)}K TL`;
  }
  return `${amount} TL`;
}

export function formatClock(iso: string): string {
  try {
    return new Date(iso).toLocaleTimeString("tr-TR", {
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
}

export function formatRelative(iso: string): string {
  try {
    const diffMs = Date.now() - new Date(iso).getTime();
    const mins = Math.max(1, Math.floor(diffMs / 60000));
    if (mins < 60) return `${mins} dk önce`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours} sa önce`;
    const days = Math.floor(hours / 24);
    return `${days} gün önce`;
  } catch {
    return "Az önce";
  }
}

