import { NextResponse } from "next/server";
import { yahooJson } from "@/lib/real-data/server-yahoo";
import { parseChart } from "@/lib/real-data/yahoo-parsers";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const symbol = searchParams.get("symbol")?.trim();
  const interval = searchParams.get("interval")?.trim() || "1d";
  const range = searchParams.get("range")?.trim() || "1mo";
  if (!symbol) {
    return NextResponse.json({ ok: false, error: "Missing symbol" }, { status: 400 });
  }

  const enc = encodeURIComponent(symbol);
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${enc}?interval=${encodeURIComponent(interval)}&range=${encodeURIComponent(range)}`;

  try {
    const raw = await yahooJson(url);
    const candles = parseChart(raw);
    return NextResponse.json({ ok: true, symbol, candles });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Chart fetch failed";
    return NextResponse.json({ ok: false, error: msg, candles: [] }, { status: 502 });
  }
}
