import type { PriceAlert } from "@/lib/stores/alerts-store";

export function checkAlertTrigger(
  alert: PriceAlert,
  prevPrice: number,
  currPrice: number,
): boolean {
  if (!alert.active) return false;
  const t = alert.thresholdPrice;
  const eps = 1e-6;
  switch (alert.type) {
    case "above":
    case "pctUp":
      return prevPrice < t - eps && currPrice >= t - eps;
    case "below":
    case "pctDown":
      return prevPrice > t + eps && currPrice <= t + eps;
    default:
      return false;
  }
}

export function formatTriggerMessage(alert: PriceAlert, symbol: string): string {
  const sym = symbol.toUpperCase();
  switch (alert.type) {
    case "above":
      return `${sym} crossed above ${alert.value}`;
    case "below":
      return `${sym} crossed below ${alert.value}`;
    case "pctUp":
      return `${sym} moved +${alert.value}% from alert price`;
    case "pctDown":
      return `${sym} moved −${alert.value}% from alert price`;
    default:
      return `${sym} alert triggered`;
  }
}

export function priceLineTitle(alert: PriceAlert): string {
  switch (alert.type) {
    case "above":
      return `≥ ${alert.value}`;
    case "below":
      return `≤ ${alert.value}`;
    case "pctUp":
      return `+${alert.value}%`;
    case "pctDown":
      return `−${alert.value}%`;
    default:
      return "";
  }
}
