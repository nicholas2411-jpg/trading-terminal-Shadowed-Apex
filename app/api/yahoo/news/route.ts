import { NextResponse } from "next/server";
import { yahooJson } from "@/lib/real-data/server-yahoo";
import { parseNewsSearch } from "@/lib/real-data/yahoo-parsers";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const symbol = searchParams.get("symbol")?.trim();
  if (!symbol) {
    return NextResponse.json({ ok: false, error: "Missing symbol" }, { status: 400 });
  }

  const url = `https://query2.finance.yahoo.com/v1/finance/search?q=${encodeURIComponent(symbol)}&newsCount=20`;

  try {
    const raw = await yahooJson(url);
    const items = parseNewsSearch(raw);
    return NextResponse.json({ ok: true, items });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "News fetch failed";
    return NextResponse.json({ ok: false, error: msg, items: [] }, { status: 502 });
  }
}
