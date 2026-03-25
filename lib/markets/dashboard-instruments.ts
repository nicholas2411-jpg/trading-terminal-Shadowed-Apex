/** Display rows for the markets overview (Yahoo-style symbols; mock prices via seed + live hooks). */

export type DashboardIndexRow = {
  label: string;
  symbol: string;
  region: string;
};

export const DASHBOARD_INDICES: DashboardIndexRow[] = [
  { label: "S&P 500 (SPX)", symbol: "^GSPC", region: "US" },
  { label: "Nasdaq-100 (NDX proxy)", symbol: "^IXIC", region: "US" },
  { label: "ASX 200", symbol: "^AXJO", region: "ASX" },
  { label: "FTSE 100", symbol: "^FTSE", region: "LSE" },
  { label: "DAX", symbol: "^GDAXI", region: "EU" },
  { label: "Nikkei 225", symbol: "^N225", region: "JP" },
];

export const DASHBOARD_FX: DashboardIndexRow[] = [
  { label: "AUD/USD", symbol: "AUDUSD=X", region: "FX" },
  { label: "EUR/USD", symbol: "EURUSD=X", region: "FX" },
  { label: "USD/JPY", symbol: "USDJPY=X", region: "FX" },
];

export const DASHBOARD_COMMODITIES: DashboardIndexRow[] = [
  { label: "Gold", symbol: "GC=F", region: "COMEX" },
  { label: "Crude Oil", symbol: "CL=F", region: "NYMEX" },
];
