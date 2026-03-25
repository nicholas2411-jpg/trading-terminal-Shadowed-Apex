import { NextResponse } from "next/server";
import { yahooJson } from "@/lib/real-data/server-yahoo";
import { parseSearch } from "@/lib/real-data/yahoo-parsers";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q")?.trim();
  if (!q) {
    return NextResponse.json({ ok: true, hits: [] });
  }

  const url = `https://query2.finance.yahoo.com/v1/finance/search?q=${encodeURIComponent(q)}`;

  try {
    const raw = await yahooJson(url);
    const hits = parseSearch(raw);
    return NextResponse.json({ ok: true, hits });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Search failed";
    return NextResponse.json({ ok: false, error: msg, hits: [] }, { status: 502 });
  }
}
