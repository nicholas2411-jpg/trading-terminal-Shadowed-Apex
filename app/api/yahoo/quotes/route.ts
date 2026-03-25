import { NextResponse } from "next/server";
import { yahooJson } from "@/lib/real-data/server-yahoo";
import { parseQuoteResponse } from "@/lib/real-data/yahoo-parsers";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const symbols = searchParams.get("symbols")?.trim();
  if (!symbols) {
    return NextResponse.json({ ok: false, error: "Missing symbols" }, { status: 400 });
  }

  const list = [...new Set(symbols.split(",").map((s) => s.trim()).filter(Boolean))];
  if (list.length === 0) {
    return NextResponse.json({ ok: true, quotes: [] });
  }
  if (list.length > 40) {
    return NextResponse.json({ ok: false, error: "Too many symbols" }, { status: 400 });
  }

  const enc = list.map(encodeURIComponent).join(",");
  const url = `https://query1.finance.yahoo.com/v7/finance/quote?symbols=${enc}`;

  try {
    const raw = await yahooJson(url);
    const quotes = parseQuoteResponse(raw);
    return NextResponse.json({ ok: true, quotes });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Quotes fetch failed";
    return NextResponse.json({ ok: false, error: msg, quotes: [] }, { status: 502 });
  }
}
