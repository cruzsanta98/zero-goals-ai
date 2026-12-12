import { NextRequest, NextResponse } from "next/server";
import { getFixtures, ProviderError } from "@/lib/providers/api-football";
import { saveFixtures } from "@/lib/persistence/supabase";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(request: NextRequest) {
  const secret = process.env.SCAN_SECRET;
  if (!secret) return NextResponse.json({ ok: false, code: "SCAN_NOT_CONFIGURED" }, { status: 503 });
  if (request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ ok: false, code: "UNAUTHORIZED" }, { status: 401 });
  }
  try {
    const start = new Date();
    const fixtures = [];
    for (let day = 0; day < 7; day++) {
      const date = new Date(start);
      date.setUTCDate(start.getUTCDate() + day);
      fixtures.push(...await getFixtures(date.toISOString().slice(0, 10)));
    }
    const unique = Array.from(new Map(fixtures.map(f => [f.id, f])).values());
    const persistence = await saveFixtures(unique);
    return NextResponse.json({
      ok: true,
      windowDays: 7,
      scanned: unique.length,
      source: "API-Football",
      persistence,
      note: "Ce scan collecte les rencontres. L'analyse statistique détaillée est déclenchée séparément pour respecter le quota API."
    });
  } catch (error) {
    if (error instanceof ProviderError) {
      const status = error.code === "NOT_CONFIGURED" ? 503 : error.code === "RATE_LIMITED" ? 429 : 502;
      return NextResponse.json({ ok: false, code: error.code, message: error.message }, { status });
    }
    return NextResponse.json({ ok: false, code: "SCAN_FAILED", message: "Le scan hebdomadaire a échoué." }, { status: 500 });
  }
}
