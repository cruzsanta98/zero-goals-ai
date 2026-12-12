import { NextRequest, NextResponse } from "next/server";
import { getFixtures, ProviderError } from "@/lib/providers/api-football";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const date = request.nextUrl.searchParams.get("date") ?? new Date().toISOString().slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date))) {
    return NextResponse.json({ ok: false, code: "INVALID_DATE", message: "Format attendu : YYYY-MM-DD." }, { status: 400 });
  }
  try {
    const fixtures = await getFixtures(date);
    return NextResponse.json({ ok: true, source: "API-Football", fetchedAt: new Date().toISOString(), count: fixtures.length, fixtures });
  } catch (error) {
    if (error instanceof ProviderError) {
      const status = error.code === "NOT_CONFIGURED" ? 503 : error.code === "RATE_LIMITED" ? 429 : 502;
      return NextResponse.json({ ok: false, code: error.code, message: error.message }, { status });
    }
    return NextResponse.json({ ok: false, code: "INTERNAL_ERROR", message: "Erreur interne lors de la récupération des matchs." }, { status: 500 });
  }
}
