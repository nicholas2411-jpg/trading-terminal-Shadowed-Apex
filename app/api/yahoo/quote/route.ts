import { NextResponse } from "next/server";
import { yahooJson } from "@/lib/real-data/server-yahoo";
import { parseQuoteSummary } from "@/lib/real-data/yahoo-parsers";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const symbol = searchParams.get("symbol")?.trim();
  if (!symbol) {
    return NextResponse.json({ ok: false, error: "Missing symbol" }, { status: 400 });
  }

  const enc = encodeURIComponent(symbol);
  const url = `https://query1.finance.yahoo.com/v10/finance/quoteSummary/${enc}?modules=price%2CsummaryDetail%2CdefaultKeyStatistics%2CfinancialData`;

  try {
    const raw = await yahooJson(url);
    const quote = parseQuoteSummary(symbol, raw);
    if (!quote) {
      return NextResponse.json(
        { ok: false, error: "Data unavailable", quote: null },
        { status: 404 },
      );
    }
    return NextResponse.json({ ok: true, quote });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Quote fetch failed";
    return NextResponse.json({ ok: false, error: msg, quote: null }, { status: 502 });
  }
}
